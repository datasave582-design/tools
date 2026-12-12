/* Jan Seva Dukaan tools. Data stays in this browser (localStorage). */
(function(){
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{toast('Storage is full','error')}};
const today=()=>new Date().toLocaleDateString('en-CA');
const inp=(id,label,type='text',extra='')=>`<label class="form-label">${label}</label><input type="${type}" class="form-control mb-2" id="${id}" ${extra}>`;
const area=(id,label,rows)=>`<label class="form-label">${label}</label><textarea class="form-control mb-2" id="${id}" rows="${rows}"></textarea>`;
const btn=(id,t)=>`<button type="button" class="btn btn-marigold btn-sm me-2 mb-2" id="${id}">${t}</button>`;
const side=document.getElementById('sidebar');
side.insertAdjacentHTML('beforeend','<div class="nav-group-label">Shop Tools</div>');
function tool(key,icon,title,body){
  side.insertAdjacentHTML('beforeend',`<div class="nav-tool" data-tool="${key}"><i class="bi ${icon}"></i> ${title}</div>`);
  side.lastElementChild.onclick=()=>goToTool(key);
  document.querySelector('.content').insertAdjacentHTML('beforeend',`<section class="tool-section" id="tool-${key}"><div class="tool-header"><h2><i class="bi ${icon}"></i> ${title}</h2></div><div class="panel">${body}</div></section>`);
}
const shop=()=>load('csc_shop',{name:'Jan Seva Kendra',phone:'',addr:''});

tool('bill','bi-receipt','Bill / Receipt',inp('bCust','Customer name')+area('bItems','Services and rates (one per line: PAN Card, 200)',4)+btn('bPrint','Print receipt and add to ledger'));
tool('khata','bi-journal-text','Ledger',inp('kWork','Work / name')+inp('kAmt','Amount ₹','number','min="0"')+'<select class="form-select mb-2" id="kType"><option value="in">Income</option><option value="out">Expense</option><option value="udhaar">Credit</option></select>'+btn('kAdd','Add')+btn('kCsv','Excel (CSV)')+'<div id="kSum" class="fw-bold my-2"></div><div id="kList" style="overflow:auto"></div>');
function khata(){
  const all=load('csc_khata',[]), t=all.filter(e=>e.date===today()), sum=(a,k)=>a.filter(e=>e.type===k).reduce((n,e)=>n+e.amt,0);
  $('kSum').textContent=`Today: Income ₹${sum(t,'in')} | Expense ₹${sum(t,'out')} | Total credit ₹${sum(all,'udhaar')}`;
  $('kList').innerHTML='<table class="table table-sm">'+all.map((e,i)=>`<tr><td>${e.date}</td><td>${esc(e.work)}</td><td>${e.type}</td><td>₹${e.amt}</td><td>${e.type==='udhaar'?`<button class="btn btn-sm btn-teal" data-paid="${i}">Received</button> `:''}<button class="btn btn-sm btn-outline-soft" data-del="${i}">✕</button></td></tr>`).reverse().join('')+'</table>';
}
function add(work,amt,type){const a=load('csc_khata',[]);a.push({date:today(),work,amt,type});save('csc_khata',a);khata();}
$('kAdd').onclick=()=>{const w=$('kWork').value.trim(),a=+$('kAmt').value;if(!w||!(a>0))return toast('Enter name and amount','error');add(w,a,$('kType').value);$('kWork').value=$('kAmt').value='';};
$('kList').onclick=e=>{const d=e.target.dataset,a=load('csc_khata',[]);
  if(d.paid!==undefined){a[d.paid].type='in';a[d.paid].date=today();}
  else if(d.del!==undefined){if(e.target.textContent!=='Confirm?'){e.target.textContent='Confirm?';return;}a.splice(d.del,1);}
  else return; save('csc_khata',a);khata();};
$('kCsv').onclick=()=>{const q=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  downloadBlob(new Blob(['\ufeffDate,Kaam,Type,Rakam\n'+load('csc_khata',[]).map(e=>[e.date,e.work,e.type,e.amt].map(q).join(',')).join('\n')],{type:'text/csv'}),'khata_'+today()+'.csv');};
$('bPrint').onclick=()=>{
  const items=$('bItems').value.split('\n').map(l=>{const m=l.match(/^(.+?)[,\s]+₹?(\d+(\.\d+)?)\s*$/);return m&&[m[1].trim(),+m[2]]}).filter(Boolean);
  if(!items.length)return toast('Write each line like: PAN Card, 200','error');
  const s=shop(),total=items.reduce((n,i)=>n+i[1],0),c=$('bCust').value.trim();
  printDoc(`<div style="max-width:120mm;margin:auto"><h2 style="text-align:center;margin:0">${esc(s.name)}</h2><p style="text-align:center">${esc(s.addr)} ${esc(s.phone)}</p><p>Customer: ${esc(c)}<br>Date: ${today()}</p><table>${items.map(i=>`<tr><td>${esc(i[0])}</td><td>₹${i[1]}</td></tr>`).join('')}<tr><th>Total</th><th>₹${total}</th></tr></table><p style="text-align:center">Thank you</p></div>`,'size:A4;margin:10mm');
  add('Bill: '+(c||'Customer'),total,'in');
};

tool('arzi','bi-envelope-paper','Application Letter',inp('aTo','To (designation and office)')+inp('aSub','Subject')+inp('aName','Applicant name')+inp('aAddr','Address')+inp('aMob','Mobile','tel')+area('aBody','Details',5)+btn('aPrint','Print A4'));
$('aPrint').onclick=()=>{const v=id=>esc($(id).value);printDoc(`<div style="font-size:14pt;line-height:1.7">To,<br>${v('aTo')}<br><br><b>Subject: ${v('aSub')}</b><br><br>Respected Sir/Madam,<p style="white-space:pre-wrap">${v('aBody')}</p>I kindly request you to take the necessary action.<br><br>Date: ${new Date().toLocaleDateString('en-IN')}<div style="text-align:right">Yours faithfully,<br><br>${v('aName')}<br>${v('aAddr')}<br>${v('aMob')}</div></div>`,'size:A4;margin:20mm');};

tool('sign','bi-pen','Signature Cleaner',inp('sFile','Signature photo','file','accept="image/*"')+inp('sDark','Halkapan','range','min="80" max="220" value="150"')+'<canvas id="sCan" style="max-width:100%;border:1px solid var(--line)" width="0" height="0"></canvas><br>'+btn('sSave','JPG download'));
let sImg;
function sign(){if(!sImg)return;const c=$('sCan'),k=Math.min(1,600/sImg.width);c.width=sImg.width*k;c.height=sImg.height*k;const x=c.getContext('2d');x.drawImage(sImg,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),p=d.data,t=+$('sDark').value;
  for(let i=0;i<p.length;i+=4){const v=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)<t?0:255;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255;}x.putImageData(d,0,0);}
