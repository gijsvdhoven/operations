// Camera, zoom en schermformaat
import {S} from '../state.js';
import {H,T,W,clamp,cv,darkC} from '../core.js';
import {sizeMini} from './scene.js';
import {mode} from '../engine/sight.js';

const cam={x:0,y:0,z:1};

function defaultZoom(){return clamp(Math.min(S.VW/(12*T),S.VH/(10*T)),.6,1.5);}
// Per modus mag je maar een beperkt aantal tegels tegelijk overzien.
function minZoom(){const base=Math.max(.3,Math.min(S.VW/(W*T),S.VH/(H*T)));const v=mode().view;return Math.max(base,Math.sqrt(S.VW*S.VH/(v[0]*v[1]))/T);}
function clampCam(){
 cam.z=clamp(cam.z,minZoom(),2.6);
 const hw=S.VW/2/cam.z,hh=S.VH/2/cam.z,mx=40/cam.z,myT=70/cam.z,myB=150/cam.z;
 cam.x=W*T<2*hw?W*T/2:clamp(cam.x,hw-mx,W*T-hw+mx);
 cam.y=H*T<2*hh?H*T/2:clamp(cam.y,hh-myT,H*T-hh+myB);
}
const s2w=(x,y)=>({x:(x-S.VW/2)/cam.z+cam.x,y:(y-S.VH/2)/cam.z+cam.y});
function centerOn(c){cam.x=c.x;cam.y=c.y;clampCam();}

// Vloeiend naar een teamlid schuiven. Het doel wordt elk frame opnieuw gelezen,
// zodat de camera ook iemand volgt die nog loopt. Zelf slepen of zoomen breekt het af.
let tween=null;
function panTo(p,dur=.45){tween={x0:cam.x,y0:cam.y,p,t:0,dur};}
function stopPan(){tween=null;}
function updateCam(dt){
 if(!tween)return;
 tween.t=Math.min(1,tween.t+dt/tween.dur);
 const k=1-Math.pow(1-tween.t,3);
 cam.x=tween.x0+(tween.p.x-tween.x0)*k;cam.y=tween.y0+(tween.p.y-tween.y0)*k;clampCam();
 if(tween.t>=1)tween=null;
}
function resize(){S.VW=innerWidth;S.VH=innerHeight;S.DPR=Math.min(window.devicePixelRatio||1,2.5);cv.width=S.VW*S.DPR;cv.height=S.VH*S.DPR;darkC.width=cv.width;darkC.height=cv.height;sizeMini();clampCam();}

export {cam,defaultZoom,minZoom,clampCam,s2w,centerOn,panTo,stopPan,updateCam,resize};
