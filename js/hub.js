/* NightQuill author hub */
/* HUB_CFG (set before this script) lets another hub page reuse this engine: the IsekaiZero hub at /iz/ sets its own songs, stories, counter and storage keys. */
const CFG = window.HUB_CFG || {};
const $ = s => document.querySelector(s);
const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const OWNER = (() => { try { return localStorage.getItem(CFG.owner || 'hubOwner') === '1'; } catch (e) { return false; } })();
const AB = 'https://abacus.jasoncameron.dev/hit/' + (CFG.ab || 'agmirage-hub') + '/';
const KP = CFG.pre || 'hub';
const LIVE = location.hostname === 'agmirage.github.io';
const hit = k => { if (LIVE && !OWNER) fetch(AB + k, { keepalive: true, mode: 'no-cors' }).catch(() => {}); };

/* ---------- night sky ---------- */
(function sky() {
  const c = $('#sky'), x = c.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, stars = [];
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = c.width = innerWidth * d; H = c.height = innerHeight * d;
    stars = Array.from({ length: Math.round(innerWidth * innerHeight / 5200) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.3 + .3) * d,
      p: Math.random() * Math.PI * 2, s: .4 + Math.random() * 1.2,
      h: Math.random() < .18 ? 45 : (Math.random() < .5 ? 260 : 220)
    }));
  }
  function draw(t) {
    x.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = .35 + .65 * Math.abs(Math.sin(s.p + t / 1000 * s.s));
      x.fillStyle = `hsla(${s.h},90%,85%,${a})`;
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill();
      if (!still) { s.y -= s.s * .05; if (s.y < 0) s.y = H; }
    }
    if (!still) requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size); requestAnimationFrame(draw);
})();

/* ---------- stories ---------- */
function coverImg(s) {
  const fb = s.fallback ? ` data-fb="${esc(s.fallback)}"` : '';
  return `<img src="${esc(s.cover)}"${fb} alt="${esc(s.title)} cover" loading="lazy" onload="this.classList.add('ok')" onerror="if(this.dataset.fb){this.src=this.dataset.fb;this.dataset.fb=''}">`;
}
async function stories() {
  const data = await (await fetch(CFG.stories || 'data/stories.json', { cache: 'no-cache' })).json();
  const all = [];
  $('#series').innerHTML = data.series.map(se => `
    <div class="series" style="--c:${se.color};--g:${se.glow}">
      <h3 class="series-name">${esc(se.name)}</h3>
      ${se.stories.map(s => { all.push({ ...s, color: se.color, glow: se.glow }); return `
      <article class="story" id="s-${s.id}">
        <div class="cover">${coverImg(s)}${s.soon ? '<span class="badge soon">Coming soon</span>' : (s.adult ? '<span class="badge adult">18+</span>' : '')}${s.isNew ? '<span class="badge new">New</span>' : ''}</div>
        <div class="info">
          <h3>${esc(s.title)}</h3>
          <p class="hook">${esc(s.hook)}</p>
          <p class="line">${esc(s.line)}</p>
          <ul class="facts">${s.facts.filter(f => f !== '18+').map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          ${s.soon ? `<p class="soon-note">In the works now. It will show up here the day it goes live.</p>${s.site ? `<div class="acts" style="margin-top:12px"><a class="btn ghost" href="${esc(s.site)}" target="_blank" rel="noopener" data-hit="site-${s.id}">${esc(s.siteLabel)}</a></div>` : ''}` : `
          <div class="acts">
            <a class="btn solid" href="${esc(s.play)}" target="_blank" rel="noopener" data-hit="play-${s.id}">${esc(CFG.playLabel || 'Play on OOC')}</a>
            ${s.site ? `<a class="btn ghost" href="${esc(s.site)}" target="_blank" rel="noopener" data-hit="site-${s.id}">${esc(s.siteLabel || 'Visit the site')}</a>` : ''}
          </div>`}
        </div>
      </article>`; }).join('')}
    </div>`).join('');

  // cover slideshow in the hero (one at a time)
  const fan = $('#fan'), n = all.length;
  fan.classList.add('slides');
  fan.innerHTML = all.map((s, i) => `<a href="#s-${s.id}" class="${i ? '' : 'on'}" style="--g:${s.glow}" tabindex="-1">${coverImg(s)}</a>`).join('') +
    `<button type="button" class="sarr prev" data-sd="-1" aria-label="Previous story">&#8249;</button><button type="button" class="sarr next" data-sd="1" aria-label="Next story">&#8250;</button>` +
    `<div class="scap" id="scap"></div><div class="sdots">${all.map((s, i) => `<button type="button" data-si="${i}" aria-label="${esc(s.title)}"></button>`).join('')}</div>`;
  let si = 0, sT = 0, sHold = false, sLast = 0;
  const sFit = () => { const a = fan.querySelector('a.on'); if (a && a.offsetWidth) fan.style.setProperty('--cw', a.offsetWidth + 'px'); };
  const sGo = i => { si = (i + n) % n; fan.querySelectorAll('a').forEach((a, j) => a.classList.toggle('on', j === si)); fan.querySelectorAll('.sdots button').forEach((b, j) => b.classList.toggle('on', j === si)); $('#scap').textContent = all[si].title; sFit(); };
  const sRun = () => { clearInterval(sT); sT = setInterval(() => { if (!sHold && !document.hidden && Date.now() - sLast > 10000) sGo(si + 1); }, 4000); };
  const sMan = i => { sLast = Date.now(); sGo(i); sRun(); };
  fan.addEventListener('click', e => { const b = e.target.closest('[data-si]'); if (b) sMan(+b.dataset.si); const r = e.target.closest('[data-sd]'); if (r) sMan(si + +r.dataset.sd); });
  fan.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); sMan(si + (e.key === 'ArrowRight' ? 1 : -1)); } });
  fan.addEventListener('mouseenter', () => { sHold = true; }); fan.addEventListener('mouseleave', () => { sHold = false; });
  fan.querySelectorAll('a img').forEach(im => im.addEventListener('load', sFit)); addEventListener('resize', sFit);
  let sx = null; fan.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sLast = Date.now(); }, { passive: true });
  fan.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 40) sMan(si + (d < 0 ? 1 : -1)); });
  sGo(0); sRun();
  requestAnimationFrame(() => fan.classList.add('ready'));
  if (location.hash.startsWith('#s-')) route();
  document.addEventListener('click', e => { const a = e.target.closest('[data-hit]'); if (a) hit(a.dataset.hit); });
}

/* visitor counter (no account, same service as the Encore site) */
(function count() {
  if (OWNER || !LIVE) return;
  /* once per tab session, same rule as the story sites (a refresh or coming back to the hub in the same tab isn't a new visit) */
  let fresh = true;
  try { if (sessionStorage.getItem(KP + 'V')) fresh = false; else sessionStorage.setItem(KP + 'V', '1'); } catch (e) {}
  if (fresh) hit('visits');
  /* where the visit came from (only what the browser tells us) */
  try { const r = document.referrer || ''; const h = r ? new URL(r).hostname : '';
    if (fresh && !h.endsWith('agmirage.github.io')) hit('from-' + (!h ? 'direct' : /isekaizero/.test(h) ? 'isekaizero' : /ooc\.ai$/.test(h) ? 'ooc' : /discord/.test(h) ? 'discord' : /google|bing|duckduckgo/.test(h) ? 'search' : 'other')); } catch (e) {}
  try { if (!localStorage.getItem(KP + 'Seen')) { localStorage.setItem(KP + 'Seen', '1'); hit('visitors'); } } catch (e) {}
})();

stories();

