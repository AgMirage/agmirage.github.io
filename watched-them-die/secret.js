(function(){var G=()=>{try{return JSON.parse(localStorage.getItem('wtCodes')||'[]')||[]}catch(e){return[]}},I='/watched-them-die/img/',c=(k,t,h,im,code)=>[k,t,h,I+im+'.jpg',()=>G().includes(k),code];
NQS.init({site:'watched-them-die',story:'I Watched Them Die in Every Playthrough',pass:'New Game Plus',accent:'#f2cf7a',hit:k=>{try{window.wtHit&&window.wtHit(k)}catch(e){}},items:[
['vault','The secret page','',I+'cover.jpg',()=>1],
c('exam5','Strategy guide: 5 or more','Score 5 or more on the strategy guide exam.','between-playthroughs','Load my old save'),
c('exam8','Strategy guide: 8 or more','Score 8 or more on the strategy guide exam.','valentina-duel','I remember the knight'),
c('exam10','Strategy guide: perfect 10','Get a perfect 10 out of 10.','the-last-day','Hell mode, no deaths'),
c('ties-half','Half the past routes','Open half the ties on the Past routes map, by hand.','imperial-ball','We were married once'),
c('ties','Every past route','Open every tie on the Past routes map, by hand.','the-player','I watched you die'),
c('song1','Soundtrack: one song','Hear one song all the way through.','day-one','Press start'),
c('song5','Soundtrack: five songs','Hear five songs all the way through.','thea-at-the-market','Thea, log in'),
c('songall','Soundtrack: every song','Hear every song all the way through.','achievement-unlocked','Every route, every ending')]})})();
