/* Loads the live stats page in a headless browser and saves every counter it reads to counts.json,
   so stats.html can show all numbers instantly. Run by the snapshot workflow. Usage: node dump.js out.json */
const fs = require('fs'); const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2]; let old = {}, kt = {}; try { const j = JSON.parse(fs.readFileSync(out, 'utf8')); old = j.v || {}; kt = j.kt || {}; } catch (e) {}
  const b = await chromium.launch(); const pg = await b.newPage();
  // oldest-saved counters go first, so a run that runs out of time still refreshes the stalest numbers
  await pg.addInitScript(k => { window.DUMP_KT = k; }, kt);
  await pg.goto((process.env.STATS_URL || 'https://agmirage.github.io/stats.html') + '?dump=1&t=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
  const t0 = Date.now();
  while (Date.now() - t0 < 20 * 60000) { if (await pg.evaluate(() => !!window.STATS_DONE)) break; await pg.waitForTimeout(5000); }
  const v = await pg.evaluate(() => V), done = await pg.evaluate(() => !!window.STATS_DONE);
  const now = Date.now(); Object.keys(v).forEach(k => { kt[k] = now; });
  fs.writeFileSync(out, JSON.stringify({ t: now, done, v: Object.assign(old, v), kt }));
  console.log('counters:', Object.keys(v).length, 'done:', done, 'secs:', Math.round((Date.now() - t0) / 1000));
  await b.close();
})();
