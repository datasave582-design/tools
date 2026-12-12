/* TypeGuru free offer: 31 Dec 2026 raat 12 baje tak */
(function(){
const END=new Date('2027-01-01T00:00:00+05:30').getTime();
if(Date.now()>=END) return;
const box=document.createElement('div');
box.style.cssText='display:none;position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.6);overflow:auto;padding:20px';
const inp=(n,l,t,x)=>`<input class="form-control mb-2" name="${n}" type="${t}" placeholder="${l}" required ${x}>`;
box.innerHTML=`<form style="max-width:380px;margin:30px auto;background:#fff;color:#111;border-radius:14px;padding:18px">
<h5>Free Typing Tool (TypeGuru)</h5><p class="small">Offer valid till 31 December 2026. Fill your details; the file and password will be sent to you.</p>
${inp('name','Name','text','maxlength="60"')}${inp('mobile','Mobile (10 digits)','tel','pattern="[6-9][0-9]{9}" maxlength="10"')}${inp('email','Email','email','maxlength="100"')}${inp('city','Village / City','text','maxlength="80"')}
<p class="small fw-bold" role="status"></p><button class="btn btn-marigold w-100">Send request</button><button type="button" class="btn btn-link w-100 x">Close</button></form>`;
document.body.appendChild(box);
const f=box.querySelector('form'), msg=f.querySelector('[role=status]'), send=f.querySelector('button');
const open=()=>{box.style.display='block';msg.textContent='';send.disabled=false;};
f.querySelector('.x').onclick=()=>box.style.display='none';
f.onsubmit=async e=>{
  e.preventDefault(); send.disabled=true; msg.textContent='Sending...';
  const d=Object.fromEntries(new FormData(f)); for(const k in d) d[k]=d[k].trim();
  d.email=d.email.toLowerCase(); d.createdAt=firebase.database.ServerValue.TIMESTAMP;
  try{
    firebase.database().goOnline();
    await Promise.race([firebase.database().ref('typeguruRequests').push(d),new Promise((_,no)=>setTimeout(no,10000))]);
    f.reset(); msg.textContent='Request received. File and password will be sent on WhatsApp or email.';
  }catch(x){send.disabled=false;msg.textContent='Could not send. Check internet and try again.';}
};
const label='<i class="bi bi-keyboard"></i> Free Typing Tool';
document.getElementById('cscTrialContinueBtn')?.insertAdjacentHTML('afterend',`<button type="button" class="btn btn-outline-soft w-100 mt-2" id="tgGate">${label}</button>`);
document.getElementById('tgGate')?.addEventListener('click',open);
const side=document.getElementById('sidebar');
side.insertAdjacentHTML('beforeend',`<div class="nav-tool">${label}</div>`);
side.lastElementChild.onclick=open;
})();
