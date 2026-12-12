/* School ID cards: sab kuch isi browser me, Firebase par kuch nahi jata. */
(function(){
const $=id=>document.getElementById(id);
const HEAD=['Admission No','Student Name','Father Name','Class','Section','Roll No','DOB (dd-mm-yyyy)','Blood Group','Mobile','Address'];
let rows=[], photos={}, logo=null, sign=null;
const inp=(id,label,type='text',extra='')=>`<label class="form-label">${label}</label><input type="${type}" class="form-control mb-2" id="${id}" ${extra}>`;
const btn=(id,t,c='marigold')=>`<button type="button" class="btn btn-${c} btn-sm me-2 mb-2" id="${id}">${t}</button>`;
const side=$('sidebar');
side.insertAdjacentHTML('beforeend','<div class="nav-tool" data-tool="school"><i class="bi bi-person-badge"></i> School ID Card</div>');
side.lastElementChild.onclick=()=>goToTool('school');
document.querySelector('.content').insertAdjacentHTML('beforeend',`<section class="tool-section" id="tool-school"><div class="tool-header"><h2>School ID Card</h2></div><div class="panel">
<b>1. School ko khali Excel bhejein</b><br>${btn('scTpl','Khali Excel download','teal')}<br>
<b>2. School ki jankari</b>${inp('scName','School ka naam')}${inp('scAddr','Pata / Phone')}${inp('scSession','Session','text','value="2026-27"')}${inp('scColor','Rang','color','value="#1d4ed8"')}${inp('scLogo','Logo','file','accept="image/*"')}${inp('scSign','Principal sign','file','accept="image/*"')}
<label class="form-label">Card</label><select class="form-select mb-2" id="scLay"><option value="v">Khada (54 × 85.6 mm)</option><option value="h">Aada (85.6 × 54 mm)</option></select>
<b>3. Bhari hui Excel aur photos</b>${inp('scXls','Excel file','file','accept=".xlsx,.xls,.csv"')}${inp('scPhotos','Photos (ek saath chunein, ya ZIP). Photo ka naam = Admission No, jaise 101.jpg','file','multiple accept="image/*,.zip"')}
<div id="scStat" class="fw-bold mb-2"></div><canvas id="scPrev" style="max-width:260px;border:1px solid var(--line)" width="0" height="0"></canvas><br>
${btn('scPdf','Sabhi cards PDF (A4)')}${btn('scZip','PNG ZIP','teal')}${btn('scOut','Data Excel export','teal')}</div></section>`);

function xlsxLib(){
  if(window.XLSX) return Promise.resolve();
  return new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Excel library load nahi hui, internet check karein'));};document.head.appendChild(s);});
}
async function writeXlsx(data,name){
  try{await xlsxLib();const ws=XLSX.utils.aoa_to_sheet([HEAD,...data]);ws['!cols']=HEAD.map(()=>({wch:18}));
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Students');XLSX.writeFile(wb,name);}catch(e){toast(e.message,'error');}
}
$('scTpl').onclick=()=>writeXlsx([],'student_data_format.xlsx');
$('scOut').onclick=()=>rows.length?writeXlsx(rows.map(r=>HEAD.map(h=>r[h])),'students.xlsx'):toast('Pehle Excel import karein','error');
const key=v=>String(v).trim().toLowerCase();
const photoOf=r=>photos[key(r['Admission No'])];

function fit(g,img,x,y,w,h){const k=Math.max(w/img.width,h/img.height),sw=w/k,sh=h/k;g.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h);}
async function card(r){
  const v=$('scLay').value==='v', W=v?638:1011, H=v?1011:638, c=document.createElement('canvas'); c.width=W;c.height=H;
  const g=c.getContext('2d'), col=$('scColor').value;
  const text=(t,x,y,size,max,color='#111',bold=true)=>{g.fillStyle=color;g.font=`${bold?'bold ':''}${size}px sans-serif`;g.fillText(t,x,y,max);};
  g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=col;g.fillRect(0,0,W,150);g.fillRect(0,H-36,W,36);
  if(logo){g.fillStyle='#fff';g.fillRect(18,25,100,100);g.drawImage(logo,23,30,90,90);}
  g.textAlign='center';const cx=logo?(W+118)/2:W/2, mw=W-(logo?150:40);
  text($('scName').value||'School Name',cx,68,40,mw,'#fff');text($('scAddr').value,cx,105,23,mw,'#fff',false);text('Session '+$('scSession').value,cx,136,22,mw,'#fff',false);
  const ph=photoOf(r), px=v?199:35, py=v?170:185, pw=240, phh=300;
  if(ph){const im=await loadImage(ph);fit(g,im,px,py,pw,phh);}else{text('PHOTO',px+120,py+155,30,pw,'#999');}
  g.strokeStyle=col;g.lineWidth=5;g.strokeRect(px,py,pw,phh);
  const info=[['Adm No',r['Admission No']],['Father',r['Father Name']],['Class',[r.Class,r.Section].filter(Boolean).join(' - ')],['Roll No',r['Roll No']],['DOB',r['DOB (dd-mm-yyyy)']],['Blood',r['Blood Group']],['Mobile',r.Mobile],['Address',r.Address]].filter(a=>a[1]);
  let y=v?525:250; const x=v?35:305;
  text(r['Student Name'],v?W/2:(305+W)/2,v?515:210,38,v?W-50:W-330,col);
  if(v)y=558; g.textAlign='left';
  for(const [k,val] of info){text(k+':',x,y,26,140,'#555');text(val,x+145,y,26,W-x-165);y+=v?43:40;}
  if(sign){g.drawImage(sign,W-210,H-118,170,55);} g.textAlign='center';text('Principal',W-125,H-43,20,170);
  return c;
}
let previewNo=0;
async function preview(){
  const no=++previewNo, missing=rows.filter(r=>!photoOf(r)).length;
  $('scStat').textContent=rows.length?`${rows.length} students, ${missing} ki photo nahi mili`:'';
  if(!rows.length)return;
  try{const c=await card(rows[0]); if(no!==previewNo)return; const p=$('scPrev');p.width=c.width;p.height=c.height;p.getContext('2d').drawImage(c,0,0);}catch{toast('Photo ya logo nahi khula','error');}
}
$('scXls').onchange=async e=>{
  const f=e.target.files[0]; if(!f)return;
  try{await xlsxLib();
    const wb=XLSX.read(await f.arrayBuffer(),{type:'array',codepage:65001});
    const data=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:'',raw:false,dateNF:'dd-mm-yyyy'});
    if(!data.length||!('Student Name' in data[0])) throw new Error('Format galat hai. Khali Excel wale column hi rakhein.');
    rows=data.filter(r=>String(r['Student Name']).trim()); preview();
  }catch(err){toast(err.message,'error');} finally{e.target.value='';}
};
$('scPhotos').onchange=async e=>{
  const add=async(name,blob)=>{if(/\.(jpe?g|png|webp)$/i.test(name))photos[key(name.split('/').pop().replace(/\.[^.]+$/,''))]=await fileToDataURL(blob);};
  try{for(const f of e.target.files){
    if(/\.zip$/i.test(f.name)){const z=await JSZip.loadAsync(f);for(const n in z.files)if(!z.files[n].dir)await add(n,await z.files[n].async('blob'));}
    else await add(f.name,f);
  }}catch{toast('Photos / ZIP nahi khuli','error');}
  e.target.value=''; preview();
};
for(const [id,set] of [['scLogo',i=>logo=i],['scSign',i=>sign=i]]) $(id).onchange=async e=>{const f=e.target.files[0];set(f?await loadImage(await fileToDataURL(f)):null);preview();};
['scName','scAddr','scSession','scColor','scLay'].forEach(id=>$(id).oninput=preview);

