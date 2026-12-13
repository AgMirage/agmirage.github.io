/* NightQuill author hub */
const $ = s => document.querySelector(s);
const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const OWNER = (() => { try { return localStorage.getItem('hubOwner') === '1'; } catch (e) { return false; } })();
const AB = 'https://abacus.jasoncameron.dev/hit/agmirage-hub/';
const LIVE = location.hostname === 'agmirage.github.io';
const hit = k => { if (LIVE && !OWNER) fetch(AB + k).catch(() => {}); };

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
  const data = await (await fetch('data/stories.json', { cache: 'no-cache' })).json();
  const all = [];
  $('#series').innerHTML = data.series.map(se => `
    <div class="series" style="--c:${se.color};--g:${se.glow}">
      <h3 class="series-name">${esc(se.name)}</h3>
      ${se.stories.map(s => { all.push({ ...s, color: se.color, glow: se.glow }); return `
      <article class="story" id="s-${s.id}">
        <div class="cover">${coverImg(s)}${s.soon ? '<span class="badge soon">Coming soon</span>' : (s.adult ? '<span class="badge adult">18+</span>' : '')}</div>
        <div class="info">
          <h3>${esc(s.title)}</h3>
          <p class="hook">${esc(s.hook)}</p>
          <p class="line">${esc(s.line)}</p>
          <ul class="facts">${s.facts.filter(f => f !== '18+').map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          ${s.soon ? `<p class="soon-note">In the works now. It will show up here the day it goes live.</p>${s.site ? `<div class="acts" style="margin-top:12px"><a class="btn ghost" href="${esc(s.site)}" target="_blank" rel="noopener" data-hit="site-${s.id}">${esc(s.siteLabel)}</a></div>` : ''}` : `
          <div class="acts">
            <a class="btn solid" href="${esc(s.play)}" target="_blank" rel="noopener" data-hit="play-${s.id}">Play on OOC</a>
            ${s.site ? `<a class="btn ghost" href="${esc(s.site)}" target="_blank" rel="noopener" data-hit="site-${s.id}">${esc(s.siteLabel || 'Visit the site')}</a>` : ''}
          </div>`}
        </div>
      </article>`; }).join('')}
    </div>`).join('');

  // fanned shelf in the hero
  const fan = $('#fan'), n = all.length;
  fan.innerHTML = all.map((s, i) => {
    const mid = (n - 1) / 2, k = i - mid;
    return `<a href="#s-${s.id}" style="--g:${s.glow};transform:translateX(calc(-50% + ${k * 46}%)) rotate(${k * 7}deg) translateY(${Math.abs(k) * 4}%);z-index:${10 - Math.abs(Math.round(k))}" tabindex="-1">${coverImg(s)}</a>`;
  }).join('');
  requestAnimationFrame(() => fan.classList.add('ready'));
  if (location.hash.startsWith('#s-')) route();
  document.addEventListener('click', e => { const a = e.target.closest('[data-hit]'); if (a) hit(a.dataset.hit); });
}

/* ---------- unreleased songs ---------- */
let SONGS = [], cur = -1;
const audio = $('#audio');
const fmt = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
const art = (s, i) => s.set === 'Star Fusion rework' ? 'img/sf-th-1.jpg' : 'img/sf-th-2.jpg';

async function songs() {
  SONGS = (await (await fetch('data/songs.json', { cache: 'no-cache' })).json()).songs;
  let html = '', last = '';
  SONGS.forEach((s, i) => {
    if (s.set !== last) { html += `<li><h4>${s.set === 'Star Fusion rework' ? 'Written for the rework' : 'The first Star Fusion songs'}</h4></li>`; last = s.set; }
    html += `<li><button class="track${s.id === 'sf-still-yours' ? ' fav' : ''}" data-i="${i}">
      <img src="${art(s, i)}" alt="" loading="lazy">
      <span class="meta"><span class="tt">${esc(s.title)}</span><br><span class="ts">${esc(s.singer || 'Star Fusion')}</span></span>
      <span class="d">${fmt(s.dur)}</span></button></li>`;
  });
  $('#tracks').innerHTML = html;
  $('#tracks').addEventListener('click', e => { const b = e.target.closest('.track'); if (b) play(+b.dataset.i, true); });
  $('#playAll').onclick = () => play(0);
}

