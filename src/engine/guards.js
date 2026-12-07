// Bewaker-AI: patrouille, argwaan, alarm, radio
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {FAR,FOV,PI,T,angDiff,angTo,clamp,dist,hash,inBush,tileOf,turnTo,walkable} from '../core.js';
import {moveAlong,nearestWalkable,pathWorld} from './path.js';
import {hurt} from './squad.js';
import {footR,inSafe,seeBody,seeCommando} from './vision.js';
import {toast} from '../ui.js';
import {mode} from './sight.js';
import {jammed,updateOrdered} from './specialists.js';
import {bark,dogHear,ring} from './sound.js';
import {CLOSE,passes,unmask} from './disguise.js';
import {callReinforcements,updateChat} from './gear.js';

function mkGuard(d,i){
 const p=d.p||d.route[0],x=(p[0]+.5)*T,y=(p[1]+.5)*T;
 return{id:i,x,y,face:d.looks?d.looks[0]:(d.beamMid||0),base:d.route?'patrol':'post',state:d.route?'patrol':'post',home:{x,y},
  looks:d.looks||null,lookIdx:0,lookT:2+i*.37,route:d.route?d.route.map(q=>({x:(q[0]+.5)*T,y:(q[1]+.5)*T})):null,ri:1,
  path:[],pauseT:0,pauseFace:0,sus:0,susPos:null,susKind:null,susRef:null,suspT:0,invT:0,lastKnown:null,triedPath:false,
  searchT:0,shootT:.6,alive:true,dragged:false,discovered:false,missed:false,floating:false,sunk:false,alertMul:mode().alert,inspect:false,walk:0,
  tower:!!d.tower,beamMid:d.beamMid||0,beamSpan:d.beamSpan||0,beamT:i,spot:{x:x-6*T,y},beamFocus:null,name:S.M.POSTNAMES[i]||'post '+(i+1),far:d.dog?4:d.far||S.M.GUARD_FAR||FAR,fov:d.dog?2.4:d.fov||FOV,dog:!!d.dog,officer:!!d.officer||!!(S.M.OFFICERS&&S.M.OFFICERS.includes(i)),spd:d.dog?1.45:1,biteT:0,barkT:0};
}

