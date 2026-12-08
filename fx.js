/* フィルゾ WEB — shared effects: red-slash page transitions + hidden easter egg */
(function(){
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const css=document.createElement('style');
css.textContent=`
.fz-wipe{position:fixed;inset:0;z-index:300;pointer-events:none;overflow:hidden}
.fz-wipe b{position:absolute;top:-20%;bottom:-20%;left:-30%;width:160vw;transform:translateX(-120%) skewX(-18deg)}
.fz-wipe b:nth-child(1){background:#ff3131}.fz-wipe b:nth-child(2){background:#000}
.fz-wipe.in b{animation:fzIn .42s cubic-bezier(.7,0,.3,1) forwards}.fz-wipe.in b:nth-child(2){animation-delay:.07s}
.fz-wipe.out b{transform:translateX(0) skewX(-18deg);animation:fzOutX .55s cubic-bezier(.7,0,.3,1) forwards}.fz-wipe.out b:nth-child(1){animation-delay:.08s}
@keyframes fzIn{to{transform:translateX(0) skewX(-18deg)}}
@keyframes fzOutX{to{transform:translateX(120%) skewX(-18deg)}}
.fz-egg{position:fixed;inset:0;z-index:310;pointer-events:none}
.fz-shout{position:fixed;left:50%;top:42%;z-index:311;pointer-events:none;font:900 clamp(56px,11vw,170px)/1 Barlow,Arial Black,sans-serif;color:#ff3131;
  -webkit-text-stroke:3px #000;paint-order:stroke;text-shadow:8px 8px 0 #000;letter-spacing:-.02em;white-space:nowrap;transform:translate(-50%,-50%) scale(2) rotate(-6deg);opacity:0;animation:fzShout 2.2s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes fzShout{0%{opacity:0;transform:translate(-50%,-50%) scale(2.4) rotate(-6deg)}12%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-6deg)}
  18%{transform:translate(-49%,-51%) scale(1.04) rotate(-5deg)}24%{transform:translate(-50%,-50%) scale(1) rotate(-6deg)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-56%) scale(1) rotate(-6deg)}}
.fz-shake{animation:fzShake .45s}
@keyframes fzShake{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-3px,-2px)}80%{transform:translate(2px,3px)}}`;
document.head.append(css);

/* ---------- page transitions ---------- */
const flag='fz-trans';
function arrive(){let had=false;try{had=sessionStorage.getItem(flag)==='1';sessionStorage.removeItem(flag)}catch(e){}
  if(!had){document.documentElement.classList.remove('fz-in');return}
  const w=document.createElement('div');w.className='fz-wipe out';w.innerHTML='<b></b><b></b>';document.body.append(w);
  document.documentElement.classList.remove('fz-in');setTimeout(()=>w.remove(),800)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrive);else arrive();
addEventListener('pageshow',e=>{if(e.persisted){document.documentElement.classList.remove('fz-in');document.querySelectorAll('.fz-wipe').forEach(x=>x.remove())}});
document.addEventListener('click',e=>{
  if(reduce||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
  let u;try{u=new URL(a.getAttribute('href'),location.href)}catch(_){return}
  if(u.origin!==location.origin||u.pathname===location.pathname||!/(\.html|\/)$/.test(u.pathname))return;
  e.preventDefault();try{sessionStorage.setItem(flag,'1')}catch(_){}
  const w=document.createElement('div');w.className='fz-wipe in';w.innerHTML='<b></b><b></b>';document.body.append(w);
  setTimeout(()=>{location.href=u.href},480)},false);

/* ---------- easter egg: type "toge" or "fhirzo", or the Konami code ---------- */
const KONAMI=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
const WORDS=['toge','fhirzo'];let keys=[],busy=false;
addEventListener('keydown',e=>{const t=e.target;if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName)))return;
  keys.push(e.key.toLowerCase());keys=keys.slice(-12);const typed=keys.filter(k=>k.length===1).join('');
  if(KONAMI.every((k,i)=>keys[keys.length-KONAMI.length+i]===k)||WORDS.some(w=>typed.endsWith(w))){keys=[];party()}});
function soundOn(){try{return localStorage.getItem('fz-snd')!=='0'}catch(e){return true}}
let ctx=null;
function riff(){if(!soundOn())return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{ctx=ctx||new C()}catch(e){return}
  if(ctx.state==='suspended')ctx.resume();const sr=ctx.sampleRate,out=ctx.createGain();out.gain.value=.32;
  const sh=ctx.createWaveShaper(),n=2048,cu=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cu[i]=(1+60)*x/(1+60*Math.abs(x))}sh.curve=cu;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;sh.connect(lp).connect(out).connect(ctx.destination);
  const ks=f=>{const len=Math.floor(sr*1.2),b=ctx.createBuffer(1,len,sr),d=b.getChannelData(0),N=Math.round(sr/f);for(let i=0;i<N;i++)d[i]=Math.random()*2-1;d[N]=d[0];for(let i=N+1;i<len;i++)d[i]=.497*(d[i-N]+d[i-N-1]);return b};
  const chord=(root,t,len)=>[root,root*1.4983,root*2].forEach((f,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=ks(f);
    g.gain.setValueAtTime(.9,t+i*.012);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(g).connect(sh);s.start(t+i*.012);s.stop(t+len+.05)});
  const kick=t=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);
    g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.4)};
  const E=82.41,G=98,A=110,D=73.42,t0=ctx.currentTime+.02,beat=.17;
  [[E,0,1],[E,1,1],[G,2,1],[E,3,1],[A,4,1.5],[G,5.5,.5],[D,6,1],[E,7,3]].forEach(([f,at,l])=>{chord(f,t0+at*beat,l*beat+.25);if(at%2===0)kick(t0+at*beat)})}