const audio = document.getElementById("audio");
const HEART = '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.6-9.2C.9 7.9 3 4.5 6.4 4.5c2.1 0 3.6 1.2 4.4 2.6h2.4c.8-1.4 2.3-2.6 4.4-2.6 3.4 0 5.5 3.4 4 6.8-2.1 4.6-9.6 9.2-9.6 9.2z"/></svg>';
/* ================= Music: every song, playlists, Up Next ================= */
const STYLES = [
  ['Rock', /rock|punk|metal/],
  ['Pop', /pop(?!-rock)|idol/],
  ['Ballads & quiet', /ballad|lullaby|nocturne|slow jam|quiet|lo-fi|acoustic|sad/],
  ['Electronic', /electro|edm|synth|hyperpop|dance|drum and bass|future bass|chiptune|club/],
  ['Epic & cinematic', /epic|cinematic|battle|anthem|symphonic|finale|war-drum|taiko/],
  ['Dark & gothic', /dark|gothic|haunting|noir|villain|cabaret|icy/],
  ['Jazz, blues & soul', /jazz|blues|soul|swing|bossa|r&b|big-band/],
  ['Classical & orchestral', /orchestral|classical|waltz|choir|choral|hymn|piano|cello|violin|baroque/],
  ['Latin & world', /latin|tango|flamenco|bossa|afrobeats|ska|reggae|fiesta/],
  ['Hip-hop & rap', /hip-hop|rap|k-pop/],
  ['Folk & country', /folk|country/],
];
const SOURCES = CFG.sources || [
  { key: 'enc', story: 'Encore Academy', base: '/encore-academy/', files: ['data/site.json'], dur: 'data/dur-encore.json', color: '#e9a6ff' },
  { key: 'encx', story: 'Encore Academy', base: '/encore-academy/', files: ['data/spares.json'], dur: 'data/dur-encore.json', spare: true, color: '#e9a6ff' },
  { key: 'v2', story: 'Encore V2: The Doomed Extra (unreleased)', base: '/encore-academy/', files: ['data/site.json'], only: 'v2', color: '#7fd8ff' },
  { key: 'v2x', story: 'Encore V2: The Doomed Extra (unreleased)', base: '/encore-academy/', files: ['data/spares.json'], only: 'v2', spare: true, color: '#7fd8ff' },
  { key: 'ig', story: 'Idol Gate Academy (unreleased)', base: '/idol-gate-academy/', files: ['data/site.json'], color: '#ff8ad8' },
  { key: 'sf', story: 'Star Fusion (unreleased)', base: '', files: ['data/songs.json'], color: '#b9a3ff' },
  { key: 'es', story: 'The Eighth Deadly Sin', base: '', files: ['data/eighth-sin.json'], color: '#ff9a7a', thumb: 'img/es-th.jpg', full: 'img/eighth-sin.jpg' },
  { key: 'sgo', story: 'The Stars Are Going Out', base: '/stars-going-out/', files: ['data/site.json'], color: '#cdb6ff' },
  { key: 'ew', story: 'I Saved Eight Worlds', base: '/eight-worlds/', files: ['data/site.json'], color: '#f7e2a6' },
  { key: 'wt', story: 'I Watched Them Die', base: '/watched-them-die/', files: ['data/site.json'], color: '#f2cf7a' },
  { key: 'de', story: 'Deny Everything', base: '', files: ['data/deny-everything.json'], color: '#c3a6ff' },
  { key: 'rg', story: 'Ruined for Good', base: '', files: ['data/ruined-for-good.json'], color: '#ffb46b' },
  { key: 'ptl', story: 'Play It a Little Louder', base: '', files: ['data/play-it-a-little-louder.json'], color: '#e8b04a' },
  { key: 'single', story: 'Single', base: '', files: ['data/singles.json'], color: '#ff8fb8' },
];
/* Best songs first: the same "Begin here" picks as the Encore sites, so a new listener doesn't start on a weak track. */
const STARTER = CFG.starter || ['skin-and-static', 'rg-ruined-everyone-else', 'rg-just-as-bad', 'rg-ruined-for-good', 'rg-i-dont-beg', 'rg-she-can-keep-dreaming', 'rg-soft-on-me', 'rg-cant-turn-you-off', 'rg-make-me-behave', 'rg-youre-mine-now', 'rg-worst-mistake', 'rg-told-you-so', 'hate-that-i-want-you', 'you-should-be', 'not-quite-an-angel', 'dont-love-me-back', 'you-should-be-you-sure', 'not-quite-an-angel-duet', 'everybody-but-me', 'dont-come-any-closer', 'a-little-louder', 'closer-no-ones-listening', 'ew-every-legend-is-me', 'sgo-why-her', 'es-count-again', 'wt-not-this-time', 'sf-still-yours', 'enc-come-and-take-it', 'enc-noon', 'enc-not-mine', 'enc-send', 'encx-spare-let-your-ego-breathe', 'enc-fight-me', 'v2-v2-day-fourteen', 'v2-v2-not-her', 'v2-v2-spoilers', 'v2-v2-hold-the-door', 'enc-day-off', 'enc-let-you-win', 'enc-born-for-the-crown', 'enc-rematch'];
const COLLS = CFG.colls || [
  { id: 'start', name: 'Start here' },
  { id: 'all', name: 'All songs' },
  { id: 'ptl', name: 'Play It a Little Louder', keys: ['ptl-dont-love-me-back', 'ptl-hate-that-i-want-you', 'ptl-everybody-but-me', 'ptl-cant-turn-you-off', 'ptl-ruined-everyone-else', 'closer-no-ones-listening', 'ptl-strangers-again', 'skin-and-static', 'a-little-louder'] },
  { id: 'rg', name: 'Ruined for Good' },
  { id: 'de', name: 'Deny Everything' },
  { id: 'single', name: 'Singles' },
  { id: 'enc', name: 'Encore Academy' },
  { id: 'encx', name: 'Encore extra takes' },
  { id: 'v2', name: 'Unreleased: Encore V2: The Doomed Extra' },
  { id: 'v2x', name: 'Unreleased: Encore V2 extra takes' },
  { id: 'ig', name: 'Unreleased: Idol Gate Academy' },
  { id: 'sf', name: 'Unreleased: Star Fusion' },
  { id: 'es', name: 'The Eighth Deadly Sin' },
  { id: 'sgo', name: 'The Stars Are Going Out' },
  { id: 'ew', name: 'I Saved Eight Worlds' },
  { id: 'wt', name: 'I Watched Them Die' },
  { id: 'liked', name: 'Loved songs' },
];
const store = {
  get(k, d) { k = (CFG.sp || '') + k; try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { k = (CFG.sp || '') + k; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
let LIB = [], BY = {};
/* a list's songs: an album with `keys` plays them in that order (it can borrow singles, so one song keeps one play and love count) */
const inColl = id => { const c = COLLS.find(x => x.id === id); return c && c.keys ? c.keys.map(k => BY[k]).filter(Boolean) : LIB.filter(s => s.coll === id); };
const STATS = !CFG.sources && window.NQStats ? window.NQStats : null; /* "My listening", main hub only */
/* taken off the player but still on their own site: the Rise Up take sings its own prompt */
const HIDDEN = new Set(['encx-spare-rise-up']);
let PL = store.get('nqPlaylists', []);
let LOVED = new Set(store.get('nqLoved', []));
/* when each song was loved (for Loved > Recently added); loves from before this have no time and stay below, in their old order */
let LOVED_AT = store.get('nqLovedAt', {});
function toggleLove(k) { if (LOVED.has(k)) { LOVED.delete(k); delete LOVED_AT[k]; } else { LOVED.add(k); LOVED_AT[k] = Date.now(); } store.set('nqLovedAt', LOVED_AT); store.set('nqLoved', [...LOVED]); }
/* love counts per song (abacus lv-<key> / ulv-<key>): each browser adds at most +1 net per song; also counts loves saved before Dec 16 */
let loveQ = [], loveT = 0;
function syncLoveHits() {
  if (!LIVE || OWNER) return;
  const sent = store.get('nqLoveSent', {});
  loveQ = [];
  LOVED.forEach(k => { if (!sent[k]) loveQ.push([k, 1]); });
  Object.keys(sent).forEach(k => { if (!LOVED.has(k)) loveQ.push([k, 0]); });
  if (!loveT) loveStep();
}
function loveStep() {
  const it = loveQ.shift(); if (!it) { loveT = 0; return; }
  const sent = store.get('nqLoveSent', {}), k = it[0], on = it[1];
  if (on ? !sent[k] && LOVED.has(k) : sent[k] && !LOVED.has(k)) { hit((on ? 'lv-' : 'ulv-') + k); if (on) sent[k] = 1; else delete sent[k]; store.set('nqLoveSent', sent); }
  loveT = setTimeout(loveStep, 400);
}
{ const ss = store.set; store.set = (k, v) => { ss(k, v); if (k === 'nqLoved') syncLoveHits(); }; }
setTimeout(syncLoveHits, 3000);
let DUR = store.get('nqDur', {});
const V = Object.assign({ coll: 'start', q: '', sort: 'default', style: '', singer: '', takes: true }, store.get('nqView', {}), { panel: 'queue' }); /* the list you were on survives a refresh */
const saveV = () => store.set('nqView', { coll: V.coll, q: V.q, sort: V.sort, style: V.style, singer: V.singer, takes: V.takes });
let Q = store.get('nqQueue', { list: [], base: [], pos: -1, shuffle: false, repeat: 'off', t: 0 });
const savePL = () => store.set('nqPlaylists', PL);
let SEL = null; /* select mode: a Set of picked song keys (kept while you switch lists) */
const saveQ = () => store.set('nqQueue', { ...Q, t: audio.currentTime || 0 });
const styleOf = g => { g = (g || '').toLowerCase(); return STYLES.filter(([, r]) => r.test(g)).map(([n]) => n); };
const nrm = t => String(t || '').toLowerCase();

async function loadLibrary() {
  const out = [];
  await Promise.all(SOURCES.map(async (src, si) => {
    try {
      const durs = src.dur ? await fetch(src.dur).then(r => r.json()).catch(() => ({})) : {};
      for (const f of src.files) {
        const d = await fetch(src.base + f + '?v=1797757714', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); });
        (d.songs || []).forEach((s, i) => {
          if (s.after || s.hub) return;
          if (src.groups && !src.groups.includes(s.group)) return; /* one site.json can feed several collections */ /* s.hub = a song that already lives on this hub */
          if (src.base === '/encore-academy/' && !!s.v2 !== (src.only === 'v2')) return; /* V2 songs get their own collection */
          const key = src.base === '' ? s.id : `${src.key}-${s.id}`;
          if (HIDDEN.has(key)) return;
          let lines = s.lines;
          if (!lines && s.lyrics) lines = s.lyrics.split('\n').map(l => l.trim()).filter(Boolean).map(l => /^\[/.test(l) ? { tag: l.slice(1, l.indexOf(']')).split(' - ')[0] } : { l });
          out.push({
            key, id: s.id, title: s.title, singer: s.singer || '', genre: s.genre || '', styles: styleOf(s.genre),
            coll: src.key, story: src.story, color: src.color, spare: !!src.spare || (s.group === 'spare' || s.group === 'first'), order: STARTER.includes(key) ? -1000 + STARTER.indexOf(key) : si * 1000 + i, seq: si * 1000 + i,
            audio: src.base + 'audio/' + s.id + '.mp3',
            thumb: src.thumb ? src.thumb : src.key === 'sf' ? (s.set === 'Star Fusion rework' ? 'img/sf-th-1.jpg' : 'img/sf-th-2.jpg') : `${src.base}img/th/${s.art}.jpg`,
            full: src.full ? src.full : src.key === 'sf' ? 'img/star-fusion.jpg' : `${src.base}img/${s.art}.jpg`,
            lines: lines || [], synced: !!s.synced || (lines || []).some(l => l && l.t != null), secret: s.secret, feel: s.feel,
            dur: s.dur || durs[s.id] || DUR[key] || 0
          });
        });
      }
    } catch (e) { /* that site is not reachable here (preview): skip it */ }
  }));
  out.sort((a, b) => a.order - b.order);
  // "newest first" = later in each site's own list
  LIB = out; BY = Object.fromEntries(LIB.map(s => [s.key, s]));
  /* All songs default order (the owner Dec 16: not story order): Start here picks first, then one song from each story in turn, so the list mixes stories. Spares go last, mixed the same way. */
  (() => { let n = 0; const st = out.filter(x => x.order < 0); st.forEach(x => x.mix = n++);
    [false, true].forEach(sp => { const by = {}; out.filter(x => x.order >= 0 && x.spare === sp).forEach(x => (by[x.coll] = by[x.coll] || []).push(x));
      const cols = Object.values(by); for (let i = 0; cols.some(c => c[i]); i++) cols.forEach(c => { if (c[i]) c[i].mix = n++; }); }); })();
  Q.list = Q.list.filter(k => BY[k]); Q.base = (Q.base || []).filter(k => BY[k]);
  if (Q.pos >= Q.list.length) Q.pos = Q.list.length - 1;
  PL.forEach(p => p.songs = p.songs.filter(k => BY[k]));
  fillSelects();
  if (!((STATS && V.coll === 'stats') || V.coll === 'start' || V.coll === 'all' || V.coll === 'liked' || COLLS.some(c => c.id === V.coll) || curPL())) V.coll = 'start';
  if (V.style && ![...$('#style').options].some(o => o.value === V.style)) V.style = '';
  if (V.singer && ![...$('#singer').options].some(o => o.value === V.singer)) V.singer = '';
  $('#q').value = V.q; $('#sort').value = V.sort; $('#style').value = V.style; $('#singer').value = V.singer; $('#takes').checked = V.takes;
  renderLib(); renderRows(); renderSide(); restore(); probeDurations();
}

/* durations for songs whose site doesn't list them: read the mp3 header, one at a time */
async function probeDurations() {
  for (const s of LIB.filter(s => !s.dur)) {
    await new Promise(res => {
      const a = new Audio(); a.preload = 'metadata'; a.src = s.audio;
      const done = () => { if (isFinite(a.duration) && a.duration > 0) { s.dur = Math.round(a.duration); DUR[s.key] = s.dur; } a.src = ''; res(); };
      a.onloadedmetadata = done; a.onerror = done; setTimeout(done, 8000);
    });
  }
  store.set('nqDur', DUR); renderRows(true); renderHead();
}

/* ---------- library sidebar ---------- */
function renderLib() {
  const count = id => id === 'start' ? STARTER.filter(k => BY[k]).length : id === 'all' ? LIB.length : id === 'liked' ? [...LOVED].filter(k => BY[k]).length : inColl(id).length;
  $('#lib').innerHTML = `
    <h3>Library</h3>
    ${STATS ? `<button class="lb mine${V.coll === 'stats' ? ' on' : ''}" data-c="stats">📊 My listening</button>` : ''}
    ${COLLS.filter(c => c.id === 'all' || c.id === 'liked' || count(c.id)).map(c => `<button class="lb${V.coll === c.id ? ' on' : ''}" data-c="${c.id}">${esc(c.name)}<span>${count(c.id)}</span></button>`).join('')}
    <h3>Playlists</h3>
    ${PL.map(p => `<button class="lb${V.coll === 'pl:' + p.id ? ' on' : ''}" data-c="pl:${p.id}">${esc(p.name)}<span>${p.songs.length}</span></button>`).join('')}
    <button class="lb new" id="newPl">+ New playlist</button>`;
}
$('#lib').addEventListener('click', e => {
  if (e.target.closest('#newPl')) return askName('New playlist', '', 'Create', (name, from) => { const p = { id: Date.now().toString(36), name, songs: [] }; addKeys(p, collKeys(from)); PL.push(p); savePL(); V.coll = 'pl:' + p.id; renderAll(); if (p.songs.length) toast(`Made ${name} with ${p.songs.length} song${p.songs.length === 1 ? '' : 's'}`); }, true);
  const b = e.target.closest('[data-c]'); if (!b) return;
  V.coll = b.dataset.c; if (V.coll.startsWith('pl:') || V.coll === 'liked') V.sort = 'default';
  $('#sort').value = V.sort; renderAll(); $('#rows').scrollTop = 0;
});
const ownKeys = () => { const pl = curPL(); return pl ? pl.songs.slice() : [...LOVED]; };
const setOwnKeys = keys => { const pl = curPL(); if (pl) { pl.songs = keys; savePL(); } else { LOVED = new Set(keys); store.set('nqLoved', keys); } };
const ownList = () => V.coll === 'liked' || V.coll.startsWith('pl:'); /* lists the listener orders themselves */
const curPL = () => V.coll.startsWith('pl:') ? PL.find(p => 'pl:' + p.id === V.coll) : null;
/* every song in a list, ignoring search/filters (for "start a new playlist from...") */
const collKeys = id => !id ? [] : id === 'start' ? STARTER.filter(k => BY[k]) : id === 'all' ? LIB.map(s => s.key) : id === 'liked' ? [...LOVED].filter(k => BY[k])
  : id.startsWith('pl:') ? ((PL.find(p => 'pl:' + p.id === id) || {}).songs || []).slice() : inColl(id).map(s => s.key);
function addKeys(p, keys) {
  let n = 0; const t = Date.now(); p.added = p.added || {};
  keys.forEach(k => { if (BY[k] && !p.songs.includes(k)) { p.songs.push(k); p.added[k] = t; n++; } });
  return n;
}
/* pick a playlist for a bunch of songs at once */
function openPicker(btn, keys, after) {
  const m = $('#menu'), cur = curPL(), n = keys.length;
  m.innerHTML = `<div class="msep first">Add ${n} song${n === 1 ? '' : 's'} to</div>
    ${PL.filter(p => p !== cur).map(p => { const have = keys.filter(k => p.songs.includes(k)).length; return `<button data-p="${p.id}">${esc(p.name)}${have === n ? ' ✓' : have ? ` <small>(${have} already in)</small>` : ''}</button>`; }).join('')}
    <button data-p="new">+ New playlist</button>`;
  m.hidden = false;
  const r = btn.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(innerWidth - mw - 8, r.left)) + 'px';
  m.style.top = (r.bottom + mh + 8 > innerHeight ? Math.max(8, r.top - mh - 4) : r.bottom + 4) + 'px';
  m.onclick = e => {
    const b = e.target.closest('[data-p]'); if (!b) return; closeMenu();
    if (b.dataset.p === 'new') return askName('New playlist', '', 'Create', name => { const p = { id: Date.now().toString(36), name, songs: [] }; addKeys(p, keys); PL.push(p); savePL(); renderLib(); toast(`Made ${name} with ${p.songs.length} song${p.songs.length === 1 ? '' : 's'}`); after && after(); });
    const p = PL.find(x => x.id === b.dataset.p), added = addKeys(p, keys); savePL(); renderLib();
    toast(added ? `Added ${added} song${added === 1 ? '' : 's'} to ${p.name}${added < n ? ` (${n - added} already there)` : ''}` : `All of these are already in ${p.name}`);
    after && after();
  };
  const f = m.querySelector('button'); f && f.focus();
}
function endSelect() { SEL = null; document.body.classList.remove('sel-mode'); renderRows(); }

/* ---------- song list ---------- */
function fillSelects() {
  const st = [...new Set(LIB.flatMap(s => s.styles))];
  $('#style').innerHTML = '<option value="">All styles</option>' + STYLES.map(([n]) => n).filter(n => st.includes(n)).map(n => `<option>${esc(n)}</option>`).join('');
  const sg = {}; LIB.forEach(s => s.singer.split(/\s*(?:&|,| and | x )\s*/).forEach(n => { n = n.trim(); if (n) sg[n] = (sg[n] || 0) + 1; }));
  $('#singer').innerHTML = '<option value="">All singers</option>' + Object.keys(sg).sort((a, b) => a.localeCompare(b)).map(n => `<option value="${esc(n)}">${esc(n)} (${sg[n]})</option>`).join('');
}
function visible() {
  const pl = curPL();
  if (STATS && V.coll === 'stats') return STATS.ranked(k => !!BY[k]).map(x => BY[x.k]);
  let L = pl ? pl.songs.map(k => BY[k]) : V.coll === 'start' ? STARTER.map(k => BY[k]).filter(Boolean) : V.coll === 'all' ? LIB.slice() : V.coll === 'liked' ? [...LOVED].map(k => BY[k]).filter(Boolean) : inColl(V.coll);
  if (!V.takes && !pl && V.coll !== 'encx' && V.coll !== 'v2x') L = L.filter(s => !s.spare);
  if (V.style) L = L.filter(s => s.styles.includes(V.style));
  if (V.singer) L = L.filter(s => nrm(s.singer).includes(nrm(V.singer)));
  if (V.q) {
    const q = nrm(V.q);
    L = L.filter(s => (nrm(s.title) + ' ' + nrm(s.singer) + ' ' + nrm(s.genre) + ' ' + nrm(s.story)).includes(q) || s.lines.some(x => x.l && nrm(x.l).includes(q)));
  }
  const by = { title: (a, b) => a.title.localeCompare(b.title), singer: (a, b) => a.singer.localeCompare(b.singer) || a.title.localeCompare(b.title),
    story: (a, b) => a.story.localeCompare(b.story) || a.order - b.order, long: (a, b) => b.dur - a.dur, short: (a, b) => (a.dur || 1e9) - (b.dur || 1e9), new: (a, b) => b.seq - a.seq };
  if (V.sort === 'added' && ownList()) {
    const ts = pl ? (k => (pl.added && pl.added[k]) || pl.songs.indexOf(k)) : (k => LOVED_AT[k] || [...LOVED].indexOf(k));
    L.sort((a, b) => ts(b.key) - ts(a.key));
  } else if (by[V.sort]) L.sort(by[V.sort]);
  else if (V.sort === 'default' && V.coll === 'all' && !pl) L.sort((a, b) => a.mix - b.mix);
  return L;
}
const fmt = s => (s && isFinite(s)) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '';
const totalTime = L => { const m = Math.round(L.reduce((t, s) => t + (s.dur || 0), 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m} min`; };
function renderHead() {
  const pl = curPL(), L = visible();
  if (STATS && V.coll === 'stats') {
    $('#mhead').innerHTML = `<div class="mh-text"><h2>My listening</h2><p>${esc(STATS.rangeName())}</p></div><div class="mh-btns"><button class="btn solid" id="mPlay" ${L.length ? '' : 'disabled'}>▶ Play my most played</button></div>`;
    $('#mPlay').onclick = () => playList(L.map(s => s.key), 0, false);
    return;
  }
  const name = pl ? pl.name : (COLLS.find(c => c.id === V.coll) || {}).name || 'Songs';
  $('#mhead').innerHTML = `
    <div class="mh-text"><h2>${esc(name)}</h2><p>${L.length} song${L.length === 1 ? '' : 's'}${L.length ? ', ' + totalTime(L) : ''}${pl ? ' · your playlist' : ''}</p></div>
    <div class="mh-btns">
      <button class="btn solid" id="mPlay" ${L.length ? '' : 'disabled'}>▶ Play</button>
      <button class="btn ghost" id="mShuf" ${L.length ? '' : 'disabled'}>⤮ Shuffle</button>
      ${!pl && (V.coll === 'start' || V.coll === 'all') ? '<button class="btn ghost" id="mQuiz">🎧 Find my song</button>' : ''}
      ${pl ? '<button class="btn ghost small" id="plRen">Rename</button><button class="btn ghost small" id="plDel">Delete</button>' : ''}
      ${L.length ? `<button class="btn ghost small" id="mAddAll">+ Add ${L.length === 1 ? 'it' : `all ${L.length}`} to a playlist</button><button class="btn ghost small" id="mSel">Select songs</button>` : ''}
    </div>${SEL ? `<div class="selbar" role="toolbar" aria-label="Selected songs"><b>${SEL.size} selected</b>
      <button class="btn ghost small" id="sAll">${L.length && L.every(s => SEL.has(s.key)) ? 'Unselect these' : 'Select all shown'}</button>
      <button class="btn solid small" id="sAdd" ${SEL.size ? '' : 'disabled'}>Add to playlist ▾</button>
      ${pl ? `<button class="btn ghost small" id="sRm" ${SEL.size ? '' : 'disabled'}>Remove from this playlist</button>` : ''}
      <button class="btn ghost small" id="sDone">Done</button>
      <span class="selhint">Tap songs to pick them. You can switch to other lists and keep picking.</span></div>` : ''}${V.coll === 'es' ? esEggHTML() : ''}${V.coll === 'de' ? '<img class="album-art" src="img/deny-everything.jpg" alt="Deny Everything album cover">' : ''}${V.coll === 'rg' ? '<img class="album-art" src="img/ruined-for-good.jpg" alt="Ruined for Good album cover">' : ''}${V.coll === 'ptl' ? '<img class="album-art" src="img/play-it-a-little-louder.jpg" alt="Play It a Little Louder album cover">' : ''}`;
  $('#mPlay') && ($('#mPlay').onclick = () => playList(L.map(s => s.key), 0, false));
  $('#mQuiz') && ($('#mQuiz').onclick = () => window.SQ && SQ.open());
  $('#mShuf') && ($('#mShuf').onclick = () => playList(L.map(s => s.key), Math.floor(Math.random() * L.length), true));
  $('#mAddAll') && ($('#mAddAll').onclick = e => { e.stopPropagation(); openPicker(e.currentTarget, L.map(s => s.key)); });
  $('#mSel') && ($('#mSel').onclick = () => { if (SEL) return endSelect(); SEL = new Set(); document.body.classList.add('sel-mode'); renderRows(); });
  if (SEL) {
    $('#mSel').textContent = 'Stop selecting';
    $('#sAll').onclick = () => { const all = L.length && L.every(s => SEL.has(s.key)); L.forEach(s => all ? SEL.delete(s.key) : SEL.add(s.key)); renderRows(); };
    $('#sAdd').onclick = e => { e.stopPropagation(); openPicker(e.currentTarget, [...SEL].filter(k => BY[k]), endSelect); };
    $('#sDone').onclick = endSelect;
    if (pl) $('#sRm').onclick = () => { const n = pl.songs.filter(k => SEL.has(k)).length; pl.songs = pl.songs.filter(k => !SEL.has(k)); savePL(); SEL = null; document.body.classList.remove('sel-mode'); renderAll(); toast(`Removed ${n} song${n === 1 ? '' : 's'}`); };
  }
  if (pl) {
    $('#plRen').onclick = () => askName('Rename playlist', pl.name, 'Save', n => { pl.name = n; savePL(); renderAll(); });
    $('#plDel').onclick = () => askName(`Delete "${pl.name}"? Type DELETE to confirm`, '', 'Delete', n => { if (n.trim().toUpperCase() !== 'DELETE') return; PL = PL.filter(p => p !== pl); savePL(); V.coll = 'all'; renderAll(); });
  }
}
let lastRows = '';
function renderRows(soft) {
  if (DRAGGING) { dragPending.rows = true; return; } /* never redraw the list under a drag */
  saveV();
  const mine = !!STATS && V.coll === 'stats';
  $('#music').classList.toggle('stats-on', mine);
  if (mine && SEL) { SEL = null; document.body.classList.remove('sel-mode'); }
  renderHead();
  if (mine) { const h = STATS.html(BY, esc, Q.list[Q.pos]); if (soft && h === lastRows) return; lastRows = h; $('#rows').innerHTML = h; return; }
  const L = visible(), pl = curPL(), cur = Q.list[Q.pos];
  const own = ownList(), drag = own && !SEL && V.sort === 'default' && !V.q && !V.style && !V.singer;
  const so = $('#sort'); so.options[0].text = own ? 'My order' : V.coll === 'all' ? 'Recommended (mixed)' : 'Story order'; so.querySelector('[value=added]').hidden = !own;
  if (!own && V.sort === 'added') { V.sort = 'default'; so.value = 'default'; }
  const html = L.length ? L.map((s, i) => `
    <div class="row${s.key === cur ? ' playing' : ''}${SEL && SEL.has(s.key) ? ' picked' : ''}" role="listitem" data-k="${s.key}" data-i="${i}">
      ${drag ? '<span class="grip" title="Drag to reorder" aria-hidden="true">⠿</span>' : ''}${SEL ? `<span class="r-chk" role="checkbox" aria-checked="${SEL.has(s.key)}" aria-label="Pick ${esc(s.title)}"></span>` : ''}
      <button class="r-play" aria-label="Play ${esc(s.title)}"><img src="${esc(s.thumb)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${esc(s.full)}'"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></button>
      <div class="r-main"><b>${esc(s.title)}${s.spare ? ' <em class="tag">extra take</em>' : ''}</b><span>${esc(s.singer)}</span></div>
      <span class="r-story" style="--c:${s.color}">${esc(s.story)}</span>
      <span class="r-genre">${esc(s.genre)}</span>
      <button class="r-love${LOVED.has(s.key) ? ' on' : ''}" aria-label="${LOVED.has(s.key) ? 'Unlove' : 'Love'} ${esc(s.title)}">${HEART}</button>
      <span class="r-dur">${fmt(s.dur)}</span>
      <button class="r-more" aria-label="More for ${esc(s.title)}" aria-haspopup="menu">⋯</button>
    </div>`).join('') : `<p class="empty">${pl ? 'This playlist is empty. Open any story or Loved songs and tap “+ Add all to a playlist”, or “Select songs” to pick a few. The ⋯ button on a song works too.' : V.coll === 'liked' ? 'Tap ♡ on any song to keep it here.' : 'No songs match. Try clearing the search or filters.'}</p>`;
  if (soft && html === lastRows) return;
  lastRows = html; $('#rows').innerHTML = html;
  const tip = own && L.length > 1 ? (drag ? '<p class="ord-tip">Drag ⠿ to put these songs in your own order.</p>'
    : V.sort !== 'default' && !V.q && !V.style && !V.singer ? '<p class="ord-tip">Sorted for now. <button class="lnk" id="keepOrd">Keep this order</button></p>' : '') : '';
  if (tip) $('#rows').insertAdjacentHTML('afterbegin', tip);
  const ko = $('#keepOrd'); if (ko) ko.onclick = () => { const keys = L.map(s => s.key); if (pl) { pl.songs = keys; savePL(); } else { LOVED = new Set(keys); store.set('nqLoved', keys); } V.sort = 'default'; so.value = 'default'; renderRows(); toast('Saved as your order'); };
  if (drag) sortable($('#rows'), '.row', (from, to) => {
    /* move by song, not by position: the stored list can hold songs this view hides (extra takes etc.) */
    const k = L[from].key, t = L[to].key, a = pl ? pl.songs : [...LOVED];
    const i = a.indexOf(k); if (i < 0 || a.indexOf(t) < 0) return renderRows();
    a.splice(i, 1); const j = a.indexOf(t); a.splice(to > from ? j + 1 : j, 0, k);
    if (pl) savePL(); else { LOVED = new Set(a); store.set('nqLoved', a); }
    renderRows();
  });
}
function renderAll() { renderLib(); renderRows(); paintLove(); }
function paintLove() {
  const k = Q.list[Q.pos], on = !!k && LOVED.has(k);
  ['#barLove', '#npLove'].forEach(id => { const b = $(id); if (!b) return; b.innerHTML = HEART; b.classList.toggle('on', on); b.disabled = !k; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Unlove this song' : 'Love this song'); });
}
function toggleLoveCurrent() {
  const k = Q.list[Q.pos]; if (!k) return;
  const was = LOVED.has(k); toggleLove(k); renderAll();
  toast(was ? 'Removed from Loved songs' : 'Added to Loved songs');
}
$('#barLove').onclick = toggleLoveCurrent; $('#npLove').onclick = toggleLoveCurrent;
$('#q').addEventListener('input', e => { V.q = e.target.value; renderRows(); });
$('#sort').onchange = e => { V.sort = e.target.value; renderRows(); };
$('#style').onchange = e => { V.style = e.target.value; renderRows(); };
$('#singer').onchange = e => { V.singer = e.target.value; renderRows(); };
$('#takes').onchange = e => { V.takes = e.target.checked; renderRows(); };
$('#rows').addEventListener('click', e => {
  const pk = e.target.closest('[data-picked]'); if (pk) { STATS.setPicked(pk.dataset.picked === '1'); renderRows(); return; }
  const rg = e.target.closest('[data-range]'); if (rg) { STATS.setRange(rg.dataset.range); renderRows(); return; }
  const st = e.target.closest('[data-st]'); if (st) { const keys = visible().map(s => s.key); if (!keys.includes(st.dataset.st)) keys.unshift(st.dataset.st); playList(keys, keys.indexOf(st.dataset.st), Q.shuffle, true); return; }
  const row = e.target.closest('.row'); if (!row) return;
  const k = row.dataset.k;
  if (e.target.closest('.r-more')) return openMenu(e.target.closest('.r-more'), k);
  if (e.target.closest('.r-love')) { toggleLove(k); renderAll(); return; }
  if (e.target.closest('.grip')) return;
  if (SEL) { SEL.has(k) ? SEL.delete(k) : SEL.add(k); row.classList.toggle('picked', SEL.has(k)); const c = row.querySelector('.r-chk'); c && c.setAttribute('aria-checked', SEL.has(k)); renderHead(); return; }
  const L = visible(); playList(L.map(s => s.key), +row.dataset.i, Q.shuffle, true);
});
$('#rows').addEventListener('dblclick', e => e.preventDefault());

/* ---------- ⋯ menu ---------- */
function openMenu(btn, k) {
  const pl = curPL(), s = BY[k], m = $('#menu');
  m.innerHTML = `
    <button data-a="next">Play next</button>
    <button data-a="later">Add to Up Next</button>
    <div class="msep">Add to playlist</div>
    ${PL.map(p => `<button data-a="pl" data-p="${p.id}">${esc(p.name)}${p.songs.includes(k) ? ' ✓' : ''}</button>`).join('')}
    <button data-a="newpl">+ New playlist</button>
    ${ownList() && !V.q && !V.style && !V.singer ? `<div class="msep">Move in ${pl ? 'this playlist' : 'Loved songs'}</div><button data-a="top">Move to top</button><button data-a="pos">Move to position…</button><button data-a="bottom">Move to bottom</button>` : ''}
    ${pl ? '<div class="msep"></div><button data-a="rm">Remove from this playlist</button>' : ''}`;
  m.hidden = false;
  const r = btn.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(innerWidth - mw - 8, r.right - mw)) + 'px';
  m.style.top = (r.bottom + mh + 8 > innerHeight ? Math.max(8, r.top - mh - 4) : r.bottom + 4) + 'px';
  m.onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a; closeMenu();
    if (a === 'next') { insertNext(k); toast(`"${s.title}" plays next`); }
    if (a === 'later') { appendQ(k); toast(`Added "${s.title}" to Up Next`); }
    if (a === 'pl') { const p = PL.find(x => x.id === b.dataset.p); if (!p.songs.includes(k)) { p.songs.push(k); (p.added = p.added || {})[k] = Date.now(); savePL(); renderLib(); toast(`Added to ${p.name}`); } else toast(`"${s.title}" is already in ${p.name}`); }
    if (a === 'newpl') askName('New playlist', '', 'Create', name => { PL.push({ id: Date.now().toString(36), name, songs: [k] }); savePL(); renderLib(); toast(`Made ${name}`); });
    if (a === 'top' || a === 'bottom' || a === 'pos') {
      const keys = ownKeys(), from = keys.indexOf(k);
      const go = to => { to = Math.max(0, Math.min(keys.length - 1, to)); keys.splice(from, 1); keys.splice(to, 0, k); setOwnKeys(keys); V.sort = 'default'; $('#sort').value = 'default'; renderRows(); toast(`Moved to #${to + 1}`); };
      if (a === 'top') go(0); else if (a === 'bottom') go(keys.length - 1);
      else askName(`Move "${s.title}" to position (1 to ${keys.length})`, String(from + 1), 'Move', n => { const v = parseInt(n, 10); if (v > 0) go(v - 1); });
    }
    if (a === 'rm') { pl.songs = pl.songs.filter(x => x !== k); savePL(); renderAll(); }
  };
  m.querySelector('button').focus();
}
function closeMenu() { $('#menu').hidden = true; }
document.addEventListener('click', e => { if (!e.target.closest('#menu') && !e.target.closest('.r-more') && !e.target.closest('#mAddAll,#sAdd')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (SEL && $('#menu').hidden && $('#modal').hidden) endSelect(); closeMenu(); closeModal(); } });

