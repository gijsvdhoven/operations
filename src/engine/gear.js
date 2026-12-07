// Uitrusting en extra vaardigheden: verband, granaat, afleiden, verdovingsspuit, klimmen,
// vaten dragen, mitrailleursnesten, officieren en versterking bij alarm.
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {T,angTo,dist,inb,walkable} from '../core.js';
import {nearestWalkable,pathWorld,los} from './path.js';
import {explode} from './effects.js';
import {goAlert,goReturn,killGuard,makeNoise,mkGuard,spotted,alarm} from './guards.js';
import {renderObjects} from '../render/objects.js';
import {toast,updateUI} from '../ui.js';

// ---- verband ----
function startHeal(c,o){
 if(!o.alive||o.hp>=3){toast(`${o.name} is niet gewond`);return false;}
 if(c===o){c.path=[];c.task={type:'heal',target:o,prog:0};return true;}
 const p=pathWorld(c,o);if(!p){toast('Daar kun je niet komen',true);return false;}
 c.path=p;c.task={type:'heal',target:o,prog:0,re:.4};return true;}
function healTask(c,t,dt){const o=t.target;
 if(!o.alive){c.task=null;return;}
 if(o!==c&&dist(c,o)>1.3*T){t.re-=dt;if(t.re<=0){t.re=.4;c.path=pathWorld(c,o)||[];}return;}
 c.path=[];c.face=angTo(c,o);t.prog+=dt;
 if(t.prog>=2){c.task=null;c.meds--;o.hp=3;o.hurt=0;sfx.heal();toast(`${c.name} heeft ${o===c?'zichzelf':o.name} opgelapt. Nog ${c.meds} verband.`,false,'medkit');updateUI();}}

// ---- granaat ----
function throwGrenade(c,wp){c.grenades--;c.cd=1.5;c.face=angTo(c,wp);c.path=[];c.task=null;
 S.grenadesF.push({sx:c.x,sy:c.y,tx:wp.x,ty:wp.y,t:0,dur:.75});sfx.click();updateUI();}
function updateGrenades(dt){for(let i=S.grenadesF.length-1;i>=0;i--){const g=S.grenadesF[i];g.t+=dt;if(g.t>=g.dur){S.grenadesF.splice(i,1);explode(g.tx,g.ty,1.8,false);}}}

// ---- afleiden (Mira in uniform) ----
function startDistract(c,g){
 if(!c.disguised){toast('Afleiden kan alleen in uniform',true);return false;}
 if(g.officer){toast('Een officier laat zich niet afleiden',true);return false;}
 if(g.dog||g.tower||g.state==='alert'||g.state==='search'){toast('Die is niet aan de praat te krijgen',true);return false;}
 const p=pathWorld(c,g);if(!p){toast('Daar kan Mira niet komen',true);return false;}
 c.path=p;c.task={type:'distract',target:g,re:.4};return true;}
function distractTask(c,t,dt){const g=t.target;
 if(!g.alive||!c.disguised){c.task=null;return;}
 if(dist(c,g)>1.4*T){t.re-=dt;if(t.re<=0){t.re=.4;c.path=pathWorld(c,g)||[];}return;}
 c.path=[];c.task=null;c.face=angTo(c,g);c.cool.distract=6;
 g.state='chat';g.chatWith=c;g.chatT=12;g.path=[];g.sus=0;sfx.click();
 toast(`Mira houdt ${g.name} 12 seconden aan de praat`,false,'talk');}
// Bewaker in gesprek: kijkt naar Mira tot de tijd om is of zij weggaat.
function updateChat(g,dt){const c=g.chatWith;g.chatT-=dt;
 if(!c||!c.alive||!c.disguised||dist(c,g)>2.2*T||g.chatT<=0){g.chatWith=null;goReturn(g);return;}
 g.face=angTo(g,c);}

// ---- verdoven ----
// Een bewaker valt in slaap: hij telt als uitgeschakeld, niet als gedood. Een gevonden slaper geeft wel alarm.
function knockOut(g){killGuard(g,true);}

