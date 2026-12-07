// Missie 10 (zwaar): Operatie Havenlicht — konvooiroutes stelen en de olieterminal opblazen in een grote haven
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=68,H=46;
const STARTS=[[3,4],[2,5],[4,5],[3,6],[5,4],[5,6]];
const BEKKEN={kind:'hriver',cy:x=>39.4+.5*Math.sin(x*.09),hw:x=>3.1+.3*Math.sin(x*.21)};
const DOK={kind:'river',cx:y=>33.5+.3*Math.sin(y*.3),hw:()=>2.1,y0:15.5,y1:40};
const WATER=[BEKKEN,DOK];
const BUILDINGS=[
 {x0:23,y0:8,x1:28,y1:11,roof:'tiles',ridge:'h',chimney:true,antenna:true,door:{x:25.5,y:12,s:'s'}},
 {x0:40,y0:6,x1:46,y1:9,roof:'tiles',ridge:'h',chimney:true,door:{x:43,y:10,s:'s'}},
 {x0:6,y0:24,x1:13,y1:28,roof:'metal',ridge:'h',vents:true,door:{x:9.5,y:29,s:'s'}},
 {x0:16,y0:24,x1:23,y1:28,roof:'metal',ridge:'h',vents:true,door:{x:19.5,y:29,s:'s'}},
 {x0:25,y0:17,x1:29,y1:20,roof:'metal',ridge:'v',door:{x:27,y:21,s:'s'}},
 {x0:40,y0:14,x1:43,y1:17,roof:'wood',ridge:'h',door:{x:41.5,y:18,s:'s'}},
 {x0:12,y0:9,x1:16,y1:12,roof:'tiles',ridge:'v',chimney:true,door:{x:14,y:13,s:'s'}},
 {x0:58,y0:8,x1:62,y1:11,roof:'tiles',ridge:'h',door:{x:60,y:12,s:'s'}},
];
const LAMPS=[
 {x:5,y:33.4,r:2.6},{x:12,y:33.4,r:2.6},{x:19,y:33.4,r:2.6},{x:26,y:33.4,r:2.6},
 {x:38.6,y:33.4,r:2.6},{x:58,y:33.4,r:2.6},
 {x:46,y:22,r:2.8,grid:'olie'},{x:52,y:22,r:2.8,grid:'olie'},{x:46,y:29.2,r:2.8,grid:'olie'},{x:52,y:29.2,r:2.8,grid:'olie'},{x:57.6,y:25.6,r:2.4,grid:'olie'},
 {x:25.5,y:12.6,r:2.4},{x:43,y:10.6,r:2.4},{x:9.5,y:29.6,r:2.2},{x:19.5,y:29.6,r:2.2},{x:27,y:21.6,r:2},{x:30.6,y:20,r:2.2},{x:36.6,y:20,r:2.2},
];
const PROPS={mgs:[{x:38,y:18,a:3.14}],boats:[{x:32,y:16,face:Math.PI/2}],racks:[{x:43,y:18}],
 cranes:[{x:8,y:34,a:PI/2,len:2.8},{x:22,y:34,a:PI/2+.2,len:2.6},{x:39,y:34,a:PI/2-.15,len:2.6}],
 moored:[{x:14.5,y:37.2,len:3.4,a:.04,col:'#3e4b52'},{x:29,y:37.4,len:3,a:-.06,col:'#4d3a2a'},{x:47,y:37.4,len:4,a:.03,col:'#3a4248'},{x:33.6,y:24,len:3,a:PI/2,col:'#5b4632'}],
 trucks:[{x:30,y:14},{x:37,y:22}],gens:[{x:45,y:26,grid:'olie'}],gates:[{x:43.6,y:19.6}],
};
const YARDS=[{rect:[0,30.5,68,35.4],kind:'concrete'},{rect:[43.5,20.5,58.5,30.5],kind:'concrete'},{ell:[25.6,13,4.2,2]},{ell:[43,11,4.4,2.4]},{rect:[4.5,22.5,25,30.5]},{ell:[60,12.6,3.6,2]}];

