(function () {
  'use strict';
  var U = window.UNIVERSE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var main = $('#main');
  var KEY = 'awu-v1';

  /* ---------- what this visitor has done (kept in this browser only) ---------- */
  var blank = function () { return { said: [], stage: 0, tiredShown: false, signed: false, name: '', pts: 0, got: {}, log: [] }; };
  var S = blank();
  try { var raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw && raw.said) { for (var k in raw) S[k] = raw[k]; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var sysNum = $('#sysNum'), sysToast = $('#sysToast'), toastTimer;
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function showPts() { sysNum.textContent = fmt(S.pts); }
  function award(id, pts, text) {
    if (S.got[id]) return;
    S.got[id] = 1; S.pts += pts; S.log.unshift({ t: text, p: pts }); save(); showPts();
    sysToast.textContent = text + ' +' + pts;
    sysToast.hidden = false; sysToast.classList.remove('go'); void sysToast.offsetWidth; sysToast.classList.add('go');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { sysToast.hidden = true; }, 5200);
    var yb = $('#yoursBox'); if (yb) yb.innerHTML = yoursHTML();
    var r = $('.system-panel').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 12);
  }

  /* ---------- sparkles ---------- */
  function burst(x, y, n) {
    if (calm) return;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i'); s.className = 'spark';
      var a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 60;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.setProperty('--sz', (6 + Math.random() * 12) + 'px'); s.style.animationDelay = (Math.random() * 120) + 'ms';
      document.body.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 1100); })(s);
    }
  }
  var lastTrail = 0;
  if (!calm && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      var now = performance.now(); if (now - lastTrail < 70 || document.body.classList.contains('is-nothing')) return; lastTrail = now;
      var s = document.createElement('i'); s.className = 'spark trail';
      s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
      s.style.setProperty('--dx', (Math.random() * 16 - 8) + 'px'); s.style.setProperty('--dy', (10 + Math.random() * 14) + 'px');
      s.style.setProperty('--sz', (4 + Math.random() * 6) + 'px');
      document.body.appendChild(s); setTimeout(function () { s.remove(); }, 800);
    }, { passive: true });
  }

  /* star field behind everything once you have woken up */
  (function stars() {
    var c = $('.bg-stars'), x = c.getContext('2d'), W, H, list = [], dpr = Math.min(window.devicePixelRatio || 1, 2), raf;
    function size() {
      W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
      var n = Math.round(Math.min(190, innerWidth * innerHeight / 7000)); list = [];
      for (var i = 0; i < n; i++) list.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() < .14 ? 2.2 + Math.random() * 3.2 : .5 + Math.random() * 1.1) * dpr, p: Math.random() * 6.28, s: .4 + Math.random() * 1.3, h: Math.random() });
      draw(0);
    }
    function draw(t) {
      x.clearRect(0, 0, W, H);
      for (var i = 0; i < list.length; i++) {
        var s = list[i], a = .35 + .65 * (.5 + .5 * Math.sin(s.p + t * .001 * s.s));
        x.globalAlpha = a; x.fillStyle = s.h < .2 ? '#ffd9f4' : s.h < .45 ? '#bfe6ff' : '#fff3c4';
        if (s.r > 2 * dpr) { var r = s.r * (0.7 + .5 * a); x.beginPath(); x.moveTo(s.x, s.y - r * 2.4); x.quadraticCurveTo(s.x, s.y, s.x + r * 2.4, s.y); x.quadraticCurveTo(s.x, s.y, s.x, s.y + r * 2.4); x.quadraticCurveTo(s.x, s.y, s.x - r * 2.4, s.y); x.quadraticCurveTo(s.x, s.y, s.x, s.y - r * 2.4); x.fill(); }
        else { x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.29); x.fill(); }
      }
      x.globalAlpha = 1;
    }
    function loop(t) { if (!document.hidden && !document.body.classList.contains('is-nothing')) draw(t); raf = requestAnimationFrame(loop); }
    size(); var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
    if (!calm) raf = requestAnimationFrame(loop);
  })();

  /* ---------- small drawings ---------- */
  var ICON = {
    stars: '<path d="M8 34 17 20 28 25 39 11" stroke-dasharray="1 3"/><path d="M17 20c.4 2.600 1.400 3.600 4 4-2.600.4-3.600 1.400-4 4-.4-2.600-1.400-3.600-4-4 2.600-.4 3.600-1.400 4-4z" fill="currentColor"/><circle cx="8" cy="34" r="2" fill="currentColor"/><circle cx="28" cy="25" r="1.600" fill="currentColor"/><path d="M39 5c.6 3.600 2.400 5.400 6 6-3.600.6-5.400 2.400-6 6-.6-3.600-2.400-5.400-6-6 3.600-.6 5.400-2.400 6-6z" fill="currentColor" transform="translate(-2 0)"/><circle cx="34" cy="36" r="1.200" fill="currentColor"/>',
    ladle: '<path d="M36 7 24 27"/><path d="M11 27h18a9 9 0 0 1-18 0z" fill="currentColor" fill-opacity=".25"/><path d="M15 21c1-2-1-3 0-5M21 21c1-2-1-3 0-5"/>',
    window: '<rect x="17" y="9" width="14" height="30" rx="1"/><path d="M17 9 8 13v30l9-4M31 9l9 4v30l-9-4"/><path d="M11 20h3M11 26h3M34 20h3M34 26h3"/>',
    laurel: '<path d="M24 41C11 37 8 22 13 9M24 41c13-4 16-19 11-32"/><path d="M13 9c3 1 4 4 3 7M10 18c3 0 5 2 5 5M11 27c3-1 5 1 6 4M35 9c-3 1-4 4-3 7M38 18c-3 0-5 2-5 5M37 27c-3-1-5 1-6 4"/>',
    wing: '<path d="M5 31C13 12 30 7 43 9c-5 3-8 7-11 10 4 0 6 1 8 3-7 2-12 5-17 8-6 3-13 4-18 1z" fill="currentColor" fill-opacity=".2"/><path d="M12 28c6-8 14-13 24-16M17 30c5-5 11-8 18-9"/>',
    hammer: '<path d="M11 41 27 21"/><path d="m22 13 8-8 13 13-8 8z" fill="currentColor" fill-opacity=".25"/>',
    quill: '<path d="M9 41 21 29"/><path d="M21 29C22 16 31 8 41 7c0 10-7 20-20 22z" fill="currentColor" fill-opacity=".2"/><path d="M21 29c5-7 10-12 16-17"/>',
    card: '<rect x="6" y="12" width="36" height="24" rx="2" fill="currentColor" fill-opacity=".15"/><g fill="currentColor" stroke="none"><circle cx="13" cy="19" r="1.500"/><circle cx="19" cy="19" r="1.500"/><circle cx="31" cy="19" r="1.500"/><circle cx="13" cy="25" r="1.500"/><circle cx="25" cy="25" r="1.500"/><circle cx="35" cy="25" r="1.500"/><circle cx="19" cy="31" r="1.500"/><circle cx="25" cy="31" r="1.500"/></g>',
    gear: '<circle cx="24" cy="24" r="9" fill="currentColor" fill-opacity=".2"/><circle cx="24" cy="24" r="3"/><path d="M24 7v6M24 35v6M7 24h6M35 24h6M12 12l4 4M32 32l4 4M36 12l-4 4M16 32l-4 4"/>',
    cards: '<rect x="14" y="8" width="26" height="17" rx="2"/><rect x="10" y="16" width="26" height="17" rx="2" fill="currentColor" fill-opacity=".15"/><rect x="6" y="24" width="26" height="17" rx="2" fill="currentColor" fill-opacity=".3"/><g fill="currentColor" stroke="none"><circle cx="12" cy="30" r="1.300"/><circle cx="18" cy="35" r="1.300"/><circle cx="24" cy="30" r="1.300"/></g>',
    cutlass: '<path d="M9 39 33 15c3-3 6-6 8-9 0 6-2 11-6 15L15 41"/><path d="m9 33 6 6M7 41l4-4"/>',
    flame: '<path d="M24 5c2 9 12 13 12 24a12 12 0 0 1-24 0c0-6 4-8 6-14 2 4 4 3 6-10z" fill="currentColor" fill-opacity=".25"/><path d="M24 41a5 5 0 0 1-5-5c0-3 3-4 5-9 2 5 5 6 5 9a5 5 0 0 1-5 5z"/>',
    anchor: '<circle cx="24" cy="10" r="4"/><path d="M24 14v27M15 22h18M9 30c2 8 8 11 15 11s13-3 15-11"/>'
  };
  function icon(name, cls) { return '<svg class="' + (cls || 'ico') + '" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || '') + '</svg>'; }
  var PLACE_ICON = { rome: 'laurel', florence: 'wing', london: 'gear', nassau: 'anchor' };
  var SPARK = '<path d="M0-9C.8-2.500 2.500-.8 9 0 2.500.8.8 2.500 0 9-.8 2.500-2.500.8-9 0-2.500-.8-.8-2.500 0-9z"/>';
  function sparkAt(x, y, s, cls) { return '<g class="tw ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#fff6cf">' + SPARK + '</g>'; }

  /* door frames and leaves, drawn in a 200 x 300 box; the opening is x 44..156, y 70..284 */
  var FRAME = {
    rome: '<path d="M4 60 100 8l96 52z" fill="#f3eadb"/><path d="M4 60 100 8l96 52z" fill="none" stroke="#c9b99f" stroke-width="3"/><circle cx="100" cy="40" r="9" fill="#d9a441"/><rect x="8" y="60" width="184" height="12" fill="#e3d6c0"/>' +
      '<g fill="#f3eadb"><rect x="14" y="78" width="26" height="200"/><rect x="160" y="78" width="26" height="200"/><rect x="10" y="70" width="34" height="10" rx="2"/><rect x="156" y="70" width="34" height="10" rx="2"/><rect x="10" y="276" width="34" height="10"/><rect x="156" y="276" width="34" height="10"/></g>' +
      '<g stroke="#c9b99f" stroke-width="2"><path d="M21 84v188M27 84v188M33 84v188M167 84v188M173 84v188M179 84v188"/></g><rect x="0" y="284" width="200" height="16" fill="#d8c8ae"/><rect x="0" y="284" width="200" height="4" fill="#f3eadb"/>',
    florence: '<path fill-rule="evenodd" d="M8 300V96a92 92 0 0 1 184 0v204zM44 284V70h112v214z" fill="#e2c08e"/><path d="M44 70a56 50 0 0 1 112 0z" fill="#8c3b23"/><circle cx="100" cy="46" r="13" fill="#f2dcae"/><path d="M100 36c1 5 4 8 9 9-5 1-8 4-9 9-1-5-4-8-9-9 5-1 8-4 9-9z" fill="#b5532f"/>' +
      '<g stroke="#b79562" stroke-width="2" fill="none"><path d="M8 130h36M8 170h36M8 210h36M8 250h36M156 130h36M156 170h36M156 210h36M156 250h36M26 96v34M26 170v40M26 250v34M174 96v34M174 170v40M174 250v34"/><path d="M44 70 22 52M62 34 46 14M100 20V5M138 34l16-20M156 70l22-18"/></g>',
    london: '<path fill-rule="evenodd" d="M20 64h160v226H20zM44 70v214h112V70z" fill="#274943"/><path d="M34 64a66 58 0 0 1 132 0z" fill="#274943"/><path d="M44 62a56 48 0 0 1 112 0z" fill="#cdeee4"/><g stroke="#274943" stroke-width="3"><path d="M100 62V14M100 62 60 28M100 62l40-34M100 62 46 50M100 62l54-12"/></g><path d="M72 62a28 24 0 0 1 56 0z" fill="#274943"/>' +
      '<g fill="#c9a24b"><rect x="14" y="60" width="172" height="6" rx="2"/><circle cx="28" cy="90" r="3"/><circle cx="172" cy="90" r="3"/><circle cx="28" cy="270" r="3"/><circle cx="172" cy="270" r="3"/></g><rect x="6" y="286" width="188" height="14" fill="#1b332f"/>',
    nassau: '<path d="M0 286c40-8 160-8 200 0v14H0z" fill="#f1dfb4"/><g stroke="#8a5a34" stroke-width="7" stroke-linecap="round"><path d="M36 290 44 40M164 290 156 40"/></g><path d="M38 22c6 0 10 8 9 22H37c-2-14-3-22 1-22zM162 22c-6 0-10 8-9 22h10c2-14 3-22-1-22z" fill="#a8703f"/>' +
      '<path d="M40 56c38 20 82 20 120 0l-2 16H42z" fill="#fff4dc"/><path d="M40 56c38 20 82 20 120 0" fill="none" stroke="#d8c39a" stroke-width="2"/><g stroke="#b9925e" stroke-width="2.500" fill="none"><path d="M40 52c-6 4-6 10 0 12M160 52c6 4 6 10 0 12"/></g>' +
      '<path d="M176 96v14" stroke="#5c4a3a" stroke-width="2"/><rect x="169" y="110" width="14" height="18" rx="3" fill="#ffd66b"/><rect x="169" y="110" width="14" height="18" rx="3" fill="none" stroke="#5c4a3a" stroke-width="2"/>'
  };
  var LEAF = { // 112 x 214
    rome: '<rect width="112" height="214" fill="#8c5a2c"/><path d="M56 0v214" stroke="#5e3a18" stroke-width="3"/><g fill="none" stroke="#b98447" stroke-width="3"><rect x="8" y="10" width="40" height="88"/><rect x="64" y="10" width="40" height="88"/><rect x="8" y="112" width="40" height="92"/><rect x="64" y="112" width="40" height="92"/></g><g fill="#e2b56a"><circle cx="28" cy="54" r="5"/><circle cx="84" cy="54" r="5"/><circle cx="28" cy="158" r="5"/><circle cx="84" cy="158" r="5"/><circle cx="48" cy="108" r="3.500"/><circle cx="64" cy="108" r="3.500"/></g>',
    florence: '<rect width="112" height="214" fill="#5b3420"/><g stroke="#3f2213" stroke-width="2"><path d="M22 0v214M45 0v214M67 0v214M90 0v214"/></g><g fill="#c9a777"><circle cx="11" cy="14" r="2.500"/><circle cx="34" cy="14" r="2.500"/><circle cx="56" cy="14" r="2.500"/><circle cx="78" cy="14" r="2.500"/><circle cx="101" cy="14" r="2.500"/><circle cx="11" cy="200" r="2.500"/><circle cx="34" cy="200" r="2.500"/><circle cx="56" cy="200" r="2.500"/><circle cx="78" cy="200" r="2.500"/><circle cx="101" cy="200" r="2.500"/></g><rect x="0" y="60" width="112" height="7" fill="#2c2a2c"/><rect x="0" y="150" width="112" height="7" fill="#2c2a2c"/><circle cx="88" cy="110" r="11" fill="none" stroke="#c9a777" stroke-width="4"/><circle cx="88" cy="98" r="3.500" fill="#c9a777"/>',
    london: '<rect width="112" height="214" fill="#bfe9df"/><path d="M0 0h112v214H0z" fill="url(#glassShine)"/><g stroke="#274943" stroke-width="4"><path d="M0 2h112M0 212h112M2 0v214M110 0v214M56 0v214M0 55h112M0 108h112M0 161h112"/></g><g stroke="#274943" stroke-width="2"><path d="M29 0v214M83 0v214"/></g><rect x="60" y="100" width="6" height="22" rx="3" fill="#c9a24b"/>',
    nassau: '<path d="M0 0h112v200c-20 14-40-6-58 6-18 10-36-4-54 4z" fill="#fff4dc"/><g stroke="#d8c39a" stroke-width="2" fill="none"><path d="M30 0c-2 70 2 140-2 205M78 0c3 70-2 140 2 200"/></g><path d="m46 86 26 4-4 30-26-4z" fill="#e9d5a8"/><g stroke="#b9925e" stroke-width="2" stroke-dasharray="4 4" fill="none"><path d="m46 86 26 4-4 30-26-4z"/></g><g stroke="#b9925e" stroke-width="2.500" fill="none"><circle cx="10" cy="12" r="4"/><circle cx="10" cy="60" r="4"/><circle cx="10" cy="108" r="4"/><circle cx="10" cy="156" r="4"/></g>'
  };
  function door(p) {
    return '<a class="door door-' + p.id + '" href="#' + p.id + '" data-place="' + p.id + '">' +
      '<span class="door-box"><span class="door-glimpse">' + icon(PLACE_ICON[p.id], 'door-ico') + '<svg class="door-sparks" viewBox="0 0 112 214" aria-hidden="true">' + sparkAt(24, 40, 1.300) + sparkAt(90, 70, .8, 'd2') + sparkAt(30, 160, .9, 'd3') + sparkAt(86, 176, 1.100, 'd2') + '</svg></span>' +
      '<span class="door-leaf"><svg viewBox="0 0 112 214" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7fd6c2" stop-opacity=".5"/></linearGradient></defs>' + LEAF[p.id] + '</svg></span>' +
      '<svg class="door-frame" viewBox="0 0 200 300" aria-hidden="true">' + FRAME[p.id] + '</svg></span>' +
      '<span class="door-text"><span class="door-name">' + esc(p.name) + '</span><span class="door-year">' + esc(p.year) + '</span><span class="door-change">' + esc(p.change) + '</span></span></a>';
  }

  /* wide place pictures, drawn; a real picture replaces them when ART has a path */
  var SCENE = {
    rome: '<defs><linearGradient id="gRome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1548"/><stop offset=".55" stop-color="#c04a55"/><stop offset="1" stop-color="#ffc47a"/></linearGradient></defs><rect width="800" height="340" fill="url(#gRome)"/><circle cx="560" cy="250" r="70" fill="#ffe2a3" opacity=".9"/>' +
      '<g fill="#7a2d4d" opacity=".75"><path d="M0 250h90v-50h60v30h80v-70h70v90h500v90H0z"/><path d="M430 200l70-40 70 40v10H430z"/><g><rect x="440" y="210" width="10" height="60"/><rect x="465" y="210" width="10" height="60"/><rect x="490" y="210" width="10" height="60"/><rect x="515" y="210" width="10" height="60"/><rect x="540" y="210" width="10" height="60"/></g><path d="M620 250v-60h50v-20h40v80z"/></g>' +
      '<g fill="#2a0f33"><path d="M0 340V120h250v220z"/><path d="M680 340V180h120v160z"/></g><g fill="#ffcf7d"><rect x="40" y="150" width="26" height="36"/><rect x="180" y="150" width="26" height="36" opacity=".5"/><rect x="40" y="240" width="26" height="36" opacity=".6"/><rect x="720" y="210" width="22" height="30" opacity=".7"/></g>' +
      '<g><rect x="104" y="176" width="52" height="74" fill="#ffd992"/><path d="M104 176 78 186v74l26-10zM156 176l26 10v74l-26-10z" fill="#5e2b46"/><path d="M122 250c-2-20 4-34 14-38l8 4c-8 8-10 20-8 34z" fill="#f6efe2"/></g>' + sparkAt(330, 60, 1.600) + sparkAt(640, 90, 1.100, 'd2') + sparkAt(250, 100, .8, 'd3') + sparkAt(730, 50, 1.300, 'd3'),
    florence: '<defs><linearGradient id="gFlo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b61b8"/><stop offset=".6" stop-color="#8fc1ef"/><stop offset="1" stop-color="#ffdcb0"/></linearGradient></defs><rect width="800" height="340" fill="url(#gFlo)"/><g fill="#fff" opacity=".7"><ellipse cx="140" cy="80" rx="70" ry="16"/><ellipse cx="650" cy="120" rx="90" ry="18"/></g>' +
      '<path d="M0 250c120-50 240-40 380-10 150 30 300-30 420-10v110H0z" fill="#6f9a66"/>' +
      '<g><path d="M430 250c0-70 40-120 90-120s90 50 90 120z" fill="#c8532d"/><g stroke="#f3e3c8" stroke-width="4" fill="none"><path d="M520 130v120M475 146c-8 30-10 70-10 104M565 146c8 30 10 70 10 104"/></g><rect x="508" y="96" width="24" height="36" fill="#f3e3c8"/><path d="M506 96l14-22 14 22z" fill="#c8532d"/><circle cx="520" cy="70" r="5" fill="#ffd66b"/><rect x="420" y="250" width="200" height="40" fill="#f3e3c8"/><rect x="640" y="150" width="34" height="140" fill="#f3e3c8"/><path d="M636 150l21-26 21 26z" fill="#c8532d"/></g>' +
      '<g fill="#b9472a"><path d="M0 290l60-30 60 30 50-26 60 26 70-34 70 34 60-20 60 20h310v50H0z"/></g><g fill="#8f3520"><path d="M0 310l80-24 90 24 100-30 110 30 120-22 120 22 180-10v40H0z"/></g>' +
      '<g class="glider"><path d="M150 96c40-30 90-36 130-20 36-22 84-20 124 4-40-8-80 0-112 20-10-2-20-2-30 0-30-14-72-16-112-4z" fill="#f8efe0"/><path d="M150 96c40-30 90-36 130-20 36-22 84-20 124 4" fill="none" stroke="#7a5a3c" stroke-width="3"/><path d="M276 100l-6 30M286 100l8 30" stroke="#7a5a3c" stroke-width="2"/><ellipse cx="282" cy="136" rx="14" ry="6" fill="#4a2f25"/><circle cx="298" cy="133" r="5" fill="#f1c9a5"/></g>' + sparkAt(90, 150, 1.400) + sparkAt(420, 60, 1.200, 'd2') + sparkAt(720, 70, 1.500, 'd3'),
    london: '<defs><linearGradient id="gLon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d5a57"/><stop offset=".6" stop-color="#9fd9c6"/><stop offset="1" stop-color="#f4f1c9"/></linearGradient></defs><rect width="800" height="340" fill="url(#gLon)"/><circle cx="130" cy="80" r="44" fill="#fffbe0" opacity=".8"/>' +
      '<g><path d="M330 250v-80a70 70 0 0 1 140 0v80z" fill="#e3fbf4"/><rect x="80" y="190" width="640" height="70" fill="#d4f5ec"/><rect x="150" y="160" width="500" height="34" fill="#e3fbf4"/><g stroke="#2c6a62" stroke-width="2" fill="none"><path d="M80 190h640M80 225h640M150 160h500M330 170a70 70 0 0 1 140 0M350 172a50 50 0 0 1 100 0M400 100v160"/><path d="M110 190v70M140 190v70M170 160v100M200 160v100M230 160v100M260 160v100M290 160v100M320 160v100M480 160v100M510 160v100M540 160v100M570 160v100M600 160v100M630 160v100M660 190v70M690 190v70M365 110v150M435 110v150"/></g>' +
      '<g stroke="#2c6a62" stroke-width="2"><path d="M150 160v-24M650 160v-24M400 100V72M250 160v-18M550 160v-18"/></g><g fill="#e2574c"><path d="M150 136h20l-6 6 6 6h-20z"/><path d="M650 136h20l-6 6 6 6h-20z"/><path d="M400 72h24l-7 7 7 7h-24z"/></g></g>' +
      '<path d="M0 260h800v80H0z" fill="#5f9e63"/><path d="M0 300c200-20 500-20 800 0v40H0z" fill="#4c8752"/><g fill="#2f5d3c"><circle cx="50" cy="232" r="38"/><circle cx="760" cy="236" r="42"/><rect x="46" y="250" width="8" height="40"/><rect x="756" y="254" width="8" height="40"/></g>' +
      '<g class="cards"><g transform="rotate(-18 250 280)"><rect x="226" y="268" width="48" height="26" rx="2" fill="#fff8e2"/><g fill="#2c6a62"><circle cx="236" cy="276" r="2"/><circle cx="248" cy="286" r="2"/><circle cx="262" cy="276" r="2"/></g></g><g transform="rotate(24 430 230)"><rect x="410" y="290" width="44" height="24" rx="2" fill="#fff8e2"/><g fill="#2c6a62"><circle cx="420" cy="298" r="2"/><circle cx="432" cy="306" r="2"/><circle cx="444" cy="298" r="2"/></g></g><g transform="rotate(-40 600 280)"><rect x="580" y="270" width="40" height="22" rx="2" fill="#fff8e2"/><g fill="#2c6a62"><circle cx="590" cy="277" r="2"/><circle cx="602" cy="285" r="2"/></g></g><g transform="rotate(12 140 300)"><rect x="120" y="300" width="40" height="22" rx="2" fill="#fff8e2"/><g fill="#2c6a62"><circle cx="130" cy="307" r="2"/><circle cx="148" cy="315" r="2"/></g></g></g>' + sparkAt(400, 150, 1.500) + sparkAt(230, 176, 1, 'd2') + sparkAt(600, 205, 1.200, 'd3') + sparkAt(690, 80, 1.300, 'd2'),
    nassau: '<defs><linearGradient id="gNas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a6c98"/><stop offset=".5" stop-color="#57cfd8"/><stop offset=".72" stop-color="#bff3e4"/></linearGradient></defs><rect width="800" height="340" fill="url(#gNas)"/><circle cx="660" cy="70" r="40" fill="#fff6c9"/>' +
      '<rect y="190" width="800" height="90" fill="#12a7b8"/><g stroke="#bff8f0" stroke-width="3" opacity=".7" stroke-linecap="round"><path d="M60 212h70M300 226h90M560 214h60M180 248h110M640 250h80M430 204h40"/></g>' +
      '<g><path d="M250 196h130l-16 22H268z" fill="#2b1c1a"/><path d="M300 196c-10-30 4-44 10-66 8 16 24 24 18 44 10-8 12-18 12-26 14 20 12 36 2 48z" fill="#ff8a3c"/><path d="M312 196c-4-16 2-22 6-34 6 10 12 16 8 34z" fill="#ffe27a"/><g fill="#5b5670" opacity=".5"><circle cx="330" cy="104" r="20"/><circle cx="356" cy="72" r="26"/><circle cx="398" cy="44" r="32"/></g></g>' +
      '<path d="M0 270c160-30 420-20 800 10v60H0z" fill="#fff0c7"/><path d="M0 300c220-20 520-10 800 14v26H0z" fill="#f4dca4"/>' +
      '<g><path d="M96 310 150 196M300 310 236 200" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M146 206c36 18 62 16 94 0l52 96c-70-16-130-14-188 4z" fill="#fff8e6"/><path d="M146 206c36 18 62 16 94 0" fill="none" stroke="#d8c39a" stroke-width="2"/></g>' +
      '<g><path d="M690 320c-4-50 0-90 16-124" stroke="#7a5230" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#1f8a5b"><path d="M706 196c-30-20-60-14-76 6 26-8 50-6 76-6z"/><path d="M706 196c30-22 62-14 80 8-28-10-52-8-80-8z"/><path d="M706 196c-12-34-40-46-64-40 26 8 44 20 64 40z"/><path d="M706 196c14-34 44-44 68-36-28 6-48 18-68 36z"/></g></g>' + sparkAt(470, 232, 1.300) + sparkAt(120, 226, 1, 'd2') + sparkAt(590, 240, .9, 'd3') + sparkAt(520, 80, 1.400, 'd2')
  };
  function art(id, alt, cls) { return U.ART[id] ? '<img class="' + cls + '" src="' + esc(U.ART[id]) + '" alt="' + esc(alt) + '" loading="lazy">' : ''; }
  function placeArt(p) { return art(p.id, p.name + ', ' + p.date, 'place-img') || '<svg class="place-svg" viewBox="0 0 800 340" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A drawing of ' + esc(p.name) + '">' + SCENE[p.id] + '</svg>'; }
  function portrait(c) { return art(c.id, c.name, 'face-img') || '<span class="face face-' + (c.place) + '">' + icon(c.icon, 'face-ico') + '<svg class="face-sparks" viewBox="0 0 100 100" aria-hidden="true">' + sparkAt(20, 22, .9) + sparkAt(80, 30, .6, 'd2') + sparkAt(76, 78, .8, 'd3') + '</svg></span>'; }

  function lines(arr) {
    return arr.map(function (l) {
      if (l.k === 'u') return '<p class="say-u"><span class="who">The Universe</span>' + esc(l.t) + '</p>';
      if (l.k === 'o') return '<p class="say-o"><span class="who">' + esc(l.who) + '</span>' + esc(l.t) + '</p>';
      return '<p class="say-n">' + esc(l.t) + '</p>';
    }).join('');
  }
  var byId = function (list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; };

  /* ---------- page: the contract ---------- */
  function paperHTML() {
    var C = U.CONTRACT, rewritten = S.stage >= 1, n = 0, h = '';
    h += '<article class="paper" aria-label="The contract"><h2 class="paper-title">' + esc(C.title) + '</h2><p class="paper-parties">' + esc(C.parties) + '</p><ol class="clauses">';
    C.clauses.forEach(function (c) { n++; h += '<li id="' + c.id + '" class="' + (c.swap && rewritten ? 'struck' : '') + '"><span>' + esc(c.text) + '</span></li>'; });
    if (S.said.indexOf('manage') > -1) { n++; h += '<li class="hand" id="c-noted"><span>' + esc(C.noted) + '</span></li>'; }
    if (rewritten) {
      C.newTerms.forEach(function (t) { n++; h += '<li class="hand term"><span>' + esc(t) + '</span></li>'; });
      if (S.stage >= 2) { n++; h += '<li class="hand term" id="c-sealed"><span>' + esc(C.sealed) + '</span></li>'; }
    }
    h += '</ol>';
    if (S.signed) h += '<div class="signed"><span class="sig-label">Signed, after a very long argument</span><span class="sig-name" id="sigName"></span><span class="sig-uni">and the universe <svg viewBox="-10 -10 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">' + SPARK + '</svg></span></div>';
    else if (S.stage >= 3) h += '<form class="sign" id="signForm"><label for="signName">Sign here. The pen works, she checked.</label><div class="sign-row"><input id="signName" name="n" maxlength="40" autocomplete="off" placeholder="Your name, or anything you like"><button class="btn btn-ink" type="submit">Sign the contract</button></div></form>';
    else h += '<div class="sign-wait"><span class="sig-line"></span><span>Signature. There is a pen. You have not picked it up.</span></div>';
    return h + '</article>';
  }
  function options() {
    var E = U.ENDGAME, out = [];
    if (S.signed) return out;
    if (S.stage === 3) return out;
    if (S.stage >= 1) { if (S.stage === 1) out.push({ id: '_rest', say: E.rest.say }); out.push({ id: '_take', say: E.take.say, big: true }); return out; }
    if (S.said.indexOf('no') < 0) return [{ id: 'no', say: byId(U.ARGUE, 'no').say, big: true }];
    var open = {};
    S.said.forEach(function (id) { var a = byId(U.ARGUE, id); (a.unlock || []).forEach(function (u) { open[u] = 1; }); });
    U.ARGUE.forEach(function (a) { if (open[a.id] && S.said.indexOf(a.id) < 0) out.push({ id: a.id, say: a.say }); });
    if (S.said.length - 1 >= E.tiredAt || !out.length) out.unshift({ id: '_home', say: E.home.say, big: true });
    return out;
  }
  function tiredPct() { return Math.min(100, Math.round((S.stage >= 1 ? 1 : Math.max(0, S.said.length - 1) / U.ENDGAME.tiredAt) * 100)); }
  function contract() {
    var h = '<section class="desk"><header class="desk-head"><h1 class="title shimmer">I Argued With the Universe and It Followed Me Home</h1>';
    h += S.signed ? '<p class="lede">You out-argued the universe. This is the contract you both signed.</p>'
      : '<p class="lede">You wake up to paperwork. A desk, a chair you are already sitting in, and a contract. Around them, nothing at all. So you read it. All of it. You always do.</p>';
    h += '</header><div class="desk-grid"><div id="paperSlot">' + paperHTML() + '</div><div class="argue" id="argue">';
    if (S.signed) {
      h += '<div class="woke">' + lines(U.WAKE.lines) + '<a class="btn btn-star" href="#doors">Pick where you wake up</a><button class="linkish" id="again" type="button">Read the contract again from the start</button></div>';
    } else {
      h += '<h2 class="argue-h">Say something to the universe</h2><p class="argue-sub">It answers everything. It does not go mysterious on you. Pick a line.</p>' +
        '<div class="talk" id="talk" aria-live="polite"></div><div class="chips" id="chips"></div>' +
        '<div class="tired" aria-label="How tired you both are"><span>How tired you both are</span><span class="tired-bar"><i id="tiredFill" style="width:' + tiredPct() + '%"></i></span></div>' +
        '<button class="linkish" id="skip" type="button">Skip the arguing and sign</button>';
    }
    h += '</div></div></section>';
    main.innerHTML = h;
    if (S.signed) { $('#sigName').textContent = S.name || 'You'; $('#again').addEventListener('click', function () { S.said = []; S.stage = 0; S.tiredShown = false; S.signed = false; S.name = ''; save(); route(); }); return; }
    // replay what was already said, without the pauses
    var talk = $('#talk');
    S.said.forEach(function (id) { var a = byId(U.ARGUE, id); if (a) { addLine(talk, 'me', a.say); a.reply.forEach(function (r) { addLine(talk, 'uni', r); }); if (a.note) addLine(talk, 'note', a.note); } });
    if (S.stage >= 1) { addLine(talk, 'me', U.ENDGAME.home.say); U.ENDGAME.home.reply.forEach(function (r) { addLine(talk, 'uni', r); }); }
    if (S.stage >= 3) { addLine(talk, 'me', U.ENDGAME.take.say); U.ENDGAME.take.reply.forEach(function (r) { addLine(talk, 'uni', r); }); }
    if (!S.said.length) addLine(talk, 'note', 'At the bottom of the page there is a line for your signature, and a pen. Who are you to say no?');
    drawChips(); bindSign();
    $('#skip').addEventListener('click', function () { S.stage = 3; if (S.said.indexOf('no') < 0) S.said.push('no'); save(); contract(); var f = $('#signName'); if (f) f.focus(); });
  }
  function addLine(talk, kind, text) {
    var p = document.createElement('p'); p.className = 'ln ln-' + kind; p.textContent = text; talk.appendChild(p); talk.scrollTop = talk.scrollHeight; return p;
  }
  function drawChips() {
    var box = $('#chips'); if (!box) return; box.innerHTML = '';
    options().forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (o.big ? ' chip-big' : ''); b.textContent = o.say;
      b.addEventListener('click', function () { say(o.id); }); box.appendChild(b);
    });
    var f = $('#tiredFill'); if (f) f.style.width = tiredPct() + '%';
  }
  function refreshPaper(flashSel) {
    $('#paperSlot').innerHTML = paperHTML(); bindSign();
    if (flashSel) $$(flashSel).forEach(function (el, i) { el.classList.add('fresh'); el.style.animationDelay = (i * 260) + 'ms'; });
  }
  function bindSign() {
    var f = $('#signForm'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      S.name = ($('#signName').value || '').trim().slice(0, 40); S.signed = true; save();
      award('signed', 12, 'You out-argued the universe. Two of her neighbors already know.');
      document.body.classList.remove('is-nothing');
      contract(); burst(innerWidth / 2, innerHeight / 2, 26);
      var w = $('.woke'); if (w && innerWidth < 900) w.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    });
  }
  var busy = false;
  function say(id) {
    if (busy) return; busy = true;
    var E = U.ENDGAME, talk = $('#talk'), a, after = null;
    if (id === '_home') { a = E.home; after = function () { S.stage = 1; refreshPaper('.term'); }; }
    else if (id === '_rest') { a = E.rest; after = function () { S.stage = 2; refreshPaper('#c-sealed'); }; }
    else if (id === '_take') {
      a = S.stage === 1 ? { say: E.take.say, reply: ['Wait, read the last line first. I\'m not hiding it.'].concat(E.take.reply) } : E.take;
      after = function () { S.stage = 3; refreshPaper(S.said.indexOf('_x') < 0 ? '#c-sealed' : null); var f = $('#signName'); if (f && innerWidth >= 900) f.focus(); };
    } else {
      a = byId(U.ARGUE, id); S.said.push(id);
      if (id === 'no') award('no', 3, 'Somebody said no to the universe. A street is talking.');
      after = function () {
        if (a.effect === 'noted') { refreshPaper('#c-noted'); award('noted', 4, 'Word is you filed a complaint about management. It was noted.'); }
        if (a.effect === 'point-c2') { var c = $('#c2'); if (c) { c.classList.remove('fresh'); void c.offsetWidth; c.classList.add('fresh'); } }
      };
    }
    $('#chips').innerHTML = '';
    addLine(talk, 'me', a.say);
    var queue = a.reply.map(function (r) { return ['uni', r]; });
    if (a.note) queue.push(['note', a.note]);
    if (!id.indexOf || id.charAt(0) !== '_') { if (!S.tiredShown && S.said.length - 1 >= E.tiredAt) { S.tiredShown = true; E.tired.forEach(function (t) { queue.push(['uni', t]); }); } }
    var i = 0;
    (function next() {
      if (i >= queue.length) { if (after) after(); save(); drawChips(); busy = false; return; }
      var q = queue[i++]; setTimeout(function () { addLine(talk, q[0], q[1]); next(); }, calm ? 0 : 520 + Math.min(900, q[1].length * 9));
    })();
  }

  /* ---------- page: four doors ---------- */
  function doors() {
    main.innerHTML = '<section class="doors"><header class="page-head"><h1 class="shimmer">Pick where you wake up</h1><p class="lede">Four past Earths. In each one, a single big thing went differently, and everything after it is new. You don\'t need to know any history. She explains it, and she always says which part is real.</p></header>' +
      '<div class="door-row">' + U.PLACES.map(door).join('') + '</div>' +
      '<p class="doors-note">Nothing you do behind any of these doors can change the real Earth. That was the whole point of the compromise.</p></section>';
  }

  /* ---------- page: one place ---------- */
  function place(p) {
    var cast = U.CAST.filter(function (c) { return c.place === p.id; });
    var h = '<article class="place"><a class="back" href="#doors">All four doors</a>' +
      '<header class="place-head"><div class="place-art">' + placeArt(p) + '</div><div class="place-title"><p class="place-date">' + esc(p.date) + '</p><h1>' + esc(p.name) + '</h1><p class="place-change">' + esc(p.change) + '</p></div></header>' +
      '<section class="split"><div class="split-real"><h2>What really happened</h2><p>' + esc(p.who) + '</p><p>' + esc(p.real) + '</p></div>' +
      '<div class="split-here"><h2>What went differently here</h2><p>' + esc(p.here) + '</p><p>' + esc(p.open) + '</p></div></section>' +
      '<section class="scene"><h2>You wake up</h2>' + lines(p.scene) + '<p class="scene-end">What do you do?</p></section>' +
      '<section class="ideas"><h2>What your brain is good for here</h2><p class="ideas-sub">You have no magic. You know true things, and they work. The limit is what this place has to build them with.</p><dl>' +
      p.ideas.map(function (i) { return '<div><dt>' + esc(i[0]) + '</dt><dd>' + esc(i[1]) + '</dd></div>'; }).join('') + '</dl></section>' +
      '<section class="there"><h2>Who is there</h2><div class="there-row">' + cast.map(function (c) { return '<a class="mini" href="#cast/' + c.id + '">' + portrait(c) + '<span class="mini-name">' + esc(c.name) + '</span><span class="mini-sum">' + esc(c.sum) + '</span></a>'; }).join('') + '</div><p class="life">' + esc(p.life) + '</p></section>' +
      (U.PLAY_URL ? '<p class="play"><a class="btn btn-star" href="' + esc(U.PLAY_URL) + '" rel="noopener">Play this story</a></p>' : '') +
      '<nav class="others" aria-label="The other doors"><h2>The other doors</h2><div class="others-row">' + U.PLACES.filter(function (o) { return o.id !== p.id; }).map(function (o) { return '<a class="other other-' + o.id + '" href="#' + o.id + '">' + icon(PLACE_ICON[o.id]) + '<span><b>' + esc(o.name) + ', ' + esc(o.year) + '</b>' + esc(o.tag) + '</span></a>'; }).join('') + '</div></nav></article>';
    main.innerHTML = h;
    award('door-' + p.id, 8, 'You were seen in ' + p.name + '. People are asking who you are.');
    if (U.PLACES.every(function (o) { return S.got['door-' + o.id]; })) award('doors-all', 40, 'Nobody has woken up in four different pasts before. A whole city is talking.');
  }

  /* ---------- page: cast ---------- */
  function castCard(c, big) {
    var pl = byId(U.PLACES, c.place);
    return '<article class="card' + (big ? ' card-big' : '') + ' card-' + c.place + '" id="cast-' + c.id + '" data-place="' + c.place + '">' + portrait(c) +
      '<div class="card-body"><h2>' + esc(c.name) + '</h2><p class="card-meta"><span>' + esc(pl ? pl.name : 'Everywhere you go') + '</span><span>' + esc(c.age) + '</span><span class="kind' + (/Made up/.test(c.kind) ? ' kind-new' : '') + '">' + esc(c.kind) + '</span></p>' +
      '<p class="card-sum">' + esc(c.sum) + '</p>' + (c.quotes[0] ? '<blockquote>' + esc(c.quotes[0]) + '</blockquote>' : '') +
      '<details><summary>More about ' + esc(c.name.split(' ')[0] === 'The' ? 'her' : c.name) + '</summary>' +
      (c.looks ? '<h3>How she looks</h3><p>' + esc(c.looks) + '</p>' : '') +
      (c.real ? '<h3>In real history</h3><p>' + esc(c.real) + '</p>' : '') +
      '<h3>In this story</h3><p>' + esc(c.more) + '</p>' + c.quotes.slice(1).map(function (q) { return '<blockquote>' + esc(q) + '</blockquote>'; }).join('') + '</details></div></article>';
  }
  function cast(focusId) {
    var uni = U.CAST[0], rest = U.CAST.slice(1);
    main.innerHTML = '<section class="castpage"><header class="page-head"><h1 class="shimmer">Who you meet</h1><p class="lede">One universe, who comes everywhere with you, and three people behind each door. Most of them really lived. Here they are characters in a made-up story, and the page says which is which.</p></header>' +
      castCard(uni, true) +
      '<p class="you-note">And you. You are the genius: every subject, a photographic memory, past thirty, and very hard to impress. Your name, your looks and your ridiculous accident are yours to choose. So is whether the Universe is a her or a him, and what you call them. This site says she.</p>' +
      '<div class="filter" role="group" aria-label="Show people from">' + [['all', 'Everyone']].concat(U.PLACES.map(function (p) { return [p.id, p.name]; })).map(function (f, i) { return '<button type="button" class="pill" data-f="' + f[0] + '" aria-pressed="' + (i === 0) + '">' + esc(f[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="cards">' + rest.map(function (c) { return castCard(c); }).join('') + '</div></section>';
    $$('.pill').forEach(function (b) { b.addEventListener('click', function () {
      $$('.pill').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $$('.cards .card').forEach(function (c) { c.hidden = b.dataset.f !== 'all' && c.dataset.place !== b.dataset.f; });
    }); });
    $$('details', main).forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) award('cast-more', 3, 'You have been asking about people. People noticed.'); }); });
    if (focusId) { var el = $('#cast-' + focusId); if (el) { var d = $('details', el); if (d) d.open = true; setTimeout(function () { el.scrollIntoView({ block: 'center' }); el.classList.add('ping'); }, 60); } }
  }

  /* ---------- page: legend points ---------- */
  var mill = { i: 0, step: 0 };
  function legend() {
    var rung = 0; U.SCALE.forEach(function (s, i) { if (S.pts >= s.min) rung = i + 1; });
    main.innerHTML = '<section class="legend"><header class="page-head"><h1 class="shimmer">Legend Points</h1><p class="lede">Reputation, and nothing else. They come from people talking about you, never from the thing you did. A great deed nobody hears about earns nothing. Rumors grow and get the facts wrong, and the wrong version still counts.</p></header>' +
      '<div class="goal"><p class="goal-num">' + fmt(U.GOAL) + '</p><div><h2>opens the way home</h2><p>Your real Earth, exactly as you left it. If you go, every memory of this other world is sealed. If you would rather stay when the time comes, you stay. Reaching the number only opens the door. Walking through it is your choice and nobody else\'s.</p></div></div>' +
      '<section class="ladder"><h2>How much talk is worth what</h2><ol>' + U.SCALE.map(function (s, i) { return '<li style="--w:' + (34 + i * 13) + '%" class="' + (i < rung ? 'lit' : '') + '"><span class="l-who">' + esc(s.who) + '</span><span class="l-pts">' + esc(s.pts) + '</span></li>'; }).join('') + '</ol><p class="ladder-note">Points never go down. A nickname that sticks is worth more than a name.</p></section>' +
      '<section class="mill"><h2>The rumor mill</h2><p>Pick something small you did, then let people talk.</p><div class="filter" role="group" aria-label="Where">' + U.RUMORS.map(function (r, i) { return '<button type="button" class="pill" data-i="' + i + '" aria-pressed="' + (i === mill.i) + '">' + esc(byId(U.PLACES, r.place).name) + '</button>'; }).join('') + '</div><div id="millBox"></div></section>' +
      '<section class="yours"><div id="yoursBox">' + yoursHTML() + '</div>' +
      '<button class="linkish" id="forget" type="button">Forget my points and my signature on this device</button></section></section>';
    $$('.mill .pill').forEach(function (b) { b.addEventListener('click', function () { mill.i = +b.dataset.i; mill.step = 0; $$('.mill .pill').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); drawMill(); }); });
    $('#forget').addEventListener('click', function () { S = blank(); save(); showPts(); mill.step = 0; legend(); });
    drawMill();
  }
  function yoursHTML() {
    return '<h2>What they are saying about you</h2><p class="yours-total">You have <b>' + fmt(S.pts) + '</b> Legend Points on this site. ' + (S.pts ? 'Only ' + fmt(U.GOAL - S.pts) + ' to go. She says that\'s a very good first morning.' : 'Nobody has heard of you yet. Go and argue with something.') + '</p>' +
      (S.log.length ? '<ul class="log">' + S.log.map(function (l) { return '<li><span>' + esc(l.t) + '</span><b>+' + l.p + '</b></li>'; }).join('') + '</ul>' : '');
  }
  function drawMill() {
    var r = U.RUMORS[mill.i], total = 0, h = '<p class="deed"><span>What you actually did</span>' + esc(r.deed) + '</p><ol class="tells">';
    for (var i = 0; i < mill.step; i++) { var t = r.tells[i]; total += t[2]; h += '<li' + (i === mill.step - 1 ? ' class="new"' : '') + '><span class="t-who">' + esc(t[0]) + '</span><span class="t-say">' + esc(t[1]) + '</span><b>+' + t[2] + '</b></li>'; }
    h += '</ol><div class="mill-foot"><span class="mill-total">Legend Points from this: <b>' + fmt(total) + '</b></span>';
    if (mill.step < r.tells.length) h += '<button class="btn btn-star" id="tell" type="button">' + (mill.step ? 'And then somebody else tells it' : 'Let them talk') + '</button>';
    else h += '<span class="mill-end">By dinner the story is always bigger than what you actually did.</span>';
    $('#millBox').innerHTML = h + '</div>';
    var b = $('#tell'); if (b) b.addEventListener('click', function () {
      mill.step++; drawMill(); var nb = $('#tell') || $('.mill-end'); var rc = nb.getBoundingClientRect(); burst(rc.left + 40, rc.top, 8);
      if (mill.step === r.tells.length) award('mill-' + r.place, 10, 'You watched a rumor grow in ' + byId(U.PLACES, r.place).name + '. Now you are part of it.');
      var t = $('#tell'); if (t) t.focus();
    });
  }

  /* ---------- page: gossip ---------- */
  function gossip() {
    main.innerHTML = '<section class="gossip"><header class="page-head"><h1 class="shimmer">Universe gossip</h1><p class="lede">There are other universes. Loads. She talks about them the way you would talk about the neighbors, with no secrecy whatsoever, usually while eating.</p></header>' +
      '<div class="hood">' + U.NEIGHBORS.map(function (n) { return '<article class="orbcard orb-' + n.id + '"><span class="orb" aria-hidden="true"><i></i></span><h2>' + esc(n.name) + '</h2><p class="orb-where">' + esc(n.where) + '</p><p class="orb-says">' + esc(n.says) + '</p></article>'; }).join('') + '</div>' +
      '<section class="ask"><h2>Ask her anything</h2><p>She keeps no secrets and has no idea why anyone would.</p><div class="chips" id="askChips">' + U.ASK.map(function (q, i) { return '<button type="button" class="chip" data-i="' + i + '">' + esc(q[0]) + '</button>'; }).join('') + '</div><div class="answer" id="answer" aria-live="polite"><p class="answer-wait">Pick a question.</p></div></section>' +
      '<section class="dont"><h2>The one rule you made</h2><p>She will explain anything. So when you would rather work something out yourself, you have to say so quickly.</p><div class="dont-box" id="dontBox"><button type="button" class="chip" id="dontAsk">Ask her what is inside a star</button></div></section>' +
      '<section class="firsts"><h2>Things she has now tried, having a body</h2><ul>' + U.FIRSTS.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul><p>Everything is a first. She eats too fast, burns her tongue, forgets about money, and thinks all of it is wonderful.</p></section></section>';
    $$('#askChips .chip').forEach(function (b) { b.addEventListener('click', function () {
      var q = U.ASK[+b.dataset.i]; $$('#askChips .chip').forEach(function (o) { o.classList.toggle('on', o === b); }); b.classList.add('seen');
      $('#answer').innerHTML = '<p class="answer-q"></p><p class="say-u"><span class="who">The Universe</span></p>'; $('.answer-q').textContent = q[0]; $('#answer .say-u').appendChild(document.createTextNode(q[1]));
      award('ask-1', 2, 'You asked the universe a direct question. She answered. Somebody overheard.');
      if ($$('#askChips .seen').length === U.ASK.length) award('ask-all', 15, 'You asked her everything. The neighborhood thinks you are very brave or very rude.');
    }); });
    $('#dontAsk').addEventListener('click', function () {
      var box = $('#dontBox'); box.innerHTML = '<p class="say-u"><span class="who">The Universe</span>Oh, that\'s easy, so before me there was a…</p><button type="button" class="chip chip-big" id="dontTell">Don\'t tell me. I want to find out.</button>';
      $('#dontTell').addEventListener('click', function () {
        box.innerHTML = '<p class="say-n">She stops with her mouth open. Then she shuts it, and makes a face.</p><p class="face-line" aria-hidden="true">( &gt; ᴗ &lt; )</p><p class="say-u"><span class="who">The Universe</span>You don\'t want to know? You want to find out. Nobody in me has ever said that before.</p>';
        award('dont', 5, 'You told the universe not to spoil it. She made a face. A street is talking.');
      });
      $('#dontTell').focus();
    });
  }

  /* ---------- page: soundtrack (only when there are songs) ---------- */
  var audio = null, cur = -1;
  function tm(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function songs() {
    if (!U.SONGS.length) { location.hash = '#contract'; return; }
    main.innerHTML = '<section class="songs"><header class="page-head"><h1 class="shimmer">Soundtrack</h1><p class="lede">Songs from the story. The words light up line by line as they are sung.</p></header>' +
      '<div class="songs-grid"><ol class="tracks">' + U.SONGS.map(function (s, i) { return '<li><button type="button" class="track" data-i="' + i + '"><b>' + esc(s.title) + '</b><span>' + esc(s.who || '') + '</span></button></li>'; }).join('') + '</ol>' +
      '<div class="player"><h2 id="pTitle">Pick a song</h2><div class="p-ctl"><button type="button" class="p-play" id="pPlay" aria-label="Play">' + playIco(false) + '</button><span class="p-time" id="pCur">0:00</span><input type="range" id="pSeek" min="0" max="1000" value="0" aria-label="Position in the song"><span class="p-time" id="pDur">0:00</span></div><div class="lyrics" id="lyrics"></div></div></div></section>';
    if (!audio) {
      audio = new Audio(); audio.preload = 'metadata';
      audio.addEventListener('timeupdate', tick); audio.addEventListener('loadedmetadata', tick);
      audio.addEventListener('play', syncBtn); audio.addEventListener('pause', syncBtn);
      audio.addEventListener('ended', function () { if (cur < U.SONGS.length - 1) load(cur + 1, true); });
    }
    $$('.track').forEach(function (b) { b.addEventListener('click', function () { load(+b.dataset.i, true); }); });
    $('#pPlay').addEventListener('click', function () { if (cur < 0) return load(0, true); audio.paused ? audio.play() : audio.pause(); });
    $('#pSeek').addEventListener('input', function (e) { if (audio.duration) audio.currentTime = e.target.value / 1000 * audio.duration; });
    if (cur >= 0) load(cur, false, true);
  }
  function playIco(on) { return on ? '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' : '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 4l13 8-13 8z"/></svg>'; }
  function syncBtn() { var b = $('#pPlay'); if (b) { b.innerHTML = playIco(!audio.paused); b.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause'); } }
  function load(i, play, keep) {
    var s = U.SONGS[i]; if (!s) return;
    if (!keep || cur !== i) { cur = i; audio.src = s.src; }
    $('#pTitle').textContent = s.title;
    $$('.track').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === i); });
    var box = $('#lyrics'); box.innerHTML = '';
    (s.lines || []).forEach(function (l, n) { var p = document.createElement('p'); p.textContent = l.l; p.dataset.n = n; if (l.t != null) p.addEventListener('click', function () { audio.currentTime = l.t; audio.play(); }); box.appendChild(p); });
    if (play) audio.play().catch(function () {});
    syncBtn(); tick();
  }
  function tick() {
    var seek = $('#pSeek'); if (!seek || cur < 0) return;
    var t = audio.currentTime, d = audio.duration || 0;
    $('#pCur').textContent = tm(t); $('#pDur').textContent = tm(d); if (d) seek.value = Math.round(t / d * 1000);
    var ls = U.SONGS[cur].lines || [], at = -1;
    for (var i = 0; i < ls.length; i++) if (ls[i].t != null && ls[i].t <= t + .05) at = i;
    $$('#lyrics p').forEach(function (p, n) {
      var on = n === at; if (on && !p.classList.contains('now')) { var box = $('#lyrics'); box.scrollTo({ top: p.offsetTop - box.clientHeight / 2 + p.clientHeight / 2, behavior: calm ? 'auto' : 'smooth' }); }
      p.classList.toggle('now', on); p.classList.toggle('past', at > -1 && n < at);
    });
  }

  /* ---------- getting around ---------- */
  function route() {
    var h = (location.hash || '#contract').slice(1).split('/'), r = h[0], p = byId(U.PLACES, r);
    var known = { contract: contract, doors: doors, cast: cast, legend: legend, gossip: gossip, songs: songs };
    if (!p && !known[r]) r = 'contract';
    document.body.dataset.theme = p ? p.id : 'home';
    document.body.dataset.page = p ? 'place' : r;
    document.body.classList.toggle('is-nothing', r === 'contract' && !S.signed);
    $$('.tabs a').forEach(function (a) { var on = a.dataset.tab === (p ? 'doors' : r); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (p) place(p); else if (r === 'cast') cast(h[1]); else known[r]();
    document.title = (p ? p.name + ', ' + p.year + ' | ' : '') + 'I Argued With the Universe and It Followed Me Home';
    if (!(r === 'cast' && h[1])) window.scrollTo(0, 0);
  }
  if (U.SONGS.length) $('.tabs [data-tab="songs"]').hidden = false;
  showPts();
  window.addEventListener('hashchange', route);
  route();
})();
