/* NightQuill author hub */
const $ = s => document.querySelector(s);
const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const OWNER = (() => { try { return localStorage.getItem('hubOwner') === '1'; } catch (e) { return false; } })();
const AB = 'https://abacus.jasoncameron.dev/hit/agmirage-hub/';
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
  const data = await (await fetch('data/stories.json', { cache: 'no-cache' })).json();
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
            <a class="btn solid" href="${esc(s.play)}" target="_blank" rel="noopener" data-hit="play-${s.id}">Play on OOC</a>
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
  try { if (sessionStorage.getItem('hubV')) fresh = false; else sessionStorage.setItem('hubV', '1'); } catch (e) {}
  if (fresh) hit('visits');
  /* where the visit came from (only what the browser tells us) */
  try { const r = document.referrer || ''; const h = r ? new URL(r).hostname : '';
    if (fresh && !h.endsWith('agmirage.github.io')) hit('from-' + (!h ? 'direct' : /ooc\.ai$/.test(h) ? 'ooc' : /discord/.test(h) ? 'discord' : /google|bing|duckduckgo/.test(h) ? 'search' : 'other')); } catch (e) {}
  try { if (!localStorage.getItem('hubSeen')) { localStorage.setItem('hubSeen', '1'); hit('visitors'); } } catch (e) {}
})();

stories();
