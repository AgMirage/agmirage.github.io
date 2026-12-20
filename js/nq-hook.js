/* NightQuill song previews, shared by every story site on agmirage.github.io.
   A "▶ Her song" pill on a cast card plays an ~18 second chorus preview in a small
   floating player (no trip to the Soundtrack tab), with "Full song" for the rest.
   Hearing a preview to the end unlocks that song's secret (kept in this browser).
   Use:
     <script src="/js/nq-hook.js?v=1"></script>
     NQHook.setup({ns:'agmirage-xxx', full:function(id){...open the full song...}, egg:'optional hint line', accent:'#c9a2ff'});
     NQHook.add([{id,title,who,src,lines,secret,art,voice}]);
     html += NQHook.pill(songId, 'Her song');
   Counts (abacus, same namespace as the site): hook (preview started), hook-<id>, hook-end (heard
   the whole preview), hook-full (pressed Full song), hook-secret (unlocked a new secret), hook-replay.
   the owner's own browser is skipped (owner keys set by stats.html). */
(function () {
  if (window.NQHook) return;
  var OWN = ['hubOwner', 'encOwner', 'czOwner', 'esOwner', 'igOwner', 'sgOwner', 'ewOwner', 'elOwner', 'wtOwner','m17Owner','izOwner'];
  var mine = false; try { mine = OWN.some(function (k) { return localStorage.getItem(k); }); } catch (e) {}
  var CFG = { ns: '', full: null, egg: '', accent: '#e8c574', len: 18 }, SONGS = {}, LIST = [], PILLED = {};
  var hit = function (k) {
    if (mine || !CFG.ns || location.hostname !== 'agmirage.github.io') return;
    try { fetch('https://abacus.jasoncameron.dev/hit/' + CFG.ns + '/' + k, { keepalive: true, mode: 'no-cors' }).catch(function () {}); } catch (e) {}
  };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SK = function () { return 'nqhS-' + CFG.ns; };
  var got = function () { try { return JSON.parse(localStorage.getItem(SK()) || '{}'); } catch (e) { return {}; } };

  /* where the chorus starts: first line after the first "Chorus" heading (not Pre-Chorus) */
  /* start just before a line, never inside the previous line's last word */
  function startAt(L, i) {
    var t = L[i].t, pe = -1;
    for (var k = i - 1; k >= 0; k--) if (typeof L[k].e === 'number') { pe = L[k].e; break; }
    return Math.max(0, pe > t - 0.6 ? Math.min(t - 0.1, Math.max(pe + 0.05, t - 0.3)) : t - 0.6);
  }
  /* end right after a whole line (never mid word or mid line): the latest line ending 12-21 s in,
     preferring one followed by a breath/gap; fade only after its last word. Returns [end, fadeFrom]. */
  function endAt(s, t0) {
    var L = (s.lines || []).filter(function (x) { return typeof x.t === 'number' && typeof x.e === 'number'; });
    function pick(lo, hi, minGap) {
      var best = null;
      for (var i = 0; i < L.length; i++) {
        var e = L[i].e, d = e - t0; if (d < lo || d > hi) continue;
        var nx = Infinity; for (var k = i + 1; k < L.length; k++) if (L[k].t > L[i].t) { nx = L[k].t; break; }
        var gap = nx - e; if (gap < minGap) continue;
        var c = { e: e, gap: gap, ok: gap >= 1.2, d: Math.abs(d - 18) };
        if (!best || (c.ok && !best.ok) || (c.ok === best.ok && (c.ok ? c.e > best.e : c.gap > best.gap))) best = c;
      }
      return best;
    }
    /* a line followed by a breath, 12-21 s in; else a wider 10-26 s window; else a line end even if the next line follows straight on */
    var b = pick(12, 21, 0.16) || pick(10, 26, 0.4) || pick(12, 21, -0.3);
    if (!b) return [t0 + CFG.len, t0 + CFG.len - 1.6]; /* no lyrics: plain fade */
    if (b.gap < 0.16) return [b.e + Math.max(0.1, Math.min(0.25, b.gap + 0.1)), b.e - 0.05]; /* next line starts right away: quick fade right after the last word */
    var tail = Math.min(b.gap - 0.1, 2.2);
    return [b.e + tail, b.e + Math.min(0.15, tail / 2)];
  }
  function chorusAt(s) {
    var L = s.lines || [], on = false;
    for (var i = 0; i < L.length; i++) {
      var x = L[i];
      if (x.tag != null) { on = /chorus|hook|drop/i.test(x.tag) && !/pre/i.test(x.tag); continue; }
      if (on && typeof x.t === 'number') return startAt(L, i);
    }
    for (var j = 0; j < L.length; j++) if (typeof L[j].t === 'number' && L[j].t > 25) return startAt(L, j);
    return s.start != null ? s.start : 30;
  }

  var css = '.nqh-pill,.nqh-pill:hover{display:inline-flex!important;width:auto!important;border:0!important;align-items:center;gap:6px;margin-top:8px;padding:6px 12px!important;border-radius:99px!important;font:600 13px/1.1 system-ui,-apple-system,Segoe UI,sans-serif;letter-spacing:.01em;color:#141018!important;background:var(--nqh,#e8c574)!important;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35);user-select:none;-webkit-user-select:none;transition:transform .15s,filter .15s;white-space:nowrap}' +
    '.nqh-pill:hover{transform:translateY(-1px);filter:brightness(1.08)}.nqh-pill.on{outline:2px solid #fff;outline-offset:2px}.nqh-pill i{font-style:normal;font-size:11px}' +
    '.nqh-pill.ov{position:absolute;left:8px;bottom:8px;z-index:3;margin:0}' +
    '#nqh{position:fixed;left:50%;bottom:16px;transform:translate(-50%,140%);z-index:99999;width:min(460px,calc(100vw - 20px));display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:10px 12px;border-radius:16px;background:rgba(16,13,22,.94);color:#f3eee6;border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 40px rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:14px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;transition:transform .35s cubic-bezier(.2,.9,.3,1.2)}' +
    '#nqh.open{transform:translate(-50%,0)}#nqh img{width:64px;height:64px;border-radius:10px;object-fit:cover}#nqh .nqh-t{min-width:0}' +
    '#nqh small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--nqh,#e8c574)}#nqh b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#nqh .nqh-w{display:block;font-size:13px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#nqh .nqh-bar{height:4px;border-radius:9px;background:rgba(255,255,255,.14);margin-top:7px;overflow:hidden}#nqh .nqh-bar i{display:block;height:100%;width:0;background:var(--nqh,#e8c574)}' +
    '#nqh .nqh-a{display:flex;flex-direction:column;gap:6px;align-items:stretch}#nqh button{font:600 13px system-ui,-apple-system,sans-serif;border:0;border-radius:99px;padding:7px 12px;cursor:pointer;color:#141018;background:var(--nqh,#e8c574)}#nqh button.nqh-g{background:rgba(255,255,255,.12);color:#f3eee6}' +
    '#nqh .nqh-x{position:absolute;top:-9px;right:-9px;width:26px;height:26px;padding:0;border-radius:50%;background:#2a2433;color:#fff;border:1px solid rgba(255,255,255,.2);font-size:15px;line-height:1}' +
    '#nqh .nqh-sec{grid-column:1/-1;margin:2px 0 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06);font-size:13px}#nqh .nqh-sec.nqh-lock span{filter:blur(5px);user-select:none}#nqh .nqh-sec em{font-style:normal;color:var(--nqh,#e8c574);font-weight:600}' +
    '#nqh .nqh-egg{grid-column:1/-1;margin:0;font-size:12px;opacity:.75}';

  (function () { var st = document.createElement('style'); st.id = 'nqh-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); })();
  var au, box, cur = null, t0 = 0, t1 = 0, fadeFrom = 0, raf = 0, fadeT = 0, ended = false;
  function ui() {
    if (box) return;
    document.documentElement.style.setProperty('--nqh', CFG.accent);
    box = document.createElement('div'); box.id = 'nqh'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Song preview');
    document.body.appendChild(box);
    au = new Audio(); au.preload = 'auto';
    au.addEventListener('timeupdate', tick);
    au.addEventListener('ended', function () { finish(); });
    /* stop the preview when anything else on the page starts playing */
    document.addEventListener('close', function (e) { if (box && e.target.contains && e.target.contains(box)) document.body.appendChild(box); }, true);
    document.addEventListener('play', function (e) { if (e.target !== au && cur && !au.paused) { au.pause(); } }, true);
  }
  function tick() {
    if (!cur) return;
    var p = Math.min(1, Math.max(0, (au.currentTime - t0) / (t1 - t0)));
    var bar = box.querySelector('.nqh-bar i'); if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
    var left = t1 - au.currentTime;
    if (au.currentTime > fadeFrom) au.volume = Math.max(0, Math.min(1, left / Math.max(0.05, t1 - fadeFrom)));
    if (au.currentTime >= t1) { au.pause(); finish(); }
  }
  function fadeIn() {
    clearInterval(fadeT); au.volume = 0; var v = 0;
    fadeT = setInterval(function () { v += 0.08; if (v >= 1 || au.currentTime > fadeFrom) { clearInterval(fadeT); if (au.currentTime <= fadeFrom) au.volume = 1; return; } au.volume = v; }, 50);
  }
  function finish() {
    if (!cur || ended) return; ended = true; hit('hook-end'); hit('hook-end-' + cur.id);
    var s = cur, g = got();
    if (s.secret) {
      if (!g[s.id]) { g[s.id] = 1; try { localStorage.setItem(SK(), JSON.stringify(g)); } catch (e) {} hit('hook-secret'); hit('hook-secret-' + s.id); }
      var sec = box.querySelector('.nqh-sec'); if (sec) { sec.classList.remove('nqh-lock'); sec.innerHTML = '<em>🔓 Secret unlocked:</em> <span>' + esc(s.secret) + '</span>' + count(); }
    }
    var rp = box.querySelector('[data-a=replay]'); if (rp) rp.hidden = false;
    document.querySelectorAll('.nqh-pill.on').forEach(function (p) { p.classList.remove('on'); });
  }
  function count() {
    var P = LIST.filter(function (x) { return x.secret && PILLED[x.id]; }), g = got(), n = P.length, k = P.filter(function (x) { return g[x.id]; }).length;
    return n > 1 ? '<br><span style="filter:none;opacity:.7;font-size:12px">Song secrets you\'ve unlocked: ' + k + ' / ' + n + '</span>' : '';
  }
  function pron(s) { return s.voice === 'm' ? 'his' : s.voice === 'f' ? 'her' : 'their'; }
  function play(id, again, from) {
    var s = SONGS[id]; if (!s) return; ui();
    /* a modal <dialog> sits above everything else, so the player goes inside it while it's open */
    var keep = box.parentNode && box.parentNode.closest && box.parentNode.closest('dialog[open]'), host = (from && from.closest && from.closest('dialog[open]')) || (!from && keep) || document.body; if (box.parentNode !== host) host.appendChild(box);
    /* pause everything else first */
    document.querySelectorAll('audio,video').forEach(function (m) { if (m !== au && !m.paused) try { m.pause(); } catch (e) {} });
    cur = s; ended = false; t0 = chorusAt(s); var ea = endAt(s, t0); t1 = ea[0]; fadeFrom = ea[1];
    var unl = got()[s.id];
    box.innerHTML = '<button class="nqh-x" data-a="x" aria-label="Close preview">×</button>' +
      (s.art ? '<img src="' + esc(s.art) + '" alt="">' : '<span></span>') +
      '<div class="nqh-t"><small>Chorus preview</small><b>' + esc(s.title) + '</b><span class="nqh-w">' + esc(s.who || '') + '</span><div class="nqh-bar"><i></i></div></div>' +
      '<div class="nqh-a"><button data-a="full">Full song ▸</button><button class="nqh-g" data-a="replay" hidden>↺ Again</button></div>' +
      (s.secret ? '<p class="nqh-sec' + (unl ? '' : ' nqh-lock') + '">' + (unl ? '<em>🔓 Secret unlocked:</em> <span>' + esc(s.secret) + '</span>' + count()
        : '<em>🔒 Listen to the end to unlock ' + pron(s) + ' secret:</em> <span>' + esc(s.secret.replace(/\S/g, 'x')) + '</span>') + '</p>' : '') +
      (CFG.egg ? '<p class="nqh-egg">🗝 ' + CFG.egg + '</p>' : '');
    box.querySelector('[data-a=x]').onclick = close;
    box.querySelector('[data-a=full]').onclick = function () { hit('hook-full'); hit('hook-full-' + s.id); var at = au.currentTime; close(); if (CFG.full) CFG.full(s.id, at); };
    box.querySelector('[data-a=replay]').onclick = function () { hit('hook-replay'); play(s.id, true); };
    void box.offsetWidth; box.classList.add('open');
    if (au.getAttribute('src') !== s.src) au.src = s.src;
    var go = function () { try { au.currentTime = t0; } catch (e) {} fadeIn(); au.play().catch(function () {});
      /* some browsers drop the first seek while buffering: put it back once */
      setTimeout(function () { if (cur === s && au.currentTime < t0 - 1) try { au.currentTime = t0; } catch (e) {} }, 700); };
    if (au.readyState >= 1) go(); else au.addEventListener('loadedmetadata', function f() { au.removeEventListener('loadedmetadata', f); if (au.duration && t1 > au.duration) { t1 = au.duration - 0.2; fadeFrom = Math.min(fadeFrom, t1 - 0.5); } go(); });
    if (!again) { hit('hook'); hit('hook-' + s.id); }
    document.querySelectorAll('.nqh-pill').forEach(function (p) { p.classList.toggle('on', p.dataset.hook === s.id); });
  }
  function close() {
    if (au) au.pause(); cur = null; clearInterval(fadeT);
    if (box) box.classList.remove('open');
    document.querySelectorAll('.nqh-pill.on').forEach(function (p) { p.classList.remove('on'); });
  }
  /* pills live inside clickable cards: catch the tap first so the card doesn't open too */
  var onPill = function (e) {
    var p = e.target.closest && e.target.closest('.nqh-pill'); if (!p) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (cur && cur.id === p.dataset.hook && !au.paused) { close(); return; }
    play(p.dataset.hook, false, p);
  };
  document.addEventListener('click', onPill, true);
  document.addEventListener('keydown', onPill, true);
  ['pointerdown', 'mousedown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('.nqh-pill')) e.stopPropagation(); }, true); });

  window.NQHook = {
    setup: function (o) { for (var k in o) CFG[k] = o[k]; document.documentElement.style.setProperty('--nqh', CFG.accent); },
    add: function (list) { (list || []).forEach(function (s) { if (!s || !s.id || !s.src) return; if (!SONGS[s.id]) LIST.push(s); SONGS[s.id] = s; }); },
    has: function (id) { return !!SONGS[id]; },
    pill: function (id, label, cls) { if (!SONGS[id]) return ''; PILLED[id] = 1; return '<span class="nqh-pill' + (cls ? ' ' + cls : '') + '" role="button" tabindex="0" data-hook="' + esc(id) + '" aria-label="Play a chorus preview of ' + esc(SONGS[id].title) + '"><i>▶</i>' + esc(label || 'Her song') + '</span>'; },
    label: function (id) { var s = SONGS[id]; return s ? (s.voice === 'm' ? 'His song' : s.voice === 'f' ? 'Her song' : 'Their song') : 'Song'; },
    play: play, close: close, chorusAt: chorusAt, endAt: endAt, _au: function () { return au; }
  };
})();
