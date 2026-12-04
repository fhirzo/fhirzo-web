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

  // Favourites + exact "days watched" come from Jikan (an open MyAnimeList API). Keep the last good copy if it's down.
  let favorites = prev.favorites || [], characters = prev.characters || [];
  try {
    const fav = (await get(`https://api.jikan.moe/v4/users/${USER}/favorites`)).data || {};
    favorites = (fav.anime || []).map(a => {
      const mine = byId.get(a.mal_id);
      return {
        id: a.mal_id, title: a.title, url: a.url || `https://myanimelist.net/anime/${a.mal_id}`,
        img: mine ? fullImg(mine.anime_image_path) : (a.images?.jpg?.large_image_url || a.images?.jpg?.image_url || ''),
        type: a.type || mine?.anime_media_type_string || '', year: a.start_year || '',
        score: mine?.score || 0,
      };
    });
    characters = (fav.characters || []).map(c => ({ id: c.mal_id, name: c.name, url: c.url, img: c.images?.jpg?.image_url || '' }));
  } catch (e) { console.warn('Favourites not updated:', e.message); }
  try {
    await sleep(1200);
    const st = (await get(`https://api.jikan.moe/v4/users/${USER}/statistics`)).data?.anime;
    if (st && st.days_watched != null) stats.days = st.days_watched;
  } catch (e) { console.warn('Days watched not updated:', e.message); }

  const data = {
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
