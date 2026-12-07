// Hulpjes om kaarten te bouwen: rechthoeken, splines, water, wegen, begroeiing
import {S} from '../state.js';
import {H,W,hash,inb,vnoise,walkable} from '../core.js';

function rect(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y))S.map[y][x]=c;}
function setT(list,c){for(const[x,y]of list)if(inb(x,y))S.map[y][x]=c;}
function catmull(P,step){const out=[];
 for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
  const n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);out.push([f(0),f(1)]);}}
 out.push(P[P.length-1]);return out;}
function distPL(px,py,pts){let m=1e9;for(const p of pts){const d=(p[0]-px)**2+(p[1]-py)**2;if(d<m)m=d;}return Math.sqrt(m);}

// ---- water ----
// Vormen (in tegels): {kind:'river',cx(y),hw(y),y0?,y1?} loopt verticaal,
// {kind:'hriver',cy(x),hw(x),x0?,x1?} loopt horizontaal, {kind:'pond',x,y,r,s}.
const pondR=(p,a)=>p.r*(1+.28*Math.cos(2*(a-p.s))+.08*Math.sin(3*a+p.s*1.7)+.05*Math.sin(5*a+p.s));
// Eiland: ellips met een grillige kustlijn. r() geeft de straal (in tegels) in richting a.
const islR=(o,a)=>{const k=1+.13*Math.sin(3*a+o.s)+.07*Math.sin(5*a+2*o.s)+.04*Math.sin(9*a+o.s*3);const c=Math.cos(a),s=Math.sin(a);return k/Math.sqrt((c*c)/(o.rx*o.rx)+(s*s)/(o.ry*o.ry));};
const onIsland=(o,x,y)=>{const dx=x-o.x,dy=y-o.y;return Math.hypot(dx,dy)<islR(o,Math.atan2(dy,dx));};
function islandPoly(o,e,T){const P=[];for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,r=Math.max(2,islR(o,a)*T-e);P.push([o.x*T+Math.cos(a)*r,o.y*T+Math.sin(a)*r]);}return P;}
function inWater(w,x,y){
 if(w.kind==='sea')return!w.islands.some(o=>onIsland(o,x,y));
 if(w.kind==='river'){if(w.y0!==undefined&&(y<w.y0||y>w.y1))return false;return Math.abs(x-w.cx(y))<w.hw(y);}
 if(w.kind==='hriver'){if(w.x0!==undefined&&(x<w.x0||x>w.x1))return false;return Math.abs(y-w.cy(x))<w.hw(x);}
 const dx=x-w.x,dy=y-w.y;return Math.hypot(dx,dy)<pondR(w,Math.atan2(dy,dx));
}
// Omtrek in wereldpixels, uitgezet met e pixels (negatief = naar binnen).
function waterPoly(w,e,T){
 const pts=[];
 if(w.kind==='river'){const a=w.y0??-1,b=w.y1??H+1,L=[],R=[];
  for(let y=a;y<=b+1e-6;y+=.25){const c=w.cx(y)*T,h=Math.max(2,w.hw(y)*T+e);L.push([c-h,y*T]);R.push([c+h,y*T]);}
  return L.concat(R.reverse());}
 if(w.kind==='hriver'){const a=w.x0??-1,b=w.x1??W+1,U=[],D=[];
  for(let x=a;x<=b+1e-6;x+=.25){const c=w.cy(x)*T,h=Math.max(2,w.hw(x)*T+e);U.push([x*T,c-h]);D.push([x*T,c+h]);}
  return U.concat(D.reverse());}
 for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,r=Math.max(2,pondR(w,a)*T+e);pts.push([w.x*T+Math.cos(a)*r,w.y*T+Math.sin(a)*r]);}
 return pts;
}
function paintWater(list){
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(list.some(w=>inWater(w,x+.5,y+.5)))S.map[y][x]='~';
}
// Overspanning van een brug over een verticale rivier op hoogte yc (in tegels).
function bridgeSpan(w,yc){let xl=1e9,xr=-1e9;for(let y=yc-.9;y<=yc+.9;y+=.1){xl=Math.min(xl,w.cx(y)-w.hw(y));xr=Math.max(xr,w.cx(y)+w.hw(y));}return{xl,xr,yc};}
// Zet de watertegels rond een brug om naar loopbare brugtegels.
function placeBridge(w,yc){
 const b=bridgeSpan(w,yc),y0=Math.floor(yc-.9),y1=Math.floor(yc+.85);
 for(let y=y0;y<=y1;y++)for(let x=Math.floor(b.xl)-1;x<=Math.ceil(b.xr);x++)if(inb(x,y)&&S.map[y][x]==='~')S.map[y][x]='B';
 return b;
}