/* ---------- name dialog (no browser prompts) ---------- */
let modalCb = null;
function askName(title, val, ok, cb, from) {
  $('#mtitle').textContent = title; $('#minput').value = val; $('#mok').textContent = ok; modalCb = cb;
  const fl = $('#mfromL'); if (fl) { fl.hidden = !from; if (from) {
    const cnt = id => collKeys(id).length, opt = (v, n) => `<option value="${esc(v)}">${esc(n)} (${cnt(v)})</option>`;
    $('#mfrom').innerHTML = '<option value="">Nothing yet (empty)</option>' + opt('liked', 'Loved songs') + COLLS.filter(c => c.id !== 'liked' && cnt(c.id)).map(c => opt(c.id, c.name)).join('') + PL.map(p => opt('pl:' + p.id, 'Copy of ' + p.name)).join('');
    $('#mfrom').value = V.coll !== 'start' && V.coll !== 'all' && [...$('#mfrom').options].some(o => o.value === V.coll) ? V.coll : '';
  } }
  $('#modal').hidden = false; setTimeout(() => $('#minput').focus(), 30);
}
function closeModal() { $('#modal').hidden = true; modalCb = null; }
$('#mform').onsubmit = e => { e.preventDefault(); const v = $('#minput').value.trim(); const cb = modalCb; closeModal(); const fl = $('#mfromL'); if (v && cb) cb(v, fl && !fl.hidden ? $('#mfrom').value : ''); };
$('#mcancel').onclick = closeModal;
$('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };

let toastT;
function toast(t) { let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), t.length > 40 ? 4500 : 1800); }

