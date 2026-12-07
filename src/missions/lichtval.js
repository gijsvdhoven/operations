// Missie 6: Operatie Lichtval — twee vliegtuigen vernietigen op een fel verlicht vliegveld, met Ruben als monteur
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const STARTS=[[5,29],[4,30],[6,30],[5,31]];
const WATER=[{kind:'pond',x:44.5,y:29,r:1.4,s:.3}];
const BUILDINGS=[
 {x0:26,y0:3,x1:31,y1:6,roof:'arch',ridge:'h'},
 {x0:34,y0:3,x1:39,y1:6,roof:'arch',ridge:'h'},
 {x0:18,y0:9,x1:20,y1:11,roof:'metal',ridge:'v',antenna:true,door:{x:19,y:12,s:'s'}},
 {x0:9,y0:4,x1:14,y1:6,roof:'wood',ridge:'h',door:{x:11.5,y:7,s:'s'}},
 {x0:9,y0:9,x1:12,y1:10,roof:'wood',ridge:'h',door:{x:10.5,y:11,s:'s'}},
];
// Schijnwerpers op het platform hangen aan het aggregaat ('veld'); de rest brandt los.
const LAMPS=[
 {x:27,y:9.4,r:3,grid:'veld'},{x:33,y:9.4,r:3,grid:'veld'},{x:39,y:9.4,r:3,grid:'veld'},
 {x:27,y:16.6,r:3,grid:'veld'},{x:33,y:16.6,r:3,grid:'veld'},{x:39,y:16.6,r:3,grid:'veld'},
 {x:19,y:12.6,r:2.4},{x:11.5,y:7.6,r:2.2},{x:22.4,y:26.6,r:2.4},{x:29,y:7.4,r:2,grid:'veld'},{x:37,y:7.4,r:2,grid:'veld'},
];
const PROPS={mgs:[{x:18,y:14,a:-1.6}],trucks:[{x:15,y:14}],gates:[{x:22.8,y:27.4}],gens:[{x:23,y:15,grid:'veld'}]};
const YARDS=[
 {rect:[5,19.5,45,23.5],kind:'concrete',marks:'runway'},
 {rect:[24.5,7.5,42,18.5],kind:'concrete'},
 {rect:[25,2.5,40.5,7.5],kind:'concrete'},
 {ell:[12,8,4.6,3.2]},{ell:[19.2,12.8,3,1.8]},
];
const FIELDS=[{rect:[30,25.6,40,30.6],crop:'wheat',dir:'h'}];

function buildMap(){
 newMap();
 vegetate(6603,(x,y)=>{if(y>=27&&x<22)return .26;if(x<4||x>45)return .3;if(y<2)return .25;if(y>=27)return .06;return -.9;});
 blob(5,29,2.4,'.');blob(44,4,2.2,'.');
 boulders([[2,16,2],[46,16,2],[14,30,3]]);
 underRect(8,3,16,12);
 paintWater(WATER);
 const roads=layRoads([
  {k:'road',hw:.9,P:[[22.8,32.5],[22.8,27],[22.6,24],[22.6,19.6]]},
  {k:'road',hw:.8,P:[[22.6,19.4],[22.6,14.6],[21,12.6],[16,11.6],[12,8.2]]},
  {k:'road',hw:.75,P:[[22.6,13.4],[24.6,13]]},
  {k:'path',hw:.5,P:[[5,28.4],[10,27.6],[16,28.4],[21.6,28.6]]},
  {k:'path',hw:.5,P:[[6.4,28],[3.4,23],[3,14],[4.4,6],[6,2.6]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(7,2,46,26);
 // twee jagers op het platform
 S.tanks=[{x:28,y:11,w:3,h:3,kind:'plane',a:-PI/2,group:'vliegtuigen',destroyed:false},{x:35,y:11,w:3,h:3,kind:'plane',a:-PI/2,group:'vliegtuigen',destroyed:false}];
 for(const t of S.tanks){for(let k=0;k<3;k++){S.map[t.y+k][t.x+1]='v';S.map[t.y+1][t.x+k]='v';}}
 for(const g of PROPS.gens)S.map[g.y][g.x]='G';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[41,8],[41,9],[25,9]],'o');setT([[41,14],[41,15],[25,16],[32,4],[33,4]],'c');setT([[13,14],[13,15]],'s');
 setT([[31,21],[32,21],[34,21]],'.');
 hedge([[7.5,13.6],[7.6,18]],.5);hedge([[16,24.4],[21,24.6]],.5);
 // ophaalpunt: het bos in het noordwesten, buiten het hek
 const exfil=[];for(let y=1;y<=4;y++)for(let x=2;x<=5;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[22,27],looks:[PI/2,PI,-PI/2]},
  {p:[24,24],tower:true,beamMid:PI*.7,beamSpan:.9},
  {p:[44,18],tower:true,beamMid:PI*1.05,beamSpan:.8},
  {route:[[26,8],[41,8],[41,17],[26,17]]},
  {p:[32,14],looks:[0,PI,PI/2,-PI/2]},
  {p:[19,13],looks:[PI/2,0,PI]},
  {route:[[9,21],[44,21]]},
  {route:[[10,12],[16,12],[16,15],[10,15]]},
  {p:[12,8],looks:[PI/2,-PI/2]},
  {p:[24,15],looks:[PI,PI/2,0]},
  {route:[[42,3],[42,7]]},
  {route:[[8,24],[20,24],[20,18],[8,18]]},
  {p:[33,7],looks:[PI/2,PI,0]},
  {route:[[16,3],[24,3],[24,8]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[],roads,dock:[],exfil,flare:[4.4,1.4]};
}

export const MISSION={
 id:'lichtval',name:'Operatie Lichtval',time:'Nacht',
 sub:'Vernietig twee jagers op een fel verlicht vliegveld. Ruben legt het licht plat.',
 BRIEF:`<p>Op dit vliegveld staan twee jagers klaar voor een aanval bij zonsopgang. Het platform baadt in het licht van schijnwerpers, en op twee wachttorens draaien zoeklichten. Zonder het licht uit te schakelen kom je er niet ongezien bij.</p>
<p>Daarom gaat <b>Ruben</b> mee, chauffeur en monteur. Hij kan lampen en zoeklichten saboteren, en het aggregaat naast de verkeerstoren voedt alle schijnwerpers op het platform tegelijk. Wees wel snel: als het licht uitvalt, komt er iemand kijken. Jens heeft drie ladingen en drie struikeldraden en Bram gaat mee met mes en pistool. Ontsnap daarna via het bos in het noordwesten.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:3}},['ruben','lotte','jens','bram']),START_CAM:[10,26],
 POSTNAMES:['hoofdpoort','toren zuid','toren oost','platform','tussen de jagers','verkeerstoren','startbaan','loodsen','barak','aggregaat','hangar oost','westveld','hangars','noordhek'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS,
 AMBIENT:{dark:'rgba(6,10,30,.66)',mini:'rgba(10,14,36,.32)',fog:0},
 OBJECTIVES:[{id:'vliegtuigen',type:'destroy',text:'Vernietig beide jagers op het platform',doneText:'Beide jagers staan in brand!'}],
 EXFIL:{text:'Naar het bos in het noordwesten',icon:'flare',go:'Naar het bos in het noordwesten!',win:'Twee wrakken op het platform. De aanval van morgen gaat niet door.'},
 buildMap,
};
