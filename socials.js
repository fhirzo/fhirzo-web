/* Social links for every page. Edited from Admin → SOCIALS; saved in the site settings. */
(function(){
const svg=(body,stroke)=>stroke
  ?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
  :`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${body}</svg>`;
const ICONS={
  instagram:{n:'Instagram',s:svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.6" cy="6.4" r="1" fill="currentColor" stroke="none"/>',1)},
  x:{n:'X',s:svg('<path d="M17.8 2.5h3.3l-7.2 8.2 8.4 11h-6.6l-5.2-6.8-5.9 6.8H1.3l7.7-8.8L1 2.5h6.8l4.7 6.2 5.3-6.2zm-1.2 17.3h1.8L6.6 4.3H4.6l12 15.5z"/>')},
  youtube:{n:'YouTube',s:svg('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',1)},
  tiktok:{n:'TikTok',s:svg('<path d="M16.5 3c.3 2.2 1.8 3.8 4 4v3.2a7.4 7.4 0 0 1-4-1.3v6.3a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.3a2.6 2.6 0 1 0 1.7 2.4V3z"/>')},
  discord:{n:'Discord',s:svg('<path d="M19.3 5.3A16 16 0 0 0 15.4 4l-.5 1a14.6 14.6 0 0 0-5.8 0l-.5-1a16 16 0 0 0-3.9 1.3C2.2 9 1.6 12.6 1.9 16.2a16 16 0 0 0 4.8 2.4l1-1.6a10 10 0 0 1-1.6-.8l.4-.3a11.4 11.4 0 0 0 11 0l.4.3c-.5.3-1 .6-1.6.8l1 1.6a16 16 0 0 0 4.8-2.4c.4-4.2-.6-7.8-2.8-10.9zM8.7 14c-1 0-1.7-.9-1.7-2s.8-2 1.7-2 1.8.9 1.7 2c0 1.1-.8 2-1.7 2zm6.6 0c-1 0-1.7-.9-1.7-2s.8-2 1.7-2 1.8.9 1.7 2c0 1.1-.8 2-1.7 2z"/>')},
  twitch:{n:'Twitch',s:svg('<path d="M4 3h17v11l-5 5h-4l-3 3v-3H4z"/><path d="M11 8v4M16 8v4"/>',1)},
  spotify:{n:'Spotify',s:svg('<circle cx="12" cy="12" r="10"/><path d="M7 9.5c3.5-1 7-.6 10 1M7.5 12.8c2.8-.7 5.6-.4 8 .9M8 16c2.2-.5 4.3-.3 6.2.7"/>',1)},
  github:{n:'GitHub',s:svg('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',1)},
  mal:{n:'MyAnimeList',s:svg('<rect x="1.5" y="5" width="21" height="14" rx="2"/><text x="12" y="15.4" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="8" fill="currentColor" stroke="none">MAL</text>',1)},
  steam:{n:'Steam',s:svg('<circle cx="12" cy="12" r="10"/><circle cx="15" cy="9.5" r="2.5"/><circle cx="8.5" cy="15.5" r="2"/><path d="M10.3 14.6l3-3"/>',1)},
  vatsim:{n:'VATSIM',s:svg('<path d="M2 13l9-2 5-7h2l-2 7 5 1 1-2h2l-1 4 1 4h-2l-1-2-5 1 2 7h-2l-5-7-9-2z"/>')},
  link:{n:'Website',s:svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',1)}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okUrl=u=>/^https:\/\//i.test(u||'')?u:null;
function list(cfg){
  if(Array.isArray(cfg&&cfg.socials))return cfg.socials;
  return [{icon:'instagram',label:'Instagram',url:(cfg&&cfg.ig)||'https://www.instagram.com/fhirzo'},{icon:'x',label:'X',url:(cfg&&cfg.x)||'https://x.com/fhirzo'}]}
function iconHtml(s,pub){
  if(s.icon==='custom'&&s.img&&pub){const u=esc(pub(s.img));
    return s.tint?`<span class="sico" style="-webkit-mask:url('${u}') center/contain no-repeat;mask:url('${u}') center/contain no-repeat;background:currentColor"></span>`:`<img class="sico" src="${u}" alt="">`}
  return (ICONS[s.icon]||ICONS.link).s}
function html(cfg,pub){return list(cfg).filter(s=>okUrl(s.url)).map(s=>{const label=s.label||(ICONS[s.icon]||ICONS.link).n;
  return `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(label)}" title="${esc(label)}">${iconHtml(s,pub)}</a>`}).join('')}
function render(cfg,pub){const h=html(cfg,pub);document.querySelectorAll('.soc > div').forEach(d=>d.innerHTML=h)}
window.FZSoc={ICONS,list,iconHtml,render};
})();
