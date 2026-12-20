(function(){var L=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ex=()=>+(L('m17EggExam')||0);
NQS.init({site:'eight-worlds-m17',story:'I Saved Eight Worlds and Now I Am an F Rank',pass:'F Rank Forever',accent:'#f7e2a6',
gate:'This page only opens with a passcode. You can find it on the <a href="/iz/#codes" style="color:inherit">companion hub</a>, on the Secret codes tab, then type it here.',
errHint:'That isn\'t it. The passcode is on the companion hub, on the Secret codes tab.',
codeHow:'Type it into the Secret codes tab on the <a href="/iz/#codes" style="color:inherit;text-decoration:underline">companion hub</a>.',
passNote:'That page opens with a passcode from the companion hub.',
hit:k=>{try{window.m17Hit&&window.m17Hit(k)}catch(e){}},items:[
['vault','The secret page','','/eight-worlds-m17/img/cover.jpg',()=>1],
['exam5','Textbook exam: 5 or more','Score 5 or more on the textbook final exam.','/eight-worlds-m17/img/legend-saint.jpg',()=>ex()>=5,'The Saint walked away'],
['exam8','Textbook exam: 8 or more','Score 8 or more on the textbook final exam.','/eight-worlds-m17/img/irina-portrait.jpg',()=>ex()>=8,'Irina, look again'],
['exam10','Textbook exam: perfect 10','Get 10 out of 10 on the textbook final exam.','/eight-worlds-m17/img/scene-savior.jpg',()=>ex()>=10,'Nine statues, not eight'],
['songs','Soundtrack: Thalia sings','Hear 5 main songs all the way through, the sea song included.','/eight-worlds-m17/img/thalia-portrait.jpg',()=>!!L('m17EggSongs'),'Thalia, sing it one more time'],
['songsall','Soundtrack: every song','Hear every main song all the way through.','/eight-worlds-m17/img/legend-star.jpg',()=>!!L('m17EggSongsAll'),'Thalia, I know the next line']]})})();