const logo=new Image();logo.src='logo.png';
function party(){if(busy)return;busy=true;riff();
  const shout=document.createElement('div');shout.className='fz-shout';shout.textContent=['ROCK ON!','トゲトゲ!','フィルゾ!!'][Math.floor(Math.random()*3)];document.body.append(shout);
  document.body.classList.remove('fz-shake');void document.body.offsetWidth;document.body.classList.add('fz-shake');
  if(reduce){setTimeout(()=>{shout.remove();busy=false},2300);return}
  const c=document.createElement('canvas');c.className='fz-egg';document.body.append(c);const x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);
  const resize=()=>{c.width=innerWidth*dpr;c.height=innerHeight*dpr};resize();
  const tint=col=>{const t=document.createElement('canvas');t.width=logo.naturalWidth||949;t.height=logo.naturalHeight||240;const tx=t.getContext('2d');
    if(logo.complete&&logo.naturalWidth){tx.drawImage(logo,0,0);tx.globalCompositeOperation='source-in'}tx.fillStyle=col;tx.fillRect(0,0,t.width,t.height);return t};
  const logos=['#ff3131','#000000','#ffffff'].map(tint),P=[],W=innerWidth;
  for(let i=0;i<150;i++){const isLogo=i%3===0,side=i%2?-1:1;
    P.push({x:W/2+side*W*.42*Math.random(),y:innerHeight+20,vx:(Math.random()-.5)*9-side*2.5,vy:-(Math.random()*16+12),r:Math.random()*6,vr:(Math.random()-.5)*.25,
      logo:isLogo?logos[i%9===0?2:i%2?1:0]:null,w:isLogo?60+Math.random()*60:8+Math.random()*10,h:6+Math.random()*8,col:['#ff3131','#000','#fff','#838484'][i%4]})}
  const t0=performance.now();
  const frame=now=>{const t=(now-t0)/1000;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,c.width,c.height);
    P.forEach(p=>{p.vy+=.42;p.vx*=.992;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=Math.max(0,Math.min(1,(4-t)));
      if(p.logo){const h=p.w*p.logo.height/p.logo.width;x.drawImage(p.logo,-p.w/2,-h/2,p.w,h)}else{x.fillStyle=p.col;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);if(p.col==='#fff'){x.strokeStyle='#000';x.lineWidth=1;x.strokeRect(-p.w/2,-p.h/2,p.w,p.h)}}x.restore()});
    if(t<4.2)requestAnimationFrame(frame);else{c.remove();shout.remove();busy=false}};
  requestAnimationFrame(frame)}
window.FZParty=party;
})();

/* floating Jam Room button (public pages) */
(function(){if(!document.querySelector('nav.tabs')||/jam\.html$/.test(location.pathname))return;
  const st=document.createElement('style');st.textContent=`.fz-jam{position:fixed;left:18px;bottom:24px;z-index:31;height:52px;min-width:52px;display:flex;align-items:center;gap:0;background:#ff3131;color:#fff;border:3px solid #000;box-shadow:4px 4px 0 #000;text-decoration:none;overflow:hidden;transition:transform .25s cubic-bezier(.3,1.8,.5,1),box-shadow .2s,background .2s;animation:fzJamW 7s ease-in-out 3s infinite}
.fz-jam svg{flex:0 0 46px;width:46px;height:26px}
.fz-jam span{max-width:0;opacity:0;white-space:nowrap;font:900 15px Barlow,sans-serif;letter-spacing:.1em;transition:max-width .35s,opacity .25s,padding .35s;padding:0}
.fz-jam:hover,.fz-jam:focus-visible{transform:translateY(-3px) rotate(-3deg);box-shadow:6px 6px 0 #000;background:#000}
.fz-jam:hover span,.fz-jam:focus-visible span{max-width:140px;opacity:1;padding-right:14px}
@keyframes fzJamW{0%,90%,100%{transform:none}92%{transform:rotate(-10deg)}94%{transform:rotate(8deg)}96%{transform:rotate(-5deg)}}
body.isowner .fab{left:84px!important}.fzday-on .fz-jam{bottom:62px}
@media (prefers-reduced-motion:reduce){.fz-jam{animation:none}}`;document.head.appendChild(st);
  const a=document.createElement('a');a.className='fz-jam';a.href='jam.html';a.setAttribute('aria-label','Jam Room — play some music');a.title='JAM ROOM';
  a.innerHTML='<svg viewBox="0 0 48 26" fill="currentColor" aria-hidden="true"><path d="M2 15c0-4 3-6.5 6.5-6.5 2.2 0 3.4 1 4.6 1s2.1-2.2 5-2.2c3.6 0 5.4 3 5.4 5.4l21-6.4 1.4 2.8-20.6 9c-.6 3.6-3.3 6.4-7.2 6.4-2.6 0-3.6-1.4-5.3-1.4S10.8 25 8.2 25C4.3 25 2 21 2 15z"/><circle cx="16" cy="15.4" r="2.2" fill="#000"/><path d="M20 11.5l1.6 7.5" stroke="#000" stroke-width="1.4"/></svg><span>JAM ROOM</span>';
  const place=()=>document.body.appendChild(a);document.readyState==='loading'?document.addEventListener('DOMContentLoaded',place):place()})();

