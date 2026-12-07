// Basis: constanten, wiskunde, ruis, tegels
import {S} from './state.js';

const T=32,PI=Math.PI,TAU=PI*2;
// Kaartgrootte per missie (in tegels). SS is de overbemonstering van de statische lagen;
// grote kaarten krijgen 1,5 om het geheugen op telefoons te sparen.
let W=48,H=32,SS=2;
function setMapSize(w,h){W=w;H=h;SS=w*h>2000?1.5:2;}
const FOV=PI*.47,FAR=7,NEAR=3.4,NEAR_ALERT=5;
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function hash(x,y,s){let h=(x*374761393+y*668265263+(s||0)*982451653)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const angTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
function turnTo(e,target,dt,spd){const d=angDiff(target,e.face),s=spd*dt;e.face+=clamp(d,-s,s);}
const mixC=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const shC=(a,k)=>[a[0]+k,a[1]+k,a[2]+k];
const css=(c,al)=>al===undefined?`rgb(${clamp(c[0],0,255)|0},${clamp(c[1],0,255)|0},${clamp(c[2],0,255)|0})`:`rgba(${clamp(c[0],0,255)|0},${clamp(c[1],0,255)|0},${clamp(c[2],0,255)|0},${al})`;
function circ(g,x,y,r){g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
function ell(g,x,y,rx,ry,rot){g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,TAU);g.fill();}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
const LAT=new Float32Array(65536);{const r=mulberry32(77);for(let i=0;i<65536;i++)LAT[i]=r();}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y);let xf=x-xi,yf=y-yi;xf=xf*xf*(3-2*xf);yf=yf*yf*(3-2*yf);
 const x0=xi&255,y0=yi&255,x1=(x0+1)&255,y1=(y0+1)&255,a=LAT[y0*256+x0],b=LAT[y0*256+x1],c=LAT[y1*256+x0],d=LAT[y1*256+x1];
 return a+(b-a)*xf+(c-a)*yf+(a-b-c+d)*xf*yf;}

// tegels: [loopbaar, doorzichtig]
const TP={'.':[1,1],'#':[0,0],'T':[0,0],'~':[0,1],'f':[0,1],'=':[1,1],',':[1,1],'c':[0,0],'B':[1,1],'F':[0,0],'E':[1,1],'b':[1,1],'x':[1,1],'r':[1,1],'s':[0,1],'o':[0,1],'v':[0,0],'W':[0,1],'M':[0,1],'h':[0,0],'K':[0,0],'R':[0,0],'G':[0,1],'P':[0,0],'g':[1,1],'U':[0,1],'Q':[0,0],'q':[0,0],'N':[0,1]};
const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
const walkable=(x,y)=>inb(x,y)&&TP[S.map[y][x]][0]===1;
const seeThrough=(x,y)=>inb(x,y)&&TP[S.map[y][x]][1]===1;
const tileOf=p=>[Math.floor(p.x/T),Math.floor(p.y/T)];
const tAt=p=>{const[x,y]=tileOf(p);return inb(x,y)?S.map[y][x]:'#';};
// Bosjes en hoog gras/riet: gebukt ben je daarin verborgen.
const inBush=p=>{const t=tAt(p);return t==='b'||t==='g';};
const walkW=(x,y)=>walkable(Math.floor(x/T),Math.floor(y/T));
const darkC=document.createElement('canvas');
const mini=$('mini'),mctx=mini.getContext('2d');

const tc=t=>({x:(t.x+t.w/2)*T,y:(t.y+t.h/2)*T});
export {setMapSize,tc,T,W,H,PI,TAU,SS,FOV,FAR,NEAR,NEAR_ALERT,$,cv,ctx,mulberry32,hash,clamp,dist,angDiff,angTo,turnTo,mixC,shC,css,circ,ell,rrect,LAT,vnoise,TP,inb,walkable,seeThrough,tileOf,tAt,inBush,walkW,darkC,mini,mctx};
