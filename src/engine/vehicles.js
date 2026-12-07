// Voertuigen: Ruben (chauffeur) rijdt vijandelijke vrachtwagens. Bewakers herkennen hun eigen
// wagen en kijken er niet naar; wie in de laadbak zit is onzichtbaar. Een draaiende motor overstemt voetstappen.
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {T,angTo,dist,inb,walkable} from '../core.js';
import {moveAlong,pathWorld} from './path.js';
import {startInvestigate} from './guards.js';
import {ring} from './sound.js';
import {toast,updateUI} from '../ui.js';

const SEATS=4,BOAT_SEATS=3;
const canDrive=(c,v)=>v.kind==='boat'?!!c.swim:!!c.drive;
const SOFT='.=,gxr';
// Vrachtwagens uit PROPS.trucks worden voertuigen; zolang ze stilstaan blokkeren hun tegels.
function initVehicles(){
 const P=S.M.PROPS||{};
 S.vehicles=(P.trucks||[]).map((tr,i)=>{
  const v={id:i,kind:'truck',x:(tr.x+1.5)*T,y:(tr.y+.5)*T,face:0,path:[],driver:null,pass:[],engineT:0,ringT:0,tiles:[]};
  for(let k=0;k<3;k++){const x=tr.x+k,y=tr.y;if(inb(x,y)&&S.map[y][x]==='v'){const near=[[0,1],[0,-1]].some(([dx,dy])=>inb(x+dx,y+dy)&&S.map[y+dy][x+dx]==='=');v.tiles.push([x,y,near?'=':'.']);}}
  return v;});
 // rubberboten: op water, bestuurd door de marinier
 for(const b of P.boats||[])S.vehicles.push({id:S.vehicles.length,kind:'boat',x:(b.x+.5)*T,y:(b.y+.5)*T,face:b.face||0,path:[],driver:null,pass:[],engineT:0,ringT:0,tiles:[]});
}
function unpark(v){if(v.kind==='boat')return;for(const[x,y,t]of v.tiles)if(S.map[y][x]==='v')S.map[y][x]=t;v.tiles=[];}
function park(v){if(v.kind==='boat')return;
 const ax=Math.abs(Math.cos(v.face))>=Math.abs(Math.sin(v.face)),cx=Math.floor(v.x/T),cy=Math.floor(v.y/T);
 v.tiles=[];for(const k of[-1,0,1]){const x=ax?cx+k:cx,y=ax?cy:cy+k;if(inb(x,y)&&SOFT.includes(S.map[y][x])){v.tiles.push([x,y,S.map[y][x]]);S.map[y][x]='v';}}
}
const nearVeh=(p,r=1.9)=>{let b=null,bd=r*T;for(const v of S.vehicles||[]){const d=dist(p,v);if(d<bd){bd=d;b=v;}}return b;};
// Naast de wagen een plek om uit te stappen.
function exitSpot(v){if(v.kind==='boat'){let b=null,bd=1e9;const cx=Math.floor(v.x/T),cy=Math.floor(v.y/T);for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const x=cx+dx,y=cy+dy;if(walkable(x,y)){const d=dx*dx+dy*dy;if(d<bd){bd=d;b={x:(x+.5)*T,y:(y+.5)*T};}}}return b;}
const cx=Math.floor(v.x/T),cy=Math.floor(v.y/T);
 for(let r=1;r<=3;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=cx+dx,y=cy+dy;if(walkable(x,y))return{x:(x+.5)*T,y:(y+.5)*T};}
 return{x:v.x,y:v.y};}

function board(c,v){
 const boat=v.kind==='boat';
 if(canDrive(c,v)&&!v.driver){v.driver=c;c.inVeh=v;unpark(v);toast(boat?`${c.name} pakt de peddel. Tik op het water om te varen.`:`${c.name} zit achter het stuur. Tik op de kaart om te rijden.`,false,boat?'boat':'truck');}
 else{if(v.pass.length>=(boat?BOAT_SEATS:SEATS)){toast(boat?'De boot zit vol':'De laadbak zit vol',true);return;}v.pass.push(c);c.inVeh=v;toast(boat?`${c.name} stapt in de boot`:`${c.name} verstopt zich in de laadbak`,false,boat?'boat':'truck');}
 if(c.drag)c.drag=null;
 c.path=[];c.task=null;c.crouch=false;c.run=false;sfx.click();updateUI();
}
function leave(c){const v=c.inVeh;if(!v)return;if(v.kind==='boat'&&!exitSpot(v)&&!c.swim){toast('Hier is geen kant om uit te stappen',true);return;}
 if(v.driver===c){v.driver=null;v.path=[];park(v);}else v.pass=v.pass.filter(p=>p!==c);
 const p=exitSpot(v)||{x:v.x,y:v.y};c.x=p.x;c.y=p.y;c.inVeh=null;c.path=[];sfx.click();updateUI();}