$('sFile').onchange=async e=>{if(e.target.files[0]){sImg=await loadImage(await fileToDataURL(e.target.files[0]));sign();}};
$('sDark').oninput=sign;
$('sSave').onclick=()=>sImg?downloadDataUrl($('sCan').toDataURL('image/jpeg',.85),'signature.jpg'):toast('Choose a photo first','error');

tool('namephoto','bi-person-square','Name and Date on Photo',inp('nFile','Passport photo','file','accept="image/*"')+inp('nName','Naam')+inp('nDate','Date','date')+'<canvas id="nCan" width="413" height="531" style="max-width:200px;border:1px solid var(--line)"></canvas><br>'+btn('nSave','JPG download (3.5 × 4.5 cm)'));
let nImg;
function namePhoto(){const c=$('nCan'),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,413,531);if(nImg){const k=Math.max(413/nImg.width,441/nImg.height);x.save();x.beginPath();x.rect(0,0,413,441);x.clip();x.drawImage(nImg,(413-nImg.width*k)/2,(441-nImg.height*k)/2,nImg.width*k,nImg.height*k);x.restore();}
  x.fillStyle='#000';x.textAlign='center';x.font='bold 32px sans-serif';x.fillText($('nName').value.toUpperCase(),206,478,400);x.fillText($('nDate').value.split('-').reverse().join('-'),206,518);}
$('nFile').onchange=async e=>{if(e.target.files[0]){nImg=await loadImage(await fileToDataURL(e.target.files[0]));namePhoto();}};
$('nName').oninput=$('nDate').oninput=namePhoto;
$('nSave').onclick=()=>nImg?downloadDataUrl($('nCan').toDataURL('image/jpeg',.92),'photo_naam.jpg'):toast('Choose a photo first','error');

