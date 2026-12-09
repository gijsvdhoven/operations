// Opstart, missiekeuze, init en game loop
import {S} from './state.js';
import {$,PI,T,css,setMapSize,shC} from './core.js';
import {mkGuard} from './engine/guards.js';
import {update} from './engine/update.js';
import {briefSteps,initObjectives} from './engine/objectives.js';
import {initLights} from './engine/specialists.js';
import {grass,makeShelter,reedBelts} from './engine/mapkit.js';
import {placeRacks} from './engine/disguise.js';
import {initVehicles} from './engine/vehicles.js';
import {initGear,placeClimbs} from './engine/gear.js';
import {MISSIONS,PLAYGROUND} from './missions/index.js';
import {TEAM} from './missions/team.js';
import {AB} from './engine/squad.js';
import {cam,clampCam,defaultZoom,resize,updateCam} from './render/camera.js';
import {renderObjects} from './render/objects.js';
import {render} from './render/scene.js';
import {buildTerrain} from './render/terrain.js';
import {buildSquadUI,setIcon,setMode,updateUI} from './ui.js';
import {hydrateIcons,svg} from './icons.js';
import {bestStars} from './progress.js';
import {MODES,mode,resetSight,updateSight} from './engine/sight.js';
try{S.diff=localStorage.getItem('operations.mode')||'normal';}catch(e){}

hydrateIcons();

function init(){
 S.M.buildMap();placeClimbs();reedBelts(S.mi*7+3);for(const g of S.M.GRASS||[])grass(...g);placeRacks();S.safe=makeShelter(S.M.COMMANDO_DEFS.map(d=>d.start));if(!S.terrainReady)buildTerrain();renderObjects();
 S.squad=S.M.COMMANDO_DEFS.map(d=>({...d,x:(d.start[0]+.5)*T,y:(d.start[1]+.5)*T,hp:d.hp||3,crouch:false,path:[],face:-PI/2,alive:true,
  task:null,drag:null,bombs:d.bombs||0,jams:d.jams||0,orders:d.orders||0,traps:d.traps||0,meds:d.meds||0,grenades:d.grenades||0,shots:d.shots||0,carrying:false,mg:null,disguised:false,inVeh:null,inWater:false,diving:false,breath:10,cool:{},cd:0,hurt:0,moving:false,walk:0,dragAcc:0}));
 S.guards=S.GD.map(mkGuard);initLights();initVehicles();initGear();
 S.bombs=[];S.stones=[];S.rings=[];S.lastTap=null;S.tracers=[];S.particles=[];S.decals=[];S.timers=[];S.flashes=[];
 S.selected=S.squad[0];S.mode=null;S.paused=false;S.over=false;S.endTimer=-1;
 S.stats={kills:0,knocked:0,alarms:0,spotted:0,time:0};S.alarmT=0;S.alertT=0;S.shake=0;S.radioT=S.M.RADIO||45;
 cam.z=defaultZoom();cam.x=S.M.START_CAM[0]*T;cam.y=S.M.START_CAM[1]*T;clampCam();
 initObjectives();resetSight();
 $('bEye').style.display='none';
 buildSquadUI();setMode(null);updateUI();
 $('paused').style.display='none';setIcon($('bPause'),'pause');
}

// ---- missiekeuze en briefing ----
function showMenu(){
 $('pgSlot').innerHTML=`<button class="mcard pg" data-m="pg"><span class="mn">${svg('target')}</span><span class="mt"><b>${PLAYGROUND.name}</b><small>${PLAYGROUND.sub}</small></span></button>`;
 $('mList').innerHTML=MISSIONS.map((m,i)=>(m.hard&&!(MISSIONS[i-1]||{}).hard?'<h3 class="mhead">Zware missies <small>dubbel zo groot terrein, groter team</small></h3>':'')+(m.group&&m.group!==(MISSIONS[i-1]||{}).group?`<h3 class="mhead">${m.group} <small>bergen, eilanden en woestijn</small></h3>`:'')+`<button class="mcard" data-m="${i}"><span class="mn">${i+1}</span><span class="mt"><b>${m.name}</b><small>${m.time} · ${m.sub}</small></span><span class="mdone">${[0,1,2].map(k=>`<i class="${k<bestStars(m.id)?'on':''}">${svg('star')}</i>`).join('')}</span></button>`).join('');
 const tot=MISSIONS.reduce((a,m)=>a+bestStars(m.id),0);$('starTot').innerHTML=`${svg('star')} ${tot} van ${MISSIONS.length*3}`;
 for(const b of document.querySelectorAll('#mList .mcard,#pgSlot .mcard'))b.onclick=()=>chooseMission(b.dataset.m==='pg'?'pg':+b.dataset.m);
 const drawModes=()=>{$('modes').innerHTML=Object.entries(MODES).map(([k,m])=>`<button class="mode${S.diff===k?' on':''}" data-k="${k}">${m.name}</button>`).join('');
  $('modeDesc').textContent=mode().desc;
  for(const b of $('modes').querySelectorAll('.mode'))b.onclick=()=>{S.diff=b.dataset.k;try{localStorage.setItem('operations.mode',S.diff);}catch(e){}drawModes();};};
 drawModes();
 $('ovEnd').classList.remove('show');$('ovIntro').classList.remove('show');$('ovMenu').classList.add('show');
}
// Korte extra regels in de briefing over wat er in deze missie te vinden is.
function extras(M){const L=[];
 if(M.PROPS&&M.PROPS.mgs&&!M.sandbox)L.push(`${svg('mg')} Er staat ${M.PROPS.mgs.length>1?'een paar mitrailleursnesten':'een mitrailleursnest'}: Ruben kan het overnemen.`);
 if(M.OFFICERS&&!M.sandbox)L.push(`${svg('order')} Let op de officier met de pet: van dichtbij prikt hij door een vermomming heen.`);
 if(M.CLIMB&&!M.sandbox)L.push(`${svg('climb')} Bram kan via een klimplek (rots met een touw) door de rotsen.`);
 return L.length?`<p class="extra">${L.join('<br>')}</p>`:'';}
