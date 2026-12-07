/* フィルゾ WEB — short share links (n/… news, p/… photos, v/… videos).
   The pages behind them are built by the GitHub Action (scripts/build-shares.mjs).
   Optional: save a GitHub token in the toolbox to build them instantly instead of waiting for the 5-minute run. */
(function(){
const dir=()=>location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,'');
const code=id=>String(id).replace(/-/g,'').slice(0,8);
const url=(kind,c)=>dir()+kind+'/'+c;
const LS=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
const token=()=>LS('fz-ghtok'),repo=()=>LS('fz-ghrepo')||'fhirzo/fhirzo-web';
let cache=null,cacheT=0;
async function status(fresh){if(!fresh&&cache&&Date.now()-cacheT<15000)return cache;
  try{const r=await fetch(dir()+'share/status.json?t='+Date.now(),{cache:'no-store'});cache=r.ok?await r.json():{};}catch(e){cache={}}cacheT=Date.now();return cache}
const listKey={n:'news',p:'photos',v:'videos'};
async function ready(kind,c,fresh){const s=await status(fresh);return !!(s[listKey[kind]]||[]).includes(c+'.html')}
let lastBuild=0;
async function build(){const t=token();if(!t)return 'no-token';if(Date.now()-lastBuild<20000)return 'ok';
  try{const r=await fetch(`https://api.github.com/repos/${repo()}/actions/workflows/mal-sync.yml/dispatches`,{method:'POST',
      headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:JSON.stringify({ref:'main'})});
    if(r.status===204){lastBuild=Date.now();return 'ok'}return 'HTTP '+r.status}catch(e){return 'network'}}
/* copy a link; if its preview page isn't live yet, start a build and keep checking until it is */
async function copy(kind,id,btn,title){const c=kind==='v'?id:code(id),u=url(kind,c);
  const set=(t,keep)=>{if(!btn)return;if(!btn.dataset.lbl)btn.dataset.lbl=btn.textContent;btn.textContent=t;clearTimeout(btn._t);if(!keep)btn._t=setTimeout(()=>btn.textContent=btn.dataset.lbl,3000)};
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches&&await ready(kind,c)){await navigator.share({title:title||'フィルゾ WEB',url:u});return}}catch(e){return}
  try{await navigator.clipboard.writeText(u)}catch(e){prompt('Copy this link:',u)}
  if(await ready(kind,c,true)){set('✓ LINK COPIED');return}
  const b=await build();set(b==='ok'?'⏳ COPIED — PREVIEW BUILDING…':'⏳ COPIED — PREVIEW READY IN ~5 MIN',true);
  if(btn)btn.title='Wait until this says READY before pasting into Discord — Discord remembers a link without a preview for a while.';
  const t0=Date.now();const poll=async()=>{if(await ready(kind,c,true)){set('✓ READY — PASTE IT NOW',true);setTimeout(()=>{btn&&(btn.textContent=btn.dataset.lbl)},8000);return}
    if(Date.now()-t0<12*60000)setTimeout(poll,20000);else set('STILL BUILDING — CHECK LATER')};setTimeout(poll,20000)}
window.FZShare={code,url,ready,status,build,copy,token,repo,
  setToken(t,r){try{t?localStorage.setItem('fz-ghtok',t):localStorage.removeItem('fz-ghtok');if(r)localStorage.setItem('fz-ghrepo',r)}catch(e){}}};
})();
