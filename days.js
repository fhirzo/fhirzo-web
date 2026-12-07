/* フィルゾ WEB — rotating intros + special days (birthday 6 Jan, Hari Raya Aidilfitri).
   Preview any time by adding ?fz=bday, ?fz=raya, ?fz=tape, ?fz=amp or ?fz=classic to the address. */
(function(){
const H=document.documentElement;
let q='';try{q=(new URLSearchParams(location.search).get('fz')||'').toLowerCase()}catch(e){}
/* today's date in Malaysia */
const kl=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kuala_Lumpur'})),md=(kl.getMonth()+1)*100+kl.getDate(),yr=kl.getFullYear();
/* 1st–3rd Syawal (estimates — moon sighting can move these by a day; edit if needed) */
const RAYA={2027:[309,312],2028:[226,229],2029:[214,217],2030:[204,207],2031:[124,127]};
const mode=q==='bday'||(!q&&md===106)?'bday':q==='raya'||(!q&&RAYA[yr]&&md>=RAYA[yr][0]&&md<=RAYA[yr][1])?'raya':'';
window.FZDay=mode;if(mode)H.classList.add('fz-'+mode);
/* which intro skin */
const SKINS=['classic','tape','amp'];
if(q)try{sessionStorage.removeItem('fz-intro')}catch(e){}
let skin=mode||(SKINS.includes(q)?q:'');
if(!skin){let last='';try{last=localStorage.getItem('fz-introv')||''}catch(e){}
  const pool=SKINS.filter(s=>s!==last);skin=pool[Math.floor(Math.random()*pool.length)];}
let introOn=true;try{introOn=!sessionStorage.getItem('fz-intro')}catch(e){}
if(introOn&&!mode)try{localStorage.setItem('fz-introv',skin)}catch(e){}
H.classList.add('sk-'+skin);

const st=document.createElement('style');st.textContent=`
/* ---- TAPE: red stage, black ink, caution tape ---- */
.sk-tape #intro:not(.clear){background:#ff3131}
.sk-tape .istr i{background:rgba(0,0,0,.25)}.sk-tape .istr.red i{background:#000}
.sk-tape .ilogo i{background:#000}.sk-tape .ilogo i.r{background:#fff}
.sk-tape .inum{-webkit-text-stroke-color:#000}
.sk-tape .ic.tl,.sk-tape .ic.br{color:#000}.sk-tape .ic.tr{color:#fff}
.sk-tape #iGo{background:#000}.sk-tape #iGo::after{border-color:#000}.sk-tape #iGo:hover{background:#fff;color:#000}
.sk-tape #iMute{color:#000}
.sk-tape #intro:not(.clear)::before,.sk-tape #intro:not(.clear)::after{content:"フィルゾ WEB ★ LOADING ★ フィルゾ WEB ★ LOADING ★ フィルゾ WEB ★ LOADING ★ フィルゾ WEB ★ LOADING ★ フィルゾ WEB ★ LOADING ★ フィルゾ WEB ★ LOADING ★";
  position:absolute;left:-10%;right:-10%;white-space:nowrap;overflow:hidden;font:900 22px/40px Barlow,sans-serif;letter-spacing:.12em;color:#000;
  background:#ffd400;border-block:4px solid #000;animation:fzTape 14s linear infinite}
.sk-tape #intro::before{top:12%;transform:rotate(-4deg)}
.sk-tape #intro::after{bottom:16%;transform:rotate(3deg);animation-direction:reverse}
@keyframes fzTape{from{text-indent:0}to{text-indent:-900px}}
/* ---- AMP: soundcheck VU meter ---- */
.sk-amp #intro:not(.clear){background:radial-gradient(circle at 50% 120%,#3a0b0b,#000 60%)}
.sk-amp .istr{inset:auto 12% 9% 12%;height:22%;flex-direction:row;align-items:flex-end;justify-content:center;gap:2.2%}
.sk-amp .istr i{flex:0 0 7%;height:calc(var(--p,0%) * var(--k,1));max-height:100%;min-height:4px;background:linear-gradient(to top,#ff3131 60%,#fff);animation:fzEq .5s ease-in-out infinite alternate;transition:height .2s}
.sk-amp .istr i:nth-child(1){--k:.55;animation-delay:-.1s}.sk-amp .istr i:nth-child(2){--k:.85;animation-delay:-.35s}.sk-amp .istr i:nth-child(3){--k:1;animation-delay:-.2s}
.sk-amp .istr i:nth-child(4){--k:.75;animation-delay:-.45s}.sk-amp .istr i:nth-child(5){--k:.95;animation-delay:-.05s}.sk-amp .istr i:nth-child(6){--k:.6;animation-delay:-.3s}
@keyframes fzEq{from{transform:scaleY(.55);transform-origin:bottom}to{transform:scaleY(1);transform-origin:bottom}}
.sk-amp .inum{left:auto;right:18px;-webkit-text-stroke-color:#444}
.sk-amp #intro:not(.clear)::after{content:"SOUNDCHECK  1 · 2 · 3";position:absolute;left:50%;top:16%;transform:translateX(-50%);font:900 clamp(14px,1.6vw,20px) Barlow,sans-serif;letter-spacing:.5em;color:#ff3131;white-space:nowrap;animation:fzBlink 1s steps(2) infinite}
@keyframes fzBlink{50%{opacity:.25}}
/* ---- BIRTHDAY ---- */
.sk-bday #intro:not(.clear){background:#ff3131 radial-gradient(#fff 2px,transparent 2.6px) 0 0/34px 34px}
.sk-bday .istr i{background:rgba(255,255,255,.35)}.sk-bday .istr.red i{background:#000}
.sk-bday .ilogo i{background:#fff}.sk-bday .ilogo i.r{background:#000}
.sk-bday .inum{-webkit-text-stroke-color:#fff}
.sk-bday .ic.tr{color:#000}.sk-bday .ic.br{color:#fff}
.sk-bday #iGo{background:#000}.sk-bday #iGo::after{border-color:#fff}.sk-bday #iMute{color:#fff}
.sk-bday #intro:not(.clear)::after{content:"Happy Birthday!";position:absolute;left:50%;top:20%;transform:translateX(-50%) rotate(-6deg);font:400 clamp(44px,7vw,96px)/1 Mistrully,'Mr Dafoe',cursive;color:#000;white-space:nowrap;animation:fzWig 1.4s ease-in-out infinite}
@keyframes fzWig{50%{transform:translateX(-50%) rotate(-2deg) scale(1.05)}}
/* ---- HARI RAYA ---- */
.sk-raya #intro:not(.clear){background:repeating-linear-gradient(45deg,transparent 0 38px,rgba(212,175,55,.22) 38px 40px),repeating-linear-gradient(-45deg,transparent 0 38px,rgba(212,175,55,.22) 38px 40px),#0c3b2e}
.sk-raya .istr i{background:rgba(212,175,55,.3)}.sk-raya .istr.red i{background:#d4af37}
.sk-raya .ilogo i.r{background:#d4af37}
.sk-raya .inum{-webkit-text-stroke-color:#d4af37}
.sk-raya .ic.tr{color:#d4af37}.sk-raya .ic.br{color:#cfe8dd}
.sk-raya #iGo{background:#d4af37;color:#0c3b2e}.sk-raya #iGo::after{border-color:#d4af37}.sk-raya #iGo:hover{background:#fff}
.sk-raya #iMute{color:#cfe8dd}
.sk-raya #intro:not(.clear)::after{content:"Selamat Hari Raya";position:absolute;left:50%;top:19%;transform:translateX(-50%) rotate(-5deg);font:400 clamp(40px,6.5vw,90px)/1 Mistrully,'Mr Dafoe',cursive;color:#d4af37;white-space:nowrap;text-shadow:0 0 24px rgba(212,175,55,.35)}
/* ---- special-day ribbon ---- */
.fzday{position:fixed;left:0;right:0;bottom:0;z-index:70;display:flex;align-items:center;height:42px;overflow:hidden;font:900 16px/1 Barlow,sans-serif;letter-spacing:.12em;box-shadow:0 -4px 0 #000}
.fzday div{flex:1;overflow:hidden;white-space:nowrap}.fzday div span{display:inline-block;animation:fzTape 22s linear infinite;padding-left:100%}
.fzday button{flex:0 0 46px;height:100%;border:0;font:900 22px Barlow,sans-serif;cursor:pointer}
.fzday.bday{background:#ff3131;color:#fff}.fzday.bday button{background:#000;color:#fff}
.fzday.raya{background:#0c3b2e;color:#d4af37}.fzday.raya button{background:#d4af37;color:#0c3b2e}
.fzday div span{animation-name:fzRib}@keyframes fzRib{to{transform:translateX(-100%)}}
.fzday-on #top,.fzday-on .fab{bottom:62px!important}
.fzc{position:fixed;inset:0;z-index:310;pointer-events:none}
@media (prefers-reduced-motion:reduce){.fzday div span{animation:none;padding-left:16px}.sk-tape #intro::before,.sk-tape #intro::after{animation:none}}
`;document.head.appendChild(st);

function confetti(cols,emoji){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=document.createElement('canvas');c.className='fzc';document.body.appendChild(c);
  const x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);let W,Hh;const fit=()=>{W=c.width=innerWidth*dpr;Hh=c.height=innerHeight*dpr};fit();
  const P=[...Array(160)].map(()=>({x:Math.random()*W,y:-Math.random()*Hh*.6,vx:(Math.random()-.5)*2*dpr,vy:(2+Math.random()*3)*dpr,r:Math.random()*6,vr:(Math.random()-.5)*.2,
    s:(6+Math.random()*8)*dpr,c:cols[Math.floor(Math.random()*cols.length)],e:emoji&&Math.random()<.12?emoji[Math.floor(Math.random()*emoji.length)]:''}));
  const t0=performance.now();const f=now=>{const t=(now-t0)/1000;x.clearRect(0,0,W,Hh);x.globalAlpha=Math.max(0,Math.min(1,(6-t)/1.2));
    P.forEach(p=>{p.x+=p.vx+Math.sin(t*2+p.r)*.6*dpr;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);
      if(p.e){x.font=`${p.s*2.2}px serif`;x.fillText(p.e,-p.s,p.s)}else{x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2)}x.restore()});
    if(t<6)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)}
