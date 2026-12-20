/* "Find my song": a 3-question mini quiz on the hub's music page (the owner, Dec 16 2026).
   Opens from the 🎧 Find my song button on Start here / All songs (or #findsong). Uses the hub's own LIB/BY/playList/hit from js/hub.js.
   Play it / a runner-up's ▶ = Up Next holds the picks then the next-best matches (12 songs); Play all N = just the shown picks.
   Scores every non-spare song on mood (its Style), world (its story) and feeling (words in its title, lyrics and "feel" line),
   with a small nudge for the Start here picks, then shows the best match + 2 runners-up.
   Quick (3 questions, top 3) or Detailed (7 questions: + pace, sound, theme vs character song, length; top 5), the owner Dec 16.
   Stats keys (agmirage-hub): sq-mode-quick, sq-mode-long, sq-pace-*, sq-sound-*, sq-who-*, sq-len-*, sq-open, sq-done, sq-play, sq-again, sq-mood-<k>, sq-world-<k>, sq-feel-<k>. */
(function () {
  const MOOD = [
    ['loud', 'Loud and building', ['Rock', 'Epic & cinematic', 'Electronic', 'Hip-hop & rap']],
    ['soft', 'Soft and a little sad', ['Ballads & quiet', 'Classical & orchestral', 'Folk & country']],
    ['dark', 'Dark and dramatic', ['Dark & gothic', 'Epic & cinematic', 'Classical & orchestral']],
    ['fun', 'Fun, flirty, groovy', ['Pop', 'Jazz, blues & soul', 'Latin & world', 'Electronic']]
  ];
  const WORLD = [
    ['music', 'A music academy', ['enc', 'encx', 'v2', 'v2x', 'ig', 'sf']],
    ['fantasy', 'Gods, sins and magic', ['es', 'ew']],
    ['stars', 'Romance under dying stars', ['sgo']],
    ['game', 'Trapped inside a game', ['wt']],
    ['any', 'Surprise me', null]
  ];
  const FEEL = [
    ['love', 'Falling for someone', /\b(love|kiss|heart|fall(ing)?|hold me|stay|yours|mine|touch|darling|want you)\b/g],
    ['fight', 'Fighting back', /\b(fight|win|won|crown|war|battle|rise|burn|stand|again|never|break|fire|rematch|take it)\b/g],
    ['loss', 'Missing someone', /\b(gone|lost|goodbye|die|died|cry|miss|alone|grave|last|forget|remember|ghost)\b/g],
    ['secret', 'Keeping a secret', /\b(secret|hide|hiding|lie|lies|mask|nobody knows|truth|pretend|quiet)\b/g]
  ];
  const PACE = [['fast', 'Something to move to', /anthem|rock|punk|dance|club|edm|driving|fast|stomp|upbeat|war-drum|swagger|fierce|explosive|banger/], ['slow', 'Something to sit with', /ballad|slow|lullaby|acoustic|quiet|dreamy|hypnotic|half-time|piano|strings|soft/], ['any', 'Either is fine', null]];
  const SOUND = [['rock', 'Guitars and drums', 'Rock'], ['electro', 'Synths and beats', 'Electronic'], ['classical', 'Piano, strings or a choir', 'Classical & orchestral'], ['pop', 'Catchy pop', 'Pop'], ['soul', 'Jazz, soul or R&B', 'Jazz, blues & soul'], ['any', 'No favorite', '']];
  const WHO = [['char', "A character's own song"], ['theme', 'A big theme song'], ['any', "Doesn't matter"]];
  const LEN = [['short', 'Short and punchy'], ['full', 'A full, long song'], ['any', "Doesn't matter"]];
  const QUICK = [['mood', 'What are you in the mood for?', MOOD], ['world', 'Pick a world', WORLD], ['feel', 'Which feeling hits hardest?', FEEL]].filter(q => !(window.HUB_CFG && window.HUB_CFG.noWorld && q[0] === 'world')); /* the IsekaiZero hub has one story, so no world question */
  const LONG = QUICK.concat([['pace', 'Pick a pace', PACE], ['sound', 'Pick a sound', SOUND], ['who', 'Who should be singing?', WHO], ['len', 'How long have you got?', LEN]]);
  let Q = QUICK, MODE = 'quick';
  let A = {}, step = 0, box = null;
  const isTheme = x => /theme|finale|anthem|^you\b|^the player|^the f-rank|instrumental|not story-specific|^main /i.test(x.singer || '');
  const $ = s => box.querySelector(s);
  const e = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const h = k => { try { hit(k); } catch (x) {} };

  function css() {
    if (document.getElementById('sqCss')) return;
    const st = document.createElement('style'); st.id = 'sqCss';
    st.textContent = `.sq-ov{position:fixed;inset:0;z-index:80;background:rgba(8,5,20,.72);display:grid;place-items:center;padding:18px;overflow:auto}
.sq-box{position:relative;background:#211852;border:1px solid rgba(155,123,255,.45);border-radius:20px;padding:24px 22px 20px;width:min(460px,100%);box-shadow:0 20px 60px rgba(0,0,0,.5)}
.sq-x{position:absolute;top:10px;right:12px;background:none;border:0;color:var(--moon,#eee);font-size:22px;cursor:pointer;opacity:.7}
.sq-step{font-size:12px;letter-spacing:.1em;text-transform:uppercase;opacity:.6;margin:0 0 6px}
.sq-box h3{font-family:var(--serif,serif);font-weight:500;font-size:24px;margin:0 0 16px}
.sq-opts{display:grid;gap:10px}
.sq-opts button{font:inherit;font-size:16px;text-align:left;color:var(--moon,#eee);background:rgba(255,255,255,.06);border:1px solid rgba(155,123,255,.35);border-radius:12px;padding:13px 16px;cursor:pointer}
.sq-opts button:hover{background:rgba(155,123,255,.18)}
.sq-top{display:flex;gap:14px;align-items:center;background:rgba(255,255,255,.06);border-radius:14px;padding:12px;margin-bottom:12px}
.sq-top img{width:84px;height:84px;object-fit:cover;border-radius:10px;flex:none}
.sq-top b{display:block;font-size:19px;line-height:1.25}
.sq-top span,.sq-alt span{font-size:13px;opacity:.7}
.sq-why{font-size:14px;opacity:.85;margin:0 0 12px}
.sq-alt{display:flex;gap:10px;align-items:center;padding:8px 4px;border-top:1px solid rgba(255,255,255,.08)}
.sq-alt img{width:44px;height:44px;object-fit:cover;border-radius:8px;flex:none}
.sq-alt div{flex:1;min-width:0}.sq-alt b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sq-alt button,.sq-btns button{font:inherit;cursor:pointer;border-radius:999px;padding:8px 14px;border:1px solid rgba(155,123,255,.45);background:none;color:var(--moon,#eee)}
.sq-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.sq-btns .go{background:#9b7bff;border-color:#9b7bff;color:#140f2e;font-weight:700}
.sq-back{margin-top:12px;background:none;border:0;color:var(--moon,#eee);opacity:.6;cursor:pointer;font:inherit;font-size:14px}`;
    document.head.appendChild(st);
  }

  function open() {
    if (typeof LIB === 'undefined' || !LIB.length) return;
    css(); A = {}; step = 0; h('sq-open');
    box = document.createElement('div'); box.className = 'sq-ov'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Find my song');
    box.innerHTML = '<div class="sq-box"><button class="sq-x" type="button" aria-label="Close">✕</button><div class="sq-body"></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', ev => { if (ev.target === box || ev.target.closest('.sq-x')) close(); });
    document.addEventListener('keydown', esc);
    pick();
  }
  function pick() {
    $('.sq-body').innerHTML = `<p class="sq-step">Find my song</p><h3>Quick or detailed?</h3><div class="sq-opts"><button type="button" data-m="quick"><b>Quick</b><br><span style="font-size:13px;opacity:.7">3 questions, a few seconds</span></button><button type="button" data-m="long"><b>Detailed</b><br><span style="font-size:13px;opacity:.7">7 questions, a closer match, and your top 5</span></button></div>`;
    box.querySelectorAll('.sq-opts button').forEach(b => b.onclick = () => { MODE = b.dataset.m; Q = MODE === 'long' ? LONG : QUICK; A = {}; step = 0; h('sq-mode-' + MODE); ask(); });
  }
  function esc(ev) { if (ev.key === 'Escape') close(); }
  function close() { if (box) box.remove(); box = null; document.removeEventListener('keydown', esc); }

  function ask() {
    const q = Q[step];
    $('.sq-body').innerHTML = `<p class="sq-step">Find my song${MODE === 'long' ? ' · detailed' : ''} · ${step + 1} of ${Q.length}</p><h3>${q[1]}</h3><div class="sq-opts">${q[2].map(o => `<button type="button" data-k="${o[0]}">${e(o[1])}</button>`).join('')}</div><button class="sq-back" type="button">← Back</button>`;
    box.querySelectorAll('.sq-opts button').forEach(b => b.onclick = () => { A[q[0]] = b.dataset.k; h('sq-' + q[0] + '-' + b.dataset.k); step++; step < Q.length ? ask() : result(); });
    const bk = $('.sq-back'); if (bk) bk.onclick = () => { if (step) { step--; ask(); } else pick(); };
  }

  function rank(jitter) {
    const mood = MOOD.find(m => m[0] === A.mood), world = WORLD.find(w => w[0] === A.world), feel = FEEL.find(f => f[0] === A.feel);
    let pool = LIB.filter(s => !s.spare && s.audio);
    if (world && world[2]) { const inW = pool.filter(s => world[2].includes(s.coll)); if (inW.length >= 3) pool = inW; } /* the world they picked always wins */
    return pool.map(s => {
      let sc = 0;
      const ms = mood ? s.styles.filter(x => mood[2].includes(x)).length : 0; sc += ms ? 3 + ms * 0.5 : 0;
      if (world && world[2] && world[2].includes(s.coll)) sc += 6;
      const text = (s.title + ' ' + (s.feel || '') + ' ' + (s.lines || []).map(x => x.l || '').join(' ')).toLowerCase();
      const fh = feel ? (text.match(feel[2]) || []).length : 0; sc += Math.min(fh, 6) * 0.45;
      const g = (s.genre || '').toLowerCase(), pace = PACE.find(x => x[0] === A.pace);
      if (pace && pace[2] && pace[2].test(g)) sc += 2;
      const snd = SOUND.find(x => x[0] === A.sound); if (snd && snd[2] && s.styles.includes(snd[2])) sc += 2.5;
      if (A.who === 'theme' && isTheme(s)) sc += 2; else if (A.who === 'char' && !isTheme(s)) sc += 1.5;
      if (A.len === 'short' && s.dur && s.dur < 150) sc += 1.5; else if (A.len === 'full' && s.dur >= 170) sc += 1.5;
      if (typeof STARTER !== 'undefined' && STARTER.includes(s.key)) sc += 1;
      return { s, sc: sc + (jitter ? Math.random() * 1.2 : 0), ms, fh };
    }).sort((a, b) => b.sc - a.sc || a.s.order - b.s.order).slice(0, 12);
  }

  function result(jitter) {
    h('sq-done');
    const ALL = rank(jitter); if (!ALL.length) return close();
    const R = ALL.slice(0, MODE === 'long' ? 5 : 3), NEXT = ALL.map(r => r.s.key); /* Up Next = the picks, then the next-best matches (12 in all) */
    const top = R[0].s, mood = MOOD.find(m => m[0] === A.mood), feel = FEEL.find(f => f[0] === A.feel);
    const why = [R[0].ms && mood ? mood[1].toLowerCase() : '', R[0].fh && feel ? 'about ' + feel[1].toLowerCase() : '', (() => { const snd = SOUND.find(x => x[0] === A.sound); return snd && snd[2] && top.styles.includes(snd[2]) ? snd[1].toLowerCase() : ''; })(), (() => { const pc = PACE.find(x => x[0] === A.pace); return pc && pc[2] && pc[2].test((top.genre || '').toLowerCase()) ? (pc[0] === 'fast' ? 'something to move to' : 'something to sit with') : ''; })()].filter(Boolean).join(', ');
    $('.sq-body').innerHTML = `<p class="sq-step">Your song</p>
      <div class="sq-top"><img src="${e(top.thumb)}" alt=""><div><b>${e(top.title)}</b><span>${e(top.singer)} · ${e(top.story)}</span></div></div>
      ${why ? `<p class="sq-why">Picked for you: ${e(why)}.</p>` : ''}
      ${R.slice(1).map(r => `<div class="sq-alt"><img src="${e(r.s.thumb)}" alt=""><div><b>${e(r.s.title)}</b><span>${e(r.s.singer)} · ${e(r.s.story)}</span></div><button type="button" data-k="${e(r.s.key)}">▶</button></div>`).join('')}
      <p class="sq-why" style="font-size:13px;opacity:.7;margin:10px 0 0">Play it, and Up Next keeps going with more songs like it.</p><div class="sq-btns"><button type="button" class="go" id="sqPlay">▶ Play it</button>${R.length > 1 ? `<button type="button" id="sqAll">Only these ${R.length}</button>` : ''}<button type="button" id="sqAgain">Try again</button></div>`;
    const keys = R.map(r => r.s.key);
    const go = i => { h('sq-play'); close(); playList(NEXT, i, false); };
    $('#sqPlay').onclick = () => go(0);
    const all = $('#sqAll'); if (all) all.onclick = () => { h('sq-play'); close(); playList(keys, 0, false); };
    box.querySelectorAll('.sq-alt button').forEach(b => b.onclick = () => go(keys.indexOf(b.dataset.k)));
    $('#sqAgain').onclick = () => { h('sq-again'); A = {}; step = 0; pick(); };
  }

  window.SQ = { open };
  const fromHash = () => { if (location.hash === '#findsong') { history.replaceState(null, '', location.pathname + location.search + '#music'); const t = setInterval(() => { if (typeof LIB !== 'undefined' && LIB.length) { clearInterval(t); open(); } }, 300); setTimeout(() => clearInterval(t), 15000); } };
  window.addEventListener('hashchange', fromHash); fromHash();
})();
