/* フィルゾ WEB — site search (press / or Ctrl+K, or the search button in the top bar) */
(function(){
const C=window.FZ_CONFIG||{};let sb=null,data=null,loading=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase();
function client(){if(sb)return sb;if(!C.SUPABASE_URL||!C.SUPABASE_KEY||!window.supabase)return null;
  sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'fz-search'}});return sb}
const PAGES=[['Home','index.html','profile about me fhirzo welcome'],['News','index.html#news','announcements updates'],['Album','album.html','photos pictures gallery memories'],['Photo map','album.html#map','album map places where'],
  ['Visitors','index.html#visitors','map countries world'],['Guestbook','index.html#guestbook','messages sign say hi tickets'],['Sticker wall','index.html#wall','stickers graffiti wall'],['Jam Room','jam.html','music rhythm game guitar hero songs midi play notes xcvbn drums bass keys'],['Anime','anime.html','myanimelist mal watching favourites top rated'],
  ['Anime stats','anime.html#charts','charts genres scores numbers'],['Road to Japan','japan.html','journey route jlpt'],['Departures','japan.html#departures','countdown'],
  ['Right now in Japan','japan.html#jnow','clock time weather trip fund yen ringgit exchange rate'],['Word of the day','japan.html#word','japanese words quiz kanji'],
  ['Pin map','japan.html#jmapSec','places visited planned travel'],['47 prefectures','japan.html#prefSec','prefecture collection'],['Study diary','japan.html#diary','nikki'],['Dream places','japan.html#places','university']];
async function load(){if(data)return data;if(loading)return loading;
  return loading=(async()=>{const out=PAGES.map(([t,u,k])=>({g:'PAGES',t,s:'',u,k}));const s=client();
    const jobs=[];
    if(s){jobs.push(s.from('news').select('title,body,tag,date').order('ts',{ascending:false}).limit(200).then(r=>(r.data||[]).forEach(n=>out.push({g:'NEWS',t:n.title,s:(n.date?n.date+' · ':'')+String(n.body||'').slice(0,90),u:'index.html#news',k:n.tag+' '+n.body}))));
      jobs.push(s.from('photos').select('id,caption,place').neq('caption','').limit(300).then(r=>(r.data||[]).forEach(p=>out.push({g:'ALBUM',t:p.caption,s:'Photo',u:'album.html#photo/'+p.id,k:p.place||''}))));
      jobs.push(s.from('jp_items').select('kind,data').in('kind',['spot','diary','word','dest','countdown']).limit(800).then(r=>(r.data||[]).forEach(({kind,data:d})=>{d=d||{};
        if(kind==='spot')out.push({g:'JAPAN',t:d.name,s:(d.status||'Planned')+(d.area?' · '+d.area:''),u:'japan.html#jmapSec',k:(d.note||'')+' '+(d.pref||'')});
        else if(kind==='dest')out.push({g:'JAPAN',t:d.name,s:'Dream place'+(d.kind?' · '+d.kind:''),u:'japan.html#places',k:d.note});
        else if(kind==='word')out.push({g:'JAPAN',t:d.word+(d.reading&&d.reading!==d.word?' ('+d.reading+')':''),s:d.meaning,u:'japan.html#word',k:d.romaji});
        else if(kind==='countdown')out.push({g:'JAPAN',t:d.label,s:'Countdown · '+(d.date||''),u:'japan.html#departures',k:d.note});
        else if(kind==='diary')out.push({g:'JAPAN',t:String(d.body||'').split('\n')[0].slice(0,70),s:'Study diary · '+(d.date||''),u:'japan.html#diary',k:d.body})})))}
    jobs.push((async()=>{for(const u of ['https://raw.githubusercontent.com/fhirzo/fhirzo-web/main/data/anime.json','data/anime.json']){try{const r=await fetch(u);if(!r.ok)continue;const a=await r.json(),seen=new Set();
        [['watching','Watching'],['favorites','Favourite'],['top','Top rated']].forEach(([k,l])=>(a[k]||[]).forEach(x=>{if(seen.has(x.id+l))return;seen.add(x.id+l);out.push({g:'ANIME',t:x.title,s:l+(x.score?' · ★ '+x.score:''),u:x.url||'anime.html',k:x.title_jp||'',ext:!!x.url})}));
        (a.characters||[]).forEach(c=>out.push({g:'ANIME',t:c.name,s:'Favourite character',u:c.url||'anime.html',k:'',ext:!!c.url}));return}catch(e){}}})());
    await Promise.allSettled(jobs);out.forEach(o=>o.n=norm(o.t+' '+o.s+' '+(o.k||'')));data=out;return out})()}
