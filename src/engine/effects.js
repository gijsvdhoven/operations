// Explosies en vonken
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {T,TAU,tc} from '../core.js';
import {completeObjective,showObjective} from './objectives.js';
import {killGuard,makeNoise} from './guards.js';
import {rect} from './mapkit.js';
import {killCommando} from './squad.js';
import {renderObjects} from '../render/objects.js';
import {toast} from '../ui.js';

function explode(x,y,r,big){
 sfx.boom(big);S.shake=Math.max(S.shake,big?.9:.5);
 S.decals.push({k:'scorch',x,y,r:r*T*.8});
 S.flashes.push({x,y,a:0,t:big?.5:.35,r:big?10:7,boom:true});
 for(let i=0;i<(big?70:40);i++){const a=Math.random()*TAU,s=40+Math.random()*(big?260:180);
  S.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.4+Math.random()*.6,max:1,size:4+Math.random()*8,type:'fire'});}
 for(let i=0;i<(big?45:22);i++){const a=Math.random()*TAU,s=20+Math.random()*80;
  S.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-10,life:1.2+Math.random()*2,max:3.2,size:8+Math.random()*14,type:'smoke'});}
 for(let i=0;i<14;i++){const a=Math.random()*TAU,s=80+Math.random()*160;S.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.6,max:.6,size:2,type:'debris'});}
 for(const g of S.guards)if(g.alive&&Math.hypot(g.x-x,g.y-y)<r*T)killGuard(g);
 for(const c of S.squad)if(c.alive&&Math.hypot(c.x-x,c.y-y)<r*T){c.hp=0;killCommando(c);}
 let k=0;
 for(const t of S.tanks){if(t.destroyed)continue;const{x:cx,y:cy}=tc(t);
  if(Math.hypot(cx-x,cy-y)<(r+.3+t.w/2)*T){t.destroyed=true;k++;S.timers.push({t:.25*k,fn:()=>{rect(t.x,t.y,t.x+t.w-1,t.y+t.h-1,'r');renderObjects();explode(cx,cy,t.kind==='tank'?3.2:2.4,true);}});
   const left=S.tanks.filter(o=>o.group===t.group&&!o.destroyed).length;
   if(!left){completeObjective(t.group);const f=S.M.onGroupDone&&S.M.onGroupDone[t.group];if(f)S.timers.push({t:.5,fn:()=>{f();renderObjects();}});}else S.timers.push({t:.6,fn:()=>{toast(`Raak! Nog ${left} te gaan.`);showObjective();}});}}
 // brandstofvaten in de buurt gaan mee
 const R=Math.ceil(r+1),cx0=Math.floor(x/T),cy0=Math.floor(y/T);
 for(let ty=cy0-R;ty<=cy0+R;ty++)for(let tx=cx0-R;tx<=cx0+R;tx++){if(!S.map[ty]||S.map[ty][tx]!=='o')continue;
  if(Math.hypot((tx+.5)*T-x,(ty+.5)*T-y)<(r+.6)*T){S.map[ty][tx]='x';S.timers.push({t:.15+Math.random()*.2,fn:()=>barrelBoom(tx,ty)});}}
 makeNoise(x,y,big?18:15,'explosion');
}
// Brandstofvat: een kleine maar dodelijke explosie (1,9 tegel), die andere vaten en doelen meeneemt.
function explodeBarrel(tx,ty){if(!S.map[ty]||S.map[ty][tx]!=='o')return;S.map[ty][tx]='x';barrelBoom(tx,ty);}
function barrelBoom(tx,ty){S.map[ty][tx]='r';renderObjects();explode((tx+.5)*T,(ty+.5)*T,1.9,false);
 for(let i=0;i<10;i++)S.particles.push({x:(tx+.5)*T,y:(ty+.5)*T,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*120,life:1.4,max:1.4,size:6,type:'fire'});}
function spark(x,y){S.particles.push({x,y,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*90,life:.25,max:.25,size:1.6,type:'spark'});}

export {explode,explodeBarrel,spark};
