/* IsekaiZero hub quick poll (shared module /js/nq-poll.js). Stats in agmirage-izhub: pl-open, pl-done, pl-next-<k>, pl-feat-<k>, pl-song-<songkey>, pl-copy, pl-x. Thank-you code: June, add a page (unlocks a card on the Secret codes tab). */
(function(){if(!window.NQP)return;
var NEXT=[['academy','Another academy story'],['romance','Romance first'],['dark','Dark fantasy'],['game','Trapped in a game'],['scifi','Sci-fi or space'],['villain','Playing the villain'],['sequel','A sequel to this one']];
var FEAT=[['songs','The songs','Songs on the Soundtrack tab hide codes too: hear five all the way through, the sea song included.'],
 ['codes','Secret codes','Codes hide on the story site: the textbook exam, the soundtrack and the poll.'],
 ['wiki','The wiki','The fan wiki covers every character, place, faction and ending, with spoilers blurred.'],
 ['textbook','The textbook','Legend Studies by Professor Voss has a final exam, and a high score unlocks a code.'],
 ['cast','The cast files','The story site has 36 cast files and a map of who is tied to whom.'],
 ['endings','The endings','All 30 endings are listed on the story site, with hints and rarities.']];
function songs(){try{return LIB.slice().sort(function(a,b){return a.title.localeCompare(b.title)}).map(function(s){return [s.key,s.title+' · '+s.singer]})}catch(e){return []}}
function go(){NQP.init({site:'izhub',story:'I Saved Eight Worlds and Now I Am an F Rank',accent:'#f7e2a6',footer:'footer.foot',hit:function(k){try{hit(k)}catch(e){}},
 title:'Got 30 seconds?',intro:'Three quick questions about the story and the songs. Skip any you like. Finish it and you get a thank-you plus a secret code for the Secret codes tab.',
 qs:[{id:'next',q:'What should the next story be?',opts:NEXT,say:function(k,l){return l+', noted. I read every answer.'}},
  {id:'feat',q:'Your favorite thing on this hub and the story site?',opts:FEAT.map(function(f){return [f[0],f[1]]}),say:function(k){var f=FEAT.filter(function(x){return x[0]===k})[0];return f?f[1]+' it is. '+f[2]:''}},
  {id:'song',q:'Your favorite song so far?',opts:songs,say:function(k,l){return '<b>'+l.replace(/ · .*/,'')+'</b>. Tap the heart on it in the player and it goes into your Loved songs.'}}],
 reward:function(){return {code:'June, add a page',story:'I Saved Eight Worlds and Now I Am an F Rank',how:'Type it into the Secret codes tab on this hub. June the archivist has a blank page for you.'}}})}
var t=0,w=function(){var n=0;try{n=LIB.length}catch(e){}if(n||t++>40)go();else setTimeout(w,150)};w()})();
