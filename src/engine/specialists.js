// Vaardigheden van de specialisten: Lotte (verkenner), Mira (radio), Ruben (licht) en Jens (draad).
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {T,angTo,dist,inb,tileOf,walkable} from '../core.js';
import {goReturn,killGuard,makeNoise,startInvestigate} from './guards.js';
import {los,pathWorld} from './path.js';
import {spark} from './effects.js';
import {toast,updateUI} from '../ui.js';
import {updateDress} from './disguise.js';
import {board,engineTask} from './vehicles.js';

const SCOPE_R=4.5,SCOPE_T=7,JAM_T=25,ORDER_T=14;

// ---- lampen als speltoestand ----
function initLights(){
 S.lamps=(S.M.LAMPS||[]).map(l=>({...l,on:true}));
 S.gens=((S.M.PROPS&&S.M.PROPS.gens)||[]).map(g=>({...g,on:true}));
 S.traps=[];S.jamT=0;S.jamNote=0;S.orderG=null;
}
// Alles wat Daan kan uitschakelen, met een wereldpositie.
function lightTargets(){
 const L=[];
 for(const l of S.lamps)if(l.on)L.push({kind:'lamp',ref:l,x:l.x*T,y:l.y*T});
 for(const g of S.guards)if(g.tower&&g.alive&&!g.lightOff)L.push({kind:'tower',ref:g,x:g.x,y:g.y});
 for(const gn of S.gens)if(gn.on)L.push({kind:'gen',ref:gn,x:(gn.x+.5)*T,y:(gn.y+.5)*T});
 return L;
}
// Dichtstbijzijnde loopbare tegel naast een object, bereikbaar voor c.
function standNear(c,p,r=1.7){
 const[tx,ty]=tileOf(p);let best=null,bl=1e9;
 for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){
  if(!walkable(x,y))continue;const q={x:(x+.5)*T,y:(y+.5)*T};if(dist(q,p)>r*T)continue;
  const path=pathWorld(c,q);if(!path)continue;let l=0,a=c;for(const s of path){l+=dist(a,s);a=s;}
  if(l<bl){bl=l;best=path;}}
 return best;
}

// ---- Lotte ----
function startScope(c,wp){
 if(!los(c.x,c.y,wp.x,wp.y)){toast('Lotte heeft daar geen zicht op',true);return false;}
 c.path=[];c.face=angTo(c,wp);c.task={type:'scope',at:{x:wp.x,y:wp.y},t:SCOPE_T};sfx.click();
 toast('Lotte kijkt door de verrekijker',false,'scope');return true;
}
function birdCall(c,wp){
 const[tx,ty]=tileOf(wp);if(!walkable(tx,ty)){toast('Kies een plek waar een bewaker kan komen',true);return false;}
 let best=null,bd=7*T;
 for(const g of S.guards){if(!g.alive||g.tower||!['post','patrol','return','ordered'].includes(g.state))continue;const d=dist(g,wp);if(d<bd){bd=d;best=g;}}
 c.face=angTo(c,wp);c.cool.call=5;sfx.bird();
 if(!best){toast('Geen bewaker die de roep kan horen',true);return true;}
 const p={x:(tx+.5)*T,y:(ty+.5)*T};
 best.state='investigate';best.path=pathWorld(best,p)||[];best.invT=3.5;best.susPos=p;best.sus=0;best.target=null;
 toast('Een bewaker komt op de vogelroep af');return true;
}

// ---- Mira ----
function startJam(c){
 if(c.jams<=0||S.jamT>0)return;
 c.path=[];c.task={type:'jam',prog:0};sfx.click();
}
const jammed=()=>S.jamT>0;
function issueOrder(g,wp){
 const[tx,ty]=tileOf(wp);if(!walkable(tx,ty)){toast('Daar kan hij niet komen',true);return false;}
 const p={x:(tx+.5)*T,y:(ty+.5)*T},path=pathWorld(g,p);if(!path){toast('Daar kan hij niet komen',true);return false;}
 const c=S.selected;c.orders--;sfx.radio();
 g.state='ordered';g.path=path;g.ordT=ORDER_T;g.sus=0;g.inspect=true;
 toast(`Valse order: post ${g.name} gaat naar de nieuwe plek. Nog ${c.orders}.`,false,'order');updateUI();return true;
}

