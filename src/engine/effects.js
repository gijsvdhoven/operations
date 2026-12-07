// Explosies en vonken
import {S} from '../state.js';
import {svg} from '../icons.js';
import {sfx} from '../audio.js';
import {$,T,TAU} from '../core.js';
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
 for(const t of S.tanks){if(t.destroyed)continue;const cx=(t.x+1)*T,cy=(t.y+1)*T;
  if(Math.hypot(cx-x,cy-y)<(r+1.3)*T){t.destroyed=true;k++;S.timers.push({t:.25*k,fn:()=>{rect(t.x,t.y,t.x+1,t.y+1,'r');renderObjects();explode(cx,cy,3.2,true);}});
   if(!S.objectiveDone){S.objectiveDone=true;S.timers.push({t:.6,fn:()=>{toast('Brandstofdepot vernietigd! Iedereen terug naar de boot!');$('objTx').innerHTML='<b>Doel</b> Breng iedereen naar de boot '+svg('boat');}});}}}
 makeNoise(x,y,big?18:15,'explosion');
}
function spark(x,y){S.particles.push({x,y,vx:(Math.random()-.5)*90,vy:(Math.random()-.5)*90,life:.25,max:.25,size:1.6,type:'spark'});}

export {explode,spark};
