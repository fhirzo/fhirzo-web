// Fetches fhirzo's public MyAnimeList data and writes data/anime.json for anime.html.
// Runs in GitHub Actions (Node 20+, no packages needed). Run locally with: node scripts/fetch-mal.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const USER = 'fhirzo';
const OUT = 'data/anime.json';
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; fhirzo-web MAL sync; +https://fhir.jo3.org)', 'Accept': 'application/json,text/html' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url, type = 'json', tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: HEADERS });
      if (r.ok) return type === 'json' ? await r.json() : await r.text();
      last = new Error(`${r.status} for ${url}`);
      if (r.status === 404) break;
    } catch (e) { last = e; }
    await sleep(2500 * (i + 1));
  }
  throw last;
}

// MAL image urls come resized and signed (/r/192x272/...?s=...); the plain path is the full poster.
const fullImg = p => (p || '').replace(/\/r\/\d+x\d+/, '').replace(/\?.*$/, '');
const abs = u => !u ? '' : u.startsWith('http') ? u : 'https://myanimelist.net' + u;
const yearOf = d => { const m = (d || '').match(/(\d{2,4})$/); if (!m) return ''; const y = +m[1]; return y < 100 ? (y > 50 ? 1900 + y : 2000 + y) : y; };
const STATUS = { 1: 'watching', 2: 'completed', 3: 'on_hold', 4: 'dropped', 6: 'plan' };

async function fullList() {
  let all = [], offset = 0;
  for (;;) {
    const page = await get(`https://myanimelist.net/animelist/${USER}/load.json?status=7&offset=${offset}`);
    if (!Array.isArray(page)) throw new Error('Unexpected list response');
    all = all.concat(page);
    if (page.length < 300) break;
    offset += 300;
    await sleep(1500);
  }
  return all;
}

const entry = e => ({
  id: e.anime_id,
  title: e.anime_title_eng && e.anime_title_eng !== e.anime_title ? e.anime_title_eng : e.anime_title,
  title_jp: e.anime_title,
  url: abs(e.anime_url),
  img: fullImg(e.anime_image_path),
  type: e.anime_media_type_string || '',
  season: e.anime_season ? `${(e.anime_season.season || '').replace(/^./, c => c.toUpperCase())} ${e.anime_season.year || ''}`.trim() : '',
  year: e.anime_season?.year || yearOf(e.anime_start_date_string),
  watched: e.num_watched_episodes || 0,
  total: e.anime_num_episodes || 0,
  score: e.score || 0,
  airing: e.anime_airing_status === 1,
  updated: e.updated_at || 0,
});