tool('age','bi-calendar-check','Age Calculator',inp('gDob','Janm tithi','date')+inp('gOn','Kis date tak','date',`value="${today()}"`)+'<div id="gOut" class="fw-bold"></div>');
$('gDob').oninput=$('gOn').oninput=()=>{const a=new Date($('gDob').value),b=new Date($('gOn').value);if(!(b>=a))return $('gOut').textContent='';
  let y=b.getUTCFullYear()-a.getUTCFullYear(),m=b.getUTCMonth()-a.getUTCMonth(),d=b.getUTCDate()-a.getUTCDate();
  if(d<0){m--;const prev=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),0)).getUTCDate();d=b.getUTCDate()+Math.max(0,prev-a.getUTCDate());}
  if(m<0){y--;m+=12;}$('gOut').textContent=`${y} years ${m} months ${d} days`;};

tool('shop','bi-shop','Shop Settings',inp('dName','Shop name')+inp('dPhone','Phone')+inp('dAddr','Pata')+btn('dSave','Save')+btn('dBackup','Backup')+inp('dRestore','Restore backup','file','accept=".json"'));
const s=shop();$('dName').value=s.name;$('dPhone').value=s.phone;$('dAddr').value=s.addr;
$('dSave').onclick=()=>{save('csc_shop',{name:$('dName').value,phone:$('dPhone').value,addr:$('dAddr').value});toast('Saved');};
$('dBackup').onclick=()=>downloadBlob(new Blob([JSON.stringify({shop:shop(),khata:load('csc_khata',[])})],{type:'application/json'}),'dukaan_backup_'+today()+'.json');
$('dRestore').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.khata))throw 0;save('csc_shop',j.shop);save('csc_khata',j.khata.map(r=>({date:String(r.date).replace(/[^\d-]/g,''),work:String(r.work),amt:+r.amt||0,type:['in','out','udhaar'].includes(r.type)?r.type:'in'})));khata();toast('Restored');}catch{toast('Invalid backup file','error')}};
khata();

