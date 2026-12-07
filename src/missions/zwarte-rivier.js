// Missie: kaartopbouw, team, bewakers, lampen en rekwisieten
import {S} from '../state.js';
import {H,PI,T,W,hash,inb,mulberry32,vnoise,walkable} from '../core.js';
import {catmull,distPL,rect,setT} from '../engine/mapkit.js';

const COMMANDO_DEFS=[
 {id:'bram',name:'Bram',role:'Soldaat',icon:'knife',ring:[150,220,90],uni:[84,112,58],trim:[46,62,32],head:'beret',gun:'pistol',start:[4,28],ab:['knife','pistol'],ammo:3,dragSpd:48},
 {id:'lotte',name:'Lotte',role:'Sluipschutter',icon:'rifle',short:'Schutter',ring:[240,200,90],uni:[128,112,72],trim:[84,70,42],head:'hood',gun:'sniper',start:[3,29],ab:['rifle','stone'],ammo:5,dragSpd:34},
 {id:'jens',name:'Jens',role:'Genist',icon:'bomb',ring:[110,200,230],uni:[70,96,80],trim:[38,56,46],head:'helmet',gun:'smg',start:[5,29],ab:['bomb','cut'],ammo:0,dragSpd:34},
];
const POSTNAMES=['brug zuid','brug zuid','noordbrug','veldpatrouille','poort','poort','binnenpatrouille','depotpatrouille','hoofdkwartier','noordhoek','wachttoren'];
const BUILDINGS=[
 {x0:30,y0:6,x1:34,y1:9,roof:'metal',ridge:'h',vents:true,door:{x:32.5,y:10,s:'s'}},
 {x0:38,y0:6,x1:43,y1:8,roof:'metal',ridge:'h',vents:true,door:{x:40.9,y:9,s:'s'}},
 {x0:38,y0:20,x1:42,y1:24,roof:'tiles',ridge:'v',chimney:true,antenna:true,door:{x:38,y:22.6,s:'w'}},
 {x0:21,y0:1,x1:24,y1:3,roof:'wood',ridge:'h',door:{x:22.6,y:4,s:'s'}},
];
const LAMPS=[{x:28.55,y:20.6,r:3},{x:28.55,y:24.4,r:3},{x:37.6,y:21.3,r:2.8},{x:32.4,y:10.45,r:2.6},{x:38.4,y:11.35,r:2.6},{x:22.5,y:4.35,r:2.4},{x:40.9,y:9.4,r:2.4}];
const PROPS={truck:{x:30,y:16},tower:{x:29,y:26},gate:{x:28.5,y:22.5},pad:{x:38.6,y:11.5,w:5.8,h:5.9},pipes:[[41,12.6,42,12.6],[43,14,43,15],[39.5,14,39.5,14.6]],yard:{x0:28.5,y0:4.5,x1:45.5,y1:27.5},hutYard:{x:22.7,y:2.8,rx:3.3,ry:2.6}};
const START_CAM=[8.5,25];
const RIV={cx:y=>17+2*Math.sin(y*.33+1.2)+.8*Math.sin(y*.71+.3),hw:y=>1.05+.28*Math.sin(y*.27+2)};
const PONDS=[{x:21.6,y:15.2,r:1.5,s:3},{x:7.4,y:11.4,r:1.25,s:9}];
const pondR=(p,a)=>p.r*(1+.28*Math.cos(2*(a-p.s))+.08*Math.sin(3*a+p.s*1.7)+.05*Math.sin(5*a+p.s));
function inPond(x,y){for(const p of PONDS){const dx=x-p.x,dy=y-p.y;if(Math.hypot(dx,dy)<pondR(p,Math.atan2(dy,dx)))return true;}return false;}
function buildMap(){
 S.map=Array.from({length:H},()=>Array(W).fill('.'));
 S.under=Array.from({length:H},()=>Array(W).fill('g'));
 const R=mulberry32(1944);
 // begroeiing in groepen: ruisveld + streek
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const rc=RIV.cx(y+.5);let bias=0;
  if(x<rc-1.5)bias=.2;
  if(x>=46||(y>=28&&x>=20)||(y<=3&&x>=25))bias=.32;else if(x>rc+1.5&&x<=27)bias=-.22;
  const v=vnoise(x*.23+5,y*.23)*.7+vnoise(x*.61+50,y*.61)*.3+bias+(R()-.5)*.24;
  if(v>.74)S.map[y][x]='T';else if(v>.6&&R()<.4)S.map[y][x]='b';
 }
 const blob=(cx,cy,r,c)=>{for(let y=Math.floor(cy-r-2);y<=cy+r+2;y++)for(let x=Math.floor(cx-r-2);x<=cx+r+2;x++){if(!inb(x,y))continue;const dx=x+.5-cx,dy=y+.5-cy;if(Math.hypot(dx,dy)<r*(.85+.3*vnoise(Math.atan2(dy,dx)*1.3+cx,cy)))S.map[y][x]=c;}};
 blob(4.5,28.3,3.4,'.');blob(12.3,26.6,2.4,'.');blob(13.2,5.8,2.2,'.');blob(21,7.5,2.6,'.');
 for(const[bx,by,n]of[[9.3,6.2,3],[2.2,15.5,3],[11.6,15.4,2],[46.5,10.5,3],[26.4,1.4,2],[3.3,4.2,2],[20.6,29.5,2],[1.5,9.5,2]])
  for(let k=0;k<n;k++){const x=Math.floor(bx+(hash(bx*10|0,k,1)-.5)*2.4),y=Math.floor(by+(hash(by*10|0,k,2)-.5)*2.4);if(inb(x,y))S.map[y][x]='R';}
 rect(28,4,45,27,'.');
 for(let y=5;y<=26;y++)for(let x=29;x<=44;x++)S.under[y][x]='d';
 for(let y=0;y<=4;y++)for(let x=20;x<=25;x++)S.under[y][x]='d';
 // rivier en vijvers
 for(let y=0;y<H;y++){const c=RIV.cx(y+.5),h=RIV.hw(y+.5);for(let x=0;x<W;x++)if(Math.abs(x+.5-c)<h)S.map[y][x]='~';}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(inPond(x+.5,y+.5))S.map[y][x]='~';
 const isW=(x,y)=>inb(x,y)&&(S.map[y][x]==='~'||S.map[y][x]==='B');
 const rowSpan=y=>{let a=99,b=-1;for(let x=11;x<=24;x++)if(isW(x,y)&&Math.abs(x+.5-RIV.cx(y+.5))<3){a=Math.min(a,x);b=Math.max(b,x);}return[a,b];};
 const rE=y=>rowSpan(y)[1],rW=y=>rowSpan(y)[0];
 const bridges=[];
 for(const y0 of[22,5]){const s1=rowSpan(y0),s2=rowSpan(y0+1),x0=Math.min(s1[0],s2[0]),x1=Math.max(s1[1],s2[1]);
  for(let y=y0;y<=y0+1;y++)for(let x=x0;x<=x1;x++)S.map[y][x]='B';bridges.push({y0,x0,x1,yc:y0===22?22.95:5.92});}
 const bS=bridges[0],bN=bridges[1];
 // wegen en paden (kromme lijnen)
 const roads=[
  {k:'road',hw:1,P:[[-.5,23.3],[4.6,22.5],[8.8,23.5],[12.4,22.8],[bS.x0-.4,22.95],[RIV.cx(22.95),22.95]]},
  {k:'road',hw:1,P:[[RIV.cx(22.95),22.95],[bS.x1+1.4,22.95],[21.4,23.5],[24.6,22.5],[28.5,22.95],[33,22.8],[37.7,22.95]]},
  {k:'road',hw:.9,P:[[RIV.cx(5.92),5.92],[bN.x1+1.4,5.92],[bN.x1+2.9,5.5],[22.6,4.3]]},
  {k:'path',hw:.55,P:[[4.7,23.2],[4.1,25.3],[4.6,27.2]]},
  {k:'path',hw:.55,P:[[RIV.cx(5.92),5.92],[bN.x0-.4,5.92],[12.8,6.9],[10.6,9.4],[9.7,13.4],[7.2,17.6],[6,21.9]]},
  {k:'path',hw:.55,P:[[11.6,23.5],[12.1,25.4],[rW(27)-2.5,27.3]]},
  {k:'path',hw:.5,P:[[29.4,22.6],[30.4,19.6],[29.8,15.4],[30.6,11.3],[32.6,10.5]]},
  {k:'path',hw:.5,P:[[33.2,22.3],[35.6,19.6],[37.6,17.4],[39.6,14.5]]},
  {k:'path',hw:.45,P:[[36.8,22.4],[37.2,25.6]]},
  {k:'path',hw:.45,P:[[32.6,10.6],[36.5,11.1],[40.9,9.5]]},
 ];
 for(const r of roads){r.pts=catmull(r.P,.2);
  const xs=r.pts.map(p=>p[0]),ys=r.pts.map(p=>p[1]);
  for(let y=Math.max(0,Math.floor(Math.min(...ys)-2));y<=Math.min(H-1,Math.ceil(Math.max(...ys)+2));y++)
   for(let x=Math.max(0,Math.floor(Math.min(...xs)-2));x<=Math.min(W-1,Math.ceil(Math.max(...xs)+2));x++){
    const t=S.map[y][x];if(t==='~'||t==='B')continue;const d=distPL(x+.5,y+.5,r.pts);
    if(d<r.hw)S.map[y][x]=r.k==='road'||t==='='?'=':',';
    else if(d<r.hw+.6&&(t==='T'||t==='b'||t==='R'))S.map[y][x]='.';}}
 // hek met poort waar de weg loopt
 const fz=(x,y)=>{if(S.map[y][x]!=='=')S.map[y][x]='f';};
 for(let x=28;x<=45;x++){fz(x,4);fz(x,27);}
 for(let y=4;y<=27;y++){fz(28,y);fz(45,y);}
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 S.tanks=[{x:39,y:12},{x:42,y:12},{x:42,y:15}].map(t=>({...t,destroyed:false}));
 for(const t of S.tanks)rect(t.x,t.y,t.x+1,t.y+1,'F');
 setT([[30,13],[31,13],[30,14],[34,16],[34,17],[33,17],[44,20],[44,21],[33,25],[34,25],[29,18],[39,15]],'c');
 rect(PROPS.truck.x,PROPS.truck.y,PROPS.truck.x+2,PROPS.truck.y,'v');
 setT([[40,16],[41,16],[43,22],[43,23],[23,4]],'o');
 const sA=Math.max(rE(20),rE(21))+1,sB=Math.max(rE(24),rE(25))+1;setT([[26,20],[26,21],[26,24],[26,25],[sA,20],[sA,21],[sB,24],[sB,25]],'s');
 S.map[PROPS.tower.y][PROPS.tower.x]='W';
 setT([[44,25],[43,26],[44,26],[29,10],[29,11],[44,5],[43,5],[27,12],[27,13],[26,13]],'b');
 // houtwal in het veld
 const hedge=catmull([[19.6,18.4],[21.4,19.3],[23.2,18.7]],.2);
 for(let y=16;y<=21;y++)for(let x=18;x<=24;x++)if(S.map[y][x]==='.'&&distPL(x+.5,y+.5,hedge)<.6)S.map[y][x]=hash(x,y,7)<.35?'T':'b';
 // aanlegsteiger
 const dRows=[27,28,29],xw=Math.min(...dRows.map(rW)),dock=[];
 for(const y of dRows)for(let x=xw-3;x<rW(y);x++){S.map[y][x]='E';dock.push([x,y]);}
 // bewakers langs de nieuwe oevers
 S.GD=[
  {p:[sA+1,21],looks:[PI,-2.5,PI,2.8]},
  {p:[sB+1,24],looks:[PI,2.4,PI,-2.9]},
  {route:[[rE(7)+2,7],[rE(7)+6,7],[rE(9)+6,9],[rE(9)+2,9]]},
  {route:[[25,8],[25,26]]},
  {p:[27,21],looks:[PI,-2.1]},
  {p:[27,24],looks:[PI,2.1]},
  {route:[[30,11],[36,11],[36,19],[30,19]]},
  {route:[[37,10],[44,10],[44,18],[37,18]]},
  {p:[37,25],looks:[PI,-PI/2,0,-PI/2]},
  {p:[36,5],looks:[PI,PI/2,0,PI/2]},
  {p:[29,26],tower:true,beamMid:PI,beamSpan:.62},
 ];
 const soft=t=>t==='T'||t==='b'||t==='R';
 for(const g of S.GD){if(g.tower)continue;const pts=g.route||[g.p];
  for(const p of pts)if(!walkable(p[0],p[1])&&S.map[p[1]][p[0]]!=='~')S.map[p[1]][p[0]]='.';
  if(g.route)for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));
   for(let k=0;k<=n;k++){const x=Math.round(a[0]+(b[0]-a[0])*k/n),y=Math.round(a[1]+(b[1]-a[1])*k/n);if(soft(S.map[y][x]))S.map[y][x]='.';}}}
 for(const c of COMMANDO_DEFS)S.map[c.start[1]][c.start[0]]='.';
 S.LAY={bridges,roads,dock,boatX:RIV.cx(28.5)*T,boatY:28.5};
}

export {COMMANDO_DEFS,POSTNAMES,BUILDINGS,LAMPS,PROPS,START_CAM,RIV,PONDS,pondR,inPond,buildMap};
export const MISSION={name:'Operatie Zwarte Rivier',COMMANDO_DEFS,POSTNAMES,BUILDINGS,LAMPS,RIV,PONDS,pondR,inPond,PROPS,START_CAM,buildMap};