function lyricHTML(t) {
  const L = t.split('\n').map(l => l.trim()).filter(Boolean);
  return L.map((l, i) => {
    const m = l.match(/^\[([^\]]+)\]/);
    if (m) return (L[i + 1] && !/^\[/.test(L[i + 1])) ? `<span class="tag">${esc(m[1].split(' - ')[0])}</span>` : '';
    return `<span class="l">${esc(l)}</span>`;
  }).join('');
}
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
function show(i) {
  const s = SONGS[i];
  $('#now').innerHTML = `
    <h3>${esc(s.title)}</h3>
    <p class="who">${esc(s.singer || 'Star Fusion')}</p>
    ${s.feel ? `<p class="feel">${esc(cap(s.feel))}</p>` : ''}
    ${s.secret ? `<div class="secret"><button aria-expanded="false">Tap to reveal the secret in the bridge</button><p>${esc(cap(s.secret))}</p></div>` : ''}
    ${s.lyrics ? `<div class="lyrics">${lyricHTML(s.lyrics)}</div>` : '<p class="nolyr">No lyric sheet for this one yet. Just listen.</p>'}`;
  const sb = $('#now .secret button');
  if (sb) sb.onclick = () => { const o = sb.parentElement.classList.toggle('open'); sb.setAttribute('aria-expanded', o); sb.textContent = o ? 'The secret' : 'Tap to reveal the secret in the bridge'; };
  document.querySelectorAll('.track').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
}
let counted = {};
function play(i, fromList) {
  if (i < 0 || i >= SONGS.length) return;
  cur = i; const s = SONGS[i];
  audio.src = `audio/${s.id}.mp3`; audio.play().catch(() => {});
  show(i);
  if (innerWidth < 860 && fromList) $('#now').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#bar').hidden = false; $('#barArt').src = art(s, i); $('#barTitle').textContent = s.title; $('#barSub').textContent = s.singer || 'Star Fusion';
  counted = {}; hit('plays'); hit('p-' + s.id);
}
audio.addEventListener('play', () => { $('#pp').textContent = '⏸'; $('#pp').setAttribute('aria-label', 'Pause'); });
audio.addEventListener('pause', () => { $('#pp').textContent = '▶'; $('#pp').setAttribute('aria-label', 'Play'); });
audio.addEventListener('timeupdate', () => {
  const d = audio.duration || 0, t = audio.currentTime;
  $('#seek').value = d ? Math.round(t / d * 1000) : 0; $('#time').textContent = fmt(t);
  if (d && t / d > .8 && !counted.f) { counted.f = 1; hit('f-' + SONGS[cur].id); }
});
audio.addEventListener('ended', () => play(cur + 1 < SONGS.length ? cur + 1 : 0));
$('#pp').onclick = () => { if (cur < 0) return play(0); audio.paused ? audio.play() : audio.pause(); };
$('#next').onclick = () => play((cur + 1) % SONGS.length);
$('#prev').onclick = () => play(audio.currentTime > 4 ? cur : (cur - 1 + SONGS.length) % SONGS.length);
$('#seek').oninput = e => { if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; };

/* tabs: one view at a time, no long scrolling */
const VIEWS = ['home', 'stories', 'unreleased'];
function route() {
  let id = location.hash.slice(1) || 'home', target = null;
  if (id.startsWith('s-')) { target = id; id = 'stories'; }
  if (!VIEWS.includes(id)) id = 'home';
  VIEWS.forEach(v => document.getElementById(v).classList.toggle('on', v === id));
  document.querySelectorAll('.top nav a').forEach(a => a.classList.toggle('on', a.dataset.tab === id));
  const t = target && document.getElementById(target);
  if (t) t.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();

/* visitor counter (no account, same service as the Encore site) */
(function count() {
  if (OWNER || !LIVE) return;
  hit('visits');
  try { if (!localStorage.getItem('hubSeen')) { localStorage.setItem('hubSeen', '1'); hit('visitors'); } } catch (e) {}
})();

stories(); songs();