/* Resume Studio: 18 templates, purana resume upload */
const two='main{display:grid;grid-template-columns:32% 1fr;gap:18px}', dark='header{background:$;color:#fff;padding:18px}';
const LAY={Classic:'header{text-align:center;border-bottom:3px solid $}h1{color:$}',
'Banner':dark+'h3{color:$}','Left Sidebar':two+'aside{background:$18;padding:10px}h1,h3{color:$}',
'Right Sidebar':'main{display:grid;grid-template-columns:1fr 32%;gap:18px}aside{order:2;border-left:3px solid $;padding-left:10px}h1,h3{color:$}',
'Lines':'h1{color:$;letter-spacing:2px}h3{border-bottom:2px solid $}','Boxed':'header{border:3px solid $;padding:12px}h3{background:$;color:#fff;padding:3px 8px}',
'Elegant':'body{font-family:Georgia,serif}header{text-align:center}h3{text-align:center;color:$;border-block:1px solid $}',
'Dark Sidebar':two+'aside{background:$;color:#fff;padding:12px;min-height:220mm}h1,section h3{color:$}',
'Top Stripe':'header{border-top:14px solid $;padding-top:10px}h3{color:$;text-transform:uppercase}',
'Left Bar':'body{border-left:10px solid $;padding-left:16px}h1,h3{color:$}',
'Timeline':'section h3{color:$}section p{border-left:3px solid $;padding-left:12px}',
'Compact':'body{font-size:11.5px;line-height:1.35}'+two+'h3{color:$;margin:8px 0 2px}p{margin:0}',
'Minimal':'body{font-family:Helvetica,Arial}h1{font-weight:300;font-size:34px}h3{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:$}',
'Double Line':'header{border-bottom:6px double $;text-align:right}h3{border-bottom:4px double $}',
'Centered':'body{text-align:center}h1{color:$}h3{color:$}h3:after{content:"";display:block;width:40px;margin:3px auto;border-bottom:3px solid $}',
'Soft Header':'header{background:$18;border-radius:18px;padding:18px}h1{color:$}h3{background:$18;border-radius:8px;padding:4px 10px}',
'Photo Left':'header img{float:left;margin-right:16px;border-radius:50%}header{border-bottom:3px solid $;padding-bottom:10px}h3{color:$}',
'Table Style':'section h3,aside h3{border:1px solid $;background:$18;padding:5px;margin-bottom:0}p{border:1px solid $;border-top:0;padding:8px;margin-top:0}'};
const COL='#1d4ed8';
const F=[['Name','Rahul Kumar'],['Job title','Computer Operator'],['Contact','98XXXXXXXX | rahul@example.com | Hathras, UP'],['Objective','To contribute to the organisation through honest, hard work.'],['Experience','Data Entry Operator, ABC Center (2024-2026)'],['Education','BA, 2024\n12th, UP Board, 2021'],['Skills','Hindi/English typing\nMS Office'],['Personal','Father’s name: \nDate of birth: '],['Other','']];
tool('resume30','bi-file-person','Resume Studio','<label class="form-label">Upload old resume (PDF, DOCX, TXT or photo)</label><input type="file" class="form-control mb-2" id="rOld" accept=".pdf,.docx,.txt,image/*"><select class="form-select mb-2" id="rTpl">'+Object.keys(LAY).map(l=>`<option>${l}</option>`).join('')+'</select>'+inp('rCol','Colour','color',`value="${COL}"`)+F.map((f,i)=>i<3?inp('r'+i,f[0]):area('r'+i,f[0],3)).join('')+inp('rPhoto','Photo (optional)','file','accept="image/*"')+'<div class="small-note mb-2">Tap the preview to edit text directly. Template and colour keep those edits; changing the form rebuilds it.</div><iframe id="rView" style="width:100%;height:520px;background:#fff;border:1px solid var(--line)"></iframe>'+btn('rPrint','Print / PDF save'));
let rImg='';
const css=()=>'*{-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{size:A4;margin:12mm}body{font-family:Arial,sans-serif;background:#fff;color:#111;font-size:13px;line-height:1.5}h1{margin:0}img{width:90px;height:115px;object-fit:cover;float:right}header{overflow:hidden}'+LAY[$('rTpl').value].replaceAll('$',$('rCol').value);
function resume(){
  const v=i=>esc($('r'+i).value).replace(/\n/g,'<br>'),sec=i=>v(i)?`<h3>${F[i][0]}</h3><p>${v(i)}</p>`:'';
  $('rView').srcdoc=`<meta charset="utf-8"><style id="css">${css()}</style><body contenteditable><header>${rImg?`<img src="${rImg}">`:''}<h1>${v(0)}</h1><div>${v(1)}</div><div>${v(2)}</div></header><main><aside>${sec(6)}${sec(7)}</aside><section>${sec(3)}${sec(4)}${sec(5)}${sec(8)}</section></main></body>`;
}
F.forEach((f,i)=>{$('r'+i).value=f[1];$('r'+i).oninput=resume;});
$('rTpl').onchange=$('rCol').oninput=()=>{const el=$('rView').contentDocument.getElementById('css');if(el)el.textContent=css();};
$('rPhoto').onchange=async e=>{if(e.target.files[0]){rImg=await fileToDataURL(e.target.files[0]);resume();}};
const addScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});
async function readOld(f){
  if(/\.txt$/i.test(f.name)) return f.text();
  if(/\.docx$/i.test(f.name)){if(!window.mammoth)await addScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js');return (await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value;}
  if(/\.pdf$/i.test(f.name)){const d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;let t='';for(let p=1;p<=d.numPages;p++)t+=(await (await d.getPage(p)).getTextContent()).items.map(i=>i.str+(i.hasEOL?'\n':' ')).join('')+'\n';return t;}
  return (await Tesseract.recognize(f,'eng+hin')).data.text;
}
const HEADS=[[3,/^(career )?(objective|summary|profile)|^उद्देश्य/i],[4,/^(work |professional )?(experience|employment)|^अनुभव/i],[5,/^(education|qualification|academic)|^(शिक्षा|योग्यता)/i],[6,/^(technical |key |computer )?skills?|^कौशल/i],[7,/^personal|^व्यक्तिगत/i],[8,/^(hobbies|declaration|projects?|achievements|certificat|languages)/i]];
$('rOld').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;toast('Reading resume...','info');
  try{
    const lines=(await readOld(f)).split('\n').map(l=>l.trim()).filter(Boolean);
    if(!lines.length)return toast('No text found. Upload a clear photo of the resume instead.','error');
    const out=F.map(()=>[]);let cur=-1;
    for(const l of lines){
      const h=l.length<45&&HEADS.find(x=>x[1].test(l));
      if(h){cur=h[0];const rest=l.split(/:(.+)/)[1];if(cur===8)out[8].push(l);else if(rest)out[cur].push(rest.trim());continue;}
      if(cur<0&&/^(resume|curriculum vitae|bio[- ]?data|cv)$/i.test(l))continue;
      if(cur<0&&!out[0].length)out[0].push(l);
      else if(cur<0&&/@|\d{5}/.test(l))out[2].push(l);
      else out[cur<0?8:cur].push(l);
    }
    out.forEach((a,i)=>$('r'+i).value=a.join(i===2?' | ':'\n'));resume();toast('Loaded. Check each box and correct it.');
  }catch(x){console.warn(x);toast('Could not read this file','error');}
  e.target.value='';
};
$('rPrint').onclick=()=>{const w=$('rView').contentWindow;w.focus();w.print();};
resume();

