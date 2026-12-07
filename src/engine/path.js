// A*-padvinding, bewegen en zichtlijnen
import {H,T,W,angDiff,inb,seeThrough,tileOf,walkable as walkLand} from '../core.js';
import {S} from '../state.js';
// Zwemmers (de marinier) mogen ook door water; pathWorld zet dit per aanroep.
// Klimmers (Bram) mogen over hekken en via klimplekken ('q') de rotsen op.
let SWIM=false,BOAT=false,CLIMB=false;
const walkable=(x,y)=>BOAT?inb(x,y)&&'~B'.includes(S.map[y][x]):walkLand(x,y)||(SWIM&&inb(x,y)&&S.map[y][x]==='~')||(CLIMB&&inb(x,y)&&'fq'.includes(S.map[y][x]));
const slow=(x,y)=>CLIMB&&'fq'.includes(S.map[y][x])?2.5:0;
const walkW=(x,y)=>walkable(Math.floor(x/T),Math.floor(y/T));
import {last} from '../main.js';

const DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
function nearestWalkable(tx,ty){
 for(let r=1;r<9;r++){let best=null,bd=1e9;
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
   if(walkable(tx+dx,ty+dy)){const d=dx*dx+dy*dy;if(d<bd){bd=d;best=[tx+dx,ty+dy];}}}
  if(best)return best;}
 return null;
}
function astar(sx,sy,tx,ty){
 if(!walkable(tx,ty)){const n=nearestWalkable(tx,ty);if(!n)return null;[tx,ty]=n;}
 if(sx===tx&&sy===ty)return[];
 const N=W*H,gS=new Float32Array(N).fill(1e9),came=new Int32Array(N).fill(-1),closed=new Uint8Array(N),heap=[];
 const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p;}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m;}}return top;};
 const hf=(x,y)=>{const dx=Math.abs(x-tx),dy=Math.abs(y-ty);return dx+dy-0.5858*Math.min(dx,dy);};
 const s=sy*W+sx,t=ty*W+tx;gS[s]=0;push(hf(sx,sy),s);
 while(heap.length){
  const i=pop()[1];if(closed[i])continue;closed[i]=1;if(i===t)break;
  const x=i%W,y=(i/W)|0;
  for(const[dx,dy,c]of DIRS){const nx=x+dx,ny=y+dy;if(!walkable(nx,ny))continue;
   if(dx&&dy&&(!walkable(x+dx,y)||!walkable(x,y+dy)))continue;
   const ni=ny*W+nx;if(closed[ni])continue;const ng=gS[i]+c+slow(nx,ny);
   if(ng<gS[ni]){gS[ni]=ng;came[ni]=i;push(ng+hf(nx,ny),ni);}}
 }
 if(came[t]===-1)return null;
 const out=[];let k=t;while(k!==s){out.push([k%W,(k/W)|0]);k=came[k];}
 return out.reverse();
}
function clearLine(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<1)return true;
 const n=Math.ceil(d/6),px=-dy/d*7,py=dx/d*7;
 for(let i=1;i<=n;i++){const x=a.x+dx*i/n,y=a.y+dy*i/n;if(!walkW(x,y)||!walkW(x+px,y+py)||!walkW(x-px,y-py))return false;}
 return true;}
function pathWorld(e,dest){
 SWIM=!!e.swim;BOAT=e.kind==='boat';CLIMB=!!e.climb&&!e.carrying&&!e.drag;try{return pathWorld0(e,dest);}finally{SWIM=BOAT=CLIMB=false;}
}
function pathWorld0(e,dest){
 const[sx,sy]=tileOf(e),[tx,ty]=tileOf(dest);const exact=walkable(tx,ty);
 const p=astar(sx,sy,tx,ty);if(!p)return null;
 const pts=p.map(([x,y])=>({x:(x+.5)*T,y:(y+.5)*T}));
 if(exact){if(pts.length)pts[pts.length-1]={x:dest.x,y:dest.y};else pts.push({x:dest.x,y:dest.y});}
 const out=[];let cur={x:e.x,y:e.y},i=0;
 while(i<pts.length){let j=Math.min(pts.length-1,i+12);while(j>i&&!clearLine(cur,pts[j]))j--;out.push(pts[j]);cur=pts[j];i=j+1;}
 return out;
}
function moveAlong(e,speed,dt){
 let rem=speed*dt;
 while(rem>0&&e.path.length){const p=e.path[0],dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
  if(d<.01){e.path.shift();continue;}
  const want=Math.atan2(dy,dx);e.face+=angDiff(want,e.face)*Math.min(1,14*dt);
  if(d<=rem){e.x=p.x;e.y=p.y;rem-=d;e.path.shift();}else{e.x+=dx/d*rem;e.y+=dy/d*rem;rem=0;}}
 e.walk=(e.walk||0)+speed*dt;
 return e.path.length===0;
}
function los(x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy),n=Math.ceil(d/6);
 for(let i=1;i<n;i++){if(!seeThrough(Math.floor((x1+dx*i/n)/T),Math.floor((y1+dy*i/n)/T)))return false;}return true;}

export {DIRS,nearestWalkable,astar,clearLine,pathWorld,moveAlong,los};
