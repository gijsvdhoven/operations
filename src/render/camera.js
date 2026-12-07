// Camera, zoom en schermformaat
import {S} from '../state.js';
import {H,T,W,clamp,cv,darkC} from '../core.js';
import {sizeMini} from './scene.js';

const cam={x:0,y:0,z:1};

function defaultZoom(){return clamp(Math.min(S.VW/(12*T),S.VH/(10*T)),.6,1.5);}
function minZoom(){return Math.max(.3,Math.min(S.VW/(W*T),S.VH/(H*T)));}
function clampCam(){
 cam.z=clamp(cam.z,minZoom(),2.6);
 const hw=S.VW/2/cam.z,hh=S.VH/2/cam.z,mx=40/cam.z,myT=70/cam.z,myB=150/cam.z;
 cam.x=W*T<2*hw?W*T/2:clamp(cam.x,hw-mx,W*T-hw+mx);
 cam.y=H*T<2*hh?H*T/2:clamp(cam.y,hh-myT,H*T-hh+myB);
}
const s2w=(x,y)=>({x:(x-S.VW/2)/cam.z+cam.x,y:(y-S.VH/2)/cam.z+cam.y});
function centerOn(c){cam.x=c.x;cam.y=c.y;clampCam();}
function resize(){S.VW=innerWidth;S.VH=innerHeight;S.DPR=Math.min(window.devicePixelRatio||1,2.5);cv.width=S.VW*S.DPR;cv.height=S.VH*S.DPR;darkC.width=cv.width;darkC.height=cv.height;sizeMini();clampCam();}

export {cam,defaultZoom,minZoom,clampCam,s2w,centerOn,resize};
