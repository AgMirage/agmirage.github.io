(function(){var L=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ex=()=>+(L('ewEggExam')||0);
NQS.init({site:'eight-worlds',story:'I Saved Eight Worlds and Now I Am an F Rank',pass:'F Rank Forever',accent:'#f7e2a6',hit:k=>{try{window.ewHit&&window.ewHit(k)}catch(e){}},items:[
['vault','The secret page','','/eight-worlds/img/cover.jpg',()=>1],
['exam5','Textbook exam: 5 or more','Score 5 or more on the textbook final exam.','/eight-worlds/img/legend-saint.jpg',()=>ex()>=5,'The Saint walked away'],
['exam8','Textbook exam: 8 or more','Score 8 or more on the textbook final exam.','/eight-worlds/img/irina-portrait.jpg',()=>ex()>=8,'Irina, look again'],
['exam10','Textbook exam: perfect 10','Get 10 out of 10 on the textbook final exam.','/eight-worlds/img/scene-legend.jpg',()=>ex()>=10,'Nine statues, not eight'],
['songs','Soundtrack: Thalia sings','Hear 5 main songs all the way through, the sea song included.','/eight-worlds/img/thalia-portrait.jpg',()=>!!L('ewEggSongs'),'*Thalia, sing it one more time*'],
['songsall','Soundtrack: every song','Hear every main song all the way through.','/eight-worlds/img/scene-tide.jpg',()=>!!L('ewEggSongsAll'),'*Thalia, I know the next line*']]})})();