/* ---------- queue + shuffle ---------- */
/* smart shuffle: random, but no same singer or same story twice in a row when it can help it */
function smartShuffle(keys, prevKey) {
  const a = keys.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const out = []; let prev = prevKey ? BY[prevKey] : null;
  while (a.length) {
    let pick = a.findIndex((k, i) => i < 8 && (!prev || (BY[k].singer !== prev.singer && BY[k].coll !== prev.coll)));
    if (pick < 0) pick = a.findIndex((k, i) => i < 8 && (!prev || BY[k].singer !== prev.singer));
    if (pick < 0) pick = 0;
    const k = a.splice(pick, 1)[0]; out.push(k); prev = BY[k];
  }
  return out;
}
function playList(keys, i, shuffle, picked) {
  if (!keys.length) return;
  Q.base = keys.slice(); Q.shuffle = !!shuffle;
  const first = keys[i] || keys[0];
  Q.list = shuffle ? [first, ...smartShuffle(keys.filter(k => k !== first), first)] : keys.slice();
  Q.pos = shuffle ? 0 : Math.max(0, keys.indexOf(first));
  start(true, 0, picked);
}
function insertNext(k) { if (Q.pos < 0) { Q.list = [k]; Q.pos = 0; start(true); return; } Q.list.splice(Q.pos + 1, 0, k); saveQ(); renderSide(); }
function appendQ(k) { if (Q.pos < 0) { Q.list = [k]; Q.pos = 0; start(true); return; } Q.list.push(k); saveQ(); renderSide(); }
function setShuffle(on) {
  Q.shuffle = on; const cur = Q.list[Q.pos];
  if (cur) {
    const done = Q.list.slice(0, Q.pos + 1);
    const rest = Q.list.slice(Q.pos + 1);
    if (on) {
      /* mix the WHOLE playlist (songs before this one too), not just what was left after it */
      const pool = (Q.base.length ? Q.base : Q.list).filter(k => k !== cur);
      const added = rest.filter(k => !Q.base.includes(k)); /* songs you queued by hand stay up front */
      Q.list = [cur, ...added, ...smartShuffle(pool.filter(k => !added.includes(k)), cur)]; Q.pos = 0;
    }
    else {
      /* back to the playlist's own order, carrying on from this song */
      const bi = Q.base.indexOf(cur); const added = rest.filter(k => !Q.base.includes(k));
      if (bi >= 0) { Q.list = [...Q.base.slice(0, bi + 1), ...added, ...Q.base.slice(bi + 1)]; Q.pos = bi; }
      else Q.list = done.concat(added, Q.base);
    }
  }
  saveQ(); paintToggles(); renderSide(); toast(on ? 'Shuffle on: Up Next is mixed' : 'Shuffle off: back in order');
}
const REP = ['off', 'all', 'one'];
function cycleRepeat() { Q.repeat = REP[(REP.indexOf(Q.repeat) + 1) % 3]; saveQ(); paintToggles(); toast(Q.repeat === 'off' ? 'Repeat off' : Q.repeat === 'all' ? 'Repeat all' : 'Repeat this song'); }
function paintToggles() {
  $('#shuf').classList.toggle('on', Q.shuffle); $('#shuf').setAttribute('aria-pressed', Q.shuffle);
  $('#rep').classList.toggle('on', Q.repeat !== 'off'); $('#rep').textContent = Q.repeat === 'one' ? '↻1' : '↻';
  $('#rep').setAttribute('aria-label', 'Repeat ' + Q.repeat);
  const ns = $('#np [data-c=shuf]'), nr = $('#np [data-c=rep]');
  if (ns) { ns.classList.toggle('on', Q.shuffle); nr.classList.toggle('on', Q.repeat !== 'off'); nr.textContent = Q.repeat === 'one' ? '↻1' : '↻'; }
}

