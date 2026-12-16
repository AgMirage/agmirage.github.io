(function(){var L=k=>{try{return localStorage.getItem(k)}catch(e){return null}},Q=()=>{try{return JSON.parse(L('sgEggQ')||'[]')||[]}catch(e){return[]}},I='/stars-going-out/img/',
c=(col,who)=>['q-'+col.toLowerCase(),'Your cards are '+col,'Get '+col+' in the card color quiz.',I+who+'.jpg',()=>Q().includes(col),'*My cards are '+col+'*'];
NQS.init({site:'stars-going-out',still:1,story:'The Stars Are Going Out',pass:'Light the Last Star',accent:'#e8c77a',hit:k=>{try{window.sgHit&&window.sgHit(k)}catch(e){}},items:[
['vault','The secret page','',I+'cover.jpg',()=>1],
c('Red','lexi-determined'),c('Blue','harlan-portrait'),c('Gold','elodie-happy'),c('Green','zoey-happy'),c('Violet','kalista-portrait'),c('White','isolde-determined'),c('Grey','orin-portrait'),
['songs','Soundtrack: Still Yours','Hear 5 songs all the way through, Still Yours included.',I+'scene-lastlight.jpg',()=>!!L('sgEggSongs'),'*Still yours, after all this time*'],
['songsall','Soundtrack: every song','Hear every song all the way through.',I+'kalista-rooftop.jpg',()=>!!L('sgEggSongsAll'),"*I didn't fall, I followed you*"]]})})();