// ---- klimmen ----
// Klimmers (Bram) gaan over hekken en via klimplekken ('q') in rotswanden; dat gaat langzaam.
const climbTile=(c)=>{const x=Math.floor(c.x/T),y=Math.floor(c.y/T);return inb(x,y)&&(S.map[y][x]==='f'||S.map[y][x]==='q');};

// ---- vaten dragen ----
function barrelAt(wp,r){const tx=Math.floor(wp.x/T),ty=Math.floor(wp.y/T);let best=null,bd=r;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=tx+dx,y=ty+dy;if(!inb(x,y)||S.map[y][x]!=='o')continue;const d=Math.hypot((x+.5)*T-wp.x,(y+.5)*T-wp.y);if(d<bd){bd=d;best=[x,y];}}
 return best;}
function startCarry(c,b){const p=pathWorld(c,{x:(b[0]+.5)*T,y:(b[1]+.5)*T});if(!p){toast('Daar kan Bram niet bij',true);return false;}c.path=p;c.task={type:'pick',bx:b[0],by:b[1]};return true;}
function pickTask(c,t){const d=dist(c,{x:(t.bx+.5)*T,y:(t.by+.5)*T});if(c.path.length&&d>1.2*T)return;
 if(S.map[t.by][t.bx]!=='o'||d>1.6*T){c.task=null;return;}c.path=[];
 S.map[t.by][t.bx]='.';c.carrying=true;c.task=null;renderObjects();sfx.drag();toast('Bram draagt een brandstofvat. Zet het neer waar je wilt.',false,'drum');updateUI();}
function dropBarrel(c){if(!c.carrying)return;
 const fx=Math.floor((c.x+Math.cos(c.face)*T*.8)/T),fy=Math.floor((c.y+Math.sin(c.face)*T*.8)/T);
 let spot=null;for(const[x,y]of[[fx,fy],[Math.floor(c.x/T),Math.floor(c.y/T)]])if(inb(x,y)&&'.,=gx'.includes(S.map[y][x])){spot=[x,y];break;}
 if(!spot){const n=nearestWalkable(fx,fy);if(n)spot=n;}
 if(!spot){toast('Hier kan het vat niet staan',true);return;}
 S.map[spot[1]][spot[0]]='o';c.carrying=false;renderObjects();sfx.drag();updateUI();
 // wie op die plek stond, moet even opzij
 if(S.map[Math.floor(c.y/T)][Math.floor(c.x/T)]==='o'){const n=nearestWalkable(spot[0],spot[1]);if(n){c.x=(n[0]+.5)*T;c.y=(n[1]+.5)*T;}}}

// ---- mitrailleursnest ----
// PROPS.mgs: [{x,y,a}]. Ruben kan erin plaatsnemen; elk vuurstoot is raak maar heel luid.
function initMgs(){S.mgs=((S.M.PROPS&&S.M.PROPS.mgs)||[]).map(m=>({...m,man:null}));for(const m of S.mgs)if(inb(m.x,m.y))S.map[m.y][m.x]='N';}
const mgNear=(wp,r=1.2)=>(S.mgs||[]).find(m=>Math.hypot((m.x+.5)*T-wp.x,(m.y+.5)*T-wp.y)<r*T);
function startMan(c,m){const p=pathWorld(c,{x:(m.x+.5)*T,y:(m.y+.5)*T});if(!p){toast('Ruben kan niet bij het nest',true);return false;}c.path=p;c.task={type:'man',m};return true;}
function manTask(c,t){const m=t.m,d=dist(c,{x:(m.x+.5)*T,y:(m.y+.5)*T});if(c.path.length&&d>1.3*T)return;
 if(d>1.7*T||m.man){c.task=null;return;}c.path=[];
 c.task=null;m.man=c;c.mg=m;c.face=angTo(c,{x:(m.x+.5)*T,y:(m.y+.5)*T});c.crouch=true;sfx.click();
 toast('Ruben zit achter het mitrailleursnest. Tik op een bewaker om te vuren. Heel luid!',false,'mg');updateUI();}
