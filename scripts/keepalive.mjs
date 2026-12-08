// Keeps the free Supabase project awake: free projects get paused after a week with no activity.
// Makes one tiny read (the site settings row) on every 5-minute run. Never fails the job.
import { readFile } from 'node:fs/promises';
const cfg = await readFile('config.js', 'utf8').catch(() => '');
const pick = k => (cfg.match(new RegExp(k + "\\s*:\\s*['\"]([^'\"]+)['\"]")) || [])[1] || '';
const URL_ = pick('SUPABASE_URL').replace(/\/+$/, ''), KEY = pick('SUPABASE_KEY');
if (!URL_ || !KEY) { console.log('No Supabase settings in config.js — skipping.'); process.exit(0); }
try {
  const t = Date.now();
  const r = await fetch(`${URL_}/rest/v1/site?select=id&limit=1`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  console.log(`Supabase ping: HTTP ${r.status} in ${Date.now() - t} ms`);
  if (r.status === 540 || r.status === 503) console.log('⚠ The project looks PAUSED — open supabase.com and click "Restore project".');
} catch (e) { console.log('Supabase ping failed:', e.message); }
