/* IsekaiZero hub: Secret codes tab. Codes are matched on letters only (case, spaces, stars and punctuation don't matter). */
(function(){
const $=s=>document.querySelector(s);
function izh(k){try{hit(k)}catch(e){}}
const I='/eight-worlds-m17/img/';
const CODES={
'FORTY':{k:'Textbook, page forty',t:'The Silent Saint',img:'legend-saint.jpg',b:'"The Silent Saint froze a plague for a hundred years and died a martyr in the cathedral. Page forty." That is what Professor Voss teaches. The textbook leaves out how you really left: through the back door, with a little girl on your back.'},
'BACKROW':{k:'Hidden track',t:'Page Forty',img:'scene-lecture.jpg',b:'The song of the F-rank in the back row, taking notes on their own life. Open the soundtrack and find it under New and improved.',link:['../eight-worlds-m17/#music','Open the soundtrack']},
'SILENTSAINT':{k:'Legend file · Frost',t:'The Silent Saint',img:'legend-saint.jpg',b:'Frost, the ice kingdom of frozen cathedrals. The textbook says martyr. The statue has a veil and no smile. The girl you carried out of that city is now teaching the class.'},
'WITCH':{k:'Legend file · The Red Moon',t:'The Witch of the Red Moon',img:'legend-witch.jpg',b:'A demon abyss under a red moon, and a throne that someone ruled for a year without a single border war. The ledger of that year is still studied by the people who lost it.'},
'MASKEDDUKE':{k:'Legend file · The Sky Isles',t:'The Masked Duke',img:'legend-duke.jpg',b:'The floating-island empire put a reward on the Duke\'s true name. It has never been collected.'},
'NAMELESSSWORD':{k:'Legend file · The Sun Empire',t:'The Nameless Sword',img:'legend-sword.jpg',b:'He beat the Sun Tyrant hand to hand and left without a name. A carving on the palace gate still shows a giant with no face. Plenty of students claim to be him.'},
'ZERO':{k:'Legend file · Neon City',t:'Zero, the Ghost in the Code',img:'legend-zero.jpg',b:'Eleven years of rumours and one very thick folder. The hacker keeping it has never seen a face.'},
'LASTPILOT':{k:'Legend file · The Fleet',t:'The Last Pilot',img:'legend-pilot.jpg',b:'Starships run on star magic, and every cadet wants the Last Pilot\'s call sign.'},
'SPIRITBRIDE':{k:'Legend file · The Deepwood',t:'The Spirit Bride',img:'legend-bride.jpg',b:'A living forest of spirits and a wedding nobody in the Academy remembers correctly.'},
'DROWNEDSTAR':{k:'Legend file · The Tide',t:'The Drowned Star',img:'legend-star.jpg',b:'The newest legend, only five years old. The sea world still sings her to sleep, and some of the people who were there are still alive.'},
'FRANK':{k:'Your file',t:'F-rank, first year',img:'scene-savior.jpg',b:'Enrolled at the Academy of Worlds. Seat: back row. Rank: F. Notes: "does not seem to try." Every legend in the textbook is you.'},
'THESAINTWALKEDAWAY':{k:'Textbook exam · 5 or more',t:'The Hall of Legends, after midnight',img:'legend-saint.jpg',b:'The Hall of Legends is supposed to be locked after midnight. It isn\'t. Frost climbs the windows, and Professor Voss is standing alone in front of the Saint\'s statue, the one that looks nothing like the Saint, searching its face for something.'},
'IRINALOOKAGAIN':{k:'Textbook exam · 8 or more',t:'A note in red ink',img:'irina-portrait.jpg',b:'Your exam comes back with one line in the margin, in red ink: "Where did you learn that?" Professor Voss has started watching the back row, a second longer every lecture.'},
'NINESTATUESNOTEIGHT':{k:'Textbook exam · perfect 10',t:'Where the ninth statue should be',img:'scene-savior.jpg',b:'Eight statues stand in the Hall of Legends, and past the last one there is a ninth plinth with nothing on it. A perfect score means you are the only student who noticed. The textbook has no page for whoever belongs there.'},
'THALIASINGITONEMORETIME':{k:'Soundtrack · five songs and the sea',t:'Thalia sings',img:'thalia-portrait.jpg',b:'Thalia hums the lullaby she once sang the Drowned Star to sleep with, softly enough that she can pretend she isn\'t. Find her song, The World That Forgot, on the soundtrack.',link:['/iz/#music','Open the soundtrack']},
'THALIAIKNOWTHENEXTLINE':{k:'Soundtrack · every song',t:'You know the next line',img:'legend-star.jpg',b:'You finish her lullaby before she does. She stops humming and looks at you for a long time. Nobody outside the Tide knows that line.'},
'JUNEADDAPAGE':{k:'Thank-you code',t:'June, the archivist',img:'june-portrait.jpg',b:'June keeps one blank page at the back of the Academy\'s record, and it\'s yours. Whatever you write there stays. She says thank you for answering the poll.'},
'ENDINGS':{k:'The secret page',t:'Passcode: F Rank Forever',img:'cover.jpg?v=2',b:'The story site hides a secret page with an animation for every easter egg you earn. Its passcode is <b>F Rank Forever</b>.',link:['/eight-worlds-m17/#secret','Open the secret page']}
};
const norm=s=>s.toUpperCase().replace(/[^A-Z]/g,'');
let got=[];try{got=JSON.parse(localStorage.getItem('izCodes')||'[]')}catch(e){}
function card(k,c){const d=document.createElement('div');d.className='reveal';d.innerHTML=`<img src="${I+c.img}" alt=""><div><small>${c.k.toUpperCase()}</small><h3>${c.t}</h3><p>${c.b}</p>${c.link?`<a class="btn ghost" href="${c.link[0]}">${c.link[1]}</a>`:''}</div>`;$('#out').prepend(d)}
function count(){$('#count').textContent=`Codes found: ${got.length} of ${Object.keys(CODES).length}`}
got.forEach(k=>CODES[k]&&card(k,CODES[k]));count();
function tryCode(){const k=norm($('#code').value);if(!k)return;const c=CODES[k];
 if(!c){$('#msg').textContent='Nothing happens. Try another.';izh('code-miss');return}
 if(got.includes(k)){$('#msg').textContent='Already unlocked.';return}
 izh('code-ok');izh('c-'+k.toLowerCase());got.push(k);try{localStorage.setItem('izCodes',JSON.stringify(got))}catch(e){}
 $('#msg').textContent='Unlocked.';card(k,c);count();$('#code').value=''}
$('#go').onclick=tryCode;$('#code').addEventListener('keydown',e=>{if(e.key==='Enter')tryCode()});
window.izUnlock=function(name){const k=norm(name);if(CODES[k]&&!got.includes(k)){got.push(k);try{localStorage.setItem('izCodes',JSON.stringify(got))}catch(e){}card(k,CODES[k]);count()}};
})();