window.FZConfetti=confetti;

function onReady(){
  const intro=document.getElementById('intro');
  if(intro&&mode==='bday'){const t=intro.querySelector('.ic.tl'),tr=intro.querySelector('#iStat'),go=document.getElementById('iGo');if(t)t.textContent="IT'S MY BIRTHDAY · 06.01";if(go)go.textContent="LET'S PARTY";}
  if(intro&&mode==='raya'){const t=intro.querySelector('.ic.tl'),go=document.getElementById('iGo');if(t)t.textContent='MAAF ZAHIR & BATIN';if(go)go.textContent='MASUK';}
  if(intro&&skin==='amp'){const t=intro.querySelector('.ic.tl');if(t)t.textContent='FHIRZO WEB · LIVE';}
  if(!mode||!document.querySelector('nav.tabs'))return;
  let closed=false;try{closed=sessionStorage.getItem('fz-day-x')===mode}catch(e){}
  const msg=mode==='bday'?'🎂 HAPPY BIRTHDAY FHIRZO! &nbsp;★&nbsp; お誕生日おめでとう &nbsp;★&nbsp; LEAVE A WISH IN THE GUESTBOOK &nbsp;★&nbsp; 🎉 PARTY MODE ON &nbsp;★&nbsp; 🎂 HAPPY BIRTHDAY FHIRZO! &nbsp;★&nbsp;'
    :'🌙 SELAMAT HARI RAYA AIDILFITRI &nbsp;✦&nbsp; MAAF ZAHIR &amp; BATIN &nbsp;✦&nbsp; EID MUBARAK &nbsp;✦&nbsp; 🌙 SELAMAT HARI RAYA AIDILFITRI &nbsp;✦&nbsp;';
  if(!closed){const r=document.createElement('div');r.className='fzday '+mode;r.setAttribute('role','note');r.innerHTML=`<div><span>${msg}</span></div><button type="button" aria-label="Hide">×</button>`;
    document.body.classList.add('fzday-on');r.querySelector('button').onclick=()=>{r.remove();document.body.classList.remove('fzday-on');try{sessionStorage.setItem('fz-day-x',mode)}catch(e){}};document.body.appendChild(r)}
  /* guestbook tweaks on the home page */
  const gb=document.getElementById('guestbook');
  if(gb){const h=gb.querySelector('h2'),sc=gb.querySelector('.script'),ta=gb.querySelector('textarea'),bt=gb.querySelector('[type=submit]');
    if(mode==='bday'){if(h)h.textContent='WISH ME HAPPY BIRTHDAY!';if(sc)sc.textContent='Otanjoubi!';if(ta)ta.placeholder='Write a birthday wish for Fhirzo 🎂';if(bt)bt.textContent='SEND MY WISH 🎉'}
    else{if(h)h.textContent='SALAM RAYA';if(sc)sc.textContent='Maaf zahir batin';if(ta)ta.placeholder='Tulis ucapan Hari Raya untuk Fhirzo 🌙';if(bt)bt.textContent='HANTAR UCAPAN'}}
  /* confetti once per session, after the intro */
  let done=false;try{done=sessionStorage.getItem('fz-day-c')===mode}catch(e){}
  if(!done){const fire=()=>{try{sessionStorage.setItem('fz-day-c',mode)}catch(e){}mode==='bday'?confetti(['#ff3131','#000','#fff','#ffd400'],['🎂','🎉','🎈']):confetti(['#d4af37','#0c3b2e','#fff','#2e8b57'],['🌙','✨'])};
    const it=document.getElementById('intro');if(it&&it.isConnected){const mo=new MutationObserver(()=>{if(!it.isConnected||it.classList.contains('leave')){mo.disconnect();setTimeout(fire,700)}});mo.observe(it,{attributes:true});mo.observe(document.body,{childList:true})}
    else setTimeout(fire,600)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReady);else onReady();
})();