async function each(button,fn,done){
  if(!rows.length)return toast('Pehle Excel import karein','error');
  const b=$(button);b.disabled=true;
  try{for(let i=0;i<rows.length;i++){$('scStat').textContent=`Card ${i+1} / ${rows.length}`;await fn(await card(rows[i]),i);await new Promise(r=>setTimeout(r));}await done();}
  catch(e){console.error(e);toast('Cards nahi ban paye','error');}
  finally{b.disabled=false;preview();}
}
$('scPdf').onclick=()=>{
  const v=$('scLay').value==='v', w=v?53.98:85.6, h=v?85.6:53.98, cols=v?3:2, per=v?9:10, pdf=new jsPDF('p','mm','a4');
  const x0=(210-cols*w-(cols-1)*4)/2;
  each('scPdf',(c,i)=>{if(i&&i%per===0)pdf.addPage();const n=i%per,x=x0+(n%cols)*(w+4),y=8+Math.floor(n/cols)*(h+3);
    pdf.addImage(c.toDataURL('image/jpeg',0.92),'JPEG',x,y,w,h);pdf.setDrawColor(150);pdf.rect(x,y,w,h);},()=>pdf.save('school_id_cards.pdf'));
};
$('scZip').onclick=()=>{const z=new JSZip();
  each('scZip',async(c,i)=>z.file(`${i+1}_${String(rows[i]['Admission No']).replace(/[^\w-]/g,'_')}.png`,await canvasToBlob(c,'image/png')),async()=>downloadBlob(await z.generateAsync({type:'blob'}),'school_id_cards.zip'));
};
})();