// Brug over horizontaal water (hriver) op kolom xc: loopt noord-zuid.
function placeVBridge(w,xc){
 let yt=1e9,yb=-1e9;for(let x=xc-.9;x<=xc+.9;x+=.1){yt=Math.min(yt,w.cy(x)-w.hw(x));yb=Math.max(yb,w.cy(x)+w.hw(x));}
 const x0=Math.floor(xc-.9),x1=Math.floor(xc+.85);
 for(let x=x0;x<=x1;x++)for(let y=Math.floor(yt)-1;y<=Math.ceil(yb);y++)if(inb(x,y)&&S.map[y][x]==='~')S.map[y][x]='B';
 return{xl:yt,xr:yb,yc:xc,vert:true};
}

// ---- begroeiing ----
// bias(x,y) geeft per plek extra (of minder) kans op bomen.
function vegetate(seed,bias,tree=.74,bush=.6){
 let a=seed|0;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const v=vnoise(x*.23+seed%50,y*.23)*.7+vnoise(x*.61+50,y*.61)*.3+bias(x,y)+(R()-.5)*.24;
  if(v>tree)S.map[y][x]='T';else if(v>bush&&R()<.4)S.map[y][x]='b';
 }
}
function blob(cx,cy,r,c){for(let y=Math.floor(cy-r-2);y<=cy+r+2;y++)for(let x=Math.floor(cx-r-2);x<=cx+r+2;x++){if(!inb(x,y))continue;const dx=x+.5-cx,dy=y+.5-cy;if(Math.hypot(dx,dy)<r*(.85+.3*vnoise(Math.atan2(dy,dx)*1.3+cx,cy)))S.map[y][x]=c;}}
function boulders(list){for(const[bx,by,n]of list)for(let k=0;k<n;k++){const x=Math.floor(bx+(hash(bx*10|0,k,1)-.5)*2.4),y=Math.floor(by+(hash(by*10|0,k,2)-.5)*2.4);if(inb(x,y)&&S.map[y][x]!=='~')S.map[y][x]='R';}}
// Een rij bosjes en bomen langs een kromme (houtwal).
function hedge(P,width=.6){const pts=catmull(P,.2),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 for(let y=Math.max(0,Math.floor(Math.min(...ys)-1));y<=Math.min(H-1,Math.ceil(Math.max(...ys)+1));y++)
  for(let x=Math.max(0,Math.floor(Math.min(...xs)-1));x<=Math.min(W-1,Math.ceil(Math.max(...xs)+1));x++)
   if(S.map[y][x]==='.'&&distPL(x+.5,y+.5,pts)<width)S.map[y][x]=hash(x,y,7)<.35?'T':'b';}

// ---- wegen en paden ----
// roads: [{k:'road'|'path'|'rail',hw,P:[[x,y],...]}]. Vult r.pts en markeert de tegels.
// Spoor telt als harde ondergrond (grind), net als een weg.
function layRoads(roads){
 for(const r of roads){r.pts=catmull(r.P,.2);
  const xs=r.pts.map(p=>p[0]),ys=r.pts.map(p=>p[1]);
  for(let y=Math.max(0,Math.floor(Math.min(...ys)-2));y<=Math.min(H-1,Math.ceil(Math.max(...ys)+2));y++)
   for(let x=Math.max(0,Math.floor(Math.min(...xs)-2));x<=Math.min(W-1,Math.ceil(Math.max(...xs)+2));x++){
    const t=S.map[y][x];if(t==='~'||t==='B')continue;const d=distPL(x+.5,y+.5,r.pts);
    if(d<r.hw)S.map[y][x]=r.k==='road'||r.k==='rail'||t==='='?'=':',';
    else if(d<r.hw+.6&&(t==='T'||t==='b'||t==='R'))S.map[y][x]='.';}}
 return roads;
}
// Hek rondom een rechthoek; tegels met een weg erop worden een poort.
function fenceRect(x0,y0,x1,y1){
 const fz=(x,y)=>{if(inb(x,y)&&S.map[y][x]!=='='&&S.map[y][x]!==',')S.map[y][x]='f';};
 for(let x=x0;x<=x1;x++){fz(x,y0);fz(x,y1);}
 for(let y=y0;y<=y1;y++){fz(x0,y);fz(x1,y);}
}