tool('links','bi-link-45deg','Government Website Links','<div class="row g-2">'+[
['Aadhaar','myaadhaar.uidai.gov.in'],['PAN / Income Tax','www.incometax.gov.in'],['Voter Services','voters.eci.gov.in'],['Ayushman Card','beneficiary.nha.gov.in'],['UP e-District (Aay, Jati, Niwas)','edistrict.up.gov.in'],['UP Ration Card','fcs.up.gov.in/FoodPortal.aspx'],['UP Bhulekh (Khatauni)','upbhulekh.gov.in'],['UP Scholarship','scholarship.up.gov.in'],['UP Pension','sspy-up.gov.in'],['PM Kisan','pmkisan.gov.in'],['e-Shram','eshram.gov.in'],['EPFO','www.epfindia.gov.in'],['Passport','www.passportindia.gov.in'],['Parivahan / DL','parivahan.gov.in'],['DigiLocker','www.digilocker.gov.in'],['UMANG','web.umang.gov.in'],['Jansunwai (Complaints)','jansunwai.up.nic.in'],['Railway Ticket','www.irctc.co.in'],['Government Scheme Search','www.myscheme.gov.in'],['CSC Digital Seva','digitalseva.csc.gov.in']
].map(([n,u])=>`<div class="col-sm-6"><a class="btn btn-outline-soft w-100 text-start" target="_blank" rel="noopener" href="https://${u}">${n}<br><small>${u}</small></a></div>`).join('')+'</div>');

