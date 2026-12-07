// Spelstap per frame en einde van de missie
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {toast} from '../ui.js';
import {$,T,tc} from '../core.js';
import {inExfil,updateObjectives} from './objectives.js';
import {bestStars,markDone,saveStars} from '../progress.js';
import {svg} from '../icons.js';
import {explode} from './effects.js';
import {renderObjects} from '../render/objects.js';
import {updateVehicles} from './vehicles.js';
import {makeNoise,radioCheck,updateGuard} from './guards.js';
import {updateCommando} from './squad.js';
import {updateTraps} from './specialists.js';
import {updateGrenades} from './gear.js';
import {updateGuardSounds,updateRings} from './sound.js';

function update(dt){
 S.stats.time+=dt;S.time+=dt;
 for(const c of S.squad)updateCommando(c,dt);
 for(const g of S.guards){updateGuard(g,dt);updateGuardSounds(g,dt);}
 updateRings(dt);
 if(S.M.sandbox){S.refillT=(S.refillT||0)-dt;if(S.refillT<=0){S.refillT=1;for(const c of S.squad){const d=S.M.COMMANDO_DEFS.find(x=>x.id===c.id);if(!d)continue;c.ammo=d.ammo||0;c.bombs=d.bombs||0;c.jams=d.jams||0;c.orders=d.orders||0;c.traps=d.traps||0;c.meds=d.meds||0;c.grenades=d.grenades||0;c.shots=d.shots||0;}for(const r of S.racks||[])if(r.n<2){r.n=2;S.redrawObjects=true;}}}updateVehicles(dt);
 if(S.redrawObjects){S.redrawObjects=false;renderObjects();}
 if(S.jamT>0){S.jamT-=dt;if(S.jamT<=0){S.jamT=0;S.jamNote=0;toast('De radio werkt weer',false,'radio');}}
 else S.radioT-=dt;
 updateTraps();updateGrenades(dt);
 if(S.radioT<=0){S.radioT=S.alertT>0?25:(S.M.RADIO||45);radioCheck();}
 if(S.alertT>0){S.alertT-=dt;if(S.alertT<=0){S.alertT=0;for(const g of S.guards)g.alertMul=Math.max(g.alertMul,1.25);
  toast('De paraatheid zakt weer, maar de bewakers blijven alerter dan eerst.',false,'eye');}}
 S.cricketT-=dt;if(S.cricketT<=0){S.cricketT=1.5+Math.random()*4;if(S.M.AMBIENT.crickets!==false)sfx.cricket();}
 updateObjectives();
 for(let i=S.bombs.length-1;i>=0;i--){const b=S.bombs[i];b.t-=dt;if(b.t<b.beep){b.beep-=1;sfx.tick();}if(b.t<=0){S.bombs.splice(i,1);explode(b.x,b.y,2.6,false);}}
 for(const b of S.bombs)if(Math.ceil(b.t)!==b.lastS){b.lastS=Math.ceil(b.t);sfx.tick();}
 for(let i=S.stones.length-1;i>=0;i--){const s=S.stones[i];s.t+=dt;if(s.t>=s.dur){S.stones.splice(i,1);sfx.stone();
  for(let k=0;k<6;k++)S.particles.push({x:s.tx,y:s.ty,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*50,life:.4,max:.4,size:3,type:'dust'});
  makeNoise(s.tx,s.ty,5,'stone');}}
 for(let i=S.timers.length-1;i>=0;i--){S.timers[i].t-=dt;if(S.timers[i].t<=0){const f=S.timers[i].fn;S.timers.splice(i,1);f();}}
 for(let i=S.tracers.length-1;i>=0;i--){S.tracers[i].t-=dt;if(S.tracers[i].t<=0)S.tracers.splice(i,1);}
 for(let i=S.flashes.length-1;i>=0;i--){S.flashes[i].t-=dt;if(S.flashes[i].t<=0)S.flashes.splice(i,1);}
 for(const t of S.tanks)if(t.destroyed){if(Math.random()<dt*16*t.w/2){const c0=tc(t),cx=c0.x+(Math.random()-.5)*20*t.w,cy=c0.y+(Math.random()-.5)*20*t.h;
  S.particles.push({x:cx,y:cy,vx:(Math.random()-.5)*14,vy:-18-Math.random()*20,life:.7,max:.7,size:6+Math.random()*7,type:'fire'});
  if(Math.random()<.6)S.particles.push({x:cx,y:cy-10,vx:10+Math.random()*10,vy:-22,life:3,max:3,size:10+Math.random()*10,type:'smoke'});}}
 for(let i=S.particles.length-1;i>=0;i--){const p=S.particles[i];p.life-=dt;if(p.life<=0){S.particles.splice(i,1);continue;}
  p.x+=p.vx*dt;p.y+=p.vy*dt;const dr=p.type==='smoke'?.6:2.5;p.vx-=p.vx*dr*dt;p.vy-=p.vy*dr*dt;
  if(p.type==='smoke'){p.size+=10*dt;p.vx+=14*dt;}}
 S.alarmT-=dt;S.shake=Math.max(0,S.shake-dt*1.6);
 if(S.endTimer>=0){S.endTimer-=dt;if(S.endTimer<0)endGame(S.endInfo.win,S.endInfo.tx);}
 else if(S.objectiveDone&&S.squad.every(c=>c.alive&&inExfil(c))){
  S.endTimer=.6;S.endInfo={win:true,tx:S.M.EXFIL.win};}
}
function endGame(win,tx){
 S.over=true;$('endTitle').textContent=win?'Missie geslaagd':'Missie mislukt';
 $('endTitle').style.color=win?'var(--brass)':'var(--red)';$('endTx').textContent=tx;
 const s=Math.floor(S.stats.time);$('sTime').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
 $('sKills').textContent=S.stats.kills+(S.stats.knocked?` (+${S.stats.knocked} verdoofd)`:'');$('sAlarms').textContent=S.stats.spotted;
 const st=S.stats,crit=[[win,'Missie geslaagd',''],[win&&st.spotted===0,'Nooit ontdekt',st.spotted?`${st.spotted}× ontdekt`:''],[win&&st.kills===0,'Niemand gedood',st.kills?`${st.kills} gedood`:'']];
 const n=crit.filter(c=>c[0]).length,best=bestStars(S.M.id);
 $('endStars').innerHTML=[0,1,2].map(i=>`<span class="estar${i<n?' on':''}" style="animation-delay:${.25+i*.3}s">${svg('star')}</span>`).join('');
 $('endCrit').innerHTML=crit.map(([ok,t,d])=>`<li class="${ok?'ok':''}">${svg(ok?'check':'close')}<span>${t}</span>${d&&!ok?`<small>${d}</small>`:''}</li>`).join('')
  +(win&&n===3?'<li class="ghost">Titel: <b>Spook</b></li>':'')+(win&&n>best&&best>0?`<li class="new">Nieuw record: ${n} van de 3 sterren</li>`:'');
 $('ovEnd').classList.add('show');win?sfx.win():sfx.fail();
 if(win&&!S.M.sandbox){markDone(S.M.id);saveStars(S.M.id,n);}
}

export {update,endGame};
