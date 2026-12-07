// Missie 4: Operatie Spoorbrug — beide landhoofden van een spoorbrug opblazen, met Lottes verrekijker
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const STARTS=[[3,4],[2,5],[4,5]];
const RIVIER={kind:'river',cx:y=>29.5+1.6*Math.sin(y*.17+.4)+.4*Math.sin(y*.55),hw:y=>1.45+.25*Math.sin(y*.3+1)};
const WATER=[RIVIER,{kind:'pond',x:4.6,y:20.8,r:1.3,s:1}];
const BUILDINGS=[
 {x0:18,y0:10,x1:20,y1:11,roof:'tiles',ridge:'h',chimney:true,door:{x:19.5,y:12,s:'s'}},
 {x0:38,y0:4,x1:43,y1:6,roof:'metal',ridge:'h',vents:true,door:{x:40.5,y:7,s:'s'}},
 {x0:40,y0:20,x1:44,y1:22,roof:'wood',ridge:'h',door:{x:42,y:23,s:'s'}},
 {x0:44,y0:9,x1:46,y1:11,roof:'tiles',ridge:'v',antenna:true,door:{x:44,y:10.5,s:'w'}},
];
const LAMPS=[{x:19.4,y:12.4,r:2.2},{x:40.6,y:7.4,r:2.4},{x:42,y:23.4,r:2.2},{x:43.6,y:10.6,r:2}];
const PROPS={racks:[{x:42,y:7}],trucks:[{x:38,y:16}],gates:[]};
const YARDS=[{ell:[19.6,12.4,3.4,2]},{rect:[36.5,3,45.5,8.6]},{ell:[42.4,22.6,3.6,2.2]},{ell:[42,11,3.4,2.6]}];
const FIELDS=[
 {rect:[6,17.5,15.5,22.5],crop:'wheat',dir:'h'},
 {rect:[17,17.5,24.5,24],crop:'plough',dir:'v'},
 {rect:[10,7,16,12.6],crop:'green',dir:'h'},
];