function leaveMg(c){if(!c.mg)return;c.mg.man=null;c.mg=null;c.crouch=false;updateUI();}
function mgFire(c,g){const m=c.mg;if(!m)return;const from={x:(m.x+.5)*T,y:(m.y+.5)*T};
 if(dist(from,g)>10*T||!los(from.x,from.y,g.x,g.y)){toast('Buiten bereik van het nest',true);return;}
 m.a=angTo(from,g);for(let k=0;k<5;k++)S.timers.push({t:k*.08,fn:()=>{S.tracers.push({x1:from.x,y1:from.y,x2:g.x+(Math.random()-.5)*10,y2:g.y+(Math.random()-.5)*10,t:.08});sfx.pistol();}});
 S.timers.push({t:.3,fn:()=>{if(g.alive&&Math.random()<.9)killGuard(g);}});
 if(!c.mgLoud){c.mgLoud=true;spotted();}
 makeNoise(from.x,from.y,14,'shot');alarm(from);updateUI();}

// ---- officieren ----
// Een officier ziet van dichtbij (4 tegels) door een vermomming heen.
const OFFICER_SEE=4;

// Taken per frame; true als de taak hier is afgehandeld.
function gearTask(c,t,dt){
 if(t.type==='heal'){healTask(c,t,dt);return true;}
 if(t.type==='distract'){distractTask(c,t,dt);return true;}
 if(t.type==='pick'){pickTask(c,t);return true;}
 if(t.type==='man'){manTask(c,t);return true;}
 return false;}
// Klimplekken: CLIMB:[[x0,y0,x1,y1]] maakt van de rots op die lijn een klimroute ('q').
function placeClimbs(){for(const[x0,y0,x1,y1]of S.M.CLIMB||[]){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/Math.max(1,n)),y=Math.round(y0+(y1-y0)*i/Math.max(1,n));if(inb(x,y)&&'QTR'.includes(S.map[y][x]))S.map[y][x]='q';}}}
function initGear(){S.grenadesF=[];initMgs();S.reinfLeft=S.M.REINF??(S.M.hard?2:1);S.reinfPending=false;S.reinfCD=0;}

// ---- versterking bij alarm ----
function reinfPoint(){
 if(S.M.REINF_AT)return S.M.REINF_AT;
 const r=S.LAY.roads&&S.LAY.roads.find(r=>r.k==='road')||S.LAY.roads&&S.LAY.roads[0];
 if(!r)return null;const W=S.map[0].length,H=S.map.length;
 // het eind van de weg dat het verst van het startpunt van het team ligt
 const st=S.M.COMMANDO_DEFS[0].start;let best=null,bd=-1;
 for(const p of[r.pts[0],r.pts[r.pts.length-1]]){const x=Math.max(0,Math.min(W-1,Math.round(p[0]))),y=Math.max(0,Math.min(H-1,Math.round(p[1])));const n=walkable(x,y)?[x,y]:nearestWalkable(x,y);
  if(!n)continue;const d=Math.hypot(n[0]-st[0],n[1]-st[1]);if(d>bd){bd=d;best=n;}}
 return best;}
function callReinforcements(pos){
 if(S.M.sandbox||S.reinfLeft<=0||S.reinfPending||S.time<S.reinfCD)return;
 const at=reinfPoint();if(!at||!pos)return;S.reinfLeft--;S.reinfPending=true;
 S.timers.push({t:2,fn:()=>toast('Alarm: er komt versterking aan!',true,'truck')});
 S.timers.push({t:9,fn:()=>{S.reinfPending=false;S.reinfCD=S.time+40;const n=S.M.hard?4:3;
  for(let k=0;k<n;k++){const id=S.guards.length,g=mkGuard({route:[[at[0],at[1]],[Math.floor(pos.x/T),Math.floor(pos.y/T)]]},id);g.x+=(k-1)*10;g.name='versterking';g.reinf=true;S.guards.push(g);goAlert(g,{x:pos.x,y:pos.y},null);}
  sfx.alarm();}});}

export {placeClimbs,gearTask,initGear,startHeal,healTask,throwGrenade,updateGrenades,startDistract,distractTask,updateChat,knockOut,climbTile,barrelAt,startCarry,pickTask,dropBarrel,initMgs,mgNear,startMan,manTask,leaveMg,mgFire,OFFICER_SEE,callReinforcements};