function chooseMission(i){
 S.mi=i;S.M=i==='pg'?PLAYGROUND:MISSIONS[i];setMapSize(S.M.W||48,S.M.H||32);S.ready=false;S.started=false;S.terrainReady=false;
 document.title=`${S.M.name} · Operations`;
 $('bTitle').textContent=S.M.name;$('bTime').textContent=S.M.time;$('bBody').innerHTML=S.M.BRIEF+(S.M.sandbox?'':`<h3 class="sh">Deelmissies</h3>${briefSteps(S.M)}`)+extras(S.M)+(S.M.sandbox?'':'<p><b style="color:var(--red)">Sneuvelt één teamlid, dan mislukt de missie.</b></p>');
 // compact: per teamlid één regel met zijn vaardigheden; de volledige uitleg staat in het uitlegpaneel
 const skills=d=>[...d.ab.filter(a=>a!=='none').map(a=>[AB[a].icon,AB[a].label]),...(d.disguise?[['uniform','Verkleden']]:[]),...(d.swim?[['wave','Zwemmen']]:[])].map(([i,l])=>`<span class="sk"><span class="ii">${svg(i)}</span>${l}</span>`).join('');
 $('helpTeam').innerHTML=TEAM.map(d=>`<div class="mem"><span class="ic" style="background:${css(shC(d.uni,-14))};border:2px solid ${css(d.ring)}">${d.name[0]}</span><div><b>${d.name}</b> <small>${d.role}</small><br>${(d.desc||'').replace(/\[(\w+)\]/g,(_,n)=>`<span class="ii">${svg(n)}</span>`)}</div></div>`).join('');
 $('bTeam').innerHTML=S.M.COMMANDO_DEFS.map(d=>`<div class="mem"><span class="ic" style="background:${css(shC(d.uni,-14))};border:2px solid ${css(d.ring)}">${d.name[0]}</span><div><b>${d.name}</b> <small>${d.role}</small><div class="sks">${skills(d)}</div></div></div>`).join('');
 $('bStart').disabled=true;$('bStart').textContent='Kaart wordt opgebouwd…';
 $('ovMenu').classList.remove('show');$('ovIntro').classList.add('show');
 setTimeout(()=>{init();S.ready=true;$('bStart').disabled=false;$('bStart').textContent='Start missie';},40);
}
$('bMenu').onclick=showMenu;$('bMenu2').onclick=showMenu;

let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(S.ready){
  if(S.started&&!S.paused&&!S.over)update(dt);
  updateSight(dt);updateCam(dt);
  $('alarm').classList.toggle('show',S.alarmT>0&&!S.over);
  const wary=S.alertT>0&&S.alarmT<=0&&!S.over;$('wary').classList.toggle('show',wary);
  if(wary){const s=Math.ceil(S.alertT);$('waryT').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}$('vig').classList.toggle('alarm',S.alarmT>0&&!S.over);
  const jm=S.jamT>0&&!S.over;$('jam').classList.toggle('show',jm);if(jm)$('jamT').textContent=Math.ceil(S.jamT)+'s';
  S.uiT-=dt;if(S.uiT<=0){S.uiT=.25;updateUI();}
  render();
 }
 requestAnimationFrame(frame);
}
resize();requestAnimationFrame(frame);
showMenu();

export {init,showMenu,chooseMission,last,frame};
