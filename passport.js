/* Passport Photo Pro: auto crop, background, one-click print sheet. */
(function(){
const $=id=>document.getElementById(id);
const SIZES={'Passport 35×45 mm':[35,45],'PAN form 25×35 mm':[25,35],'Stamp 20×25 mm':[20,25],'Visa 51×51 mm':[51,51]};
const px=mm=>Math.round(mm/25.4*300);
let src=null, cut=null, photo=document.createElement('canvas'), sheet=null;
const btn=(id,t,c='marigold',extra='')=>`<button type="button" class="btn btn-${c} btn-sm me-2 mb-2" id="${id}" ${extra}>${t}</button>`;
const range=(id,t,a,b,v)=>`<label class="form-label">${t}</label><input type="range" class="form-range" id="${id}" min="${a}" max="${b}" value="${v}">`;
const side=$('sidebar');
side.insertAdjacentHTML('beforeend','<div class="nav-tool" data-tool="passpro"><i class="bi bi-person-square"></i> Passport Photo Pro</div>');
side.lastElementChild.onclick=()=>goToTool('passpro');
document.querySelector('.content').insertAdjacentHTML('beforeend',`<section class="tool-section" id="tool-passpro"><div class="tool-header"><h2>Passport Photo Pro</h2></div><div class="panel">
${btn('ppCam','Camera')}${btn('ppFileBtn','File / Gallery','teal')}
<input type="file" id="ppFile" accept="image/*" hidden><input type="file" id="ppCamIn" accept="image/*" capture="environment" hidden>
<label class="form-label d-block">Size</label><select class="form-select mb-2" id="ppSize">${Object.keys(SIZES).map(k=>`<option>${k}</option>`).join('')}</select>
<label class="form-label">Background</label><select class="form-select mb-2" id="ppBg"><option value="#ffffff">Safed</option><option value="#9cc9f5">Halka neela</option><option value="#1d4ed8">Neela</option><option value="#c81e1e">Laal</option></select>
${btn('ppAuto','Auto: background badlo + chehra set karo')}<div id="ppStat" class="small-note mb-2"></div>
${range('ppZoom','Zoom',50,250,100)}${range('ppX','Daayein / Baayein',-100,100,0)}${range('ppY','Upar / Neeche',-100,100,0)}${btn('ppEnh','Auto Enhance')}${btn('ppEnhOff','Asli rang','teal')}
${range('ppBright','Roshni',60,160,100)}${range('ppCon','Contrast',60,160,100)}${range('ppSat','Rang',0,180,100)}${range('ppWarm','Garam / Thanda',-40,40,0)}${range('ppSharp','Saaf (sharp)',0,100,0)}
<canvas id="ppPrev" style="width:160px;border:1px solid var(--line)" width="0" height="0"></canvas>
<label class="form-label d-block mt-2">Kaagaz</label><select class="form-select mb-2" id="ppPaper"><option value="a4">A4</option><option value="4x6">4 × 6 inch photo paper</option></select>
<div>${[4,6,8,12,16,30,0].map(n=>btn('',n?n+' Photo':'Poora page','teal',`data-n="${n}"`)).join('')}</div>
<canvas id="ppSheet" style="max-width:100%;max-height:420px;border:1px solid var(--line)" width="0" height="0"></canvas><br>${btn('ppPrint','Print')}${btn('ppPdf','PDF download')}${btn('ppOne','1 photo JPG','teal')}</div></section>`);

/* crop box: AI cutout ho to sir ke hisab se, warna beech se */
let base=null;
function draw(){
  sheet=null; $('ppSheet').width=0; if(!src) return;
  const [mw,mh]=SIZES[$('ppSize').value], W=px(mw), H=px(mh), im=cut||src;
  photo.width=W; photo.height=H;
  const g=photo.getContext('2d'); g.fillStyle=$('ppBg').value; g.fillRect(0,0,W,H);
  let k=Math.max(W/im.width,H/im.height), cx=im.width/2, top=(im.height-H/k)/2;
  if(cut&&base){ k=H*0.62/(base.headW*1.3); cx=base.cx; top=base.top-H*0.1/k; }
  const z=$('ppZoom').value/100, mid=top+H/k/2; k*=z;
  const layer=document.createElement('canvas'); layer.width=W; layer.height=H;
  const l=layer.getContext('2d'); l.imageSmoothingQuality='high';
  l.drawImage(im, W/2-cx*k+W*$('ppX').value/200, H/2-mid*k+H*$('ppY').value/200, im.width*k, im.height*k);
  enhance(l,W,H); g.drawImage(layer,0,0);
  const p=$('ppPrev'); p.width=W; p.height=H; p.getContext('2d').drawImage(photo,0,0);
}
/* auto: rang santulan, andhera/feeka theek */
let auto=false;
function enhance(l,W,H){
  const img=l.getImageData(0,0,W,H), d=img.data;
  let lo=[0,0,0], mul=[1,1,1], gam=1;
  if(auto){
    const hist=new Array(256).fill(0), avg=[0,0,0]; let n=0;
    for(let i=0;i<d.length;i+=16){ if(d[i+3]<200) continue; hist[(d[i]*3+d[i+1]*6+d[i+2])/10|0]++; avg[0]+=d[i]; avg[1]+=d[i+1]; avg[2]+=d[i+2]; n++; }
    if(n){
      const at=q=>{let c=0;for(let v=0;v<256;v++){c+=hist[v];if(c>=n*q)return v;}return 255;};
      const black=Math.min(at(0.01),60), white=Math.max(at(0.99),180), gray=(avg[0]+avg[1]+avg[2])/3;
      for(let c=0;c<3;c++){ lo[c]=black; mul[c]=255/(white-black)*Math.max(0.92,Math.min(1.08,1+(gray/(avg[c]||1)-1)*0.4)); }
      const med=Math.max(0.05,Math.min(0.95,(at(0.5)-black)/(white-black)));
      gam=Math.max(0.7,Math.min(1.1,Math.log(0.5)/Math.log(med)));
    }
  }
  const br=$('ppBright').value/100, con=$('ppCon').value/100, sat=$('ppSat').value/100, warm=+$('ppWarm').value;
  const lut=[0,1,2].map(c=>Uint8ClampedArray.from({length:256},(_,v)=>{
    let x=Math.pow(Math.max(0,Math.min(1,(v-lo[c])*mul[c]/255)),gam)*255*br;
    return (x-128)*con+128+(c===0?warm:c===2?-warm:0);
  }));
  for(let i=0;i<d.length;i+=4){
    const r=lut[0][d[i]], g=lut[1][d[i+1]], b=lut[2][d[i+2]], y=r*.3+g*.59+b*.11;
    d[i]=y+(r-y)*sat; d[i+1]=y+(g-y)*sat; d[i+2]=y+(b-y)*sat;
  }
  const amt=$('ppSharp').value/100;
  if(amt){
    const o=d.slice(), R=W*4;
    for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const i=y*R+x*4; if(o[i+3]<255) continue;
      for(let c=0;c<3;c++){ const j=i+c; d[j]=o[j]+amt*(4*o[j]-o[j-4]-o[j+4]-o[j-R]-o[j+R]); } }
  }
  l.putImageData(img,0,0);
}
function resetLook(on){ auto=on; $('ppBright').value=$('ppCon').value=$('ppSat').value=100; $('ppWarm').value=0; $('ppSharp').value=on?30:0; draw(); }
$('ppEnh').onclick=()=>src?resetLook(true):toast('Pehle photo daalein','error');
$('ppEnhOff').onclick=()=>resetLook(false);
function findHead(c){
  const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data;
  let top=-1,max=0,sum=0,n=0;
  for(let y=0;y<H;y+=2){
    let a=W,b=-1; for(let x=0;x<W;x+=2) if(d[(y*W+x)*4+3]>128){ a=Math.min(a,x); b=x; }
    const w=b-a; if(w<W*0.03) continue;
    if(top<0) top=y;
    if(max && (w>max*1.35 && y-top>max*0.8 || y-top>max*1.2)) break; // kandhe shuru
    max=Math.max(max,w); sum+=(a+b)/2; n++;
  }
  return top<0?null:{top,headW:max,cx:sum/n};
}
async function load(file){
  if(!file) return;
  try{
    const im=await loadImage(await fileToDataURL(file)), k=Math.min(1,1800/Math.max(im.width,im.height));
    src=document.createElement('canvas'); src.width=im.width*k; src.height=im.height*k; src.getContext('2d').drawImage(im,0,0,src.width,src.height);
    cut=base=null; ['ppX','ppY'].forEach(i=>$(i).value=0); $('ppZoom').value=100; resetLook(false);
  }catch{ toast('Photo nahi khuli','error'); }
}
$('ppCam').onclick=()=>$('ppCamIn').click(); $('ppFileBtn').onclick=()=>$('ppFile').click();
for(const id of ['ppFile','ppCamIn']) $(id).onchange=e=>{load(e.target.files[0]); e.target.value='';};
$('ppAuto').onclick=async()=>{
  if(!src) return toast('Pehle photo daalein','error');
  if(!window.CSCRemoveBackground) return toast('AI abhi load ho raha hai, internet check karein','info');
  const b=$('ppAuto'), input=src; b.disabled=true; $('ppStat').textContent='AI kaam kar raha hai… pehli baar model download hoga';
  try{
    const out=await window.CSCRemoveBackground(await canvasToBlob(input,'image/png'),{model:'isnet_fp16'});
    const url=URL.createObjectURL(out), im=await loadImage(url); URL.revokeObjectURL(url);
    if(input!==src) return;
    cut=document.createElement('canvas'); cut.width=im.width; cut.height=im.height; cut.getContext('2d').drawImage(im,0,0);
    base=findHead(cut); draw(); $('ppStat').textContent='Ho gaya. Zaroorat ho to neeche se set karein.';
  }catch(e){ console.error(e); $('ppStat').textContent='AI nahi chala. Zoom se khud set karein.'; }
  finally{ b.disabled=false; }
};
['ppSize','ppBg','ppZoom','ppX','ppY','ppBright','ppCon','ppSat','ppWarm','ppSharp'].forEach(i=>$(i).oninput=draw);
$('ppPaper').onchange=()=>{sheet=null;$('ppSheet').width=0;};

const paper=()=>$('ppPaper').value==='a4'?[210,297]:[152.4,101.6];
document.querySelectorAll('#tool-passpro [data-n]').forEach(b=>b.onclick=()=>{
  if(!src) return toast('Pehle photo daalein','error');
  const [mw,mh]=SIZES[$('ppSize').value], [PW,PH]=paper(), gap=2, m=4;
  const cols=Math.floor((PW-2*m+gap)/(mw+gap)), rows=Math.floor((PH-2*m+gap)/(mh+gap)), most=cols*rows;
  const want=+b.dataset.n||most, n=Math.min(want,most);
  if(want>most) toast(`Is kaagaz par ${most} photo hi aati hain`,'info');
  sheet=$('ppSheet'); sheet.width=px(PW); sheet.height=px(PH);
  const g=sheet.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,sheet.width,sheet.height); g.strokeStyle='#999'; g.lineWidth=2;
  const x0=(PW-cols*(mw+gap)+gap)/2;
  for(let i=0;i<n;i++){ const x=px(x0+(i%cols)*(mw+gap)), y=px(m+Math.floor(i/cols)*(mh+gap)); g.drawImage(photo,x,y); g.strokeRect(x,y,photo.width,photo.height); }
});
const need=()=>sheet||(toast('Pehle photo ki ginti chunein','error'),null);
$('ppPrint').onclick=()=>{ if(!need()) return; const [w,h]=paper();
  printDoc(`<img src="${sheet.toDataURL('image/jpeg',0.95)}" style="width:${w}mm;height:${h-0.6}mm;display:block">`,`size:${w}mm ${h}mm;margin:0`); };
$('ppPdf').onclick=()=>{ if(!need()) return; const [w,h]=paper(), pdf=new jsPDF(w>h?'l':'p','mm',[w,h]);
  pdf.addImage(sheet.toDataURL('image/jpeg',0.95),'JPEG',0,0,w,h); pdf.save('passport_sheet.pdf'); };
$('ppOne').onclick=()=>src?downloadDataUrl(photo.toDataURL('image/jpeg',0.95),'photo.jpg'):toast('Pehle photo daalein','error');
})();
