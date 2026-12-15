/* Loads the live stats page in a headless browser and saves every counter it reads to counts.json,
   so stats.html can show all numbers instantly. Run by the snapshot workflow. Usage: node dump.js out.json */
const fs = require('fs'); const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2]; let old = {}; try { old = JSON.parse(fs.readFileSync(out, 'utf8')).v || {}; } catch (e) {}
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto((process.env.STATS_URL || 'https://agmirage.github.io/stats.html') + '?dump=1&t=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
  const t0 = Date.now();
  while (Date.now() - t0 < 12 * 60000) { if (await pg.evaluate(() => !!window.STATS_DONE)) break; await pg.waitForTimeout(5000); }
  const v = await pg.evaluate(() => V), done = await pg.evaluate(() => !!window.STATS_DONE);
  fs.writeFileSync(out, JSON.stringify({ t: Date.now(), done, v: Object.assign(old, v) }));
  console.log('counters:', Object.keys(v).length, 'done:', done, 'secs:', Math.round((Date.now() - t0) / 1000));
  await b.close();
})();
