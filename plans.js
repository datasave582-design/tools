/* Plans: default yahan, admin panel se badle hue plan Firebase /plans se aate hain. */
(function(){
const FREE=['home','buy','shop'];
const F={cutter:'Document Cutter',frontback:'Front + Back A4',resize:'Resize / KB',pdf:'PDF Converter',photoprint:'Photo Print',a4grid:'A4 Photo Grid',sign:'Signature Cleaner',namephoto:'Name on Photo',age:'Age Calculator',links:'Government Links',jobs:'New Vacancies',arzi:'Application Letter',bill:'Bill',khata:'Ledger',
removebg:'Background Remover',passpro:'Passport Photo Pro',imgtools:'Image Tools',a4center:'A4 Print Center',resume:'Resume Maker',language:'Typing Studio',daily:'Daily Work Hub',pincode:'PIN Code',
pdfpro:'PDF Editor + OCR',bulk:'Bulk Processing',school:'School ID Card',resume30:'Resume Studio 30',vault:'File Vault',presets:'Custom Presets'};
const k=Object.keys(F), upto=last=>Object.fromEntries(k.slice(0,k.indexOf(last)+1).map(x=>[x,true]));
const DEF={discount:30,basic:{name:'Basic',price:900,years:1,features:upto('khata')},standard:{name:'Standard',price:2500,years:2,features:upto('pincode')},pro:{name:'Pro',price:5000,years:5,features:upto('presets')}};
const norm=p=>({...p,n:p.n||p.years||1,unit:p.unit==='month'?'month':'year',features:p.features||{}});
const ids=d=>Object.keys(d).filter(i=>i!=='discount');
const merge=d=>{const out={discount:d?.discount??DEF.discount};for(const i of new Set([...ids(DEF),...ids(d||{})]))out[i]=norm(d?.[i]||DEF[i]);return out;};
let data=merge(), current=null; // null = sab khula (trial / purane license)
//:d?.discount??DEF.discount,...Object.fromEntries(IDS.map(i=>[i,{...DEF[i],...(d?.[i]||{}),features:d?.[i]?.features||DEF[i].features}]))});
const allowed=t=>FREE.includes(t)||[null,'lifetime','yearly','custom'].includes(current)||!!data[current]?.features[t];
async function refresh(db){
  try{db.goOnline();const s=await Promise.race([db.ref('plans').once('value'),new Promise((_,no)=>setTimeout(no,5000))]);
    data=merge(s.val());}catch(e){console.warn('Plans: saved/default use ho rahe hain',e)}
}
function paint(){
  document.querySelectorAll('.nav-tool[data-tool]').forEach(n=>n.style.opacity=allowed(n.dataset.tool)?'':'.45');
}
const days=p=>p.n*(p.unit==='month'?30:365), label=p=>p.n+' '+p.unit+(p.n>1?'s':'');
window.CSCPlans={F,merge,days,label,ids:()=>ids(data),get:()=>data,refresh,
  async apply(plan,db){await refresh(db);current=plan;paint();const a=document.querySelector('.tool-section.active');if(a&&!allowed(a.id.slice(5)))window.goToTool('home');}};
document.addEventListener('DOMContentLoaded',()=>{
  const go=window.goToTool; if(!go) return;
  window.goToTool=n=>{
    if(allowed(n)) return go(n);
    const need=ids(data).find(i=>data[i].features[n]);
    toast(`This tool is in the ${need?data[need].name:'higher'} plan`,'info'); go('buy');
  };
  paint();
});
})();
