/* "My listening": what THIS browser has heard on the hub. Everything stays in localStorage; nothing is sent anywhere.
   A listen = 80% of the song actually heard (dragging the bar forward or skipping doesn't count).
   nqListens    = [[songKey, time, picked], ...] from the day this started. picked: 1 = pressed that song or had it on repeat,
                  0 = shuffle or the queue brought it up; the first entries have no third field (not known)
   nqListenBase = { t, n: {songKey: count} } finished listens saved before that (no dates), copied once from nq-more's counter */
window.NQStats = (function () {
  const LOG = 'nqListens', BASE = 'nqListenBase', MAX = 12000;
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  if (!read(BASE, null)) write(BASE, { t: Date.now(), n: read('nqmSongs-agmirage-hub', {}) });

  let key = null, last = -1, heard = 0, done = false;
  function reset() { key = null; last = -1; heard = 0; done = false; }
  /* call on every timeupdate; returns true the moment a listen is counted */
  function tick(k, t, d, moving, picked) {
    if (k !== key) { reset(); key = k; }
    if (done && t < 2 && last > t) { heard = 0; done = false; } /* started over (repeat) */
    if (moving && last >= 0 && t > last && t - last < 1.5) heard += t - last;
    last = t;
    if (!k || done || !d || !isFinite(d) || heard < d * .8) return false;
    done = true;
    const log = read(LOG, []); log.push([k, Date.now(), picked ? 1 : 0]);
    if (log.length > MAX) { const b = read(BASE, { t: Date.now(), n: {} }); log.splice(0, log.length - MAX).forEach(e => b.n[e[0]] = (b.n[e[0]] || 0) + 1); write(BASE, b); }
    write(LOG, log);
    return true;
  }

  const RANGES = [['today', 'Today'], ['week', 'Past 7 days'], ['month', 'Past 30 days'], ['all', 'All time']];
  let range = read('nqListenRange', 'all');
  let mine = read('nqListenPicked', false); /* only songs I picked */
  const midnight = back => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back); return d.getTime(); };
  const since = () => range === 'today' ? midnight(0) : range === 'week' ? midnight(6) : range === 'month' ? midnight(29) : 0;

  /* most played in the chosen range: [{k, n, days, last}] */
  function ranked(has) {
    const from = since(), m = {};
    const get = k => m[k] || (m[k] = { k, n: 0, days: new Set(), last: 0 });
    read(LOG, []).forEach(([k, t, p]) => { if (t >= from && has(k) && (!mine || p === 1)) { const x = get(k); x.n++; x.days.add(new Date(t).toDateString()); x.last = Math.max(x.last, t); } });
    if (range === 'all' && !mine) { const b = read(BASE, { n: {} }); Object.keys(b.n).forEach(k => { if (has(k) && b.n[k] > 0) get(k).n += b.n[k]; }); }
    return Object.values(m).sort((a, b) => b.n - a.n || b.last - a.last);
  }

  const dayName = t => t >= midnight(0) ? 'Today' : t >= midnight(1) ? 'Yesterday' : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  /* newest first; the same song over and over collapses into one line */
  function recent(has) {
    const from = since(), out = [];
    const log = read(LOG, []);
    for (let i = log.length - 1; i >= 0 && out.length < 30; i--) {
      const [k, t, pk] = log[i]; if (t < from || !has(k) || (mine && pk !== 1)) continue;
      const p = out[out.length - 1];
      if (p && p.k === k && p.day === dayName(t)) p.n++; else out.push({ k, n: 1, day: dayName(t) });
    }
    return out;
  }

  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function html(BY, esc, cur) {
    const has = k => !!BY[k], R = ranked(has), rec = recent(has);
    const total = R.reduce((s, x) => s + x.n, 0);
    const mins = Math.round(R.reduce((s, x) => s + x.n * (BY[x.k].dur || 0), 0) / 60);
    const top = R.length ? R[0].n : 1;
    const row = (k, lead, sub, extra, bar) => { const s = BY[k]; return `
      <button class="st-row${k === cur ? ' playing' : ''}" data-st="${esc(k)}">${lead}
        <img src="${esc(s.thumb)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${esc(s.full)}'">
        <span class="st-main"><b>${esc(s.title)}</b><small>${esc(sub)}</small>${bar ? `<i class="st-bar"><i style="width:${bar}%"></i></i>` : ''}</span>
        <span class="st-n">${extra}</span></button>`; };
    const when = new Date(read(BASE, { t: Date.now() }).t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const chips = `<div class="st-chips" role="group" aria-label="Time range">${RANGES.map(([id, n]) => `<button class="chip${range === id ? ' on' : ''}" data-range="${id}" aria-pressed="${range === id}">${n}</button>`).join('')}</div>`;
    const who = `<div class="st-chips" role="group" aria-label="Which listens">${[[0, 'Everything'], [1, 'Only songs I picked']].map(([v, n]) => `<button class="chip${+mine === v ? ' on' : ''}" data-picked="${v}" aria-pressed="${+mine === v}">${n}</button>`).join('')}</div>`;
    const empty = mine ? 'No picked listens here yet. Press a song (or put one on repeat) and hear it through 🎧' : range === 'all' ? 'Nothing counted yet. Play a song most of the way through and it shows up here.' : 'Nothing counted in this stretch yet. Go play something 🎧';
    return chips + who + `
      <div class="st-sum"><span><b>${total}</b>listens</span><span><b>${R.length}</b>different songs</span><span><b>${mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : mins + 'm'}</b>of music, about</span></div>
      <div class="st-cols">
        <div><h3>Most played</h3>${R.length ? R.slice(0, 50).map((x, i) => row(x.k, `<span class="st-rank">${i + 1}</span>`, BY[x.k].singer + (x.days.size > 1 ? ` · on ${plural(x.days.size, 'day')}` : ''), `×${x.n}`, Math.max(4, Math.round(x.n / top * 100)))).join('') : `<p class="empty">${empty}</p>`}</div>
        <div><h3>Recently played</h3>${rec.length ? rec.map(x => row(x.k, '', BY[x.k].singer, `${x.n > 1 ? `×${x.n} · ` : ''}${x.day}`)).join('') : `<p class="empty">${mine ? empty : `Fills up from ${when} on. Older listens didn't save a date.`}</p>`}</div>
      </div>
      <p class="st-note">Only this browser, only this hub (not IsekaiZero or Suno). A listen counts once you've heard 80% of the song, so skips don't count. Today, 7 days, 30 days and Recently played start on ${when}. All time also has the finished listens this browser had already saved before that. "Songs I picked" means you pressed that song or had it on repeat, not shuffle or the queue. Older listens didn't save that, so they only show under Everything.</p>`;
  }

  return { tick, reset, html, ranked, setPicked: v => { mine = v; write('nqListenPicked', v); }, setRange: r => { range = r; write('nqListenRange', r); }, rangeName: () => RANGES.find(x => x[0] === range)[1] };
})();
