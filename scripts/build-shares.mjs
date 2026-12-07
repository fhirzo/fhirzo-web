// Builds short "share pages" so links show a proper preview in Discord, WhatsApp, X, etc.
//   n/<code>  → news post   (title, text, cover image)  → opens index.html#post/<id>
//   p/<code>  → album photo (big photo, caption, date)   → opens index.html#photo/<id>
//   v/<code>  → video       (plays inline in Discord)     → a simple player page
//   share/status.json → when the pages were last built (the toolbox shows this)
// Runs inside the same GitHub Action as the MAL sync. Reads only public data.
import { readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';

const cfgText = await readFile('config.js', 'utf8').catch(() => '');
const pick = k => (cfgText.match(new RegExp(k + "\\s*:\\s*['\"]([^'\"]+)['\"]")) || [])[1] || '';
const SB = pick('SUPABASE_URL').replace(/\/+$/, ''), KEY = pick('SUPABASE_KEY');
if (!SB || !KEY) { console.log('config.js has no Supabase settings — skipping share pages.'); process.exit(0); }

const cname = (await readFile('CNAME', 'utf8').catch(() => '')).trim().split(/\s+/)[0];
const BASE = (process.env.SITE_URL || (cname ? 'https://' + cname : 'https://fhirzo.github.io/fhirzo-web')).replace(/\/+$/, '');
console.log('Site address:', BASE);

const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
const get = async path => { const r = await fetch(`${SB}/rest/v1/${path}`, { headers: H }); if (!r.ok) throw new Error(`${path}: HTTP ${r.status} ${await r.text()}`); return r.json(); };
const rpc = async fn => { const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: H, body: '{}' }); if (!r.ok) throw new Error(`${fn}: HTTP ${r.status} ${await r.text()}`); return r.json(); };
const pub = p => p ? `${SB}/storage/v1/object/public/media/${String(p).split('/').map(encodeURIComponent).join('/')}` : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const fmtDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${m[1]}.${m[2]}.${m[3]}` : ''; };
const code = id => String(id).replace(/-/g, '').slice(0, 8);
const logo = `${BASE}/logo.png`;

const head = ({ title, desc, image, url, type, extra = '' }) => `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · フィルゾ WEB</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:site_name" content="フィルゾ WEB · @fhirzo">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
${extra}<meta name="theme-color" content="#ff3131">
<link rel="icon" type="image/png" href="../favicon.png">`;

const redirectPage = o => `<!DOCTYPE html>
<html lang="en"><head>
${head({ ...o, extra: '<meta name="twitter:card" content="summary_large_image">\n' })}
<meta http-equiv="refresh" content="0;url=${esc(o.target)}">
<script>location.replace(${JSON.stringify(o.target)})</script>
</head><body style="font:16px system-ui;padding:40px;text-align:center"><p>Opening <a href="${esc(o.target)}">${esc(o.title)}</a>…</p></body></html>
`;

const videoPage = v => {
  const src = pub(v.path), type = /\.webm$/i.test(v.path) ? 'video/webm' : /\.mov$/i.test(v.path) ? 'video/quicktime' : 'video/mp4';
  const w = +v.w || 1280, h = +v.h || 720, img = v.thumb ? pub(v.thumb) : logo, url = `${BASE}/v/${v.code}`;
  const extra = `<meta property="og:video" content="${esc(src)}">
<meta property="og:video:url" content="${esc(src)}">
<meta property="og:video:secure_url" content="${esc(src)}">
<meta property="og:video:type" content="${type}">
<meta property="og:video:width" content="${w}">
<meta property="og:video:height" content="${h}">
<meta name="twitter:card" content="player">
<meta name="twitter:player:stream" content="${esc(src)}">
<meta name="twitter:player:stream:content_type" content="${type}">
<meta name="twitter:player:width" content="${w}">
<meta name="twitter:player:height" content="${h}">
<meta name="twitter:image" content="${esc(img)}">
`;
  return `<!DOCTYPE html>
