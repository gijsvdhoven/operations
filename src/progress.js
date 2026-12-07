// Onthoudt welke missies gehaald zijn (alleen in deze browser).
const KEY='operations.done';
function doneList(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return[];}}
function isDone(id){return doneList().includes(id);}
function markDone(id){try{const l=doneList();if(!l.includes(id)){l.push(id);localStorage.setItem(KEY,JSON.stringify(l));}}catch(e){}}
// Beste aantal sterren per missie (1 = gehaald, 2 en 3 voor nooit ontdekt en niemand uitgeschakeld).
const SKEY='operations.stars';
function starMap(){try{return JSON.parse(localStorage.getItem(SKEY)||'{}');}catch(e){return{};}}
function bestStars(id){return starMap()[id]||(isDone(id)?1:0);}
function saveStars(id,n){try{const m=starMap();if(!(m[id]>=n)){m[id]=n;localStorage.setItem(SKEY,JSON.stringify(m));}}catch(e){}}
export {doneList,isDone,markDone,bestStars,saveStars};