/* ---------- Eighth Sin easter egg: hear every Eighth Sin song all the way through (real listening, seeking doesn't count) -> /Code code for the OOC story ---------- */
const ES_EGG = 'Hope, I\'m sorry', ES_EGG1 = 'Count again';
let esHeard = store.get('esHeard', {}), esLis = 0, esLast = -1;
const esTest = /[?&]eggtest\b/.test(location.search) && OWNER;
const esSongs = () => LIB.filter(x => x.coll === 'es').map(x => x.key);
const esHit = k => { if (LIVE && !OWNER) fetch('https://abacus.jasoncameron.dev/hit/agmirage-eighth3/' + k, { keepalive: true, mode: 'no-cors' }).catch(() => {}); };
function esEggHTML() {
  const L = esSongs(), n = L.filter(k => esHeard[k]).length;
  if (!L.length) return '';
  if (esTest || n >= L.length) return `<div class="egg got"><span class="k">🗝 YOU HEARD THEM ALL</span><span class="code">${esc(ES_EGG)}</span><p>A secret code for The Eighth Deadly Sin. In the story, pick /Code from the command menu, type this after it, and remember someone you were never supposed to remember. It keeps going until you leave it, and plays best on the Superb model.</p><button class="btn ghost small" type="button" id="esCopy">Copy the code</button></div>`;
  return `<div class="egg${n ? ' got' : ''}"><span class="k">🗝 SEALED</span><div class="bar"><i style="width:${n / L.length * 100}%"></i></div><p>Songs heard all the way through: <b>${n} / ${L.length}</b>. ${n ? 'Hear every one for one more code.' : 'Hear one all the way through for a secret code, and every one for another.'}</p>${n ? `<span class="code">${esc(ES_EGG1)}</span><p>A secret code for The Eighth Deadly Sin. In the story, pick /Code from the command menu and type this after it. It plays best on the Superb model.</p><button class="btn ghost small" type="button" id="esCopy1">Copy the code</button>` : ''}</div>`;
}
document.addEventListener('click', e => { const b1 = e.target.closest('#esCopy1'); if (b1) { esHit('egg-copy'); try { navigator.clipboard.writeText(ES_EGG1).then(() => { b1.textContent = 'Copied'; }, () => { b1.textContent = ES_EGG1; }); } catch (er) { b1.textContent = ES_EGG1; } return; } const b = e.target.closest('#esCopy'); if (!b) return; esHit('egg-copy'); try { navigator.clipboard.writeText(ES_EGG).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = ES_EGG; }); } catch (er) { b.textContent = ES_EGG; } });
function esTrack(t, d) {
  const k = Q.list[Q.pos];
  if (!k || !k.startsWith('es-') || esHeard[k]) { esLast = t; return; }
  if (esLast >= 0 && t > esLast && t - esLast < 1.5) esLis += t - esLast;
  esLast = t;
  if (d && esLis >= d * .85) {
    esHeard[k] = 1; store.set('esHeard', esHeard);
    const L = esSongs();
    if (!store.get('esEggSongs1', 0)) { store.set('esEggSongs1', 1); esHit('egg-songs-1'); }
    if (L.every(x => esHeard[x]) && !store.get('esEggSongs', 0)) { store.set('esEggSongs', 1); esHit('egg-songs'); }
    if (V.coll === 'es') renderHead();
  }
}