<html lang="en"><head>
${head({ title: v.title || 'Video', desc: 'Shared from フィルゾ WEB', image: img, url, type: 'video.other', extra })}
<style>html,body{margin:0;height:100%;background:#000;color:#fff;font:700 14px system-ui}main{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;box-sizing:border-box}
video{max-width:100%;max-height:82vh;border:4px solid #ff3131;background:#000}a{color:#ff3131;text-decoration:none;letter-spacing:.12em}</style>
</head><body><main><video src="${esc(src)}" poster="${esc(img)}" controls autoplay playsinline></video><a href="../index.html">フィルゾ WEB →</a></main></body></html>
`;
};

async function rebuild(dir, files) {
  await mkdir(dir, { recursive: true });
  const keep = new Set(Object.keys(files));
  for (const f of await readdir(dir)) if (f.endsWith('.html') && !keep.has(f)) await rm(`${dir}/${f}`);
  let changed = 0;
  for (const [f, html] of Object.entries(files)) {
    const old = await readFile(`${dir}/${f}`, 'utf8').catch(() => '');
    if (old !== html) { await writeFile(`${dir}/${f}`, html); changed++; }
  }
  return changed;
}

await rm('ph', { recursive: true, force: true }); // old folder from the first version
const status = { built: new Date().toISOString(), base: BASE, news: null, photos: null, videos: null, errors: [] };

try {
  const news = await get('news?select=id,title,tag,date,body,img,imgs&order=date.desc');
  const files = {};
  for (const n of news) {
    if (!n || !n.id) continue;
    const imgs = [n.img, ...(Array.isArray(n.imgs) ? n.imgs : [])].filter(Boolean);
    const when = [n.tag || 'NEWS', fmtDate(n.date)].filter(Boolean).join(' · ');
    files[code(n.id) + '.html'] = redirectPage({
      title: short(n.title, 90) || 'News', desc: short(`${when} — ${n.body || ''}`, 190),
      image: imgs.length ? pub(imgs[0]) : logo, url: `${BASE}/n/${code(n.id)}`, type: 'article',
      target: `../index.html#post/${n.id}`,
    });
  }
  status.news = Object.keys(files);
  console.log(`News: ${status.news.length} pages (${await rebuild('n', files)} updated)`);
} catch (e) { status.errors.push('news: ' + e.message); console.warn('News skipped:', e.message); }

try {
  const photos = await get('photos?select=id,path,caption,taken,place,cat&order=ts.desc');
  let cats = []; try { cats = await get('cats?select=id,name'); } catch {}
  const catName = id => (cats.find(c => c.id === id) || {}).name || '';
  const files = {};
  for (const p of photos) {
    if (!p || !p.id || !p.path) continue;
    const meta = [fmtDate(p.taken), p.place ? '📍 ' + p.place : '', catName(p.cat)].filter(Boolean).join('  ·  ');
    files[code(p.id) + '.html'] = redirectPage({
      title: short(p.caption, 90) || 'Photo from Fhirzo’s album', desc: meta || 'From the フィルゾ WEB album',
      image: pub(p.path), url: `${BASE}/p/${code(p.id)}`, type: 'website', target: `../index.html#photo/${p.id}`,
    });
  }
  status.photos = Object.keys(files);
  console.log(`Photos: ${status.photos.length} pages (${await rebuild('p', files)} updated)`);
} catch (e) { status.errors.push('photos: ' + e.message); console.warn('Photos skipped:', e.message); }

try {
  const vids = await rpc('public_videos');
  const files = {};
  for (const v of vids) if (v && v.code && v.path) files[v.code + '.html'] = videoPage(v);
  status.videos = Object.keys(files);
  console.log(`Videos: ${status.videos.length} pages (${await rebuild('v', files)} updated)`);
} catch (e) { status.errors.push('videos: ' + e.message); console.warn('Videos skipped:', e.message); }

// status.json only changes when the list of pages changes (so it doesn't create a commit every 5 minutes)
await mkdir('share', { recursive: true });
const prev = JSON.parse(await readFile('share/status.json', 'utf8').catch(() => '{}'));
const same = ['news', 'photos', 'videos', 'base', 'errors'].every(k => JSON.stringify(prev[k]) === JSON.stringify(status[k]));
if (!same) await writeFile('share/status.json', JSON.stringify(status) + '\n');