/* Top job navbar + admin-updated job list */
const PORTALS=[['SSC','ssc.gov.in'],['UPSSSC','upsssc.gov.in'],['UP Police','uppbpb.gov.in'],['Railway','www.rrbapply.gov.in'],['Bank IBPS','www.ibps.in'],['UPSC','upsconline.nic.in'],['UPPSC','uppsc.up.nic.in'],['Post GDS','indiapostgdsonline.gov.in'],['Army','joinindianarmy.nic.in'],['Sewayojan','sewayojan.up.nic.in']];
const link=(t,u)=>`<a class="btn btn-sm btn-outline-soft" style="white-space:nowrap" target="_blank" rel="noopener" href="${esc(u)}">${esc(t)}</a>`;
tool('jobs','bi-briefcase','New Vacancies / Apply','<div id="jobList">No new vacancies added yet. Check the portals above.</div>');
document.querySelector('.topbar').insertAdjacentHTML('afterend',`<nav aria-label="Job links" style="display:flex;gap:6px;overflow-x:auto;padding:8px 12px;border-bottom:1px solid var(--line)"><button type="button" class="btn btn-sm btn-marigold" style="white-space:nowrap" id="navJobs">New Vacancies</button>${PORTALS.map(p=>link(p[0],'https://'+p[1])).join('')}</nav>`);
$('navJobs').onclick=()=>goToTool('jobs');
function showJobs(data){
  const list=Object.values(data||{}).filter(j=>j&&/^https:\/\//.test(j.url)&&(!j.last||j.last>=today())).sort((a,b)=>b.added-a.added);
  $('navJobs').textContent=`New Vacancies (${list.length})`;
  $('jobList').innerHTML=list.map(j=>`<div class="d-flex justify-content-between align-items-center gap-2 border-bottom py-2"><div><b>${esc(j.title)}</b><br><small>Last date: ${j.last?esc(j.last.split('-').reverse().join('-')):'see website'}</small></div>${link('Apply',j.url)}</div>`).join('')||'No new vacancies right now.';
}
showJobs(load('csc_jobs',{}));
/* Firebase bachat: din me ek baar list lao, baaki phone/PC me saved copy */
let offTimer;
async function fetchJobs(force){
  if(!force && load('csc_jobs_day','')===today()) return;
  try{
    if(!firebase.auth().currentUser){ if(force) toast('The list appears after license login','info'); return; }
    clearTimeout(offTimer); firebase.database().goOnline();
    const x=await firebase.database().ref('jobs').once('value');
    save('csc_jobs',x.val()||{}); save('csc_jobs_day',today()); showJobs(x.val());
    if(force) toast('List update ho gayi');
    
  }catch(e){console.warn(e); toast('Could not load the job list','error');}
}
$('jobList').insertAdjacentHTML('beforebegin','<button type="button" class="btn btn-sm btn-teal mb-2" id="jobRefresh">Refresh list</button>');
$('jobRefresh').onclick=()=>fetchJobs(true);
try{firebase.auth().onAuthStateChanged(u=>{if(u){firebase.database().goOnline();fetchJobs(false);}});}catch(e){console.warn(e)}
/* login/activate dabane par connection wapas chalu */
document.getElementById('cscGateForm')?.addEventListener('submit',()=>{clearTimeout(offTimer);firebase.database().goOnline();},true);

/* Camera + File: har photo-upload par dono button. Drop-zone / File = gallery ya files, Camera = camera. */
const FILE_ACCEPT='.jpg,.jpeg,.png,.webp,.bmp,.gif,image/jpeg,image/png,image/webp';
window.CSCCamera={
  pick(onFile,fallbackInput){
    const phone=/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&matchMedia('(pointer:coarse)').matches);
    if(phone||!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){ fallbackInput.click(); return; }
    const box=document.createElement('div');
    box.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.8);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px';
    box.innerHTML='<video autoplay playsinline muted style="max-width:100%;max-height:70vh;border-radius:10px;background:#000"></video><div><button type="button" class="btn btn-marigold me-2" data-a="snap">Take photo</button><button type="button" class="btn btn-outline-soft" style="background:#fff" data-a="close">Close</button></div>';
    document.body.appendChild(box);
    const v=box.querySelector('video'); let stream=null;
    const stop=()=>{ try{stream&&stream.getTracks().forEach(t=>t.stop());}catch{} box.remove(); };
    box.querySelector('[data-a=close]').onclick=stop;
    box.querySelector('[data-a=snap]').onclick=()=>{
      if(!v.videoWidth) return;
      const c=document.createElement('canvas'); c.width=v.videoWidth; c.height=v.videoHeight; c.getContext('2d').drawImage(v,0,0);
      c.toBlob(bl=>{ stop(); if(bl) onFile(new File([bl],'camera.jpg',{type:'image/jpeg'})); },'image/jpeg',.95);
    };
    navigator.mediaDevices.getUserMedia({video:{width:{ideal:1920},height:{ideal:1080}},audio:false})
      .then(s=>{ stream=s; v.srcObject=s; })
      .catch(()=>{ stop(); toast('Camera not available. Choose a file instead.','info'); fallbackInput.click(); });
  }
};
[['cutter','cutterDrop','cutterInput'],['fbFront','fbFrontDrop','fbFrontInput'],['fbBack','fbBackDrop','fbBackInput'],['resize','resizeDrop','resizeInput'],['bg','bgDrop','bgInput'],['it','itDrop','itInput'],['bulk','bulkDrop','bulkInput'],['i2p','i2pDrop','i2pInput'],['pp','ppDrop','ppInput'],['grid','gridDrop','gridInput'],['pc','pcDrop','pcInput']].forEach(([k,dropId,inId])=>{
  const drop=$(dropId), input=$(inId); if(!drop||!input||$('cf-'+k+'-cam')) return;
  input.removeAttribute('capture');
  if(!/pdf/.test(input.accept)&&!/png,image\/jpeg,image\/webp$/.test(input.accept)) input.accept=FILE_ACCEPT;
  const camIn=document.createElement('input'); camIn.type='file'; camIn.accept='image/*'; camIn.setAttribute('capture','environment'); camIn.style.display='none';
  const row=document.createElement('div'); row.className='d-flex gap-2 mt-2 mb-3';
  row.innerHTML=`<button type="button" class="btn btn-marigold btn-sm flex-fill" id="cf-${k}-cam"><i class="bi bi-camera-fill"></i> Camera</button><button type="button" class="btn btn-teal btn-sm flex-fill" id="cf-${k}-file"><i class="bi bi-folder2-open"></i> File / Gallery</button>`;
  row.appendChild(camIn); drop.insertAdjacentElement('afterend',row);
  const give=f=>{ const d=new DataTransfer(); if(input.multiple) [...(input.files||[])].forEach(x=>d.items.add(x)); d.items.add(f); input.files=d.files; input.dispatchEvent(new Event('change',{bubbles:true})); };
  row.querySelector('#cf-'+k+'-file').onclick=e=>{ e.stopPropagation(); input.click(); };
  row.querySelector('#cf-'+k+'-cam').onclick=e=>{ e.stopPropagation(); CSCCamera.pick(give,camIn); };
  camIn.onchange=()=>{ if(camIn.files&&camIn.files[0]) give(camIn.files[0]); camIn.value=''; };
});
})();

