/* Hub quick poll (shared module /js/nq-poll.js). Stats in agmirage-hub: pl-open, pl-done, pl-fav-<story>, pl-next-<k>, pl-feat-<k>, pl-song-<songkey>, pl-pick-<story>, pl-copy, pl-x.
   Thank-you code = that story's poll code (same codes as the story sites' polls); other favorites pick one of the codes. */
(function(){if(!window.NQP)return;
var ST=[],LINE={
 'misfits':'Misfits is where Class Zero started, at Kestrel Academy.',
 'unsealed':'Unsealed is my most-played story right now, so you\'re in good company.',
 'encore':'In Encore the cast sing their own songs, each one about a secret they\'re hiding. They\'re all on the Music tab here.',
 'eighth-sin':'The Eighth Deadly Sin\'s site has a quiz that hands out a code for every Sin.',
 'stars-going-out':'The Stars Are Going Out has its own soundtrack on its site, and a romance-first version, She Waited a Thousand Years for Me.',
 'she-waited':'She Waited a Thousand Years for Me is the romance-first version of The Stars Are Going Out, if you want the other side of it.',
 'eight-worlds':'Eight Worlds has a full textbook on its site, and the final exam hands out codes.',
 'watched-them-die':'I Watched Them Die in Every Playthrough is my newest story.'};
var CODES={'unsealed':['Class Zero Unsealed','Council survey, Leonore'],'eight-worlds':['I Saved Eight Worlds','June, add a page'],'eighth-sin':['The Eighth Deadly Sin','Rei, I\'ll answer you']};
var NEXT=[['academy','Another academy story'],['romance','Romance first'],['dark','Dark fantasy'],['game','Trapped in a game'],['scifi','Sci-fi or space'],['villain','Playing the villain'],['sequel','A sequel to one of mine']];
var FEAT=[['songs','The songs','The Start here list on the Music tab has its own codes for hearing songs all the way through.'],
 ['after','The art and After hours','Most of my story sites have an After hours tab behind an 18+ gate.'],
 ['quiz','Quizzes and exams','The Eighth Sin, Eight Worlds and Watched Them Die sites all have them, and they hand out codes.'],
 ['codes','Secret codes','Codes hide all over my sites: quizzes, exams, ties maps and songs.'],
 ['maps','Maps and lore','Eight Worlds, Eighth Sin and Watched Them Die all have maps of their worlds.'],
 ['cast','The cast files','Every story site has its cast files, and some have a ties map too.']];
function songs(){try{return LIB.slice().sort(function(a,b){return a.title.localeCompare(b.title)}).map(function(s){return [s.key,s.title+' · '+s.singer]})}catch(e){return []}}
function go(){NQP.init({site:'hub',story:'NightQuill',accent:'#b9a3ff',footer:'footer.foot',hit:function(k){try{hit(k)}catch(e){}},
 title:'Got 30 seconds?',intro:'Four quick questions about my stories and songs. Skip any you like. Finish it and you get a thank-you plus a secret /Code code.',
 qs:[{id:'fav',q:'Your favorite of my stories?',opts:function(){return ST.map(function(s){return [s.id,s.title]}).concat([['none','Haven\'t played one yet']])},
   say:function(k,l){return k==='none'?'No favorite yet is fine. The Stories tab has every one, with a play link on each.':'<b>'+l+'</b>. '+(LINE[k]||'Thank you for playing it.')}},
  {id:'next',q:'What should my next story be?',opts:NEXT,say:function(k,l){return l+', noted. I read every answer.'}},
  {id:'feat',q:'Your favorite thing on my sites?',opts:FEAT.map(function(f){return [f[0],f[1]]}),say:function(k){var f=FEAT.filter(function(x){return x[0]===k})[0];return f?f[1]+' it is. '+f[2]:''}},
  {id:'song',q:'Your favorite song so far?',opts:songs,say:function(k,l){return '<b>'+l.replace(/ · .*/,'')+'</b>. Tap ♡ on it in the player and it goes into your Loved songs.'}}],
 reward:function(A){var c=CODES[A.fav];return c?{code:c[1],story:c[0]}:null},
 pick:Object.keys(CODES).map(function(k){return [k,CODES[k][0],CODES[k][1]]})})}
fetch('data/stories.json').then(function(r){return r.json()}).then(function(d){d.series.forEach(function(s){s.stories.forEach(function(t){if(!t.soon&&t.play)ST.push({id:t.id,title:t.title})})})}).catch(function(){}).then(function(){var t=0,w=function(){var n=0;try{n=LIB.length}catch(e){}if(n||t++>40)go();else setTimeout(w,150)};w()})})();