/* ---------- player ---------- */
let counted = {};
function start(autoplay, at, picked) {
  const s = BY[Q.list[Q.pos]]; if (!s) return;
  Q.pick = !!picked; /* did the listener press this song (vs shuffle / queue)? only used by My listening */
  audio.src = s.audio; if (at) audio.currentTime = at;
  if (autoplay) audio.play().catch(() => {});
  $('#barArt').src = s.thumb; $('#barArt').onerror = () => { $('#barArt').onerror = null; $('#barArt').src = s.full; };
  $('#barTitle').textContent = s.title; $('#barSub').textContent = `${s.singer} · ${s.story}`;
  document.body.classList.add('has-song');
  if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.singer, album: s.story, artwork: [{ src: new URL(s.thumb, location.href).href, sizes: '360x360', type: 'image/jpeg' }] });
  esLis = 0; esLast = -1; STATS && STATS.reset();
  counted = {}; if (autoplay) { hit('plays'); hit('p-' + s.key); }
  saveQ(); paintToggles(); renderRows(true); renderSide(); markPlaying(); renderNP(); paintLove();
}
function markPlaying() { const cur = Q.list[Q.pos]; document.querySelectorAll('.row').forEach(r => r.classList.toggle('playing', r.dataset.k === cur)); }
function next(auto) {
  if (auto && Q.repeat === 'one') { audio.currentTime = 0; audio.play(); return; }
  if (Q.pos + 1 < Q.list.length) Q.pos++;
  else if (Q.repeat === 'all' || !auto) { if (Q.shuffle) { const cur = Q.list[Q.pos]; Q.list = smartShuffle(Q.base.length ? Q.base : Q.list, cur); } Q.pos = 0; }
  else { audio.pause(); return; }
  start(true);
}
function prev() { if (audio.currentTime > 4 || Q.pos <= 0) { audio.currentTime = 0; return; } Q.pos--; start(true); }
function restore() { paintToggles(); if (Q.pos >= 0 && Q.list[Q.pos]) start(false, Q.t || 0, Q.pick); }
audio.addEventListener('play', () => { $('#pp').textContent = '⏸'; $('#pp').setAttribute('aria-label', 'Pause'); document.body.classList.add('is-playing'); npPP(); });
audio.addEventListener('pause', () => { $('#pp').textContent = '▶'; $('#pp').setAttribute('aria-label', 'Play'); document.body.classList.remove('is-playing'); saveQ(); npPP(); });
audio.addEventListener('loadedmetadata', () => { const s = BY[Q.list[Q.pos]]; if (s && !s.dur && isFinite(audio.duration)) { s.dur = Math.round(audio.duration); DUR[s.key] = s.dur; store.set('nqDur', DUR); } $('#tdur').textContent = fmt(audio.duration); });
let lastSave = 0;
audio.addEventListener('timeupdate', () => {
  const d = audio.duration || 0, t = audio.currentTime;
  if (!seeking) $('#seek').value = d ? Math.round(t / d * 1000) : 0;
  $('#tcur').textContent = fmt(t) || '0:00';
  if (d && t / d > .8 && !counted.f) { counted.f = 1; hit('f-' + Q.list[Q.pos]); }
  if (Date.now() - lastSave > 5000) { lastSave = Date.now(); saveQ(); }
  syncLyrics(t); npTick(t, d); esTrack(t, d);
  if (STATS && STATS.tick(Q.list[Q.pos], t, d, !audio.paused && !audio.seeking, Q.pick || Q.repeat === 'one') && V.coll === 'stats') renderRows(true);
});
audio.addEventListener('ended', () => next(true));
let seeking = false;
$('#seek').addEventListener('input', e => { seeking = true; if (audio.duration) $('#tcur').textContent = fmt(e.target.value / 1000 * audio.duration); });
$('#seek').addEventListener('change', e => { seeking = false; if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; });
$('#pp').onclick = () => { if (Q.pos < 0) { const L = visible(); if (L.length) playList(L.map(s => s.key), 0, Q.shuffle); return; } audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
$('#next').onclick = () => next(false);
$('#prev').onclick = prev;
$('#shuf').onclick = () => setShuffle(!Q.shuffle);
$('#rep').onclick = cycleRepeat;
$('#vol').value = store.get('nqVol', 100); audio.volume = $('#vol').value / 100;
$('#vol').oninput = e => { audio.volume = e.target.value / 100; store.set('nqVol', +e.target.value); };
if ('mediaSession' in navigator) {
  try {
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => next(false));
    navigator.mediaSession.setActionHandler('previoustrack', prev);
  } catch (e) {}
}
document.addEventListener('keydown', e => {
  if (e.target.closest('input,select,textarea,[contenteditable]') || !$('#modal').hidden) return;
  if (e.code === 'Space') { e.preventDefault(); $('#pp').click(); }
});