/* UPI plan QR. Daam aur WhatsApp number yahan badlein. */
(function(){
const UPI='Rishabhsisodiya@ybl', NAME='Rishabh', WHATSAPP=''; // 91 ke saath 12 ank
function mount(box,id){
  if(!box) return;
  box.insertAdjacentHTML('beforeend',`<div class="mt-3 text-center"><b>Plan kharidein (UPI)</b><p class="small-note mb-1">6 months of free support. After that, visit charges apply.</p><label class="d-block small"><input type="checkbox" class="second">Second device for the same shop</label><div class="d-flex flex-wrap gap-2 mt-2 btns"></div><div id="${id}" class="mt-2"></div></div>`);
  const wrap=box.lastElementChild, out=document.getElementById(id), second=wrap.querySelector('.second');
  const price=p=>second.checked?Math.round(p.price*(100-CSCPlans.get().discount)/100):p.price;
  const draw=()=>{out.innerHTML='';wrap.querySelector('.btns').innerHTML=CSCPlans.ids().filter(i=>!CSCPlans.get()[i].hidden).map(i=>{const p=CSCPlans.get()[i];return `<button type="button" class="btn btn-outline-soft btn-sm flex-fill" data-plan="${i}">${String(p.name).replace(/[<>&"]/g,'')}<br>₹${price(p)} / ${CSCPlans.label(p)}</button>`}).join('');};
  second.onchange=draw; draw(); try{ CSCPlans.refresh(firebase.database()).then(draw,()=>{}); }catch(e){ console.warn(e); }
  wrap.addEventListener('click',e=>{
    const b=e.target.closest('[data-plan]'); if(!b) return;
    const p=CSCPlans.get()[b.dataset.plan], amt=price(p), plan=p.name+(second.checked?' (2nd device)':'');
    const link=`upi://pay?pa=${encodeURIComponent(UPI)}&pn=${encodeURIComponent(NAME)}&am=${amt}&cu=INR&tn=${encodeURIComponent('CSC Suite '+plan)}`;
    out.innerHTML=`<div style="background:#fff;padding:12px;display:inline-block"></div><p class="mb-1">₹${amt} — ${UPI}</p><a class="btn btn-marigold btn-sm" href="${link}">Pay with a UPI app</a><p class="small-note mt-2">After payment, send the screenshot and your email to the developer. The license is activated after verification.</p>${WHATSAPP?`<a class="btn btn-teal btn-sm" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('CSC Suite '+plan+' ₹'+amt+' payment kiya. Mera email: ')}">Message on WhatsApp</a>`:''}`;
    if(window.QRCode) new QRCode(out.firstChild,{text:link,width:180,height:180});
    else out.firstChild.textContent='QR code could not load. Use the button below to pay.';
  });
}
mount(document.getElementById('cscGateForm')?.parentElement,'qrGate');
const gate=document.getElementById('cscAccessGate'); if(gate) gate.style.overflowY='auto';
// Trial ke dauran bhi kharid sakein
const side=document.getElementById('sidebar');
side.insertAdjacentHTML('beforeend','<div class="nav-tool" data-tool="buy"><i class="bi bi-qr-code"></i> Plan kharidein</div>');
side.lastElementChild.onclick=()=>goToTool('buy');
document.querySelector('.content').insertAdjacentHTML('beforeend','<section class="tool-section" id="tool-buy"><div class="panel" id="buyBox"></div></section>');
mount(document.getElementById('buyBox'),'qrBuy');
})();
