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
<b>1. Send the blank Excel to the school</b><br>${btn('scTpl','Download blank Excel','teal')}<br>
<b>2. School details</b>${inp('scName','School name')}${inp('scAddr','Address / Phone')}${inp('scSession','Session','text','value="2026-27"')}${inp('scColor','Rang','color','value="#1d4ed8"')}${inp('scLogo','Logo','file','accept="image/*"')}${inp('scSign','Principal sign','file','accept="image/*"')}
<label class="form-label">Design (12)</label><select class="form-select mb-2" id="scDes">${['Classic','Curve','Slant','Side Stripe','Frame','Double Border','Gradient','Dark','Soft Tint','Wave','Corner','Minimal'].map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select><label class="form-label">Card</label><select class="form-select mb-2" id="scLay"><option value="v">Portrait (54 × 85.6 mm)</option><option value="h">Landscape (85.6 × 54 mm)</option></select>
<b>3. Filled Excel and photos</b>${inp('scXls','Excel file','file','accept=".xlsx,.xls,.csv"')}${inp('scPhotos','Photos (select all, or a ZIP). Name each photo by Admission No, e.g. 101.jpg','file','multiple accept="image/*,.zip"')}
<b>Edit or add a student</b><select class="form-select mb-2" id="scPick"></select><div>${HEAD.map((h,i)=>inp('sf'+i,h)).join('')}${inp('sfPhoto','Photo','file','accept="image/*"')}</div>${btn('scNew','Add student','teal')}
<div id="scStat" class="fw-bold mb-2"></div><canvas id="scPrev" style="max-width:260px;border:1px solid var(--line)" width="0" height="0"></canvas><br>
${btn('scPdf','Sabhi cards PDF (A4)')}${btn('scZip','PNG ZIP','teal')}${btn('scOut','Data Excel export','teal')}</div></section>`);

function xlsxLib(){
  if(window.XLSX) return Promise.resolve();
  return new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Excel library could not load, check the internet'));};document.head.appendChild(s);});
}
async function writeXlsx(data,name){
  try{await xlsxLib();const ws=XLSX.utils.aoa_to_sheet([HEAD,...data]);ws['!cols']=HEAD.map(()=>({wch:18}));
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Students');XLSX.writeFile(wb,name);}catch(e){toast(e.message,'error');}
}
$('scTpl').onclick=()=>writeXlsx([],'student_data_format.xlsx');
$('scOut').onclick=()=>rows.length?writeXlsx(rows.map(r=>HEAD.map(h=>r[h])),'students.xlsx'):toast('Import the Excel file first','error');
const key=v=>String(v).trim().toLowerCase();
const photoOf=r=>photos[key(r['Admission No'])];

const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
const P=(g,c,p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();};
const band=(g,c,W,H)=>{R(g,c,0,0,W,150);R(g,c,0,H-36,W,36);};
const D=[
['Classic',band],
['Curve',(g,c,W,H)=>{R(g,c,0,0,W,125);g.beginPath();g.ellipse(W/2,125,W/2,32,0,0,Math.PI);g.fill();R(g,c,0,H-24,W,24);},'#fff','#fff','#111','round'],
['Slant',(g,c,W,H)=>{P(g,c,[[0,0],[W,0],[W,130],[0,165]]);P(g,c,[[0,H],[W,H],[W,H-55],[0,H-20]]);}],
['Side Stripe',(g,c,W,H)=>{R(g,c,0,0,W,150);R(g,c,0,0,20,H);}],
['Frame',(g,c,W,H)=>{g.strokeStyle=c;g.lineWidth=16;g.strokeRect(8,8,W-16,H-16);R(g,c,0,0,W,150);}],
['Double Border',(g,c,W,H)=>{g.strokeStyle=c;g.lineWidth=6;g.strokeRect(6,6,W-12,H-12);g.lineWidth=2;g.strokeRect(18,18,W-36,H-36);R(g,c,28,148,W-56,4);},'#111'],
['Gradient',(g,c,W,H)=>{const a=g.createLinearGradient(0,0,W,150);a.addColorStop(0,'#111827');a.addColorStop(1,c);band(g,a,W,H);},'#fff','#fff','#111','round'],
['Dark',(g,c,W,H)=>{band(g,c,W,H);},'#fff','#111827','#f9fafb'],
['Soft Tint',(g,c,W,H)=>{R(g,c,0,0,W,150);},'#fff','#eef2ff','#111','oval'],
['Wave',(g,c,W,H)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,120);g.bezierCurveTo(W*.65,190,W*.35,100,0,165);g.fill();R(g,c,0,H-30,W,30);},'#fff','#fff','#111','oval'],
['Corner',(g,c,W,H)=>{R(g,c,0,0,W,150);P(g,c,[[W,H],[W-190,H],[W,H-190]]);P(g,c,[[0,H],[90,H],[0,H-90]]);}],
['Minimal',(g,c,W,H)=>{R(g,c,0,0,W,14);R(g,c,40,150,W-80,3);},'#111','#fff','#111','round']];
function fit(g,img,x,y,w,h){const k=Math.max(w/img.width,h/img.height),sw=w/k,sh=h/k;g.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h);}
async function card(r){
  const v=$('scLay').value==='v', W=v?638:1011, H=v?1011:638, c=document.createElement('canvas'); c.width=W;c.height=H;
  const g=c.getContext('2d'), col=$('scColor').value;
  const [,deco,hc='#fff',bg='#fff',ink='#111',shape]=D[+$('scDes').value];
  const text=(t,x,y,size,max,color=ink,bold=true)=>{g.fillStyle=color;g.font=`${bold?'bold ':''}${size}px sans-serif`;g.fillText(t,x,y,max);};
  R(g,bg,0,0,W,H);g.fillStyle=col;deco(g,col,W,H);
  if(logo){g.fillStyle='#fff';g.fillRect(18,25,100,100);g.drawImage(logo,23,30,90,90);}
  g.textAlign='center';const cx=logo?(W+118)/2:W/2, mw=W-(logo?150:40);
  text($('scName').value||'School Name',cx,68,40,mw,hc);text($('scAddr').value,cx,105,23,mw,hc,false);text('Session '+$('scSession').value,cx,136,22,mw,hc,false);
  const ph=photoOf(r), px=v?199:35, py=v?170:185, pw=240, phh=300;
  g.save();g.beginPath();if(shape==='oval')g.ellipse(px+pw/2,py+phh/2,pw/2,phh/2,0,0,7);else if(shape==='round'&&g.roundRect)g.roundRect(px,py,pw,phh,30);else g.rect(px,py,pw,phh);
  g.save();g.clip();
  if(ph){const im=await loadImage(ph);fit(g,im,px,py,pw,phh);}else{text('PHOTO',px+120,py+155,30,pw,'#999');}
  g.restore();g.strokeStyle=col;g.lineWidth=5;g.stroke();g.restore();
  const info=[['Adm No',r['Admission No']],['Father',r['Father Name']],['Class',[r.Class,r.Section].filter(Boolean).join(' - ')],['Roll No',r['Roll No']],['DOB',r['DOB (dd-mm-yyyy)']],['Blood',r['Blood Group']],['Mobile',r.Mobile],['Address',r.Address]].filter(a=>a[1]);
  let y=v?525:250; const x=v?35:305;
  text(r['Student Name'],v?W/2:(305+W)/2,v?515:210,38,v?W-50:W-330,bg==='#111827'?'#fff':col);
  if(v)y=558; g.textAlign='left';
  for(const [k,val] of info){text(k+':',x,y,26,140,bg==='#111827'?'#9ca3af':'#555');text(val,x+145,y,26,W-x-165);y+=v?43:40;}
  if(sign){R(g,'#fff',W-210,H-118,170,55);g.drawImage(sign,W-210,H-118,170,55);} g.textAlign='center';text('Principal',W-125,H-43,20,170);
  return c;
}
let previewNo=0, cur=0;
const SAMPLE=Object.fromEntries(HEAD.map((h,i)=>[h,['101','Student Name','Father Name','5','A','12','01-01-2015','B+','9800000000','Hathras'][i]]));
function form(){
  $('scPick').innerHTML=rows.map((r,i)=>`<option value="${i}">${String(r['Student Name']||'New student').replace(/</g,'&lt;')}</option>`).join('');
  $('scPick').value=cur; HEAD.forEach((h,i)=>$('sf'+i).value=rows[cur]?.[h]||'');
}
async function preview(){
  const no=++previewNo, missing=rows.filter(r=>!photoOf(r)).length;
  $('scStat').textContent=rows.length?`${rows.length} students, ${missing} without photo`:'Sample preview';
  try{const c=await card(rows[cur]||SAMPLE); if(no!==previewNo)return; const p=$('scPrev');p.width=c.width;p.height=c.height;p.getContext('2d').drawImage(c,0,0);}catch(e){console.warn(e);toast('Could not open photo or logo','error');}
}
$('scPick').onchange=e=>{cur=+e.target.value;form();preview();};
$('scNew').onclick=()=>{rows.push(Object.fromEntries(HEAD.map(h=>[h,''])));cur=rows.length-1;rows[cur]['Admission No']='N'+rows.length;form();preview();};
HEAD.forEach((h,i)=>$('sf'+i).oninput=e=>{if(!rows[cur])return toast('Tap Add student first','info');const old=photoOf(rows[cur]);rows[cur][h]=e.target.value;if(h==='Admission No'&&old)photos[key(e.target.value)]=old;preview();});
$('sfPhoto').onchange=async e=>{const f=e.target.files[0];if(!f||!rows[cur])return toast('Tap Add student first','info');photos[key(rows[cur]['Admission No'])]=await fileToDataURL(f);e.target.value='';preview();};
$('scXls').onchange=async e=>{
  const f=e.target.files[0]; if(!f)return;
  try{await xlsxLib();
    const wb=XLSX.read(await f.arrayBuffer(),{type:'array',codepage:65001});
    const data=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:'',raw:false,dateNF:'dd-mm-yyyy'});
    if(!data.length||!('Student Name' in data[0])) throw new Error('Wrong format. Keep the blank Excel columns.');
    rows=data.filter(r=>String(r['Student Name']).trim()); cur=0; form(); preview();
  }catch(err){toast(err.message,'error');} finally{e.target.value='';}
};
$('scPhotos').onchange=async e=>{
  const add=async(name,blob)=>{if(/\.(jpe?g|png|webp)$/i.test(name))photos[key(name.split('/').pop().replace(/\.[^.]+$/,''))]=await fileToDataURL(blob);};
  try{for(const f of e.target.files){
    if(/\.zip$/i.test(f.name)){const z=await JSZip.loadAsync(f);for(const n in z.files)if(!z.files[n].dir)await add(n,await z.files[n].async('blob'));}
    else await add(f.name,f);
  }}catch{toast('Could not open photos / ZIP','error');}
  e.target.value=''; preview();
};
for(const [id,set] of [['scLogo',i=>logo=i],['scSign',i=>sign=i]]) $(id).onchange=async e=>{const f=e.target.files[0];set(f?await loadImage(await fileToDataURL(f)):null);preview();};
['scDes','scName','scAddr','scSession','scColor','scLay'].forEach(id=>$(id).oninput=preview);

async function each(button,fn,done){
  if(!rows.length)return toast('Import the Excel file first','error');
  const b=$(button);b.disabled=true;
  try{for(let i=0;i<rows.length;i++){$('scStat').textContent=`Card ${i+1} / ${rows.length}`;await fn(await card(rows[i]),i);await new Promise(r=>setTimeout(r));}await done();}
  catch(e){console.error(e);toast('Could not create cards','error');}
  finally{b.disabled=false;preview();}
}
$('scPdf').onclick=()=>{
  const v=$('scLay').value==='v', w=v?53.98:85.6, h=v?85.6:53.98, cols=v?3:2, per=v?9:10, pdf=new jsPDF('p','mm','a4');
  const x0=(210-cols*w-(cols-1)*4)/2;
  each('scPdf',(c,i)=>{if(i&&i%per===0)pdf.addPage();const n=i%per,x=x0+(n%cols)*(w+4),y=8+Math.floor(n/cols)*(h+3);
    pdf.addImage(c.toDataURL('image/jpeg',0.92),'JPEG',x,y,w,h);pdf.setDrawColor(150);pdf.rect(x,y,w,h);},()=>pdf.save('school_id_cards.pdf'));
};
preview();
$('scZip').onclick=()=>{const z=new JSZip();
  each('scZip',async(c,i)=>z.file(`${i+1}_${String(rows[i]['Admission No']).replace(/[^\w-]/g,'_')}.png`,await canvasToBlob(c,'image/png')),async()=>downloadBlob(await z.generateAsync({type:'blob'}),'school_id_cards.zip'));
};
})();