// Tik je met de bestuurder van een boot op de oever, dan vaart de boot erheen en gaat iedereen aan land.
function driveTo(c,wp){const v=c.inVeh;if(!v||v.driver!==c)return false;
 const tx=Math.floor(wp.x/T),ty=Math.floor(wp.y/T);v.land=v.kind==='boat'&&walkable(tx,ty)?{x:wp.x,y:wp.y}:null;
 const p=pathWorld(v,wp);if(!p){toast(v.kind==='boat'?'Daar kan de boot niet komen':'Daar kan de wagen niet komen',true);return true;}v.path=p;return true;}

// Motor starten zonder te rijden: lawaai als dekking, en een bewaker komt kijken.
function startEngine(c,v){
 const p=exitSpot(v),path=pathWorld(c,p);if(!path){toast('Ruben kan niet bij de wagen',true);return false;}
 c.path=path;c.task={type:'engine',v,prog:0};return true;}
function engineTask(c,t,dt){if(c.path.length)return;t.prog+=dt;c.face=angTo(c,t.v);
 if(t.prog>=1.2){c.task=null;t.v.engineT=25;sfx.engine();toast('De motor draait: 25 seconden lawaai als dekking',false,'truck');
  let best=null,bd=9*T;for(const g of S.guards){if(!g.alive||g.tower||g.dog||!['post','patrol','return'].includes(g.state))continue;const d=dist(g,t.v);if(d<bd){bd=d;best=g;}}
  if(best)S.timers.push({t:3,fn:()=>{if(best.alive&&['post','patrol','return'].includes(best.state)){startInvestigate(best,exitSpot(t.v));best.invT=6;toast('Een bewaker komt kijken wie de motor heeft gestart',true,'truck');}}});}}

function updateVehicles(dt){
 for(const v of S.vehicles||[]){
  const run=!!v.driver&&v.path.length>0;
  if(run){const nx=v.path[0];let blocked=false;
   for(const g of S.guards)if(g.alive&&dist(g,v)<1.1*T&&Math.cos(angTo(v,g)-v.face)>.3){blocked=true;break;}
   if(!blocked&&v.kind==='boat'){moveAlong(v,70,dt);if(Math.random()<dt*6)S.particles.push({x:v.x-Math.cos(v.face)*20,y:v.y-Math.sin(v.face)*20,vx:0,vy:0,life:1,max:1,size:4,type:'dust'});}
   else if(!blocked){moveAlong(v,110,dt);if(Math.random()<dt*8)S.particles.push({x:v.x-Math.cos(v.face)*40,y:v.y-Math.sin(v.face)*40,vx:(Math.random()-.5)*20,vy:(Math.random()-.5)*20,life:.8,max:.8,size:5,type:'smoke'});}}
  v.wasRunning=run;
  if(v.land&&v.driver&&!v.path.length)goAshore(v);
  if(v.engineT>0)v.engineT-=dt;
  const loud=v.kind==='truck'&&(run||v.engineT>0||!!v.driver);
  v.ringT-=dt;if(loud&&v.ringT<=0){v.ringT=.8;ring(v.x,v.y,4,'engine');}
  for(const c of[v.driver,...v.pass])if(c){c.x=v.x;c.y=v.y;c.face=v.face;c.moving=false;}
 }
}
function goAshore(v){const to=v.land;v.land=null;if(!exitSpot(v)){toast('Hier is geen kant om aan land te gaan',true);return;}
 const crew=[v.driver,...v.pass];for(const c of crew){leave(c);const p=pathWorld(c,to);if(p)c.path=p;}
 toast(crew.length>1?'Iedereen gaat aan land':`${crew[0].name} gaat aan land`,false,'boat');}
// Lawaaibronnen voor sound.js: rijdende of stationair draaiende wagens.
const engineNoise=()=>(S.vehicles||[]).filter(v=>v.kind==='truck'&&(v.driver||v.engineT>0)).map(v=>({x:v.x,y:v.y,r:4}));

// Vanaf de oever instappen: een boot ligt in het water, dus de afstand mag iets groter zijn.
export {canDrive,initVehicles,nearVeh,board,leave,driveTo,startEngine,engineTask,updateVehicles,engineNoise};
