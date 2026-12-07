// Hulpjes om kaarten te bouwen (rechthoeken, splines)
import {S} from '../state.js';
import {inb} from '../core.js';

function rect(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y))S.map[y][x]=c;}
function setT(list,c){for(const[x,y]of list)if(inb(x,y))S.map[y][x]=c;}
function catmull(P,step){const out=[];
 for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
  const n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);out.push([f(0),f(1)]);}}
 out.push(P[P.length-1]);return out;}
function distPL(px,py,pts){let m=1e9;for(const p of pts){const d=(p[0]-px)**2+(p[1]-py)**2;if(d<m)m=d;}return Math.sqrt(m);}

export {rect,setT,catmull,distPL};