// ---- rotsen ----
// Rotsmassief: een grillige vlek onbegaanbare, ondoorzichtige rots ('Q').
function massif(cx,cy,rx,ry,seed=1){const o={x:cx,y:cy,rx,ry,s:seed};
 for(let y=Math.floor(cy-ry*1.3);y<=cy+ry*1.3;y++)for(let x=Math.floor(cx-rx*1.3);x<=cx+rx*1.3;x++)if(inb(x,y)&&S.map[y][x]!=='~'&&onIsland(o,x+.5,y+.5))S.map[y][x]='Q';}
// Rotsrichel langs een kromme (bijvoorbeeld een kloofwand).
function ridge(P,width=.8){const pts=catmull(P,.2);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(S.map[y][x]==='~')continue;const d=distPL(x+.5,y+.5,pts);
  if(d<width*(.8+.4*vnoise(x*.4,y*.4)))S.map[y][x]='Q';}}
// Dijkje of houten steiger tussen twee eilanden: een horizontale brug op rij yc van x0 tot x1.
function causeway(x0,x1,yc){for(let x=x0;x<=x1;x++)for(const y of[Math.floor(yc-.5),Math.floor(yc+.4)])if(inb(x,y)&&S.map[y][x]==='~')S.map[y][x]='B';return{xl:x0,xr:x1+1,yc};}

// ---- dekking: hoog gras en riet ----
// Rietkragen langs al het water, en losse plukken hoog gras waar een missie dat wil.
function reedBelts(seed=1){
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(S.map[y][x]!=='.')continue;
  let wet=false;for(let dy=-1;dy<=1&&!wet;dy++)for(let dx=-1;dx<=1;dx++)if(inb(x+dx,y+dy)&&S.map[y+dy][x+dx]==='~'){wet=true;break;}
  if(wet&&vnoise(x*.35+seed,y*.35)>.42)S.map[y][x]='g';}
}
function grass(cx,cy,r){for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){if(!inb(x,y)||S.map[y][x]!=='.')continue;
 const dx=x+.5-cx,dy=y+.5-cy;if(Math.hypot(dx,dy)<r*(.8+.4*vnoise(x*.7+cx,y*.7+cy)))S.map[y][x]='g';}}

// ---- schuilplaats ----
// Een camouflagenet rond de startposities: wie eronder staat, is onzichtbaar en onhoorbaar.
function makeShelter(starts){
 const xs=starts.map(s=>s[0]),ys=starts.map(s=>s[1]);
 const b={x0:Math.max(0,Math.min(...xs)-1),y0:Math.max(0,Math.min(...ys)-1),x1:Math.min(W-1,Math.max(...xs)+1),y1:Math.min(H-1,Math.max(...ys)+1)};
 for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++)if('TbRhcoK'.includes(S.map[y][x]))S.map[y][x]='.';
 return b;
}

// ---- bewakers ----
// Maakt posten en patrouilleroutes vrij van bomen, bosjes en rotsen.
function clearGuardPaths(GD,starts){
 const soft=t=>t==='T'||t==='b'||t==='R';
 for(const g of GD){if(g.tower)continue;const pts=g.route||[g.p];
  for(const p of pts)if(!walkable(p[0],p[1])&&S.map[p[1]][p[0]]!=='~')S.map[p[1]][p[0]]='.';
  if(g.route)for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],n=Math.max(1,Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));
   for(let k=0;k<=n;k++){const x=Math.round(a[0]+(b[0]-a[0])*k/n),y=Math.round(a[1]+(b[1]-a[1])*k/n);if(soft(S.map[y][x]))S.map[y][x]='.';}}}
 for(const[x,y]of starts)S.map[y][x]='.';
}
function newMap(){S.map=Array.from({length:H},()=>Array(W).fill('.'));S.under=Array.from({length:H},()=>Array(W).fill('g'));}
function underRect(x0,y0,x1,y1){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(inb(x,y))S.under[y][x]='d';}

export {islR,onIsland,islandPoly,massif,ridge,causeway,reedBelts,grass,makeShelter,rect,setT,catmull,distPL,pondR,inWater,waterPoly,paintWater,bridgeSpan,placeBridge,placeVBridge,vegetate,blob,boulders,hedge,layRoads,fenceRect,clearGuardPaths,newMap,underRect};
