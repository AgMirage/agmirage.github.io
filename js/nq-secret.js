/* NightQuill secret page + animated egg rewards, shared by the story sites.
   NQS.init({site, hit, pass, story, accent, items:[[key,title,hint,startImg,gotFn],...]})
   - NQS.reveal(key): the first time an egg unlocks, its animation pops up with the code.
   - #secret: the secret page. Opens with the story's passcode (given at the story's endings),
     stays unlocked in this browser, shows the page's own clip + a gallery of every egg animation
     (unlocked ones play, locked ones are blurred with a hint).
   Clips: <site>/anim/<key>.mp4 (+ .jpg poster). Stats keys: sp-open, sp-try, sp-ok, a-<key>. */
(function(){
var C=null,LSK,SEEN;
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function hit(k){try{C.hit&&C.hit(k)}catch(e){}
 /* once-per-browser (unique people) twins: sp-open-u, sp-try-u, sp-ok-u, and sp-return = came back to the secret page on a later day */
 try{if(/^sp-(open|try|ok)$/.test(k)){var f='nqsU-'+C.site+'-'+k,t=ls(f);if(!t){ls(f,String(Date.now()));C.hit&&C.hit(k+'-u')}else if(k==='sp-open'&&!ls('nqsU-'+C.site+'-ret')&&new Date(+t).toDateString()!==new Date().toDateString()){ls('nqsU-'+C.site+'-ret','1');C.hit&&C.hit('sp-return')}}}catch(e){}}
function css(){if($('#nqs-css'))return;var a=C.accent||'#f2cf7a',s=document.createElement('style');s.id='nqs-css';s.textContent=
'.nqs-ov{position:fixed;inset:0;z-index:9999;background:rgba(6,6,14,.94);overflow:auto;-webkit-overflow-scrolling:touch;font-family:inherit;color:#f3efe6}'+
'.nqs-in{max-width:1000px;margin:0 auto;padding:28px 18px 60px}'+
'.nqs-x{position:fixed;top:12px;right:14px;z-index:2;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:99px;width:40px;height:40px;font-size:20px;cursor:pointer}'+
'.nqs-h{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:'+a+';margin:0 0 6px}'+
'.nqs-t{font-size:28px;line-height:1.2;margin:0 0 10px}'+
'.nqs-p{color:rgba(243,239,230,.72);font-size:16px;margin:0 0 14px;line-height:1.5}'+
'.nqs-form{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}'+
'.nqs-form input{flex:1 1 220px;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff;font-size:17px}'+
'.nqs-b{padding:12px 18px;border-radius:12px;border:1px solid '+a+';background:'+a+';color:#111;font-weight:700;font-size:15px;cursor:pointer}'+
'.nqs-b.ghost{background:transparent;color:'+a+'}'+
'.nqs-err{color:#ff9a9a;min-height:20px;font-size:14px}.nqs-shake{animation:nqsk .4s}@keyframes nqsk{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
'.nqs-vid{position:relative;border-radius:16px;overflow:hidden;background:#000;box-shadow:0 0 40px rgba(0,0,0,.6)}'+
'.nqs-vid video,.nqs-vid img{display:block;width:100%;height:auto;max-height:72vh;object-fit:contain;background:#000}'+
'.nqs-snd{position:absolute;right:10px;bottom:10px;background:rgba(0,0,0,.6);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:6px 12px;font-size:13px;cursor:pointer}'+
'.nqs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-top:18px}'+
'.nqs-card{border:1px solid rgba(255,255,255,.14);border-radius:14px;overflow:hidden;background:rgba(255,255,255,.03)}'+
'.nqs-card .m{position:relative;aspect-ratio:16/9;background:#000;overflow:hidden}.nqs-card .m video,.nqs-card .m img{width:100%;height:100%;object-fit:cover;display:block}'+
'.nqs-card.lock .m img{filter:blur(14px) brightness(.55);transform:scale(1.1)}'+
'.nqs-card .lk{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px}'+
'.nqs-card .d{padding:10px 12px}.nqs-card b{display:block;font-size:15px}.nqs-card span{display:block;font-size:13px;color:rgba(243,239,230,.65);margin-top:3px}'+
'.nqs-code{display:inline-block;margin-top:6px;font-style:italic;color:'+a+'}'+
'.nqs-pop .nqs-in{max-width:760px;padding-top:40px;text-align:center}'+
'.nqs-link{cursor:pointer;opacity:.85}';
document.head.appendChild(s)}
function vidHTML(k,poster,loop){if(C.still)return '<div class="nqs-vid"><img src="'+esc(poster)+'" alt=""></div>';var base=C.base+'anim/'+k;return '<div class="nqs-vid"><video src="'+base+'.mp4" poster="'+esc(poster)+'" autoplay muted '+(loop?'loop ':'')+'playsinline preload="metadata" data-k="'+k+'"></video><button type="button" class="nqs-snd">Sound off</button></div>'}
function wire(root){root.querySelectorAll('.nqs-vid').forEach(function(w){var v=w.querySelector('video'),b=w.querySelector('.nqs-snd');if(!v){if(b)b.remove();return}
 var fb=function(){var im=document.createElement('img');im.src=v.getAttribute('poster');im.alt='';v.replaceWith(im);b.remove()};v.addEventListener('error',fb);if(v.error)fb();var played=false;v.addEventListener('play',function(){if(!played){played=true;hit('a-'+v.dataset.k)}});
 b.onclick=function(){v.muted=!v.muted;b.textContent=v.muted?'Sound off':'Sound on';if(!v.muted)v.play().catch(function(){})};
 var p=v.play();if(p&&p.catch)p.catch(function(){})})}
function close(){var o=$('.nqs-ov');if(o)o.remove();document.body.style.overflow='';if(location.hash==='#secret')history.replaceState(null,'',location.pathname+location.search)}
function overlay(cls,html){close();var o=document.createElement('div');o.className='nqs-ov '+(cls||'');o.innerHTML='<button type="button" class="nqs-x" aria-label="Close">✕</button><div class="nqs-in">'+html+'</div>';document.body.appendChild(o);document.body.style.overflow='hidden';o.querySelector('.nqs-x').onclick=close;wire(o);return o}
function item(k){for(var i=0;i<C.items.length;i++)if(C.items[i][0]===k)return C.items[i];return null}
function got(it){try{return !!it[4]()}catch(e){return false}}
function unlocked(){return norm(ls(LSK))===norm(C.pass)}
function page(){hit('sp-open');if(!unlocked()){
 var o=overlay('','<p class="nqs-h">🔒 Secret page</p><h2 class="nqs-t">'+esc(C.story)+'</h2><p class="nqs-p">'+(C.gate||'This page only opens with the passcode the story gives you. Play <b>'+esc(C.story)+'</b> on OOC to any ending to get it, then type it here.')+'</p><form class="nqs-form"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Passcode" aria-label="Passcode"><button class="nqs-b" type="submit">Open</button></form><div class="nqs-err"></div>');
 var f=o.querySelector('form'),inp=f.querySelector('input');setTimeout(function(){inp.focus()},50);
 f.onsubmit=function(e){e.preventDefault();if(norm(inp.value)===norm(C.pass)){ls(LSK,C.pass);hit('sp-ok');page()}else{hit('sp-try');o.querySelector('.nqs-err').textContent=''+(C.errHint||'That isn\'t it. The passcode is given at the story\'s endings.')+'';f.classList.remove('nqs-shake');void f.offsetWidth;f.classList.add('nqs-shake')}};return}
 var eg=C.items.filter(function(it){return it[0]!=='vault'}),n=eg.filter(got).length,v=item('vault');
 var h='<p class="nqs-h">🔓 Secret page</p><h2 class="nqs-t">'+esc(C.story)+'</h2><p class="nqs-p">Your passcode: <b class="nqs-code">'+esc(C.pass)+'</b> (saved in this browser).</p>';
 if(v)h+=vidHTML('vault',v[3],true);
 h+='<h3 style="margin:28px 0 4px">Easter egg '+(C.still?'pictures':'animations')+': '+n+' / '+eg.length+'</h3><p class="nqs-p">Each one unlocks when you earn that easter egg on this site.</p><div class="nqs-grid">';
 eg.forEach(function(it){var g=got(it);h+='<div class="nqs-card'+(g?'':' lock')+'"><div class="m">'+(g?vidHTML(it[0],it[3],true):'<img src="'+esc(it[3])+'" alt=""><div class="lk">🔒</div>')+'</div><div class="d"><b>'+esc(it[1])+'</b><span>'+esc(g?(it[5]||''):it[2])+'</span></div></div>'});
 h+='</div>';overlay('',h)}
function reveal(k){var it=item(k);if(!it)return;var seen={};try{seen=JSON.parse(ls(SEEN)||'{}')||{}}catch(e){}if(seen[k])return;seen[k]=1;ls(SEEN,JSON.stringify(seen));
 setTimeout(function(){overlay('nqs-pop','<p class="nqs-h">✨ Easter egg unlocked</p><h2 class="nqs-t">'+esc(it[1])+'</h2>'+vidHTML(k,it[3],true)+(it[5]?'<p class="nqs-p" style="margin-top:14px">Your code for the story: <b class="nqs-code">'+esc(it[5])+'</b><br>'+(C.codeHow||('In '+esc(C.story)+' on OOC, pick /Code from the command menu and type it after it.'))+'</p>':'')+'<p class="nqs-p" style="margin-top:10px">This '+(C.still?'picture':'animation')+' is saved on the site\'s <a class="nqs-link" style="color:inherit;text-decoration:underline" href="#secret">secret page</a>. '+(C.passNote||'That page opens with a different passcode, the one the story gives you at its endings.')+'</p><button type="button" class="nqs-b" style="margin-top:6px">Got it</button>').querySelector('.nqs-b').onclick=close},400)}
function link(){var f=document.querySelector('footer .wrap')||document.querySelector('footer');if(!f||$('.nqs-foot'))return;var a=document.createElement('a');a.href='#secret';a.className='nqs-foot';a.textContent='🔒 Secret page';a.style.marginLeft='14px';f.appendChild(a)}
function route(){if(location.hash==='#secret')page()}
window.NQS={init:function(c){C=c;C.base=C.base||('/'+c.site+'/');LSK='nqsPass-'+c.site;SEEN='nqsSeen-'+c.site;css();link();window.addEventListener('hashchange',route);document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="#secret"]');if(a){e.preventDefault();if(location.hash!=='#secret')history.pushState(null,'','#secret');page()}},true);route()},reveal:function(k){if(C)reveal(k)},open:function(){page()}};
})();