function buildMap(){
 newMap();
 vegetate(1010,(x,y)=>{if(y<=8&&x<=8)return .3;if(x>=63&&y<=20)return .3;if(y>=43)return .25;if(y<=1)return .15;if(y>16&&y<36)return -1;return -.4;});
 blob(3.2,4.6,2.6,'.');
 boulders([[36,2,3],[3,16,2],[66,28,2]]);
 underRect(4,22,25,31);underRect(43,20,59,31);
 paintWater(WATER);
 const bD=placeBridge(DOK,19.5),bD2=placeBridge(DOK,31.5);bD2.style='steel';
 const roads=layRoads([
  {k:'road',hw:1,P:[[-.5,32.6],[20,32.6],[DOK.cx(31.5)-2.6,32.4],[DOK.cx(31.5),31.5],[DOK.cx(31.5)+2.6,32.4],[50,32.6],[68.5,32.6]]},
  {k:'road',hw:.9,P:[[-.5,14.6],[10,14],[20,13.6],[25.6,13],[30,14.8],[DOK.cx(19.5),19.5],[38,19.6],[43.6,19.8],[50,19.4],[60,13],[68.5,12.6]]},
  {k:'road',hw:.8,P:[[20,13.6],[20,22],[20.4,32]]},
  {k:'road',hw:.8,P:[[43,10.6],[43.6,19.6]]},
  {k:'road',hw:.75,P:[[43.6,19.8],[44,25],[48,30.6],[50,32.4]]},
  {k:'path',hw:.5,P:[[3,5.6],[6,9],[8,13.6]]},
  {k:'path',hw:.5,P:[[14,13],[14,14]]},
  {k:'path',hw:.5,P:[[60,12.4],[62,20],[63,30.5]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 // olieterminal met hek
 fenceRect(43,20,59,31);
 S.tanks=[{x:46,y:23},{x:50,y:23},{x:54,y:23},{x:50,y:27},{x:54,y:27}].map((t,i)=>({...t,w:2,h:2,kind:'tank',group:'olie',destroyed:false}));
 for(const t of S.tanks)rect(t.x,t.y,t.x+1,t.y+1,'F');
 for(const g of PROPS.gens)S.map[g.y][g.x]='G';
 for(const cr of PROPS.cranes)rect(cr.x,cr.y,cr.x+1,cr.y+1,'K');
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[4,31],[5,31],[14,31],[15,31],[24,30],[25,30],[29,31],[40,31],[41,31],[57,31]],'c');setT([[16,30],[27,31],[42,30],[48,21],[57,29]],'o');
 setT([[31,22],[31,23],[36,25],[36,26]],'s');
 hedge([[30,4],[38,4.4]],.6);hedge([[48,3],[48.4,10]],.6);
 // steiger met de boot in het oosten
 const dock=[];for(let y=34;y<=37;y++)for(let x=62;x<=63;x++){S.map[y][x]='E';dock.push([x,y]);}
 S.GD=[
  {p:[25,13],looks:[PI/2,PI,0]},
  {p:[22,10],looks:[PI,PI/2,-PI/2]},
  {route:[[18,6],[30,6],[30,12]]},
  {route:[[2,31],[30,31]]},
  {route:[[38,31],[50,31]]},
  {p:[DOK.cx(31.5)-3|0,33],looks:[0,PI,-PI/2]},
  {p:[DOK.cx(31.5)+3|0,33],looks:[PI,0,-PI/2]},
  {p:[30,19],looks:[0,PI,PI/2]},
  {p:[37,20],looks:[PI,0,-PI/2]},
  {p:[42,19],looks:[0,PI/2,-PI/2]},
  {p:[44,21],tower:true,beamMid:PI*.8,beamSpan:.9},
  {p:[58,30],tower:true,beamMid:PI*1.2,beamSpan:.8},
  {route:[[44,22],[58,22],[58,29],[44,29]]},
  {p:[52,26],looks:[0,PI,PI/2,-PI/2]},
  {p:[43,11],looks:[PI/2,PI,0]},
  {route:[[36,9],[50,9],[50,14]]},
  {route:[[5,22],[24,22],[24,29],[5,29]]},
  {p:[14,29],looks:[PI/2,0,PI]},
  {route:[[20,15],[20,29]]},
  {p:[9,14],looks:[0,PI,-PI/2]},
  {p:[27,22],looks:[PI/2,0]},
  {p:[60,13],looks:[PI/2,PI,0]},
  {route:[[61,16],[62,28]]},
  {p:[60,30],looks:[-PI/2,PI]},
  {route:[[30,23],[30,29]]},
  {route:[[37,23],[37,29]]},
  {p:[14,8],looks:[-PI/2,PI,0]},
  {p:[8,33],tower:true,beamMid:-PI/2,beamSpan:.9},
  {dog:true,route:[[46,29],[57,29]]},
  {dog:true,route:[[6,30],[24,30]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[bD,bD2],roads,dock,exfil:dock,boat:{x:64.8*T,y:38}};
}

export const MISSION={
 id:'havenlicht',name:'Operatie Havenlicht',time:'Nacht',hard:true,W,H,
 sub:'Steel de konvooiroutes en blaas de olieterminal op in een grote haven. Vijf man.',
 BRIEF:`<p>Vanuit deze haven vertrekken de bevoorradingskonvooien. In het havenkantoor liggen de routes van de komende maand. Steel ze, en blaas daarna alle vijf de olietanks van de terminal aan de oostkant op. Een boot wacht aan de steiger helemaal in het oosten.</p>
<p>De kade is fel verlicht en er staan drie zoeklichttorens. De terminal heeft een eigen aggregaat. Lotte dekt van ver, Bram doet het stille werk en Jens heeft vier ladingen. Sanne zwemt of vaart met de rubberboot door het dok, en Ruben neemt een van de vrachtwagens of legt het licht plat via het aggregaat. Eén goed geplaatste bom kan meerdere tanks tegelijk raken.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:4}},['bram','lotte','jens','sanne','ruben']),START_CAM:[8,8],
 POSTNAMES:['havenkantoor','kantoorhoek','stadsrand','westkade','oostkade','dokbrug west','dokbrug oost','ophaalbrug west','ophaalbrug oost','terminalpoort','toren terminal','toren steiger','terminal','tussen de tanks','barak','noordweg','pakhuizen','pakhuisdeur','pakhuisstraat','westweg','loods','oostwacht','oostpad','steiger','dokkade west','dokkade oost','stadshuis','kadetoren'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,GUARD_FAR:7.5,RADIO:35,
 NOISE:[{x:47,y:36.4,r:3.6},{x:9,y:35,r:2.6}],
 AMBIENT:{dark:'rgba(6,12,32,.62)',mini:'rgba(10,16,38,.3)',fog:0,crickets:false},
 OBJECTIVES:[
  {id:'routes',type:'pickup',at:[25.5,12.6],item:'konvooiroutes',icon:'docs',text:'Steel de konvooiroutes uit het havenkantoor',doneText:'Konvooiroutes buitgemaakt!'},
  {id:'olie',type:'destroy',text:'Blaas alle vijf de olietanks op',doneText:'De olieterminal staat in lichterlaaie!'},
 ],
 EXFIL:{text:'Naar de boot aan de oostelijke steiger',icon:'boat',go:'Naar de boot aan de oostelijke steiger!',win:'De haven brandt en de routes zijn binnen. De konvooien varen voorlopig niet.'},
 buildMap,
};