// ---------- profile page parsing ----------
const decode = t => (t || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const slugName = u => decode(decodeURIComponent((u.match(/\/\d+\/([^/?#"]+)/) || [])[1] || '')).replace(/_/g, ' ').trim();
function linksIn(html, kind) {
  // Each favourite is a link like https://myanimelist.net/anime/55102/Girls_Band_Cry, with a lazy-loaded poster just after it.
  const re = new RegExp(`href="((?:https://myanimelist\\.net)?/${kind}/(\\d+)/[^"]*)"`, 'g');
  const out = [], seen = new Set();
  for (const m of html.matchAll(re)) {
    const id = +m[2]; if (seen.has(id)) continue; seen.add(id);
    const near = html.slice(m.index, m.index + 900);
    const img = (near.match(/data-src(?:set)?="(https:\/\/cdn\.myanimelist\.net\/[^"\s]+)/) || near.match(/src="(https:\/\/cdn\.myanimelist\.net\/(?!images\/spacer)[^"\s]+)/) || [])[1] || '';
    const alt = (near.match(/alt="([^"]+)"/) || [])[1] || '';
    out.push({ id, url: m[1].startsWith('http') ? m[1] : 'https://myanimelist.net' + m[1], img: fullImg(img), alt: decode(alt) });
  }
  return out;
}
async function profileFavourites(byId) {
  const html = await get(`https://myanimelist.net/profile/${USER}`, 'text');
  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const d = text.match(/Days:\s*([\d.,]+)/);
  const days = d ? parseFloat(d[1].replace(/,/g, '')) : null;

  // Cut out just the favourites block so "Last Anime Updates" and comments are ignored.
  let start = -1;
  for (const re of [/id="anime_favorites"/, /favorites-list anime/, /class="[^"]*user-favorites/, /class="[^"]*fav-slide/, />\s*Favorites\s*</i]) {
    start = html.search(re); if (start >= 0) break;
  }
  if (start < 0) throw new Error('Favourites block not found on profile page');
  let end = html.slice(start).search(/id="lastcomment"|class="[^"]*user-comments|>\s*Comments\s*</i);
  const block = html.slice(start, end > 0 ? start + end : start + 60000);

  const charAt = block.search(/\/character\/\d+\//);
  const animePart = charAt > 0 ? block.slice(0, charAt) : block;
  const favorites = linksIn(animePart, 'anime').slice(0, 20).map(f => {
    const mine = byId.get(f.id);
    return {
      id: f.id, url: f.url,
      title: mine ? (mine.anime_title_eng || mine.anime_title) : (f.alt || slugName(f.url)),
      img: mine ? fullImg(mine.anime_image_path) : f.img,
      type: mine?.anime_media_type_string || '', year: mine?.anime_season?.year || yearOf(mine?.anime_start_date_string),
      score: mine?.score || 0,
    };
  });
  const peopleAt = block.search(/\/people\/\d+\//);
  const charPart = charAt > 0 ? block.slice(charAt - 400, peopleAt > charAt ? peopleAt : undefined) : '';
  const characters = linksIn(charPart, 'character').slice(0, 20).map(c => ({ id: c.id, url: c.url, name: slugName(c.url) || c.alt, img: c.img }));
  return { favorites, characters, days };
}

async function main() {
  let prev = {};
  try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}

  const list = await fullList();
  const byId = new Map(list.map(e => [e.anime_id, e]));
  const count = s => list.filter(e => e.status === s).length;
  const scored = list.filter(e => e.score > 0);

  const stats = {
    watching: count(1), completed: count(2), on_hold: count(3), dropped: count(4), plan: count(6),
    total: list.length,
    episodes: list.reduce((a, e) => a + (e.num_watched_episodes || 0), 0),
    mean: scored.length ? Math.round(scored.reduce((a, e) => a + e.score, 0) / scored.length * 100) / 100 : 0,
    days: prev.stats?.days ?? null,
  };

  // Favourites + "days watched": read straight from the public profile page (fresh every run).
  // Jikan (an open MAL API) is only a backup, because it caches for hours and is often busy.
  let favorites = [], characters = [];
  try {
    const p = await profileFavourites(byId);
    favorites = p.favorites; characters = p.characters;
    if (p.days != null) stats.days = p.days;
  } catch (e) { console.warn('Profile page not read:', e.message); }
  if (!favorites.length) {
    try {
      const fav = (await get(`https://api.jikan.moe/v4/users/${USER}/favorites`, 'json', 2)).data || {};
      favorites = (fav.anime || []).map(a => {
        const mine = byId.get(a.mal_id);
        return {
          id: a.mal_id, title: mine ? (mine.anime_title_eng || mine.anime_title) : a.title, url: a.url || `https://myanimelist.net/anime/${a.mal_id}`,
          img: mine ? fullImg(mine.anime_image_path) : (a.images?.jpg?.large_image_url || a.images?.jpg?.image_url || ''),
          type: a.type || mine?.anime_media_type_string || '', year: a.start_year || '', score: mine?.score || 0,
        };
      });
      if (!characters.length) characters = (fav.characters || []).map(c => ({ id: c.mal_id, name: c.name, url: c.url, img: c.images?.jpg?.image_url || '' }));
    } catch (e) { console.warn('Jikan favourites not read:', e.message); }
  }
  // If everything failed this time, keep the last good copy instead of wiping the section.
  if (!favorites.length && prev.favorites?.length) favorites = prev.favorites;
  if (!characters.length && prev.characters?.length) characters = prev.characters;

  // ---------- chart data for the STATS section ----------
  const tally = arr => Object.entries(arr.reduce((o, k) => (k && (o[k] = (o[k] || 0) + 1), o), {})).sort((x, y) => y[1] - x[1]);
  const seen = list.filter(e => e.status === 1 || e.status === 2);
  const finYear = e => {
    const m = /(\d{2,4})\s*$/.exec(e.finish_date_string || '');
    if (m) { let y = +m[1]; if (y < 100) y += 2000; if (y > 1990 && y < 2100) return y; }
    return e.updated_at ? new Date(e.updated_at * 1000).getFullYear() : null;
  };
  const fin = {};
  list.filter(e => e.status === 2).forEach(e => { const y = finYear(e); if (!y) return; fin[y] = fin[y] || { n: 0, eps: 0 }; fin[y].n++; fin[y].eps += e.num_watched_episodes || 0; });
  const charts = {
    genres: tally(seen.flatMap(e => (e.genres || []).map(g => g && g.name))).slice(0, 12),
    types: tally(seen.map(e => e.anime_media_type_string || 'Other')),
    scores: Array.from({ length: 10 }, (_, i) => list.filter(e => e.score === i + 1).length),
    finished: Object.entries(fin).sort((x, y) => x[0] - y[0]).map(([y, v]) => ({ y: +y, n: v.n, eps: v.eps })),
    eras: tally(seen.map(e => { const y = e.anime_season?.year || yearOf(e.anime_start_date_string); return y ? Math.floor(y / 10) * 10 + 's' : ''; })).sort((x, y) => parseInt(x[0]) - parseInt(y[0])),
  };

  // compact list of everything watched (for the tier-list editor)
  const library = seen.slice().sort((x, y) => (y.score || 0) - (x.score || 0))
    .map(e => { const v = entry(e); return { id: v.id, title: v.title, img: v.img, url: v.url, score: v.score }; });

  const data = {
    charts,
    library,
    user: USER,
    profile: `https://myanimelist.net/profile/${USER}`,
    stats,
    watching: list.filter(e => e.status === 1).map(entry),
    favorites,
    characters,
    top: list.filter(e => e.status === 2 && e.score > 0)
      .sort((a, b) => b.score - a.score || (b.updated_at || 0) - (a.updated_at || 0)).slice(0, 12).map(entry),
  };

  // Only rewrite the file (and so only commit) when something actually changed.
  const strip = o => JSON.stringify({ ...o, updated_at: 0, checked_at: 0 });
  const now = new Date().toISOString();
  if (strip(data) === strip(prev)) { console.log('No changes on MyAnimeList.'); return; }
  await mkdir('data', { recursive: true });
  await writeFile(OUT, JSON.stringify({ ...data, updated_at: now, checked_at: now }, null, 1) + '\n');
  console.log(`Saved ${data.watching.length} watching, ${favorites.length} favourites, ${data.top.length} top rated.`);
}

main().catch(e => { console.error(e); process.exit(1); });