/* ---------- side panel: Up Next + Lyrics ---------- */
function openPanel(p) {
  V.panel = p; document.body.classList.add('side-open');
  if (!location.hash.startsWith('#music')) location.hash = 'music';
  renderSide();
}
function closePanel() { document.body.classList.remove('side-open'); renderSide(); }
$('#qBtn').onclick = () => (document.body.classList.contains('side-open') && V.panel === 'queue') ? closePanel() : openPanel('queue');
$('#lyrBtn').onclick = () => (document.body.classList.contains('side-open') && V.panel === 'lyrics') ? closePanel() : openPanel('lyrics');
$('#barArtBtn').onclick = () => openNP();
$('#sideX').onclick = closePanel;
document.querySelector('.side-tabs').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { V.panel = b.dataset.p; renderSide(); } });
function qItem(k, i, cls) {
  const s = BY[k];
  return `<div class="qi ${cls}" data-i="${i}">${cls === 'up' ? '<span class="grip" aria-hidden="true">⠿</span>' : ''}<img src="${esc(s.thumb)}" alt="" onerror="this.onerror=null;this.src='${esc(s.full)}'"><div><b>${esc(s.title)}</b><span>${esc(s.singer)}</span></div>${cls === 'up' ? `<button class="qx" aria-label="Remove ${esc(s.title)} from Up Next">✕</button>` : ''}</div>`;
}
function fillQueue(body) {
  const cur = Q.list[Q.pos], up = Q.list.slice(Q.pos + 1);
  body.innerHTML = !cur ? '<p class="empty">Nothing playing yet. Pick any song and the rest of that list lines up here.</p>' : `
    <h4>Now playing</h4>${qItem(cur, Q.pos, 'now')}
    <div class="qh"><h4>Up next <small>${up.length} song${up.length === 1 ? '' : 's'}${Q.shuffle ? ', shuffled' : ''}</small></h4>
      <span>${Q.shuffle ? '<button class="lnk q-reshuf">Shuffle again</button>' : ''}${up.length ? '<button class="lnk q-clear">Clear</button>' : ''}</span></div>
    <div class="qlist">${up.map((k, j) => qItem(k, Q.pos + 1 + j, 'up')).join('') || '<p class="empty">Up Next is empty. Use ⋯ on a song to add one.</p>'}</div>
    <p class="qhint">Drag ⠿ to change the order. Tap a song to jump to it.</p>`;
  if (!cur) return;
  const rs = body.querySelector('.q-reshuf'), qc = body.querySelector('.q-clear');
  if (rs) rs.onclick = () => { setShuffle(true); toast('Reshuffled the whole playlist'); }; /* songs already played go back in the mix too */
  if (qc) qc.onclick = () => { Q.list = Q.list.slice(0, Q.pos + 1); saveQ(); renderSide(); };
  const ql = body.querySelector('.qlist');
  ql.onclick = e => {
    const it = e.target.closest('.qi'); if (!it) return;
    const i = +it.dataset.i;
    if (e.target.closest('.qx')) { Q.list.splice(i, 1); saveQ(); renderSide(); return; }
    if (e.target.closest('.grip')) return;
    Q.pos = i; start(true, 0, true);
  };
  sortable(ql, '.qi', (from, to) => { const a = Q.list, o = Q.pos + 1; a.splice(o + to, 0, a.splice(o + from, 1)[0]); saveQ(); renderSide(); });
}
let npQOpen = false;
function renderNPQ() {
  const np = $('#np'); if (!np) return;
  np.classList.toggle('q-open', npQOpen);
  $('#npQueue').classList.toggle('on', npQOpen); $('#npQueue').setAttribute('aria-pressed', npQOpen);
  if (npQOpen && !np.hidden) fillQueue($('#npQBody'));
}
function renderSide() {
  if (DRAGGING) { dragPending.side = true; return; }
  renderNPQ();
  const open = document.body.classList.contains('side-open');
  $('#qBtn').classList.toggle('on', open && V.panel === 'queue');
  $('#lyrBtn').classList.toggle('on', open && V.panel === 'lyrics');
  document.querySelectorAll('.side-tabs [data-p]').forEach(b => { b.classList.toggle('on', b.dataset.p === V.panel); b.setAttribute('aria-selected', b.dataset.p === V.panel); });
  const body = $('#sideBody');
  if (V.panel === 'queue') {
    fillQueue(body);
  } else {
    const s = BY[Q.list[Q.pos]];
    if (!s) { body.innerHTML = '<p class="empty">Play a song to see its lyrics.</p>'; return; }
    const lines = s.lines || [];
    body.innerHTML = `
      <div class="lyr-head"><img src="${esc(s.thumb)}" alt="" onerror="this.onerror=null;this.src='${esc(s.full)}'"><div><b>${esc(s.title)}</b><span>${esc(s.singer)}</span></div></div>
      ${s.feel ? `<p class="lyr-feel">${esc(s.feel.charAt(0).toUpperCase() + s.feel.slice(1))}</p>` : ''}
      ${s.secret ? `<div class="secret"><button aria-expanded="false">Tap to reveal the secret</button><p>${esc(s.secret.charAt(0).toUpperCase() + s.secret.slice(1))}</p></div>` : ''}
      <div class="lyr${s.synced ? ' synced' : ''}" id="lyr">${lines.length ? lines.map((x, i) => x.tag ? `<span class="tag${vcls(x)}">${esc(x.tag)}</span>` : (String(x.l) === '...' ? `<p class="gap" data-t="${x.t ?? ''}" data-e="${x.e ?? ''}"><i></i><i></i><i></i></p>` : `<p class="${vcls(x).trim()}" data-t="${x.t ?? ''}" data-e="${x.e ?? ''}">${esc(x.l)}${x.bg ? `<small class="bg">${esc(x.bg)}</small>` : ''}</p>`)).join('').replace(/(<span class="tag[^"]*">[^<]*<\/span>)+(?=<span class="tag[^"]*">)/g, m => m.slice(m.lastIndexOf('<span'))) : '<p class="empty">No lyrics for this one.</p>'}</div>`;
    const sb = body.querySelector('.secret button');
    if (sb) sb.onclick = () => { const o = sb.parentElement.classList.toggle('open'); sb.setAttribute('aria-expanded', o); sb.textContent = o ? 'The secret' : 'Tap to reveal the secret'; };
    body.querySelectorAll('#lyr p[data-t]').forEach(p => { if (p.dataset.t !== '') p.onclick = () => { audio.currentTime = +p.dataset.t; audio.play(); }; });
    lastLine = null; syncLyrics(audio.currentTime || 0);
  }
}
/* who sings a duet line: L, R or C (both); solos have none */
function vcls(x) { return /^[LRC]$/.test(x.v) ? ' v' + x.v : ''; }
let lastLine = null;
function syncLyrics(t) {
  if (V.panel !== 'lyrics') return;
  const box = $('#lyr'); if (!box || !box.classList.contains('synced')) return;
  const ps = [...box.querySelectorAll('p[data-t]')].filter(p => p.dataset.t !== '');
  let on = null;
  for (let i = 0; i < ps.length; i++) { const st = +ps[i].dataset.t, nx = ps[i + 1] ? +ps[i + 1].dataset.t : 1e9; if (t >= st - .15 && t < nx) on = ps[i]; }
  if (on && on.classList.contains('gap')) { const a0 = +on.dataset.t, e0 = +on.dataset.e || a0 + 4, g = Math.max(0, Math.min(1, (t - a0) / (e0 - a0))); on.querySelectorAll('i').forEach((d, k) => d.style.setProperty('--v', Math.max(0, Math.min(1, g * 3 - k)).toFixed(3))); on.classList.toggle('out', e0 - t < .35); }
  if (on === lastLine) return;
  ps.forEach(p => p.classList.toggle('on', p === on)); lastLine = on;
  if (on && npFollow && document.body.classList.contains('side-open')) {
    const body = $('#sideBody'); const top = on.offsetTop - body.clientHeight * .38;
    body.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
}

/* ---------- full-screen Now Playing ---------- */
let npWords = store.get('nqWords', false), npFollow = store.get('nqFollow', true), npShowLyr = store.get('nqShowLyr', true), npHold = 0, npLast = null;
function openNP() {
  if (Q.pos < 0) { toast('Pick a song first'); return; }
  $('#np').hidden = false; document.body.classList.add('np-open'); renderNP(); $('#npX').focus();
}
function closeNP() { $('#np').hidden = true; document.body.classList.remove('np-open'); }
$('#npX').onclick = closeNP;
$('#fsBtn').onclick = () => $('#np').hidden ? openNP() : closeNP();
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#np').hidden) closeNP(); });
$('#np .np-ctl').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; ({ shuf: () => setShuffle(!Q.shuffle), prev, pp: () => $('#pp').click(), next: () => next(false), rep: cycleRepeat })[b.dataset.c](); };
$('#npSeek').addEventListener('input', e => { npSeeking = true; if (audio.duration) $('#npCur').textContent = fmt(e.target.value / 1000 * audio.duration); });
$('#npSeek').addEventListener('change', e => { npSeeking = false; if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; });
let npSeeking = false;
function paintNPOpts() {
  $('#npFollow').classList.toggle('on', npFollow); $('#npFollow').setAttribute('aria-pressed', npFollow);
  $('#npLyrToggle').classList.toggle('on', npShowLyr); $('#npLyrToggle').setAttribute('aria-pressed', npShowLyr);
  $('#np').classList.toggle('no-lyr', !npShowLyr);
  $('#npWords').classList.toggle('on', npWords); $('#npWords').setAttribute('aria-pressed', npWords);
}
(function npLoop() { if (npWords && !$('#np').hidden && !audio.paused) npTick(audio.currentTime, audio.duration || 0); requestAnimationFrame(npLoop); })();
$('#npWords').onclick = () => { npWords = !npWords; store.set('nqWords', npWords); renderNP(); toast(npWords ? 'Karaoke fill on. The timing is automatic, so it can be a little off.' : 'Whole lines light up'); };
$('#npFollow').onclick = () => { npFollow = !npFollow; store.set('nqFollow', npFollow); npHold = 0; paintNPOpts(); npLast = null; npTick(audio.currentTime, audio.duration); };
$('#npLyrToggle').onclick = () => { npShowLyr = !npShowLyr; store.set('nqShowLyr', npShowLyr); paintNPOpts(); };
$('#npQueue').onclick = () => { npQOpen = !npQOpen; renderNPQ(); };
$('#npQX').onclick = () => { npQOpen = false; renderNPQ(); };
['wheel', 'touchmove', 'pointerdown'].forEach(ev => $('#npRight').addEventListener(ev, () => { npHold = Date.now() + 4000; }, { passive: true }));
function npPP() { const b = $('#np .np-pp'); if (b) { b.textContent = audio.paused ? '▶' : '⏸'; b.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause'); } }
function renderNP() {
  if ($('#np').hidden) return;
  const s = BY[Q.list[Q.pos]]; if (!s) return;
  $('#npArt').src = s.full; $('#npArt').onerror = () => { $('#npArt').onerror = null; $('#npArt').src = s.thumb; };
  $('#npBg').style.backgroundImage = `url("${s.full}")`;
  $('#npTitle').textContent = s.title; $('#npSub').textContent = `${s.singer} · ${s.story}`;
  const lines = s.lines || [];
  let last = '', sang = '';
  $('#npLyr').className = 'np-lyr' + (s.synced ? ' synced' : '');
  $('#npLyr').innerHTML = (lines.length ? lines.map(x => {
    if (x.tag) { last = x.tag; return ''; }
    if (String(x.l) === '...') return `<p class="gap" data-t="${x.t ?? ''}" data-e="${x.e ?? ''}"><i></i><i></i><i></i></p>`;
    const words = String(x.l).split(/\s+/);
    const wt = npWords && Array.isArray(x.w) && x.w.length === words.length ? x.w : null;
    const we = wt && Array.isArray(x.we) && x.we.length === words.length ? x.we : null;
    const inner = wt ? words.map((w, i) => `<span data-w="${wt[i]}" data-we="${we ? we[i] : wt[i] + .3}">${esc(w)}</span>`).join(' ') : esc(x.l);
    /* full screen has no section tags, so name the singer where the voice changes */
    let who = '';
    if (x.v && x.v !== sang) { const n = last.includes(' · ') ? last.split(' · ').pop() : /^(Him|Her|Both)$/.test(last) ? last : ''; if (n) who = `<small class="who">${esc(n)}</small>`; }
    sang = x.v || sang;
    return `<p class="${vcls(x).trim()}" data-t="${x.t ?? ''}">${who}${inner}${x.bg ? `<small class="bg">${esc(x.bg)}</small>` : ''}</p>`;
  }).join('') : '<p class="np-none">No lyrics for this one. Just listen.</p>') + (s.synced ? '' : (lines.length ? '<p class="np-note">This song\'s lyrics aren\'t timed yet, so they don\'t follow along.</p>' : ''));
  $('#npLyr').querySelectorAll('p[data-t]').forEach(p => { if (p.dataset.t !== '') p.onclick = () => { audio.currentTime = +p.dataset.t; audio.play(); npHold = 0; }; });
  $('#npRight').scrollTop = 0; npLast = null; paintNPOpts(); paintToggles(); npPP();
  npTick(audio.currentTime || 0, audio.duration || 0);
  renderNPQ();
}
function npTick(t, d) {
  if ($('#np').hidden) return;
  if (!npSeeking) $('#npSeek').value = d ? Math.round(t / d * 1000) : 0;
  $('#npCur').textContent = fmt(t) || '0:00'; $('#npDur').textContent = fmt(d) || '0:00';
  const box = $('#npLyr'); if (!box.classList.contains('synced')) return;
  const ps = [...box.querySelectorAll('p[data-t]')].filter(p => p.dataset.t !== '');
  let on = null;
  for (let i = 0; i < ps.length; i++) { const st = +ps[i].dataset.t, nx = ps[i + 1] ? +ps[i + 1].dataset.t : 1e9; if (t >= st - .15 && t < nx) on = ps[i]; }
  if (on && on.classList.contains('gap')) { const a0 = +on.dataset.t, e0 = +on.dataset.e || a0 + 4, g = Math.max(0, Math.min(1, (t - a0) / (e0 - a0))); on.querySelectorAll('i').forEach((d, k) => d.style.setProperty('--v', Math.max(0, Math.min(1, g * 3 - k)).toFixed(3))); on.classList.toggle('out', e0 - t < .35); }
  // karaoke fill, same as the Encore site: each word sweeps left to right over the time it is sung
  if (on) on.querySelectorAll('span[data-w]').forEach(w => { const a = +w.dataset.w, b = Math.max(+w.dataset.we, a + .05); const p = t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a); w.style.setProperty('--p', (p * 100).toFixed(1) + '%'); w.classList.toggle('sung', p > 0); });
  if (on === npLast) return;
  ps.forEach(p => { p.classList.toggle('on', p === on); p.classList.toggle('past', !!on && +p.dataset.t < +on.dataset.t); if (p !== on) p.querySelectorAll('.sung').forEach(w => { w.classList.remove('sung'); w.style.removeProperty('--p'); }); });
  npLast = on;
  if (on && npFollow && Date.now() > npHold) {
    const R = $('#npRight'); R.scrollTo({ top: on.offsetTop - R.clientHeight * .35, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
}

/* ---------- drag to reorder (mouse + touch) ---------- */
let DRAGGING = false, dragEnd = 0; const dragPending = {};
/* the click that follows a drag must not play or jump to a song */
document.addEventListener('click', e => { if (Date.now() - dragEnd < 450) { e.stopPropagation(); e.preventDefault(); } }, true);
function sortable(box, sel, onDrop) {
  box.querySelectorAll(sel + ' .grip').forEach(g => {
    g.onpointerdown = e => {
      e.preventDefault();
      const item = g.closest(sel), items = [...box.querySelectorAll(sel)], from = items.indexOf(item);
      const h = item.offsetHeight; let to = from; const y0 = e.clientY, s0 = box.scrollTop; let py = e.clientY, raf = 0;
      DRAGGING = true; item.classList.add('dragging'); g.setPointerCapture(e.pointerId);
      /* near the top or bottom edge the list scrolls by itself, faster the closer you get */
      const edge = () => { const r = box.getBoundingClientRect(), z = 70; let v = 0;
        if (py < r.top + z) v = -Math.ceil((r.top + z - py) / 4); else if (py > r.bottom - z) v = Math.ceil((py - r.bottom + z) / 4);
        if (!DRAGGING) return; if (v) { const b4 = box.scrollTop; box.scrollTop += v; if (box.scrollTop !== b4) move(); } raf = requestAnimationFrame(edge); };
      raf = requestAnimationFrame(edge);
      const move = () => {
        const dy = py - y0 + (box.scrollTop - s0); item.style.transform = `translateY(${dy}px)`;
        to = Math.max(0, Math.min(items.length - 1, from + Math.round(dy / h)));
        items.forEach((it, i) => { if (it === item) return; let s = 0; if (from < to && i > from && i <= to) s = -h; if (from > to && i < from && i >= to) s = h; it.style.transform = s ? `translateY(${s}px)` : ''; });
      };
      g.onpointermove = ev => { py = ev.clientY; move(); };
      /* end the drag on ANY sign of release, so the edge auto-scroll can never keep running afterwards */
      let ended = false;
      const end = () => {
        if (ended) return; ended = true;
        cancelAnimationFrame(raf); raf = 0;
        g.onpointermove = g.onpointerup = g.onpointercancel = g.onlostpointercapture = null;
        removeEventListener('pointerup', end, true); removeEventListener('blur', end);
        items.forEach(it => { it.style.transition = 'none'; });
        items.forEach(it => { it.style.transform = ''; }); item.classList.remove('dragging');
        requestAnimationFrame(() => items.forEach(it => { it.style.transition = ''; }));
        DRAGGING = false; dragEnd = Date.now();
        const pr = dragPending.rows, ps = dragPending.side; dragPending.rows = dragPending.side = false;
        if (to !== from) onDrop(from, to);
        if (pr) renderRows(); if (ps) renderSide();
      };
      g.onpointerup = g.onpointercancel = g.onlostpointercapture = end;
      addEventListener('pointerup', end, true); addEventListener('blur', end);
    };
  });
}

/* ---------- tabs ---------- */
const VIEWS = CFG.views || ['home', 'stories', 'music', 'about'];
function route() {
  let id = location.hash.slice(1) || 'home', target = null;
  if (id === 'eighth-sin-songs') { V.coll = 'es'; id = 'music'; history.replaceState(null, '', '#music'); renderAll(); }
  if (id === 'listening' && STATS) { V.coll = 'stats'; id = 'music'; history.replaceState(null, '', '#music'); renderAll(); }
  if (id === 'unreleased') { V.coll = 'sf'; id = 'music'; history.replaceState(null, '', '#music'); renderAll(); }
  if (id.startsWith('s-')) { target = id; id = 'stories'; }
  if (!VIEWS.includes(id)) id = 'home';
  VIEWS.forEach(v => document.getElementById(v).classList.toggle('on', v === id));
  document.body.dataset.view = id;
  try { const k = KP + 'T-' + id; if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); hit('t-' + id); } } catch (e) {} /* tab opens, once per visit */
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.dataset.tab === id));
  const t = target && document.getElementById(target);
  if (t) t.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
loadLibrary();
