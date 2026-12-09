// Missiedoelen: vernietigen (destroy), ophalen (pickup) en bevrijden (rescue), daarna het ophaalpunt.
import {S} from '../state.js';
import {$,PI,T,dist} from '../core.js';
import {svg} from '../icons.js';
import {sfx} from '../audio.js';
import {buildSquadUI,toast,updateUI} from '../ui.js';

function initObjectives(){
 S.obj=S.M.OBJECTIVES.map(o=>({...o,done:false}));
 S.objectiveDone=false;
 S.exfilSet=new Set(S.LAY.exfil.map(([x,y])=>x+','+y));
 showObjective();
}
// Deelmissies: alle doelen plus het ophaalpunt als laatste stap.
const KIND_ICON={tank:'target',mast:'mast',plane:'plane',loco:'train',pier:'target'};
function objIcon(o){if(o.icon)return o.icon;if(o.type==='rescue')return'heart';if(o.type==='destroy'){const t=(S.tanks||[]).find(t=>t.group===o.id);return KIND_ICON[t&&t.kind]||'target';}return'target';}
function objCount(o){if(o.type!=='destroy')return'';const g=(S.tanks||[]).filter(t=>t.group===o.id);return g.length>1?` <small>${g.filter(t=>t.destroyed).length}/${g.length}</small>`:'';}
function steps(){return[...S.obj.map(o=>({text:o.text,icon:objIcon(o),done:o.done,count:objCount(o)})),{text:S.M.EXFIL.text,icon:S.M.EXFIL.icon||'boat',done:false,count:'',exfil:true}];}
function objText(){
 const L=steps(),i=L.findIndex(s=>!s.done),cur=L[i];
 return`<b>${i+1}/${L.length}</b> ${svg(cur.icon)} <span class="ot">${cur.text}${cur.count}</span><span class="chev">${svg('down')}</span>`;
}
// Uitklaplijst onder de doelbalk.
function objListHTML(){const L=steps(),cur=L.findIndex(s=>!s.done);
 return L.map((s,i)=>`<li class="${s.done?'done':i===cur?'cur':''}${s.exfil&&!S.objectiveDone?' later':''}"><span class="n">${s.done?svg('check'):i+1}</span>${svg(s.icon)}<span>${s.text}${s.count}</span></li>`).join('');}
function showObjective(){$('objTx').innerHTML=objText();const l=$('objList');if(l)l.innerHTML=objListHTML();}
// Lijst even openklappen (bij de start en na elke voltooide deelmissie).
// Meldingen schuiven onder de open lijst, zodat ze er niet achter verdwijnen.
function syncToasts(){const l=$('objList'),t=$('toasts');if(!t)return;t.style.top=l.classList.contains('show')?`${Math.round(l.getBoundingClientRect().bottom+8)}px`:'';}
function peekObjectives(sec=4){const l=$('objList');if(!l)return;showObjective();l.classList.add('show');syncToasts();clearTimeout(peekObjectives.t);peekObjectives.t=setTimeout(()=>{if(!l.pinned){l.classList.remove('show');syncToasts();}},sec*1000);}
function toggleObjectives(){const l=$('objList');l.pinned=!l.classList.contains('show');l.classList.toggle('show',l.pinned);showObjective();syncToasts();}
// Missiebriefing: genummerde lijst van de deelmissies.
function briefSteps(M){const L=[...M.OBJECTIVES.map(o=>[o.text,o.icon||(o.type==='rescue'?'heart':o.type==='pickup'?'docs':'target')]),[M.EXFIL.text,M.EXFIL.icon||'boat']];
 return`<ol class="steps">${L.map(([t,ic])=>`<li>${svg(ic)}<span>${t}</span></li>`).join('')}</ol>`;}
function completeObjective(id){
 const o=S.obj.find(o=>o.id===id);if(!o||o.done)return;
 o.done=true;S.objectiveDone=S.obj.every(o=>o.done);
 const n=S.obj.filter(o=>o.done).length;
 S.timers.push({t:.5,fn:()=>{toast(`Deelmissie ${n}/${S.obj.length+1}: ${o.doneText}`+(S.objectiveDone?' '+S.M.EXFIL.go:''),false,'check');peekObjectives(4);}});
}
// Ophalen en bevrijden: een levend teamlid moet ernaartoe lopen.
function updateObjectives(){
 for(const o of S.obj){
  if(o.done||(o.type!=='pickup'&&o.type!=='rescue'))continue;
  const at={x:o.at[0]*T,y:o.at[1]*T};
  const c=S.squad.find(c=>c.alive&&!c.captive&&dist(c,at)<.95*T);
  if(!c)continue;
  if(o.type==='pickup'){c.item=o.item;sfx.click();}
  else addMember(o.who,at);
  completeObjective(o.id);
 }
}
function addMember(d,at){
 const c={...d,x:at.x,y:at.y,hp:d.hp||3,crouch:false,path:[],face:-PI/2,alive:true,task:null,drag:null,bombs:0,jams:d.jams||0,orders:d.orders||0,traps:d.traps||0,cool:{},cd:0,hurt:0,moving:false,walk:0,dragAcc:0};
 S.squad.push(c);buildSquadUI();updateUI();sfx.win();
}
const inExfil=c=>S.exfilSet.has(Math.floor(c.x/T)+','+Math.floor(c.y/T));

export {initObjectives,objText,showObjective,peekObjectives,toggleObjectives,briefSteps,completeObjective,updateObjectives,inExfil};