const css=`.fzs-btn{background:none;border:0;color:#fff;display:grid;place-items:center;width:56px;align-self:stretch;cursor:pointer;transition:color .2s,background .2s}
.fzs-btn:hover{background:var(--red,#ff3131)}.fzs-btn svg{width:22px;height:22px}
.fzs{position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.86);display:none;justify-content:center;align-items:flex-start;padding:min(12vh,110px) 14px 14px}
.fzs.open{display:flex;animation:fzsf .2s}@keyframes fzsf{from{opacity:0}}
.fzs .bx{width:min(680px,100%);background:#fff;border-top:10px solid var(--red,#ff3131);max-height:76vh;display:flex;flex-direction:column;box-shadow:12px 12px 0 #000}
.fzs input{font:900 clamp(20px,3vw,28px) Barlow,sans-serif;border:0;border-bottom:3px solid #000;padding:16px 18px;outline:none;width:100%;color:#000;background:#fff;border-radius:0}
.fzs ul{list-style:none;margin:0;padding:6px 0;overflow:auto}
.fzs .gh{font:900 11px Barlow,sans-serif;letter-spacing:.2em;color:#838484;padding:10px 18px 4px}
.fzs a{display:block;padding:9px 18px;text-decoration:none;color:#000;border-left:5px solid transparent}
.fzs a b{display:block;font:900 17px/1.2 Barlow,sans-serif}.fzs a small{display:block;font:500 13px Barlow,sans-serif;color:#666;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fzs a.on,.fzs a:hover{background:#000;color:#fff;border-left-color:var(--red,#ff3131)}.fzs a.on small,.fzs a:hover small{color:#bbb}
.fzs mark{background:var(--red,#ff3131);color:#fff;padding:0 2px}
.fzs .ft{display:flex;justify-content:space-between;gap:10px;padding:8px 18px;border-top:2px solid #eee;font:700 12px Barlow,sans-serif;color:#838484}
.fzs .em{padding:22px 18px;color:#838484;font:700 15px Barlow,sans-serif}`;
let ov,inp,list,sel=0,cur=[];
let cssOn=false;const addCss=()=>{if(cssOn)return;cssOn=true;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)};
function build(){if(ov)return;addCss();
  ov=document.createElement('div');ov.className='fzs';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Search the site');
  ov.innerHTML='<div class="bx"><input type="search" placeholder="Search news, anime, places, words…" aria-label="Search" autocomplete="off"><ul role="listbox"></ul><div class="ft"><span>↑ ↓ to move · Enter to open · Esc to close</span><span>フィルゾ SEARCH</span></div></div>';
  document.body.appendChild(ov);inp=ov.querySelector('input');list=ov.querySelector('ul');
  ov.addEventListener('click',e=>{if(e.target===ov)close()});inp.addEventListener('input',run);
  inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,Math.min(cur.length-1,sel+(e.key==='ArrowDown'?1:-1)));paint()}
    else if(e.key==='Enter'){const a=list.querySelectorAll('a')[sel];if(a)a.click()}else if(e.key==='Escape')close()})}
const hl=(t,q)=>{const s=esc(t);if(!q)return s;const i=norm(t).indexOf(q);return i<0||norm(t).length!==String(t).length?s:esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))};
async function run(){const q=norm(inp.value.trim());if(!data){list.innerHTML='<li class="em">Loading…</li>';await load()}
  if(!q){cur=data.filter(o=>o.g==='PAGES').slice(0,8)}else{const words=q.split(/\s+/);
    cur=data.map(o=>{if(!words.every(w=>o.n.includes(w)))return null;const t=norm(o.t);return {o,sc:(t.startsWith(q)?3:t.includes(q)?2:1)}}).filter(Boolean).sort((a,b)=>b.sc-a.sc).map(x=>x.o).slice(0,40)}
  sel=0;let g='';list.innerHTML=cur.length?cur.map((o,i)=>{const h=o.g!==g?`<li class="gh">${o.g}</li>`:'';g=o.g;
    return h+`<li><a href="${esc(o.u)}" ${o.ext?'target="_blank" rel="noopener"':''} data-i="${i}"><b>${hl(o.t,q)}</b>${o.s?`<small>${esc(o.s)}</small>`:''}</a></li>`}).join(''):'<li class="em">Nothing found. Try another word.</li>';
  list.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>close()));paint()}
function paint(){list.querySelectorAll('a').forEach((a,i)=>{a.classList.toggle('on',i===sel);if(i===sel)a.scrollIntoView({block:'nearest'})})}
function open(q){build();ov.classList.add('open');inp.value=typeof q==='string'?q:'';run();setTimeout(()=>inp.focus(),30);document.documentElement.style.overflow='hidden'}
function close(){if(!ov)return;ov.classList.remove('open');document.documentElement.style.overflow=''}
addEventListener('keydown',e=>{const t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!typing)){e.preventDefault();open()}});
function addBtn(){addCss();const nav=document.querySelector('nav.tabs'),snd=document.getElementById('sndBtn');if(!nav||nav.querySelector('.fzs-btn'))return;
  const b=document.createElement('button');b.className='fzs-btn';b.type='button';b.title='Search (press /)';b.setAttribute('aria-label','Search the site');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  b.onclick=open;snd?snd.after(b):nav.appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();
window.FZSearch={open,close};
})();
