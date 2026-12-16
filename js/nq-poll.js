/* NightQuill quick poll, shared by the hub and the story sites.
   NQP.init({site, story, accent, hit, intro, qs:[{id, q, opts:[[key,label],...] | ()=>[[key,label],...], say:{key:text}|fn(key,label)}],
             reward:fn(answers)->{code, story, how} | null, pick:[[storyId, title, code],...] (when reward is null)})
   - Optional: every question can be skipped. Finishing shows a thank-you built from the answers + a /Code code.
   - Opens from #poll, any a[href="#poll"], the footer link, or the small "30-second poll" pill (dismissable).
   - Saved per browser in localStorage nqPoll-<site>, so the thank-you + code come back.
   Stats keys (site's own counter): pl-open, pl-done, pl-<qid>-<key>, pl-copy, pl-x (pill closed). */
(function(){
var C=null,LSK;
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function hit(k){try{C.hit&&C.hit(k)}catch(e){}}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)}
function opts(q){try{return typeof q.opts==='function'?q.opts():q.opts}catch(e){return []}}
function css(){if($('#nqp-css'))return;var a=C.accent||'#f2cf7a',s=document.createElement('style');s.id='nqp-css';s.textContent=
'.nqp-ov{position:fixed;inset:0;z-index:9998;background:rgba(6,6,14,.93);overflow:auto;-webkit-overflow-scrolling:touch;font-family:inherit;color:#f3efe6}'+
'.nqp-in{max-width:640px;margin:0 auto;padding:34px 18px 60px}'+
'.nqp-x{position:fixed;top:12px;right:14px;z-index:2;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:99px;width:40px;height:40px;font-size:20px;cursor:pointer}'+
'.nqp-h{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:'+a+';margin:0 0 6px}'+
'.nqp-t{font-size:26px;line-height:1.2;margin:0 0 8px}'+
'.nqp-p{color:rgba(243,239,230,.75);font-size:16px;margin:0 0 12px;line-height:1.5}'+
'.nqp-q{margin:20px 0 0}.nqp-q b{display:block;font-size:16px;margin-bottom:8px}.nqp-q b i{font-style:normal;color:rgba(243,239,230,.45);font-weight:400;font-size:13px;margin-left:6px}'+
'.nqp-ch{display:flex;flex-wrap:wrap;gap:8px}'+
'.nqp-ch button{padding:9px 13px;border-radius:99px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.05);color:#f3efe6;font-size:14px;cursor:pointer;font-family:inherit}'+
'.nqp-ch button.on{background:'+a+';border-color:'+a+';color:#111;font-weight:700}'+
'.nqp-find{margin-bottom:8px}.nqp-long{max-height:230px;overflow:auto;padding:2px;-webkit-overflow-scrolling:touch}.nqp-ch button[hidden]{display:none}.nqp-none{color:rgba(243,239,230,.55);font-size:14px;padding:6px 2px}'+
'.nqp-sel{width:100%;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:#15151f;color:#fff;font-size:15px;font-family:inherit}'+
'.nqp-b{padding:12px 20px;border-radius:12px;border:1px solid '+a+';background:'+a+';color:#111;font-weight:700;font-size:15px;cursor:pointer;font-family:inherit}'+
'.nqp-b.ghost{background:transparent;color:'+a+'}'+
'.nqp-go{margin-top:26px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}.nqp-go small{color:rgba(243,239,230,.55)}'+
'.nqp-ty p{font-size:16px;line-height:1.55;margin:0 0 10px;color:rgba(243,239,230,.88)}'+
'.nqp-code{margin:20px 0 6px;padding:16px;border:1px dashed '+a+';border-radius:14px;background:rgba(255,255,255,.03)}'+
'.nqp-code span.k{display:block;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:'+a+'}'+
'.nqp-code .c{display:block;font-size:22px;font-style:italic;margin:6px 0 8px;color:#fff}'+
'.nqp-pick{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'+
'.nqp-pill{position:fixed;left:14px;bottom:14px;z-index:9990;display:flex;align-items:center;gap:2px;background:rgba(14,14,22,.92);border:1px solid '+a+';border-radius:99px;box-shadow:0 6px 24px rgba(0,0,0,.5);font-size:14px;font-family:inherit}'+
'.nqp-pill a{color:#f3efe6;text-decoration:none;padding:9px 6px 9px 14px}.nqp-pill a b{color:'+a+'}'+
'.nqp-pill button{background:none;border:0;color:rgba(243,239,230,.6);font-size:16px;padding:9px 12px 9px 6px;cursor:pointer}'+
'body.has-song .nqp-pill,.pbar.on~.nqp-pill{bottom:92px}';
document.head.appendChild(s)}
function saved(){try{return JSON.parse(ls(LSK)||'null')}catch(e){return null}}
function close(){var o=$('.nqp-ov');if(o)o.remove();document.body.style.overflow='';if(location.hash==='#poll')history.replaceState(null,'',location.pathname+location.search)}
function overlay(html){close();var o=document.createElement('div');o.className='nqp-ov';o.setAttribute('role','dialog');o.setAttribute('aria-label','Quick poll');o.innerHTML='<button type="button" class="nqp-x" aria-label="Close">✕</button><div class="nqp-in">'+html+'</div>';document.body.appendChild(o);document.body.style.overflow='hidden';o.querySelector('.nqp-x').onclick=close;o.addEventListener('click',function(e){if(e.target===o)close()});return o}
function codeBox(r){return '<div class="nqp-code"><span class="k">🗝 Your thank-you code · '+esc(r.story)+'</span><span class="c">'+esc(r.code)+'</span><p class="nqp-p" style="margin:0 0 10px">'+esc(r.how||('In '+r.story+' on OOC, pick /Code from the command menu, then type this after it. It plays best on the Superb model.'))+'</p><button type="button" class="nqp-b ghost" data-nqpcopy="'+esc(r.code)+'">Copy the code</button></div>'}
function thanks(A){
 var h='<p class="nqp-h">💛 Thank you</p><h2 class="nqp-t">Thanks for answering</h2><div class="nqp-ty">',n=0;
 C.qs.forEach(function(q){var k=A[q.id];if(k==null)return;var o=opts(q).filter(function(x){return x[0]===k})[0],lab=o?o[1]:k,t='';
  try{t=typeof q.say==='function'?q.say(k,lab):(q.say&&q.say[k])||''}catch(e){}if(t){h+='<p>'+t+'</p>';n++}});
 if(!n)h+='<p>'+esc(C.blank||'Even a skipped poll helps: I can see how many people open it.')+'</p>';
 h+='</div>';var r=null;try{r=C.reward?C.reward(A):null}catch(e){}
 if(r)h+=codeBox(r);
 else if(C.pick&&C.pick.length){var pk=ls(LSK+'-pick'),pr=C.pick.filter(function(x){return x[0]===pk})[0];
  h+='<div class="nqp-code"><span class="k">🗝 Pick your thank-you code</span><p class="nqp-p" style="margin:8px 0 0">Which story do you want a secret code for?</p><div class="nqp-pick">'+C.pick.map(function(x){return '<button type="button" class="nqp-b'+(pr&&pr[0]===x[0]?'':' ghost')+'" data-nqppick="'+esc(x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div></div>';
  if(pr)h+=codeBox({code:pr[2],story:pr[1]})}
 h+='<div class="nqp-go"><button type="button" class="nqp-b ghost" data-nqpredo="1">Change my answers</button><button type="button" class="nqp-b" data-nqpclose="1">Done</button></div>';
 return h}
function form(prev){
 var A=Object.assign({},prev&&prev.a||{});
 var h='<p class="nqp-h">📝 Quick poll · '+esc(C.story)+'</p><h2 class="nqp-t">'+esc(C.title||'Got 30 seconds?')+'</h2><p class="nqp-p">'+esc(C.intro||'Skip any question you like. Finish it and you get a thank-you, plus a secret code for the story.')+'</p>';
 C.qs.forEach(function(q){var O=opts(q);if(!O.length)return;h+='<div class="nqp-q" data-q="'+esc(q.id)+'"><b>'+esc(q.q)+'<i>optional</i></b>';
  var long=O.length>10;
  if(long)h+='<input type="search" class="nqp-sel nqp-find" placeholder="Search '+O.length+'…" aria-label="Search the choices" autocomplete="off">';
  h+='<div class="nqp-ch'+(long?' nqp-long':'')+'">'+O.map(function(o){return '<button type="button" data-k="'+esc(o[0])+'" data-s="'+esc(String(o[1]).toLowerCase())+'"'+(A[q.id]===o[0]?' class="on"':'')+'>'+esc(o[1])+'</button>'}).join('')+'<span class="nqp-none" hidden>Nothing matches that.</span></div>';
  h+='</div>'});
 h+='<div class="nqp-go"><button type="button" class="nqp-b" data-nqpsend="1">Send my answers</button><small>No names, no sign-in. Answers are only counted.</small></div>';
 var o=overlay(h);
 o.querySelectorAll('.nqp-q').forEach(function(w){var id=w.dataset.q;w.querySelectorAll('.nqp-ch button').forEach(function(b){b.onclick=function(){var on=b.classList.contains('on');w.querySelectorAll('.nqp-ch button').forEach(function(x){x.classList.remove('on')});if(on)delete A[id];else{b.classList.add('on');A[id]=b.dataset.k}}});
  var f=w.querySelector('.nqp-find');if(f)f.oninput=function(){var v=f.value.trim().toLowerCase(),n=0;w.querySelectorAll('.nqp-ch button').forEach(function(x){var m=!v||x.dataset.s.indexOf(v)>=0||x.classList.contains('on');x.hidden=!m;if(m)n++});w.querySelector('.nqp-none').hidden=n>0}});
 o.querySelector('[data-nqpsend]').onclick=function(){
  if(!prev){hit('pl-done');C.qs.forEach(function(q){var k=A[q.id];if(k!=null)hit('pl-'+q.id+'-'+slug(k))})}else hit('pl-redo');
  ls(LSK,JSON.stringify({a:A,t:Date.now()}));var p=$('.nqp-pill');if(p)p.remove();show()}}
function show(){var s=saved();if(!s)return form(null);overlay(thanks(s.a))}
function open(){hit('pl-open');show()}
function pill(){if(saved()||ls(LSK+'-x')||$('.nqp-pill'))return;var d=document.createElement('div');d.className='nqp-pill';d.innerHTML='<a href="#poll">📝 30-second poll · <b>get a code</b></a><button type="button" aria-label="Hide the poll button">✕</button>';
 d.querySelector('button').onclick=function(){ls(LSK+'-x','1');hit('pl-x');d.remove()};document.body.appendChild(d)}
function link(){var f=C.footer?$(C.footer):(document.querySelector('footer .wrap')||document.querySelector('footer'));if(!f||$('.nqp-foot'))return;var a=document.createElement('a');a.href='#poll';a.className='nqp-foot';a.textContent='📝 Quick poll';a.style.marginLeft='14px';
 if(f.tagName==='FOOTER'&&f.classList.contains('foot')){var p=document.createElement('p');p.appendChild(a);a.style.marginLeft='0';f.appendChild(p)}else f.appendChild(a)}
document.addEventListener('click',function(e){if(!C)return;var t=e.target.closest?e.target:null;if(!t)return;
 var a=t.closest('a[href="#poll"]');if(a){e.preventDefault();if(location.hash!=='#poll')history.pushState(null,'','#poll');open();return}
 var c=t.closest('[data-nqpcopy]');if(c){hit('pl-copy');var v=c.dataset.nqpcopy;try{navigator.clipboard.writeText(v).then(function(){c.textContent='Copied'},function(){c.textContent=v})}catch(er){c.textContent=v}return}
 var pk=t.closest('[data-nqppick]');if(pk){ls(LSK+'-pick',pk.dataset.nqppick);hit('pl-pick-'+pk.dataset.nqppick);show();return}
 if(t.closest('[data-nqpredo]')){form(saved());return}
 if(t.closest('[data-nqpclose]'))close()},true);
window.addEventListener('hashchange',function(){if(C&&location.hash==='#poll')open()});
window.NQP={init:function(c){C=c;LSK='nqPoll-'+c.site;css();link();if(c.pill!==false)setTimeout(pill,c.pillDelay||6000);if(location.hash==='#poll')open()},open:open};
})();