function buildMap(){
 newMap();
 vegetate(4411,(x,y)=>{const rc=RIVIER.cx(y+.5);if(x<8)return .32;if(y>26&&x<14)return .3;if(x>rc+2&&x<rc+7&&y>15)return .05;if(x>=46)return .25;return -.42;});
 blob(3.5,4.6,2.4,'.');blob(3.6,27,2.2,'.');
 boulders([[9,2,3],[24,4,2],[25,28,3],[35,28,2],[7,14,2]]);
 underRect(36,3,46,8);underRect(40,19,45,23);
 paintWater(WATER);
 const bR=placeBridge(RIVIER,14);bR.style='steel';
 const bN=placeBridge(RIVIER,4.5);
 const roads=layRoads([
  {k:'rail',hw:.75,P:[[-.5,15.6],[10,15.2],[18,14.4],[24,14],[RIVIER.cx(14),14],[36,14],[42,13.6],[48.5,13]]},
  {k:'road',hw:.9,P:[[37,-.5],[37.4,4],[38,8.6],[37,14],[37.4,20],[40,22.6],[44,24],[48.5,25]]},
  {k:'road',hw:.75,P:[[37.6,8.4],[41,9.6],[43.6,10.4]]},
  {k:'path',hw:.55,P:[[RIVIER.cx(4.5),4.5],[bN.xr+.4,4.5],[34,4.6],[37.2,4.2]]},
  {k:'path',hw:.55,P:[[RIVIER.cx(4.5),4.5],[bN.xl-.4,4.5],[22,5],[15,6.2],[6,5.4]]},
  {k:'path',hw:.6,P:[[2,26],[8,24.6],[15,23.2],[19.5,17],[19.5,13]]},
  {k:'path',hw:.5,P:[[19.5,13],[21,14.2]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 // landhoofden: aan beide oevers, schuin tegenover elkaar
 const wx=Math.floor(bR.xl)-2,ex=Math.ceil(bR.xr)+1;
 S.tanks=[{x:wx,y:11,w:2,h:2,kind:'pier',group:'brug',destroyed:false},{x:ex,y:15,w:2,h:2,kind:'pier',group:'brug',destroyed:false}];
 for(const t of S.tanks)rect(t.x,t.y,t.x+1,t.y+1,'P');
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[39,8],[42,8],[44,7],[36,6]],'c');setT([[40,8],[43,7]],'o');setT([[41,24],[44,24]],'c');
 setT([[34,15],[34,16],[35,15]],'s');setT([[33,12],[34,12]],'s');
 fenceRect(36,2,46,8);
 hedge([[6,16.8],[15.6,16.8]]);hedge([[16.3,17],[16.6,24]]);hedge([[9.6,6.6],[9.8,12.6]]);
 const exfil=[];for(let y=25;y<=28;y++)for(let x=2;x<=5;x++){if(S.map[y][x]!=='~')S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[wx-2,14],looks:[0,PI,-PI/2]},
  {p:[ex+3,13],looks:[PI,PI/2,-PI/2]},
  {route:[[12,15],[24,14]]},
  {p:[35,18],tower:true,beamMid:PI*.95,beamSpan:.85},
  {route:[[37,2],[37,13],[38,20],[44,24]]},
  {p:[20,13],looks:[PI/2,0,PI]},
  {p:[Math.ceil(bN.xr)+2,5],looks:[PI,0,PI/2]},
  {route:[[39,9],[45,8],[45,12],[40,12]]},
  {p:[41,7],looks:[PI/2,0]},
  {route:[[33,16],[33,24],[36,26]]},
  {route:[[6,9],[8,12],[15,13],[15,8]]},
  {p:[43,23],looks:[PI/2,PI,0]},
  {route:[[21,20],[24,22],[24,17]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[bR,bN],roads,dock:[],exfil,flare:[4.8,25.4]};
}

export const MISSION={
 id:'spoorbrug',name:'Operatie Spoorbrug',time:'Schemering',
 sub:'Blaas beide landhoofden van de spoorbrug op. Lotte kijkt vooruit met de verrekijker.',
 BRIEF:`<p>Over deze stalen spoorbrug rijden elke nacht treinen met munitie naar het front. Blaas beide landhoofden op, dan ligt de lijn wekenlang stil. Het ene landhoofd staat aan onze kant, het andere aan de overkant, vlak bij de wachttoren met het zoeklicht.</p>
<p>Lotte gaat mee met haar verrekijker: daarmee kijkt ze ver over de rivier en ziet ze waar de bewakers kijken. Bram lokt bewakers weg met een steen en klimt over hekken. Jens heeft drie ladingen die hij laat knallen wanneer hij wil. Kom daarna terug naar de bosrand in het zuidwesten.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:3}},['lotte','bram','jens']),START_CAM:[8,8],
 POSTNAMES:['westelijk landhoofd','oostelijk landhoofd','spoorlijn','wachttoren','oeverweg','seinhuis','voetbrug','kamp','kamppoort','zuidoever','akkers','loods','akkerpad'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS,
 AMBIENT:{dark:'rgba(40,36,70,.34)',mini:'rgba(30,26,60,.2)',fog:0},
 OBJECTIVES:[{id:'brug',type:'destroy',text:'Blaas beide landhoofden van de spoorbrug op',doneText:'De spoorbrug is onbruikbaar!'}],
 EXFIL:{text:'Terug naar de bosrand',icon:'flare',go:'Terug naar de bosrand in het zuidwesten!',win:'De brug ligt in de rivier. Deze maand rijdt hier geen trein meer.'},
 // na beide explosies zakt het middendeel in de rivier
 onGroupDone:{brug:()=>{for(const b of S.LAY.bridges)if(b.style==='steel'){b.broken=true;const mx=Math.floor((b.xl+b.xr)/2);for(let y=13;y<=14;y++)for(let x=mx-1;x<=mx;x++)if(S.map[y][x]==='B')S.map[y][x]='~';}}},
 buildMap,
};
