(function(){var H=()=>{try{return JSON.parse(localStorage.getItem('esEggHits')||'{}')||{}}catch(e){return{}}},g=k=>()=>!!H()['egg-'+k],I='/eighth-sin/img/';
NQS.init({site:'eighth-sin',story:'The Eighth Deadly Sin',pass:'The Eighth Door',accent:'#d9b8ff',hit:k=>{try{window.esHit&&window.esHit(k)}catch(e){}},items:[
['vault','The secret page','',I+'cover.jpg',()=>1],
['q-pride','Pride','Get Pride in the Which Sin quiz.',I+'cressida.jpg',g('q-pride'),'Pride bows once'],
['q-greed','Greed','Get Greed in the Which Sin quiz.',I+'casimir.jpg',g('q-greed'),'Everything has a price'],
['q-wrath','Wrath','Get Wrath in the Which Sin quiz.',I+'torin.jpg',g('q-wrath'),'I never stopped looking'],
['q-envy','Envy','Get Envy in the Which Sin quiz.',I+'simone.jpg',g('q-envy'),'I want what you have'],
['q-lust','Lust','Get Lust in the Which Sin quiz.',I+'esme.jpg',g('q-lust'),'Lock the door next time'],
['q-gluttony','Gluttony','Get Gluttony in the Which Sin quiz.',I+'cerise.jpg',g('q-gluttony'),'Just one bite'],
['q-sloth','Sloth','Get Sloth in the Which Sin quiz.',I+'nerys.jpg',g('q-sloth'),'I remember your name'],
['q-sorrow','The eighth chair','Get the eighth result in the Which Sin quiz.',I+'group-the-seven-sins.jpg',g('q-sorrow'),'The eighth chair is empty'],
['q-half','Half the court','Find 4 or more Sins in the quiz.',I+'group-the-masks.jpg',g('q-half'),'Half the court remembers'],
['q-all','All eight','Find all 8 results in the quiz.',I+'scenario-the-eighth-sin.jpg',g('q-all'),'There were never only seven'],
['ties-half','Half the ties','Open half the ties on the relationship map.',I+'bg-inquisition.jpg',g('ties-half'),'The file has your name'],
['ties','Every tie','Open every tie on the relationship map.',I+'scenario-blessed-or-marked.jpg',g('ties'),'The tie nobody drew']]})})();
