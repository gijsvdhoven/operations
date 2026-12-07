// Opstart, init en game loop
import {S} from './state.js';
import {$,PI,T} from './core.js';
import {mkGuard} from './engine/guards.js';
import {update} from './engine/update.js';
import {MISSION} from './missions/zwarte-rivier.js';
import {cam,clampCam,defaultZoom,resize,updateCam} from './render/camera.js';
import {renderObjects} from './render/objects.js';
import {render} from './render/scene.js';
import {buildTerrain} from './render/terrain.js';
import {buildSquadUI,setIcon,setMode,updateUI} from './ui.js';
import {hydrateIcons} from './icons.js';

S.M=MISSION;
hydrateIcons();
function init(){
 S.M.buildMap();if(!S.terrainReady)buildTerrain();renderObjects();
 S.squad=S.M.COMMANDO_DEFS.map(d=>({...d,x:(d.start[0]+.5)*T,y:(d.start[1]+.5)*T,hp:3,crouch:false,path:[],face:-PI/2,alive:true,
  task:null,drag:null,bombs:d.id==='jens'?2:0,cd:0,hurt:0,moving:false,walk:0,dragAcc:0}));
 S.guards=S.GD.map(mkGuard);
 S.bombs=[];S.stones=[];S.tracers=[];S.particles=[];S.decals=[];S.timers=[];S.flashes=[];
 S.selected=S.squad[0];S.mode=null;S.paused=false;S.over=false;S.objectiveDone=false;S.endTimer=-1;
 S.stats={kills:0,alarms:0,time:0};S.alarmT=0;S.shake=0;S.radioT=45;
 cam.z=defaultZoom();cam.x=S.M.START_CAM[0]*T;cam.y=S.M.START_CAM[1]*T;clampCam();
 buildSquadUI();setMode(null);updateUI();$('objTx').innerHTML='<b>Doel</b> Blaas het brandstofdepot op';
 $('paused').style.display='none';setIcon($('bPause'),'pause');
}

let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(S.ready){
  if(S.started&&!S.paused&&!S.over)update(dt);
  updateCam(dt);
  $('alarm').classList.toggle('show',S.alarmT>0&&!S.over);$('vig').classList.toggle('alarm',S.alarmT>0&&!S.over);
  S.uiT-=dt;if(S.uiT<=0){S.uiT=.25;updateUI();}
  render();
 }
 requestAnimationFrame(frame);
}
resize();requestAnimationFrame(frame);
setTimeout(()=>{init();S.ready=true;$('bStart').disabled=false;$('bStart').textContent='Start missie';},40);

export {init,last,frame};
