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
function objText(){
 const o=S.obj.find(o=>!o.done);
 return o?`<b>Doel</b> ${o.text}`:`<b>Doel</b> ${S.M.EXFIL.text} ${svg(S.M.EXFIL.icon||'boat')}`;
}
function showObjective(){$('objTx').innerHTML=objText();}
function completeObjective(id){
 const o=S.obj.find(o=>o.id===id);if(!o||o.done)return;
 o.done=true;S.objectiveDone=S.obj.every(o=>o.done);
 S.timers.push({t:.5,fn:()=>{toast(o.doneText+(S.objectiveDone?' '+S.M.EXFIL.go:''));showObjective();}});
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

export {initObjectives,objText,showObjective,completeObjective,updateObjectives,inExfil};
