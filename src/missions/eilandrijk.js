// Missie 14: Operatie Eilandrijk — eilanden, duinen en zee: codeboek uit de bunker, twee kustkanonnen opblazen
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,causeway,clearGuardPaths,fenceRect,layRoads,newMap,paintWater,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=56,H=38;
const STARTS=[[4,31],[3,32],[5,32],[4,33]];
const ISL=[{x:6,y:31,rx:5.5,ry:4.5,s:1},{x:25,y:18,rx:12,ry:8.5,s:2},{x:46,y:9,rx:7.5,ry:5.5,s:3},{x:47,y:30,rx:6,ry:4.5,s:4}];
const WATER=[{kind:'sea',islands:ISL}];
const BUILDINGS=[
 {x0:19,y0:15,x1:22,y1:17,roof:'flat',ridge:'h',door:{x:20.5,y:18,s:'s'}},
 {x0:28,y0:20,x1:30,y1:22,roof:'tiles',ridge:'h',chimney:true,door:{x:29,y:23,s:'s'}},
 {x0:31,y0:15,x1:33,y1:16,roof:'tiles',ridge:'h',chimney:true,door:{x:32,y:17,s:'s'}},
 {x0:49,y0:6,x1:51,y1:7,roof:'flat',ridge:'h',door:{x:50,y:8,s:'s'}},
 {x0:44,y0:28,x1:46,y1:29,roof:'wood',ridge:'h',door:{x:45,y:30,s:'s'}},
];
const LAMPS=[{x:20.5,y:18.6,r:2.4},{x:29,y:23.6,r:2.2},{x:32,y:17.6,r:2},{x:50,y:8.6,r:2.4},{x:45.5,y:11,r:2.6},{x:45,y:30.6,r:2}];
const PROPS={boats:[{x:12,y:31,face:0},{x:24,y:28,face:0}],moored:[{x:41,y:31.6,len:3,a:.1,col:'#4d3a2a'}],gates:[]};
const YARDS=[{ell:[20.6,18.8,4,1.8]},{rect:[42.5,5.5,52.5,12.5],kind:'concrete'},{ell:[29,23.6,3,1.6]},{ell:[45,30.8,3,1.4]}];

function buildMap(){
 newMap();
 vegetate(1414,(x,y)=>{if(x>=42&&x<=53&&y>=5&&y<=13)return -1;return -.22;},.74,.58);
 paintWater(WATER);
 blob(4,32,2.4,'.');
 const dam=causeway(36,41,12.5);
 const roads=layRoads([
  {k:'path',hw:.6,P:[[16,22],[20.5,18.6],[25,16],[29,14],[34,12.6],[36,12.5]]},
  {k:'path',hw:.6,P:[[25,16],[29,23.4]]},
  {k:'path',hw:.6,P:[[29,14],[32,17]]},
  {k:'path',hw:.55,P:[[25,16],[25,11.6]]},
  {k:'road',hw:.75,P:[[41,12.5],[45,11],[50,8.4]]},
  {k:'path',hw:.5,P:[[42,31],[45,30.4],[48,30.4]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 // twee kustkanonnen op het noordoostelijke eiland
 S.tanks=[{x:43,y:6,w:2,h:2,kind:'gun',a:-PI*.6,group:'kanonnen',destroyed:false},{x:47,y:10,w:2,h:2,kind:'gun',a:-PI*.15,group:'kanonnen',destroyed:false}];
 for(const t of S.tanks)rect(t.x,t.y,t.x+1,t.y+1,'P');
 setT([[52,10],[52,11],[42,9]],'c');setT([[48,7],[46,7]],'o');setT([[22,14],[23,14]],'o');setT([[19,19]],'c');
 // ophaalpunt op het zuidoostelijke eilandje, met een boot
 const exfil=[],dock=[];for(let y=31;y<=32;y++)for(let x=48;x<=50;x++){if(S.map[y][x]!=='~'){S.map[y][x]='.';exfil.push([x,y]);}}
 S.GD=[
  {p:[25,10],tower:true,beamMid:-PI/2,beamSpan:1.5},
  {p:[21,19],looks:[PI/2,PI]},
  {route:[[18,21],[24,16],[29,14]]},
  {p:[30,24],looks:[PI/2,0]},
  {route:[[33,18],[33,13],[35,12]]},
  {p:[35,13],looks:[0,PI]},
  {p:[44,13],looks:[PI,PI/2]},
  {route:[[43,9],[50,9],[50,12],[43,12]]},
  {p:[45,5],looks:[-PI/2,PI]},
  {p:[51,9],looks:[0,PI/2]},
  {dog:true,route:[[44,11],[49,11]]},
  {route:[[18,24],[24,24]]},
  {p:[14,17],looks:[PI,PI/2]},
  {route:[[43,30],[47,28]]},
  {p:[29,12],looks:[-PI/2,0]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[dam],roads,dock,exfil,boat:{x:52.8*T,y:31.6}};
}

export const MISSION={
 id:'eilandrijk',name:'Operatie Eilandrijk',time:'Nacht',group:'Nieuwe terreinen',BIOME:'coast',W,H,
 sub:'Eilanden, duinen en zee: steel het codeboek en blaas twee kustkanonnen op.',
 BRIEF:`<p>Een eilandengroep voor de kust: duinen, een vuurtoren en een batterij kustkanonnen die elk schip onder vuur neemt. Steel het codeboek uit de bunker op het grote eiland en blaas beide kanonnen op het noordoostelijke eiland op. Een boot wacht bij het eilandje in het zuidoosten.</p>
<p>Alleen <b>Sanne</b> kan varen. Er liggen twee rubberboten, elk met plaats voor drie anderen. Tussen het grote eiland en de batterij ligt een houten dam. Het licht van de vuurtoren strijkt over het water, en in de duinen kun je je goed verstoppen in het helmgras. Bram, Lotte en Jens gaan mee. Jens heeft drie ladingen.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:3}},['sanne','bram','lotte','jens']),START_CAM:[8,28],
 POSTNAMES:['vuurtoren','bunker','duinpad','dorp','dorpsweg','dam west','dam oost','batterij','kanon noord','kanon oost','strand','westduinen','batterijweg','duintop'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,GUARD_FAR:7,GRASS:[[10,28,2.6],[14,20,3],[33,22,2.6],[22,24,2.4],[46,32,1.8],[17,12,2.6],[38,18,2]],
 AMBIENT:{dark:'rgba(8,16,40,.6)',mini:'rgba(10,18,40,.3)',fog:0,crickets:false},
 OBJECTIVES:[
  {id:'codeboek',type:'pickup',at:[20.5,18.7],item:'codeboek',icon:'cipher',text:'Steel het codeboek uit de bunker op het grote eiland',doneText:'Codeboek buitgemaakt!'},
  {id:'kanonnen',type:'destroy',text:'Blaas beide kustkanonnen op',doneText:'De batterij zwijgt!'},
 ],
 EXFIL:{text:'Naar de boot bij het zuidoostelijke eilandje',icon:'boat',go:'Naar de boot bij het zuidoostelijke eilandje!',win:'De kanonnen zwijgen en het codeboek is binnen. De zee is weer vrij.'},
 buildMap,
};
