/* NightQuill extra tracking, shared by the hub and the story sites (Dec 16 2026).
   <script src="/js/nq-more.js?v=2" data-ns="<counter ns>" data-owner="<owner key>"></script> before the site's own scripts end.
   - Song repeats per browser: the site calls NQM.done(songKey) where it counts f-<key> (80% heard).
       rp-<key>   this browser finished that song a 2nd time (once per browser per song)
       rp3-<key>  ... a 3rd time (once per browser per song)
       rp-any     first time this browser replays any song
       ls-5/ls-10/ls-25/ls-50  this browser has finished that many songs in total (counting repeats)
   - Cast files: cf-<id> when a cast dialog (#dlg, name in #dn) opens, once per visit per character (ids from window.NQ_CAST).
   - Language: lang-<xx> once per browser (navigator.language, 2 letters; others = lang-other).
   - Visit paths (v2, Dec 16), once per visit each:
       rs-<site>  the exact site they came from (reddit, tiktok, x, instagram, facebook, youtube, discord, google, bing, ooc, tumblr, pinterest, threads, bluesky, hub = my hub, mysites = another story site, other, direct)
       ft-<tab>   the first tab they opened after the one they landed on
       lt-<tab>   the tab that was open the first time they left or switched away
       pc-<tab>   the tab they were on when they clicked through to OOC (any ooc.ai link)
   Owners (hubOwner/encOwner/czOwner/esOwner/... or data-owner) are never counted. */
(function(){
var me=document.currentScript,ns=me&&me.dataset.ns;if(!ns)return;
var OWN=['hubOwner','encOwner','czOwner','esOwner','sgoOwner','ewOwner','wtOwner','igOwner','m17Owner','izOwner'].concat(me.dataset.owner?[me.dataset.owner]:[]);
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
var owner=OWN.some(function(k){return ls(k)});
var LIVE=/github\.io$/.test(location.hostname);
function hit(k){if(owner||!LIVE)return;try{fetch('https://abacus.jasoncameron.dev/hit/'+ns+'/'+k,{keepalive:true,mode:'no-cors'}).catch(function(){})}catch(e){}}
function once(k,store){var key='nqm-'+ns+'-'+k;if((store||ls)(key))return;(store||ls)(key,'1');hit(k)}
var KS='nqmSongs-'+ns;
function done(key){if(!key)return;var m={};try{m=JSON.parse(ls(KS)||'{}')||{}}catch(e){}
 var n=(m[key]||0)+1;m[key]=n;ls(KS,JSON.stringify(m));
 if(n===2){once('rp-'+key);once('rp-any')}if(n===3)once('rp3-'+key);
 var tot=0;for(var k in m)tot+=m[k];[5,10,25,50].forEach(function(t){if(tot>=t)once('ls-'+t)})}
/* language */
try{var l=String(navigator.language||'').slice(0,2).toLowerCase(),KN='en es pt fr de it ru ja ko zh id tl vi th ar tr pl nl'.split(' ');once('lang-'+(KN.indexOf(l)>=0?l:'other'))}catch(e){}
/* visit paths */
function tab(){var h=String(location.hash||'').replace(/^#/,'').split(/[\/?&]/)[0].toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,24);return h||'home'}
try{var r=document.referrer||'',rh='',rp='';if(r){var u=new URL(r);rh=u.hostname.replace(/^www\.|^m\.|^l\.|^old\.|^new\./,'');rp=u.pathname}
 var base=location.pathname.split('/')[1]||'',src='direct';
 if(rh){var M=[['reddit',/reddit\.com$|redd\.it$/],['tiktok',/tiktok\.com$/],['x',/(^|\.)x\.com$|twitter\.com$|^t\.co$/],['instagram',/instagram\.com$/],['facebook',/facebook\.com$|fb\.com$|messenger\.com$/],['youtube',/youtube\.com$|youtu\.be$/],['discord',/discord(app)?\.(com|gg)$/],['google',/(^|\.)google\./],['bing',/bing\.com$/],['ooc',/ooc\.ai$/],['tumblr',/tumblr\.com$/],['pinterest',/pinterest\./],['threads',/threads\.(net|com)$/],['bluesky',/bsky\.app$/]];
  src='other';for(var i=0;i<M.length;i++)if(M[i][1].test(rh)){src=M[i][0];break}
  if(/agmirage\.github\.io$/.test(rh)){var SITES=/^(eight-worlds|eighth-sin|stars-going-out|watched-them-die|class-zero|encore-academy|idol-gate-academy)$/,a1=rp.split('/')[1]||'',b1=SITES.test(base)?base:'';a1=SITES.test(a1)?a1:'';src=a1===b1?null:(a1?'mysites':'hub')}}
 if(src)once('rs-'+src,ss)}catch(e){}
var land=tab();
window.addEventListener('hashchange',function(){var t=tab();if(t!==land)once('ft-'+t,function(k,v){if(v===undefined)return ss('nqm-'+ns+'-ft');ss('nqm-'+ns+'-ft','1')})});
function left(){if(document.visibilityState==='hidden'||this===window)once('lt-'+tab(),function(k,v){if(v===undefined)return ss('nqm-'+ns+'-lt');ss('nqm-'+ns+'-lt','1')})}
document.addEventListener('visibilitychange',left);window.addEventListener('pagehide',left);
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href*="ooc.ai"]');if(a)once('pc-'+tab(),ss)},true);
/* cast file opens */
function watchDlg(){var d=document.getElementById('dlg');if(!d||d._nqm)return;d._nqm=1;
 new MutationObserver(function(){if(!d.open)return;var nm=(document.getElementById('dn')||{}).textContent||'',C=window.NQ_CAST||[],id=null;nm=nm.trim();
  for(var i=0;i<C.length;i++)if(C[i][1]===nm){id=C[i][0];break}
  if(!id)for(var j=0;j<C.length;j++)if(nm&&nm.indexOf(C[j][1])===0){id=C[j][0];break}
  if(id)once('cf-'+id,ss)}).observe(d,{attributes:true,attributeFilter:['open'],childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchDlg);else watchDlg();
/* repeat-aware finish counter: 80% of one play; restarting (under 2s) or a new song arms it again */
function watch(a,getKey){if(!a)return;var flag=null;a.addEventListener('timeupdate',function(){var k=null;try{k=getKey()}catch(e){}if(!k||!a.duration)return;if(a.currentTime<2){flag=null;return}if(flag!==k&&a.currentTime/a.duration>.8){flag=k;done(k)}})}
window.NQM={done:done,hit:hit,watch:watch};
})();
