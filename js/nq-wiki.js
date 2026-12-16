/* NightQuill story wiki viewer. Page sets window.NQW={data:'data/wiki.json',site:'./',hit:fn} before loading.
   Routes: #<page>[/<node id>]. No long pages: groups become chips, cast becomes a picture grid with a detail
   view, everything else is a tap-to-open list. Spoilers stay blurred until tapped. */
(function(){
var C=window.NQW||{},D=null,root=document.getElementById('wk'),tabs=document.getElementById('wkTabs'),q=document.getElementById('wkQ');
var hit=function(k){try{C.hit&&C.hit(k)}catch(e){}};
var once=function(k){try{var s='nqw-'+k;if(sessionStorage.getItem(s))return;sessionStorage.setItem(s,'1')}catch(e){}hit(k)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var txt=function(h){var d=document.createElement('div');d.innerHTML=h||'';d.querySelectorAll('.sp,.spc').forEach(function(x){x.remove()});return (d.textContent||'').replace(/\s+/g,' ').trim()};
var hasK=function(n){return n.k&&n.k.length};
var isGroup=function(n){return hasK(n)&&(n.k.some(hasK)||(n===cur.p&&n.k.length>1&&n.k[0].l===2))};
var pics=function(n){return hasK(n)&&n.k.some(function(c){return c.im})};
function find(n,id,path){path=path||[];if(n.id===id&&path.length)return path.concat([n]);var k=n.k||[];for(var i=0;i<k.length;i++){var r=find(k[i],id,path.concat([n]));if(r)return r}return null}
function page(id){for(var i=0;i<D.pages.length;i++)if(D.pages[i].id===id)return D.pages[i];return D.pages[0]}
function cards(n){
 return '<div class="wk-grid">'+n.k.map(function(c){return '<a class="wk-card" href="#'+cur.p.id+'/'+c.id+'">'+(c.im?'<img src="'+c.im+'" alt="" loading="lazy">':'<span class="wk-noim">'+esc(c.t.charAt(0))+'</span>')+'<b>'+esc(c.t)+'</b></a>'}).join('')+'</div>';
}
function list(n,open){
 return '<div class="wk-list">'+n.k.map(function(c){
  var o=c.id===open;var sn=txt(c.h);sn=sn.length>110?sn.slice(0,108)+'…':sn;
  var inner=c.h+(hasK(c)?(pics(c)?cards(c):list(c,'')):'');
  return '<details class="wk-it" id="it-'+c.id+'"'+(o?' open':'')+'><summary><b>'+esc(c.t)+'</b>'+(sn&&!o?'<small>'+esc(sn)+'</small>':'')+'</summary><div class="wk-body">'+inner+'</div></details>'}).join('')+'</div>';
}
function kids(n,open){if(!hasK(n))return '';return pics(n)?cards(n):list(n,open)}
var cur={};
function crumb(p,path){return '<nav class="wk-crumb"><a href="#'+p.id+'">'+esc(p.t)+'</a>'+path.slice(1).map(function(x){return ' › <a href="#'+p.id+'/'+x.id+'">'+esc(x.t)+'</a>'}).join('')+'</nav>'}
function render(){
 if(!D)return;
 var h=decodeURIComponent(location.hash.slice(1)),parts=h.split('/'),p=page(parts[0]||'home'),id=parts[1]||'';
 cur.p=p;once('wk-p-'+p.id);
 [].forEach.call(tabs.children,function(b){b.setAttribute('aria-current',b.dataset.p===p.id?'page':'false')});
 var path=id?find(p,id):null;
 if(!path)return showNode(p,[p],'');
 var node=path[path.length-1],parent=path[path.length-2];
 if(hasK(node)||(parent===p&&isGroup(p)))return showNode(node,path,'');
 if(pics(parent)){ // picture grid item: detail view with prev/next
  var sib=parent.k,i=sib.indexOf(node),pv=sib[i-1],nx=sib[i+1];
  return paint(crumb(p,path.slice(0,-1))+'<article class="wk-det">'+(node.im?'<img class="wk-por" src="'+node.im+'" alt="">':'')+'<div><h1>'+esc(node.t)+'</h1>'+node.h+'</div></article>'+
   '<div class="wk-pn">'+(pv?'<a href="#'+p.id+'/'+pv.id+'">‹ '+esc(pv.t)+'</a>':'<span></span>')+(nx?'<a href="#'+p.id+'/'+nx.id+'">'+esc(nx.t)+' ›</a>':'<span></span>')+'</div>');
 }
 showNode(parent,path.slice(0,-1),node.id);
}
function showNode(n,path,open){
 var p=cur.p,isRoot=n===p,par=path[path.length-2],o;
 if(isRoot&&isGroup(p)){
  var g=p.k.filter(function(c){return pics(c)})[0]||p.k[0];
  o='<h1>'+esc(p.id==='home'?D.title:p.t)+'</h1>'+p.h+chips(p,g.id)+g.h+kids(g,open);
 }else if(par&&isGroup(par)&&(hasK(n)||par===p)){
  o=crumb(p,path.slice(0,-1))+(par===p?'<h1>'+esc(p.t)+'</h1>':'')+chips(par,n.id)+n.h+kids(n,open);
 }else{
  o=(isRoot?'':crumb(p,path.slice(0,-1)))+'<h1>'+esc(isRoot&&p.id==='home'?D.title:n.t)+'</h1>'+n.h+kids(n,open);
 }
 paint(o);
 if(open){var el=document.getElementById('it-'+open);if(el){el.open=true;setTimeout(function(){el.scrollIntoView({block:'start',behavior:'smooth'})},30)}}
}
function chips(n,act){var all=n===cur.p&&n.k[0].l===2;return '<div class="wk-chips">'+n.k.filter(function(c){return all||hasK(c)}).map(function(c){return '<a href="#'+cur.p.id+'/'+c.id+'" aria-current="'+(c.id===act)+'">'+esc(c.t)+(hasK(c)&&!pics(n)?' <small>'+c.k.length+'</small>':'')+'</a>'}).join('')+'</div>'}
function paint(h){root.innerHTML=h;window.scrollTo(0,0)}
root.addEventListener('click',function(e){var c=e.target.closest('.spc');if(c&&!c.classList.contains('on')){c.classList.add('on');once('wk-spoil');e.preventDefault();return}var s=e.target.closest('.sp');if(s&&!s.classList.contains('on')){s.classList.add('on');once('wk-spoil');e.preventDefault()}
 var a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash){render()}});
root.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('sp')){e.target.classList.add('on');once('wk-spoil');e.preventDefault()}});
document.addEventListener('keydown',function(e){if(e.target===q)return;var pn=root.querySelector('.wk-pn');if(!pn)return;var a=pn.querySelectorAll('a');
 if(e.key==='ArrowLeft'&&pn.firstChild.tagName==='A')location.hash=pn.firstChild.getAttribute('href');
 if(e.key==='ArrowRight'&&pn.lastChild.tagName==='A')location.hash=pn.lastChild.getAttribute('href')});
