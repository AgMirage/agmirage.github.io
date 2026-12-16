/* NightQuill story-site tab bar tidy-up (Dec 16 2026). Shared by every story site.
   Put <script src="/js/nq-nav.js?v=1"></script> right after </nav>, and list the less-used tabs on the
   tab row: <div class="nl" data-more="Play:#play,#quiz|Read:wiki.html">.
   - Wide screens: those tabs move into a "More" dropdown at the end of the row (After hours stays visible).
     The Secret page and Quick poll (footer links from nq-secret.js / nq-poll.js) are added to that menu too.
   - Phones/tablets (<=900px): the header is one slim row (title + a menu button showing the current tab);
     tapping it opens every tab as a grid, plus All my stories. Nothing is removed, links and hashes are unchanged,
     so each site's own router, counters and After hours gate keep working as before. */
(function(){
var me=document.currentScript,nav=me&&me.previousElementSibling;
if(!nav||nav.tagName!=='NAV')nav=document.querySelector('nav');if(!nav)return;
var nl=nav.querySelector('.nl');if(!nl||nav.classList.contains('nqn'))return;
var BP=900,groups=(nl.getAttribute('data-more')||'').split('|').map(function(g){var i=g.indexOf(':'),h=i>-1&&g.charAt(0)!=='#'&&!/\.html/.test(g.slice(0,i))?g.slice(0,i).trim():'';return {h:h,l:(h?g.slice(i+1):g).split(',').map(function(s){return s.trim()}).filter(Boolean)}}),more=[].concat.apply([],groups.map(function(g){return g.l}));
nav.classList.add('nqn');

/* panel colour = the nav's own colour, nearly opaque */
var bg='rgb(12,11,22)';
try{var c=getComputedStyle(nav).backgroundColor,n=(c.match(/[\d.]+/g)||[]).map(Number);
 if(/^color\(/.test(c))n=n.map(function(v,i){return i<3?Math.round(v*255):v});
 if(n.length>=3)bg='rgba('+n[0]+','+n[1]+','+n[2]+',1)'}catch(e){}

var st=document.createElement('style');st.textContent=
'nav.nqn{--nqn-bg:'+bg+'}'+
'nav.nqn .nl{align-items:center}'+
'nav.nqn .nqn-more{position:relative;flex:none;display:flex}'+
'nav.nqn .nqn-mb{font-family:inherit;background:none;border:0;cursor:pointer;display:inline-flex;align-items:center;gap:5px}'+
'nav.nqn .nqn-mb::after{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:translateY(-2px) rotate(45deg);opacity:.8}'+
'nav.nqn .nqn-mb:hover,nav.nqn .nqn-mb[aria-expanded=true]{color:inherit;filter:brightness(1.25)}'+
'nav.nqn .nqn-dd{position:fixed;z-index:60;min-width:200px;padding:8px;border:1px solid var(--line,rgba(255,255,255,.14));border-radius:14px;background:var(--nqn-bg);box-shadow:0 14px 40px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:2px}'+
'nav.nqn .nqn-dd[hidden]{display:none}'+
'nav.nqn .nqn-dd a.l{display:block;text-align:left;border-radius:10px;margin:0}'+
'nav.nqn .nqn-h{font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.6;padding:8px 10px 3px}'+
'nav.nqn .nqn-h~.nqn-h{margin-top:4px;border-top:1px solid var(--line,rgba(255,255,255,.14));padding-top:10px}'+
'nav.nqn .nqn-tog,nav.nqn .nqn-ph{display:none}'+
'@media (max-width:'+BP+'px){'+
 'nav.nqn{flex-wrap:nowrap!important;gap:10px!important}'+
 'nav.nqn .brand{width:auto!important;flex:1 1 auto;min-width:0;margin-right:0!important;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'+
 'nav.nqn>a.hub,nav.nqn>a.old{display:none!important}'+
 'nav.nqn .nqn-tog{display:inline-flex;align-items:center;gap:8px;flex:none;font:inherit;font-size:15px;font-weight:600;color:inherit;background:rgba(255,255,255,.07);border:1px solid var(--line,rgba(255,255,255,.18));border-radius:999px;padding:8px 14px;cursor:pointer;max-width:58vw}'+
 'nav.nqn .nqn-tog span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 'nav.nqn .nqn-tog i{font-style:normal;font-size:17px;line-height:1}'+
 'nav.nqn .nl{display:none!important}'+
 'nav.nqn.nqn-open .nl{display:grid!important;grid-template-columns:1fr 1fr;gap:6px;position:absolute;left:0;right:0;top:100%;width:auto!important;padding:12px max(5vw,16px) 16px;background:var(--nqn-bg);border-bottom:1px solid var(--line,rgba(255,255,255,.14));box-shadow:0 18px 40px rgba(0,0,0,.5);max-height:calc(100vh - 70px);overflow:auto}'+
 'nav.nqn.nqn-open .nl a.l,nav.nqn.nqn-open .nl a.nqn-ph{display:block;text-align:center;white-space:normal;margin:0;padding:11px 8px;border:1px solid var(--line,rgba(255,255,255,.14));border-radius:12px;font-size:15px}'+
 'nav.nqn .nqn-more{display:contents}nav.nqn .nqn-mb{display:none}'+
 'nav.nqn .nqn-dd>*{order:2}nav.nqn .nl>a.nqn-ph{order:3}'+
 'nav.nqn .nqn-dd,nav.nqn .nqn-dd[hidden]{display:contents}'+
 'nav.nqn .nqn-h,nav.nqn .nqn-h~.nqn-h{grid-column:1/-1;margin:6px 0 0;border:0;padding:4px 2px 0}'+
 'nav.nqn.nqn-open .nl a.nqn-ph{grid-column:1/-1;color:inherit;text-decoration:none;opacity:.85}'+
'}';
document.head.appendChild(st);

/* desktop "More" dropdown */
var items=[].slice.call(nl.querySelectorAll('a.l')),moved=items.filter(function(a){return more.indexOf(a.getAttribute('href'))>-1});
var wrap=null,btn=null,dd=null;
if(moved.length){
 wrap=document.createElement('div');wrap.className='nqn-more';
 btn=document.createElement('button');btn.type='button';btn.className='l nqn-mb';btn.setAttribute('aria-haspopup','true');btn.setAttribute('aria-expanded','false');btn.textContent='More';
 dd=document.createElement('div');dd.className='nqn-dd';dd.hidden=true;
 groups.forEach(function(g){var hit=moved.filter(function(a){return g.l.indexOf(a.getAttribute('href'))>-1});if(!hit.length)return;
  hit.sort(function(a,b){return g.l.indexOf(a.getAttribute('href'))-g.l.indexOf(b.getAttribute('href'))});
  if(g.h){var h=document.createElement('div');h.className='nqn-h';h.textContent=g.h;dd.appendChild(h)}
  hit.forEach(function(a){dd.appendChild(a)})});
 wrap.appendChild(btn);wrap.appendChild(dd);
 var ah=nl.querySelector('a.ahl');ah?nl.insertBefore(wrap,ah):nl.appendChild(wrap);
 btn.addEventListener('click',function(e){e.stopPropagation();dd.hidden?openDD():closeDD()});
}
function place(){if(!dd||dd.hidden)return;var r=btn.getBoundingClientRect(),w=dd.offsetWidth,l=Math.min(r.left,innerWidth-w-10);dd.style.left=Math.max(10,l)+'px';dd.style.top=(r.bottom+8)+'px';var q=dd.getBoundingClientRect();dd.style.left=(parseFloat(dd.style.left)+Math.max(10,l)-q.left)+'px';dd.style.top=(parseFloat(dd.style.top)+r.bottom+8-q.top)+'px'}
function openDD(){dd.hidden=false;btn.setAttribute('aria-expanded','true');place()}
function closeDD(){if(!dd)return;dd.hidden=true;btn.setAttribute('aria-expanded','false')}

/* phone menu button + All my stories inside the menu */
var tog=document.createElement('button');tog.type='button';tog.className='nqn-tog';tog.setAttribute('aria-expanded','false');tog.setAttribute('aria-label','Open the tabs menu');
tog.innerHTML='<i aria-hidden="true">☰</i><span></span>';
var brand=nav.querySelector('.brand');brand&&brand.nextSibling?nav.insertBefore(tog,brand.nextSibling):nav.insertBefore(tog,nl);
[].slice.call(nav.querySelectorAll(':scope>a.hub,:scope>a.old')).forEach(function(h){var a=h.cloneNode(true);a.className='nqn-ph';nl.appendChild(a)});
function setOpen(o){nav.classList.toggle('nqn-open',o);tog.setAttribute('aria-expanded',o?'true':'false')}
tog.addEventListener('click',function(e){e.stopPropagation();setOpen(!nav.classList.contains('nqn-open'))});

/* Secret page + Quick poll go in the menu as well (they also stay in the footer), under a "Secrets" label */
function extras(){var box=dd||nl;
 [['.nqs-foot','#secret','🔒 Secret page'],['.nqp-foot','#poll','📝 Quick poll']].forEach(function(x){
  if(!document.querySelector(x[0])||nav.querySelector('a[href="'+x[1]+'"]'))return;
  if(dd&&!dd.querySelector('.nqn-hs')){var h=document.createElement('div');h.className='nqn-h nqn-hs';h.textContent='Secrets';box.appendChild(h)}
  var a=document.createElement('a');a.className='l nqn-xl';a.href=x[1];a.textContent=x[2];box.appendChild(a)});
 sync()}

/* labels follow the page */
function sync(){var cur=nl.querySelector('a.l[aria-current]');
 var ref=nl.querySelector(':scope>a.l:not([aria-current]):not(.ahl)');if(btn&&ref){var rs=getComputedStyle(ref);btn.style.fontSize=rs.fontSize;btn.style.padding=rs.padding;btn.style.fontWeight=rs.fontWeight}
 var lab=cur?cur.textContent.replace(/\s*↗\s*$/,''):'Menu';tog.querySelector('span').textContent=lab;
 if(btn){var inDD=cur&&dd.contains(cur);btn.textContent=inDD?lab:'More';
  if(inDD){var cs=getComputedStyle(cur);btn.style.background=cs.backgroundColor;btn.style.color=cs.color}else{btn.style.background='';btn.style.color=ref?getComputedStyle(ref).color:''}}}
function later(){setTimeout(sync,0)}
window.addEventListener('hashchange',function(){closeDD();setOpen(false);later()});
nl.addEventListener('click',function(e){if(e.target.closest('a')){closeDD();setOpen(false);later()}});
document.addEventListener('click',function(e){if(!nav.contains(e.target)){closeDD();setOpen(false)}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeDD();setOpen(false)}});
window.addEventListener('resize',function(){closeDD();if(innerWidth>BP)setOpen(false)});
window.addEventListener('scroll',function(){if(dd&&!dd.hidden)place()},{passive:true});
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',extras):later();
window.addEventListener('load',extras);
})();
