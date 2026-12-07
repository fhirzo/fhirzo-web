// Builds small "share pages" so news posts and album photos show a proper preview
// (title, text, big image) when their link is pasted into Discord, WhatsApp, X, etc.
//   n/<id>.html  → one page per news post   → opens index.html#post/<full id>
//   ph/<id>.html → one page per album photo → opens index.html#photo/<full id>
// Runs inside the same GitHub Action as the MAL sync. Reads only public data.
import { readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';

const cfgText = await readFile('config.js', 'utf8').catch(() => '');
const pick = k => (cfgText.match(new RegExp(k + "\\s*:\\s*['\"]([^'\"]+)['\"]")) || [])[1] || '';
const URL_ = pick('SUPABASE_URL').replace(/\/+$/, ''), KEY = pick('SUPABASE_KEY');
if (!URL_ || !KEY) { console.log('config.js has no Supabase settings — skipping share pages.'); process.exit(0); }

// The site's public address: the custom domain GitHub Pages uses (CNAME file), or the github.io address.
const cname = (await readFile('CNAME', 'utf8').catch(() => '')).trim().split(/\s+/)[0];
const BASE = (process.env.SITE_URL || (cname ? 'https://' + cname : 'https://fhirzo.github.io/fhirzo-web')).replace(/\/+$/, '');

const get = async path => {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json();
};
const pub = p => p ? `${URL_}/storage/v1/object/public/media/${String(p).split('/').map(encodeURIComponent).join('/')}` : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const fmtDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${m[1]}.${m[2]}.${m[3]}` : ''; };
const sid = id => String(id).replace(/-/g, '').slice(0, 10);

function page({ title, desc, image, url, target, type = 'article', imgAlt = '' }) {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · フィルゾ WEB</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:site_name" content="フィルゾ WEB · @fhirzo">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
${imgAlt ? `<meta property="og:image:alt" content="${esc(imgAlt)}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="theme-color" content="#ff3131">
<link rel="icon" type="image/png" href="../favicon.png">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)})</script>
</head><body style="font:16px system-ui;padding:40px;text-align:center"><p>Opening <a href="${esc(target)}">${esc(title)}</a>…</p></body></html>
`;
}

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

const logo = `${BASE}/logo.png`;
try {
  const news = await get('news?select=id,title,tag,date,body,img,imgs&order=date.desc');
  const files = {};
  for (const n of news) {
    if (!n || !n.id) continue;
    const imgs = [n.img, ...(Array.isArray(n.imgs) ? n.imgs : [])].filter(Boolean);
    const when = [n.tag || 'NEWS', fmtDate(n.date)].filter(Boolean).join(' · ');
    files[sid(n.id) + '.html'] = page({
      title: short(n.title, 90) || 'News',
      desc: short(`${when} — ${n.body || ''}`, 190),
      image: imgs.length ? pub(imgs[0]) : logo,
      url: `${BASE}/n/${sid(n.id)}.html`,
      target: `../index.html#post/${n.id}`,
    });
  }
  console.log(`News share pages: ${Object.keys(files).length} (${await rebuild('n', files)} updated)`);
} catch (e) { console.warn('News share pages skipped:', e.message); }

try {
  const photos = await get('photos?select=id,path,caption,taken,place,cat&order=ts.desc');
  let cats = [];
  try { cats = await get('cats?select=id,name'); } catch {}
  const catName = id => (cats.find(c => c.id === id) || {}).name || '';
  const files = {};
  for (const p of photos) {
    if (!p || !p.id || !p.path) continue;
    const meta = [fmtDate(p.taken), p.place ? '📍 ' + p.place : '', catName(p.cat)].filter(Boolean).join('  ·  ');
    files[sid(p.id) + '.html'] = page({
      title: short(p.caption, 90) || 'Photo from Fhirzo’s album',
      desc: meta || 'From the フィルゾ WEB album',
      image: pub(p.path), imgAlt: p.caption || 'Photo', type: 'website',
      url: `${BASE}/ph/${sid(p.id)}.html`,
      target: `../index.html#photo/${p.id}`,
    });
  }
  console.log(`Photo share pages: ${Object.keys(files).length} (${await rebuild('ph', files)} updated)`);
} catch (e) { console.warn('Photo share pages skipped:', e.message); }