// ---- Ruben ----
function startLights(c,tgt){
 const path=tgt.kind==='lamp'||tgt.kind==='gen'?standNear(c,tgt):standNear(c,tgt,1.6);
 if(!path){toast('Ruben kan daar niet bij',true);return false;}
 c.path=path;c.task={type:'lights',tgt,prog:0};return true;
}
function sabotage(c,tgt){
 const p={x:tgt.x,y:tgt.y};sfx.cut();for(let i=0;i<8;i++)spark(p.x,p.y);
 if(tgt.kind==='lamp'){tgt.ref.on=false;toast('Lamp onklaar gemaakt');}
 else if(tgt.kind==='tower'){tgt.ref.lightOff=true;toast('Zoeklicht doorgeknipt. De toren is blind in het donker.');}
 else{tgt.ref.on=false;let n=0;for(const l of S.lamps)if(l.grid===tgt.ref.grid&&l.on){l.on=false;n++;}
  toast(`Aggregaat stilgelegd: ${n} lampen uit`);makeNoise(p.x,p.y,2,'cut');}
 // iemand in de buurt merkt dat het donker wordt en komt kijken
 let best=null,bd=8*T;
 for(const g of S.guards){if(!g.alive||g.tower||!['post','patrol','return'].includes(g.state))continue;const d=dist(g,p);if(d<bd){bd=d;best=g;}}
 if(best)S.timers.push({t:3,fn:()=>{if(best.alive&&['post','patrol','return'].includes(best.state)){startInvestigate(best,p);best.invT=5;
  toast('Een bewaker komt kijken waarom het licht uit is',true,'bulbOff');}}});
}
function placeTrap(c){
 if(c.traps<=0)return;c.traps--;S.traps.push({x:c.x,y:c.y,a:c.face});sfx.cut();
 toast(`Struikeldraad gespannen. Nog ${c.traps}.`,false,'trap');updateUI();
}
function updateTraps(){
 for(let i=S.traps.length-1;i>=0;i--){const tr=S.traps[i];
  for(const g of S.guards){if(!g.alive||g.tower||dist(g,tr)>.5*T)continue;
   killGuard(g,true);S.traps.splice(i,1);sfx.knife();
   for(let k=0;k<5;k++)S.particles.push({x:g.x,y:g.y,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*40,life:.4,max:.4,size:3,type:'dust'});
   makeNoise(tr.x,tr.y,1.6,'cut');toast('Struikeldraad: een bewaker valt en ligt buiten westen');break;}}
}

// Taken per frame. Geeft true terug als de taak is afgehandeld.
function updateSpecialTask(c,t,dt){
 if(t.type==='dress'){updateDress(c,t,dt);return true;}
 if(t.type==='engine'){engineTask(c,t,dt);return true;}
 if(t.type==='board'){if(!c.path.length||dist(c,t.v)<(t.v.kind==='boat'?1.9:1.7)*T){c.path=[];if(dist(c,t.v)<(t.v.kind==='boat'?2.4:2)*T)board(c,t.v);else c.task=null;}return true;}
 if(t.type==='scope'){
  t.t-=dt;c.face=angTo(c,t.at);
  for(const g of S.guards)if(g.alive&&dist(g,t.at)<SCOPE_R*T)g.peekT=.3;
  if(t.t<=0){c.task=null;c.cool.scope=3;}
  return true;}
 if(t.type==='jam'){if(c.path.length)return true;t.prog+=dt;
  if(t.prog>=1.5){c.task=null;c.jams--;S.jamT=JAM_T;sfx.jam();
   toast(`Radio gestoord: ${JAM_T} seconden kan niemand alarm slaan over de radio`,false,'jam');updateUI();}
  return true;}
 if(t.type==='lights'){if(c.path.length)return true;c.face=angTo(c,t.tgt);t.prog+=dt;if(Math.random()<dt*5)spark(t.tgt.x,t.tgt.y);
  const still=t.tgt.kind==='lamp'||t.tgt.kind==='gen'?t.tgt.ref.on:!t.tgt.ref.lightOff&&t.tgt.ref.alive;
  if(!still){c.task=null;return true;}
  if(t.prog>=1.6){c.task=null;sabotage(c,t.tgt);}
  return true;}
 if(t.type==='trap'){if(c.path.length)return true;t.prog+=dt;if(t.prog>=1.2){c.task=null;placeTrap(c);}return true;}
 return false;
}
// Bewakers met een valse order: naar de plek, daar even posten, dan terug.
function updateOrdered(g,dt,moveAlong){
 if(g.path.length){moveAlong(g,38,dt);return;}
 g.ordT-=dt;g.face+=.5*dt*Math.sin(g.ordT*.8);
 if(g.ordT<=0)goReturn(g);
}
// Zicht door de verrekijker: stralen vanaf de plek waar Lotte naar kijkt.
function scopeSpots(){const L=[];for(const c of S.squad||[])if(c.alive&&c.task&&c.task.type==='scope')L.push(c.task.at);return L;}
function inScope(p){for(const a of scopeSpots())if(dist(a,p)<SCOPE_R*T&&los(a.x,a.y,p.x,p.y))return true;return false;}

export {SCOPE_R,JAM_T,initLights,lightTargets,standNear,startScope,birdCall,startJam,jammed,issueOrder,startLights,sabotage,placeTrap,updateTraps,updateSpecialTask,updateOrdered,scopeSpots,inScope};