// sedate: verdoofd of struikeldraad. Telt als uitgeschakeld, niet als gedood (ster 'niemand gedood').
function killGuard(g,sedate){
 if(!g.alive)return;g.alive=false;g.path=[];g.chatWith=null;g.grappled=null;
 if(sedate){g.sleeping=true;S.stats.knocked=(S.stats.knocked||0)+1;}
 else{S.stats.kills++;if(S.stats.kills===1&&!S.over)S.timers.push({t:1.4,fn:()=>toast("Iemand gedood: geen ster voor 'niemand gedood' deze keer. Verdoven telt niet mee.",false,'star')});}
 for(const c of S.squad)if(c.task&&c.task.target===g&&(c.task.type==='knife'||c.task.type==='aim'))c.task=null;
}
const searchTime=()=>S.alertT>0?24:7;
function goAlert(g,pos,target){g.state='alert';g.sus=1;g.lastKnown={x:pos.x,y:pos.y};g.triedPath=false;g.path=[];g.searchT=searchTime();g.target=target;g.shootT=Math.max(g.shootT,.7);}
// Een gevonden lichaam zet de hele bezetting op scherp: verhoogde paraatheid.
// Ontdekt: telt voor de ster 'nooit ontdekt'. Explosies van de doelen tellen niet mee.
function spotted(){S.stats.spotted++;if(S.stats.spotted===1)S.timers.push({t:1.6,fn:()=>toast("Je bent ontdekt: geen ster voor 'nooit ontdekt' deze keer",false,'star')});}
function raiseAlarm(g,pos,target,kind){
 spotted();
 if(target)unmask(target);
 const body=kind==='body',jam=jammed();
 if(body&&!jam){const first=S.alertT<=0;S.alertT=Math.max(S.alertT,90);S.radioT=Math.min(S.radioT,10);
  if(first)S.timers.push({t:1.2,fn:()=>toast('Verhoogde paraatheid: de bewakers zoeken het gebied af, kijken verder en reageren sneller.',true,'eye')});}
 goAlert(g,pos,target);
 for(const o of S.guards)if(o.alive&&o!==g&&dist(o,g)<(jam?4:body?13:9)*T&&o.state!=='alert')goAlert(o,pos,null);
 if(jam){if(body&&!S.jamNote){S.jamNote=1;toast('De radio is gestoord: hij kan het lichaam niet melden.',false,'jam');}}else alarm(pos);
}
// Alarm met een plek erbij (iemand is gezien) laat ook versterking uitrukken.
function alarm(pos){if(jammed())return;if(S.alarmT<=0){S.stats.alarms++;sfx.alarm();}S.alarmT=4;if(pos)callReinforcements(pos);}
function startInvestigate(g,pos){
 g.sus=Math.max(g.sus,.35);
 if(g.tower){g.beamFocus={x:pos.x,y:pos.y,t:5};return;}
 let p=pos;const[tx,ty]=tileOf(pos);if(!walkable(tx,ty)){const n=nearestWalkable(tx,ty);if(!n)return;p={x:(n[0]+.5)*T,y:(n[1]+.5)*T};}
 g.state='investigate';g.path=pathWorld(g,p)||[];g.invT=4;g.susPos=p;if(g.susKind!=='body'&&g.susKind!=='enemy')g.susKind='noise';
}
function goReturn(g){
 g.target=null;if(g.tower){g.state='post';return;}
 g.state='return';let dest=g.home;
 if(g.base==='patrol'){let bi=0,bd=1e9;g.route.forEach((p,i)=>{const d=dist(g,p);if(d<bd){bd=d;bi=i;}});g.retIdx=bi;dest=g.route[bi];}
 g.path=pathWorld(g,dest)||[];
}
function makeNoise(x,y,r,kind){
 ring(x,y,r,kind);
 for(const g of S.guards){if(!g.alive||Math.hypot(g.x-x,g.y-y)>r*T)continue;
  if(kind==='explosion')goAlert(g,{x,y},null);
  else if(g.state!=='alert'&&g.state!=='search'){g.susKind='noise';startInvestigate(g,{x,y});}}
 if(kind==='explosion')alarm();
}
function guardShoot(g,c){
 sfx.shot(g);
 const a=g.face;
 S.flashes.push({x:g.x+Math.cos(a)*18,y:g.y+Math.sin(a)*18,a,t:.06,r:2.4});
 S.decals.push({k:'casing',x:g.x+Math.cos(a+1.6)*9,y:g.y+Math.sin(a+1.6)*9,a:Math.random()*PI});
 let p=.6-Math.max(0,dist(g,c)/T-2)*.05;if(c.crouch)p-=.12;if(inBush(c))p-=.15;if(c.moving)p-=.1;
 const hit=Math.random()<clamp(p,.08,.9);
 S.tracers.push({x1:g.x+Math.cos(a)*16,y1:g.y+Math.sin(a)*16,x2:c.x+(hit?0:(Math.random()-.5)*36),y2:c.y+(hit?0:(Math.random()-.5)*36),t:.1});
 if(hit)hurt(c);
 for(const o of S.guards)if(o.alive&&o!==g&&o.state!=='alert'&&o.state!=='search'&&dist(o,g)<10*T)goAlert(o,{x:c.x,y:c.y},null);
}
function updateTowerBeam(g,dt){
 let tgt,fast=false;
 if((g.state==='alert'||g.state==='search')&&g.lastKnown){tgt=g.lastKnown;fast=true;}
 else if(g.state==='suspicious'&&g.susPos)tgt=g.susPos;
 else if(g.beamFocus&&g.beamFocus.t>0){g.beamFocus.t-=dt;tgt=g.beamFocus;}
 else{g.beamT+=dt*.32;const a=g.beamMid+Math.sin(g.beamT)*g.beamSpan,dd=(6.3+Math.sin(g.beamT*1.73)*2.6)*T;tgt={x:g.x+Math.cos(a)*dd,y:g.y+Math.sin(a)*dd};}
 const k=Math.min(1,dt*(fast?4:2.2));g.spot.x+=(tgt.x-g.spot.x)*k;g.spot.y+=(tgt.y-g.spot.y)*k;
 g.face=angTo(g,g.spot);
}
function updateGuard(g,dt){
 if(g.peekT>0)g.peekT-=dt;
 if(!g.alive){
  if(g.floating){g.ft+=dt;if(g.ft<1){g.x+=(g.fx-g.x)*Math.min(1,dt*4);g.y+=(g.fy-g.y)*Math.min(1,dt*4);}else{g.y+=26*dt;g.x=g.fx+Math.sin(g.ft*1.3)*3;g.face+=.2*dt;}
   if(g.ft>5)g.sunk=true;}
  return;
 }
 // vastgehouden in een worsteling: hij kan niets anders dan zich verzetten
 if(g.grappled){if(!g.grappled.alive)g.grappled=null;else{g.face=angTo(g,g.grappled);return;}}
 if(g.tower)updateTowerBeam(g,dt);
 let best=null,bz=0;
 let close=null;
 for(const c of S.squad){if(!c.alive)continue;let z=seeCommando(g,c);
  // in uniform: alleen wie heel dichtbij staat wordt van top tot teen bekeken
  if(z&&passes(g,c)){if(dist(g,c)<CLOSE*T&&g.state!=='alert'&&g.state!=='search'&&g.chatWith!==c)close=c;z=0;}
  if(z>bz||(z&&z===bz&&dist(g,c)<dist(g,best))){best=c;bz=z;}}
 if(g.state==='alert'||g.state==='search'){
  if(best){g.lastKnown={x:best.x,y:best.y};g.triedPath=false;g.target=best;g.state='alert';g.searchT=searchTime();}
  handleAlert(g,dt,best);return;
 }
 let heard=null,body=null;
 if(g.barkT>0)g.barkT-=dt;if(g.biteT>0)g.biteT-=dt;
 if(!best&&!g.tower)for(const c of S.squad){let r=c.alive?footR(c):0;if(g.dog&&c.alive&&!inSafe(c))r=dogHear(c,r);if(r>0&&dist(g,c)<r*T){heard=c;break;}}
 if(!best)for(const o of S.guards){if(o.alive||o.dragged||o.discovered||o.floating)continue;if(seeBody(g,o)){body=o;break;}}
 const am=g.alertMul*(S.alertT>0?1.4:1);
 if(best){g.sus+=(bz===2?3:1.15)*am*dt;g.susPos={x:best.x,y:best.y};g.susKind='enemy';g.susRef=best;}
 else if(close){g.sus+=.3*am*dt;g.susPos={x:close.x,y:close.y};g.susKind='enemy';g.susRef=close;if(g.sus>.25)turnTo(g,angTo(g,close),dt,2);}
 else if(body){g.sus+=.9*am*dt;g.susPos={x:body.x,y:body.y};g.susKind='body';g.susRef=body;}
 else if(heard){g.sus=Math.max(g.sus,.45);g.susPos={x:heard.x,y:heard.y};g.susKind='noise';}
 else g.sus=Math.max(0,g.sus-.22*dt);
 if(g.dog&&g.sus>.45)bark(g);
 if(g.sus>=1){
  if(g.susKind==='body'){g.susRef.discovered=true;toast('Een bewaker heeft een lichaam gevonden!',true);}
  raiseAlarm(g,g.susPos,g.susKind==='enemy'?g.susRef:null,g.susKind);return;
 }
 if(g.sus>.3&&g.state!=='suspicious'&&g.state!=='investigate'){g.state='suspicious';g.path=[];g.suspT=0;}
 switch(g.state){
  case'post':
   if(g.tower)break;
   g.lookT-=dt;if(g.lookT<=0){g.lookIdx=(g.lookIdx+1)%g.looks.length;g.lookT=(S.alertT>0?1.3:2.4)+hash(g.id,g.lookIdx,3)*2;}
   turnTo(g,g.looks[g.lookIdx],dt,1.6);break;
  case'patrol':
   if(g.pauseT>0){g.pauseT-=dt;turnTo(g,g.pauseFace+Math.sin((2.4-g.pauseT)*1.7)*1.2,dt,2.6);
    if(g.pauseT<=0){g.ri=(g.ri+1)%g.route.length;g.path=pathWorld(g,g.route[g.ri])||[];}}
   else{if(!g.path.length)g.path=pathWorld(g,g.route[g.ri])||[];
    if(moveAlong(g,(S.alertT>0?44:34)*g.spd,dt)){g.pauseT=2.4;g.pauseFace=g.face;}}
   break;
  case'suspicious':
   if(!g.tower)turnTo(g,angTo(g,g.susPos),dt,4);
   if(best||body||heard)g.suspT=0;else g.suspT+=dt;
   if(g.suspT>1.1&&g.sus>.1){if(g.tower){g.beamFocus={...g.susPos,t:4};g.state='post';}else startInvestigate(g,g.susPos);}
   else if(g.sus<=0)goReturn(g);
   break;
  case'investigate':
   if(g.path.length)moveAlong(g,46*g.spd,dt);
   else{g.invT-=dt;g.face+=1.4*dt;if(g.invT<=0){g.sus=0;goReturn(g);}}
   break;
  case'ordered':updateOrdered(g,dt,moveAlong);break;
  case'chat':updateChat(g,dt);break;
  case'return':
   if(g.path.length)moveAlong(g,38*g.spd,dt);
   else{g.state=g.base;if(g.base==='patrol'){g.ri=g.retIdx||0;g.pauseT=0;}else g.lookT=1.5;}
   break;
 }
}
function handleAlert(g,dt,vis){
 if(vis&&g.dog){bark(g);g.reT=(g.reT||0)-dt;if(g.reT<=0||!g.path.length){g.reT=.35;g.path=pathWorld(g,vis)||[];}
  if(dist(g,vis)<.9*T){g.path=[];g.face=angTo(g,vis);if(g.biteT<=0){g.biteT=1.4;sfx.bite();hurt(vis);}}else moveAlong(g,96,dt);return;}
 if(vis){g.path=[];const a=angTo(g,vis);if(!g.tower)turnTo(g,a,dt,7);g.shootT-=dt;
  if(g.shootT<=0&&Math.abs(angDiff(a,g.face))<.3){g.shootT=1.1+Math.random()*.4;guardShoot(g,vis);}
  return;}
 g.shootT=Math.max(g.shootT,.5);
 if(g.tower){if(g.state==='alert'){g.state='search';g.searchT=6;}else{g.searchT-=dt;if(g.searchT<=0){g.sus=0;g.alertMul=1.5;g.state='post';g.target=null;}}return;}
 if(g.state==='alert'){
  if(g.path.length)moveAlong(g,64*g.spd,dt);
  else if(g.lastKnown&&!g.triedPath&&dist(g,g.lastKnown)>12){g.triedPath=true;g.path=pathWorld(g,g.lastKnown)||[];if(!g.path.length){g.state='search';g.searchT=6;}}
  else{g.state='search';g.searchT=searchTime();g.sweepT=0;}
 }else if(S.alertT>0){
  // doorzoeken: telkens een andere plek rond het laatste spoor
  g.searchT-=dt;
  if(g.path.length)moveAlong(g,50*g.spd,dt);
  else{g.sweepT=(g.sweepT||0)-dt;g.face+=1.8*dt;
   if(g.sweepT<=0){g.sweepT=1.6;const c=g.lastKnown||g;
    for(let k=0;k<6;k++){const a=Math.random()*PI*2,r=(1.5+Math.random()*3.5)*T,p={x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r},[tx,ty]=tileOf(p);
     if(walkable(tx,ty)){g.path=pathWorld(g,p)||[];break;}}}}
  if(g.searchT<=0){g.sus=0;g.alertMul=1.8;goReturn(g);}
 }else{g.searchT-=dt;g.face+=1.6*dt;if(g.searchT<=0){g.sus=0;g.alertMul=1.5;goReturn(g);}}
}
function radioCheck(){
 const missing=S.guards.filter(g=>!g.alive&&!g.dog&&!g.missed&&!g.discovered);
 if(jammed())return;sfx.radio();
 if(!missing.length)return;
 for(const d of missing){d.missed=true;
  const post=d.tower?d.home:d.route?d.route[0]:d.home;
  let best=null,bd=1e9;
  for(const o of S.guards)if(o.alive&&!o.tower&&!o.dog&&(o.state==='post'||o.state==='patrol'||o.state==='return')){const dd=dist(o,post);if(dd<bd){bd=dd;best=o;}}
  toast(`Radio: post ${d.name} antwoordt niet. Er komt iemand kijken.`,true,'radio');
  if(best){startInvestigate(best,post);best.invT=6;}
 }
}

export {spotted,mkGuard,killGuard,goAlert,raiseAlarm,alarm,startInvestigate,goReturn,makeNoise,guardShoot,updateTowerBeam,updateGuard,handleAlert,radioCheck};
