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
    var shoot = null, lastShoot = 0, nextShoot = 2500; var c = $('.bg-stars'), x = c.getContext('2d'), W, H, list = [], dpr = Math.min(window.devicePixelRatio || 1, 2), raf;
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
      if (shoot) { shoot.t += 1; var k = shoot.t / 46, sx = shoot.x + shoot.dx * k, sy = shoot.y + shoot.dy * k, g = x.createLinearGradient(sx, sy, sx - shoot.dx * .22, sy - shoot.dy * .22);
        g.addColorStop(0, 'rgba(255,255,255,' + (1 - k) + ')'); g.addColorStop(1, 'rgba(255,220,160,0)'); x.globalAlpha = 1; x.strokeStyle = g; x.lineWidth = 2.2 * dpr; x.lineCap = 'round';
        x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - shoot.dx * .22, sy - shoot.dy * .22); x.stroke(); if (k >= 1) shoot = null; }
      else if (t - lastShoot > nextShoot) { lastShoot = t; nextShoot = 3500 + Math.random() * 6000; shoot = { t: 0, x: Math.random() * W * .8, y: Math.random() * H * .35, dx: W * (.25 + Math.random() * .2), dy: H * (.18 + Math.random() * .15) }; }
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

  /* pictures and clips: a slot shows its video, else its image, else a glowing frame with no picture */
  function media(id, alt, cls) {
    var m = U.MEDIA[id] || {};
    if (m.video) return '<video class="media ' + cls + '" src="' + esc(m.video) + '"' + (m.img ? ' poster="' + esc(m.img) + '"' : '') + ' autoplay muted loop playsinline preload="metadata" aria-label="' + esc(alt) + '"></video>';
    if (m.img) return '<img class="media ' + cls + '" src="' + esc(m.img) + '" alt="' + esc(alt) + '" loading="lazy">';
    return '';
  }
  var GLOW = '<span class="glow" aria-hidden="true"><i></i><i></i><i></i></span>';
  function door(p) {
    return '<a class="door door-' + p.id + '" href="#' + p.id + '" data-place="' + p.id + '"><span class="portal">' + (media('door-' + p.id, 'The door to ' + p.name, 'portal-media') || GLOW) +
      '<span class="portal-year">' + esc(p.year) + '</span><span class="portal-shine" aria-hidden="true"></span></span>' +
      '<span class="door-text"><span class="door-name">' + esc(p.name) + '</span><span class="door-tag">' + esc(p.tag) + '</span><span class="door-change">' + esc(p.change) + '</span></span></a>';
  }
  function placeArt(p) { return media(p.id, p.name + ', ' + p.date, 'place-img') || GLOW; }
  function portrait(c) {
    var ini = c.name.replace(/^The /, '').split(' ').map(function (w) { return w.charAt(0); }).slice(0, 2).join('');
    return media(c.id, c.name, 'face-img') || '<span class="face face-' + c.place + '" aria-hidden="true">' + GLOW + '<b>' + esc(ini) + '</b></span>';
  }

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
    C.clauses.forEach(function (c) { n++; h += '<li id="' + c.id + '" class="' + (c.swap && rewritten ? 'struck' : '') + '"><span>' + esc(c.text) + (c.id === 'c2' ? ' <button type="button" class="inkbtn" id="listBtn">Read the list</button><span class="fields" id="fields" hidden></span>' : '') + (c.id === 'c5' ? ' <button type="button" class="tiny" id="smallBtn">small print</button><span class="tinyout" id="smallOut" hidden>It says the same thing.</span>' : '') + '</span></li>'; });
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
    h += '</header>' + (media('desk', 'A desk and a contract in the middle of nothing', 'desk-media') ? '<div class="desk-art">' + media('desk', 'A desk and a contract in the middle of nothing', 'desk-media') + '</div>' : '') + '<div class="desk-grid"><div id="paperSlot">' + paperHTML() + '</div><div class="argue" id="argue">';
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
    if (S.signed) { bindPaper(); $('#sigName').textContent = S.name || 'You'; $('#again').addEventListener('click', function () { S.said = []; S.stage = 0; S.tiredShown = false; S.signed = false; S.name = ''; save(); route(); }); return; }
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
  function bindPaper() {
    var lb = $('#listBtn'); if (lb) lb.addEventListener('click', function () {
      var box = $('#fields'); if (!box.hidden) return; box.hidden = false; lb.disabled = true;
      var left = 4; box.innerHTML = '<b class="fields-clock">4</b>' + U.FIELDS.map(function (f, i) { return '<i style="animation-delay:' + (i * 40) + 'ms">' + esc(f) + '</i>'; }).join('');
      award('list', 4, 'You enjoyed the list for exactly four seconds. Somebody timed it.');
      var t = setInterval(function () { left--; var c = $('.fields-clock'); if (c) c.textContent = left; if (left <= 0) { clearInterval(t); var b = $('#fields'); if (b) { b.hidden = true; b.innerHTML = ''; } var l = $('#listBtn'); if (l) { l.disabled = false; l.textContent = 'Enjoy it again'; } } }, 1000);
    });
    var sb = $('#smallBtn'); if (sb) sb.addEventListener('click', function () { $('#smallOut').hidden = false; award('small', 3, 'You checked the small print. Of course you did.'); });
  }
  function bindSign() {
    bindPaper();
    var f = $('#signForm'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      S.name = ($('#signName').value || '').trim().slice(0, 40); S.signed = true; save();
      award('signed', 12, 'You out-argued the universe. Two of her neighbors already know.');
      document.body.classList.remove('is-nothing');
      contract(); burst(innerWidth / 2, innerHeight / 2, 26); playWake();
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
      '<div class="door-row">' + U.PLACES.map(door).join('') + '</div>' + timeline() +
      '<p class="doors-note">Nothing you do behind any of these doors can change the real Earth. That was the whole point of the compromise.</p></section>';
  }

  /* ---------- page: one place ---------- */
  function place(p) {
    var cast = U.CAST.filter(function (c) { return c.place === p.id; });
    var h = '<article class="place"><a class="back" href="#doors">All four doors</a>' +
      '<header class="place-head' + (media(p.id, '', '') ? '' : ' no-art') + '"><div class="place-art">' + placeArt(p) + '</div><div class="place-title"><p class="place-date">' + esc(p.date) + '</p><h1>' + esc(p.name) + '</h1><p class="place-change">' + esc(p.change) + '</p></div></header>' +
      '<section class="split"><div class="split-real"><h2>What really happened</h2><p>' + esc(p.who) + '</p><p>' + esc(p.real) + '</p></div>' +
      '<div class="split-here"><h2>What went differently here</h2><p>' + esc(p.here) + '</p><p>' + esc(p.open) + '</p></div></section>' +
      '<section class="scene"><h2>You wake up</h2>' + lines(p.scene) + '<p class="scene-end">What do you do?</p></section>' +
      '<section class="ideas"><h2>What your brain is good for here</h2><p class="ideas-sub">You have no magic. You know true things, and they work. The limit is what this place has to build them with.</p><dl>' +
      p.ideas.map(function (i) { return '<div><dt>' + esc(i[0]) + '</dt><dd>' + esc(i[1]) + '</dd></div>'; }).join('') + '</dl></section>' +
      '<section class="there"><h2>Who is there</h2><div class="there-row">' + cast.map(function (c) { return '<a class="mini" href="#cast/' + c.id + '">' + portrait(c) + '<span class="mini-name">' + esc(c.name) + '</span><span class="mini-sum">' + esc(c.sum) + '</span></a>'; }).join('') + '</div><p class="life">' + esc(p.life) + '</p></section>' +
      (U.PLAY_URL ? '<p class="play"><a class="btn btn-star" href="' + esc(U.PLAY_URL) + '" rel="noopener">Play this story</a></p>' : '') +
      '<nav class="others" aria-label="The other doors"><h2>The other doors</h2><div class="others-row">' + U.PLACES.filter(function (o) { return o.id !== p.id; }).map(function (o) { return '<a class="other other-' + o.id + '" href="#' + o.id + '">' + '<span><b>' + esc(o.name) + ', ' + esc(o.year) + '</b>' + esc(o.tag) + '</span></a>'; }).join('') + '</div></nav></article>';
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
    if (!U.SONGS.length) { location.hash = '#home'; return; }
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

  /* ---------- page: home ---------- */
  function timeline() {
    var order = ['rome', 'florence', 'nassau', 'london'];
    return '<section class="timeline" aria-label="The four pasts in order of date"><h2>Where the four pasts sit in time</h2><ol>' + order.map(function (id) { var p = byId(U.PLACES, id);
      return '<li class="tl-' + id + '"><a href="#' + id + '"><span class="tl-star" aria-hidden="true"></span><b>' + esc(p.year) + '</b><span class="tl-name">' + esc(p.name) + '</span><span class="tl-tag">' + esc(p.tag) + '</span></a></li>'; }).join('') + '<li class="tl-now"><span class="tl-star" aria-hidden="true"></span><b>Now</b><span class="tl-name">Your Earth</span><span class="tl-tag">Untouched, whatever you do</span></li></ol></section>';
  }
  function home() {
    var H = U.HOME;
    main.innerHTML = '<section class="hero"><div class="hero-text"><p class="kicker">' + esc(H.kicker) + '</p><h1 class="title shimmer">I Argued With the Universe and It Followed Me Home</h1><p class="hero-tag">' + esc(H.tag) + '</p>' +
      '<ul class="facts">' + H.chips.map(function (c) { return '<li><b>' + esc(c[0]) + '</b>' + (c[1] ? ' ' + esc(c[1]) : '') + '</li>'; }).join('') + '</ul>' +
      '<div class="hero-btns"><a class="btn btn-star" href="#contract">Argue with the universe</a><a class="btn btn-violet" href="#doors">Pick a door</a><a class="btn btn-ghost" href="#cast/universe">Meet her</a>' + (U.PLAY_URL ? '<a class="btn btn-ghost" href="' + esc(U.PLAY_URL) + '" rel="noopener">Play the story</a>' : '') + '</div></div>' +
      '<div class="hero-frame">' + (media('cover', 'The Universe, a young woman with a long starlit braid, smiling at a light cupped in her hands', 'cover-media') || GLOW) + '<span class="frame-shine" aria-hidden="true"></span></div></section>' +
      '<section class="intro"><div class="intro-text"><blockquote class="pull">' + esc(H.quote) + '</blockquote>' + H.blurb.map(function (b) { return '<p>' + esc(b) + '</p>'; }).join('') + '<p class="intro-small">' + esc(H.small) + '</p></div>' +
      '<div class="sys-demo" aria-hidden="true"><span class="sys-demo-label">Legend Points</span><span class="sys-demo-num">0</span><span class="sys-demo-note">A small clean panel hangs in the air where only you can see it.</span></div></section>' +
      '<ul class="tiles">' + H.tiles.map(function (t) { return '<li><b>' + esc(t[0]) + '</b><span>' + esc(t[1]) + '</span></li>'; }).join('') + '</ul>' +
      '<section class="mini-doors"><h2>Pick where you wake up</h2><div class="door-row">' + U.PLACES.map(door).join('') + '</div></section>' +
      '<section class="get"><h2>What you get</h2><dl>' + H.get.map(function (g) { return '<div><dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd></div>'; }).join('') + '</dl></section>' + timeline();
  }

  /* ---------- page: how to play ---------- */
  function howto() {
    var H = U.HOWTO;
    main.innerHTML = '<section class="howto"><header class="page-head"><h1 class="shimmer">How to play</h1><p class="lede">You play the genius. She comes with you. Everything else is yours to decide, starting with which past you wake up in.</p></header>' +
      '<ol class="steps">' + H.steps.map(function (s) { return '<li><h2>' + esc(s[0]) + '</h2><p>' + esc(s[1]) + '</p></li>'; }).join('') + '</ol>' +
      '<section class="tips"><h2>Things worth knowing</h2><dl>' + H.tips.map(function (t) { return '<div><dt>' + esc(t[0]) + '</dt><dd>' + esc(t[1]) + '</dd></div>'; }).join('') + '</dl></section>' +
      '<div class="hero-btns"><a class="btn btn-star" href="#doors">Pick a door</a><a class="btn btn-violet" href="#quiz">Not sure? Take the quiz</a></div></section>';
  }

  /* ---------- page: quiz ---------- */
  var quiz = { at: 0, score: {} };
  function quizPage() { quiz = { at: 0, score: {} }; drawQuiz(); }
  function drawQuiz() {
    var Q = U.QUIZ, h = '<section class="quiz"><header class="page-head"><h1 class="shimmer">' + esc(Q.title) + '</h1><p class="lede">Four questions. No history in any of them.</p></header><div class="quiz-box">';
    if (quiz.at < Q.qs.length) {
      var q = Q.qs[quiz.at];
      h += '<p class="quiz-count">Question ' + (quiz.at + 1) + ' of ' + Q.qs.length + '</p><h2>' + esc(q[0]) + '</h2><div class="quiz-opts">' + q[1].map(function (o, i) { return '<button type="button" class="chip" data-p="' + o[1] + '">' + esc(o[0]) + '</button>'; }).join('') + '</div>';
    } else {
      var best = U.PLACES[0].id, n = -1; U.PLACES.forEach(function (p) { if ((quiz.score[p.id] || 0) > n) { n = quiz.score[p.id] || 0; best = p.id; } });
      var p = byId(U.PLACES, best);
      h += '<p class="quiz-count">Your door</p><div class="quiz-result">' + door(p) + '<div><h2>' + esc(p.name) + ', ' + esc(p.year) + '</h2><p>' + esc(Q.results[best]) + '</p><div class="hero-btns"><a class="btn btn-star" href="#' + best + '">Open this door</a><button type="button" class="btn btn-ghost" id="quizAgain">Ask me again</button></div></div></div>';
    }
    main.innerHTML = h + '</div></section>';
    $$('.quiz-opts .chip').forEach(function (b) { b.addEventListener('click', function () { quiz.score[b.dataset.p] = (quiz.score[b.dataset.p] || 0) + 1; quiz.at++; drawQuiz(); var f = $('.quiz-opts .chip') || $('.quiz-result .btn'); if (f) f.focus(); }); });
    var a = $('#quizAgain'); if (a) { a.addEventListener('click', quizPage); award('quiz', 6, 'You asked which past suits you. The past has opinions about you too.'); }
  }

  /* the clip that plays once when you sign, if there is one */
  function playWake() {
    var m = U.MEDIA.wake; if (!m || !m.video || calm) return;
    var v = document.createElement('video'); v.className = 'wake-clip'; v.src = m.video; v.muted = true; v.playsInline = true; v.autoplay = true;
    var done = function () { v.classList.add('out'); setTimeout(function () { v.remove(); }, 900); };
    v.addEventListener('ended', done); v.addEventListener('error', done); v.addEventListener('click', done); setTimeout(done, 11000);
    document.body.appendChild(v);
  }
  function setBg(theme) {
    var slot = $('.bg-video'), m = U.MEDIA['bg-' + theme] || U.MEDIA.bg || {}, want = m.video || m.img || '';
    if (slot.dataset.src === want) return; slot.dataset.src = want;
    slot.innerHTML = m.video ? '<video src="' + esc(m.video) + '"' + (m.img ? ' poster="' + esc(m.img) + '"' : '') + ' autoplay muted loop playsinline></video>' : m.img ? '<img src="' + esc(m.img) + '" alt="">' : '';
  }

  /* ---------- getting around ---------- */
  function route() {
    var h = (location.hash || '#home').slice(1).split('/'), r = h[0], p = byId(U.PLACES, r);
    var known = { home: home, contract: contract, doors: doors, cast: cast, legend: legend, gossip: gossip, howto: howto, quiz: quizPage, songs: songs };
    if (!p && !known[r]) r = 'home';
    document.body.dataset.theme = p ? p.id : 'home'; setBg(p ? p.id : 'home');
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
