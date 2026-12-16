/* NightQuill extra tracking, shared by the hub and the story sites (Dec 16 2026).
   <script src="/js/nq-more.js?v=1" data-ns="<counter ns>" data-owner="<owner key>"></script> before the site's own scripts end.
   - Song repeats per browser: the site calls NQM.done(songKey) where it counts f-<key> (80% heard).
       rp-<key>   this browser finished that song a 2nd time (once per browser per song)
       rp3-<key>  ... a 3rd time (once per browser per song)
       rp-any     first time this browser replays any song
       ls-5/ls-10/ls-25/ls-50  this browser has finished that many songs in total (counting repeats)
   - Cast files: cf-<id> when a cast dialog (#dlg, name in #dn) opens, once per visit per character (ids from window.NQ_CAST).
   - Language: lang-<xx> once per browser (navigator.language, 2 letters; others = lang-other).
   Owners (hubOwner/encOwner/czOwner/esOwner/... or data-owner) are never counted. */
(function(){
var me=document.currentScript,ns=me&&me.dataset.ns;if(!ns)return;
var OWN=['hubOwner','encOwner','czOwner','esOwner','sgoOwner','ewOwner','wtOwner','igOwner'].concat(me.dataset.owner?[me.dataset.owner]:[]);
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
