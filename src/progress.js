// Onthoudt welke missies gehaald zijn (alleen in deze browser).
const KEY='operations.done';
function doneList(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return[];}}
function isDone(id){return doneList().includes(id);}
function markDone(id){try{const l=doneList();if(!l.includes(id)){l.push(id);localStorage.setItem(KEY,JSON.stringify(l));}}catch(e){}}
export {doneList,isDone,markDone};