/* search */
var IDX=[];
function index(){D.pages.forEach(function(p){(function w(n,path){if(n!==p)IDX.push({p:p,n:n,t:n.t.toLowerCase(),x:txt(n.h).toLowerCase()});(n.k||[]).forEach(function(c){w(c)})})(p)})}
var qt;q&&q.addEventListener('input',function(){clearTimeout(qt);qt=setTimeout(function(){var v=q.value.trim().toLowerCase();if(v.length<2){render();return}once('wk-search');
 var r=IDX.filter(function(o){return o.t.indexOf(v)>=0}).concat(IDX.filter(function(o){return o.t.indexOf(v)<0&&o.x.indexOf(v)>=0})).slice(0,40);
 root.innerHTML='<h1>Search</h1><p class="wk-mute">'+(r.length?r.length+(r.length===40?'+':'')+' results for “'+esc(q.value)+'”':'Nothing found for “'+esc(q.value)+'”')+'</p><div class="wk-list">'+r.map(function(o){var i=o.x.indexOf(v),sn=i<0?o.x.slice(0,100):'…'+o.x.slice(Math.max(0,i-40),i+70)+'…';
  return '<a class="wk-res" href="#'+o.p.id+'/'+o.n.id+'"><b>'+esc(o.n.t)+'</b> <em>'+esc(o.p.t)+'</em><small>'+esc(sn)+'</small></a>'}).join('')+'</div>'},180)});
root.addEventListener('click',function(e){if(e.target.closest('.wk-res')&&q){q.value=''}});
addEventListener('hashchange',render);
fetch(C.data||'data/wiki.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){D=d;
 tabs.innerHTML=d.pages.map(function(p){return '<a data-p="'+p.id+'" href="#'+p.id+'">'+esc(p.t)+'</a>'}).join('');
 index();once('wk-open');render()}).catch(function(){root.innerHTML='<p>The wiki could not load. Try again in a moment.</p>'});
})();
