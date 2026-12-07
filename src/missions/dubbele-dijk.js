// Missie 8 (zwaar): Operatie Dubbele Dijk — sluisdeuren opblazen en dijkkaarten stelen in een grote polder
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,placeVBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=68,H=46;
const STARTS=[[3,41],[2,42],[4,42],[3,43],[4,40]];
const VAART={kind:'river',cx:y=>40+1.2*Math.sin(y*.11+.6)+.3*Math.sin(y*.37),hw:()=>1.7};
const WETERING={kind:'hriver',cy:x=>31+1.4*Math.sin(x*.12)+.3*Math.sin(x*.41),hw:()=>.85,x0:-1,x1:39.5};
const WATER=[VAART,WETERING,{kind:'pond',x:57,y:39,r:2,s:1.2},{kind:'pond',x:9,y:12,r:1.6,s:.4}];
const BUILDINGS=[
 {x0:14,y0:21,x1:18,y1:24,roof:'tiles',ridge:'h',chimney:true,door:{x:16,y:25,s:'s'}},
 {x0:20,y0:20,x1:23,y1:22,roof:'wood',ridge:'v'},
 {x0:33,y0:33,x1:36,y1:36,roof:'tiles',ridge:'v',chimney:true,antenna:true,door:{x:34.5,y:37,s:'s'}},
 {x0:47,y0:8,x1:51,y1:11,roof:'tiles',ridge:'h',chimney:true,door:{x:49,y:12,s:'s'}},
 {x0:54,y0:14,x1:60,y1:17,roof:'metal',ridge:'h',vents:true,door:{x:57,y:18,s:'s'}},
 {x0:54,y0:21,x1:60,y1:24,roof:'metal',ridge:'h',vents:true,door:{x:57,y:25,s:'s'}},
 {x0:47,y0:27,x1:50,y1:29,roof:'wood',ridge:'h',door:{x:48.5,y:30,s:'s'}},
 {x0:62,y0:30,x1:65,y1:33,roof:'tiles',ridge:'v',door:{x:62,y:31.5,s:'w'}},
];
const LAMPS=[{x:49,y:12.6,r:2.4},{x:57,y:18.6,r:2.4},{x:57,y:25.6,r:2.4},{x:44,y:21,r:2.6},{x:44,y:28.6,r:2.6},{x:35.6,y:26,r:2.4},{x:34.5,y:37.6,r:2.2},{x:44,y:8.6,r:2.4},{x:16,y:25.6,r:2.2}];
const PROPS={boats:[{x:5,y:32,face:0}],racks:[{x:50,y:30}],trucks:[{x:52,y:19},{x:61,y:26}],gates:[{x:52.6,y:19.8}]};
const YARDS=[{ell:[49,13,4.6,2.4]},{rect:[52.5,12.5,62.5,26.5]},{ell:[17,25.6,4.4,2.4]},{ell:[34.6,37.8,3.6,2]},{ell:[63,34,3.4,2.4]}];
const FIELDS=[
 {rect:[4,4,16,9.6],crop:'wheat',dir:'h'},{rect:[18,4,30,9.6],crop:'green',dir:'v'},
 {rect:[4,15,12,27],crop:'plough',dir:'v'},{rect:[24,12,33,18],crop:'wheat',dir:'h'},
 {rect:[6,34,18,40],crop:'green',dir:'h'},{rect:[20,36,30,43],crop:'wheat',dir:'v'},
 {rect:[46,36,53,43],crop:'plough',dir:'h'},
];

// dijkpaden langs de vaart, op vaste afstand van het water
const dike=off=>{const P=[];for(let y=-.5;y<=H+.5;y+=2)P.push([VAART.cx(y)+off,y]);return P;};
const dx=(y,off)=>Math.round(VAART.cx(y+.5)+off-.5);

function buildMap(){
 newMap();
 vegetate(8801,(x,y)=>{const vc=VAART.cx(y+.5);
  if(x>=63&&y<=12)return .3;if(y>=43)return .15;if(x<=2)return .2;
  if(x>vc+2&&x<vc+5&&y>30)return .05;if(y<=2)return .1;return -.55;});
 blob(3,42,2.6,'.');blob(64,4,2.6,'.');
 boulders([[30,2,3],[60,44,3],[2,30,2],[44,44,2]]);
 underRect(52,12,63,27);underRect(46,26,51,31);
 paintWater(WATER);
 // drie oversteken over de vaart: een verkeersbrug en de sluis met twee loopbruggen
 const wA=placeVBridge(WETERING,9.5),wB=placeVBridge(WETERING,27.5);
 const bN=placeBridge(VAART,8.5),bS1=placeBridge(VAART,21.5),bS2=placeBridge(VAART,27.5);bS1.style=bS2.style='steel';
 const roads=layRoads([
  {k:'road',hw:.95,P:[[-.5,8.4],[12,8.8],[26,8.6],[VAART.cx(8.5),8.5],[bN.xr+.3,8.5],[47,9],[52,12],[52.6,20],[52.4,30],[54,38],[56,46.5]]},
  {k:'road',hw:.8,P:[[52.6,20],[57,19.6],[62,20],[68.5,19.6]]},
  {k:'path',hw:.6,P:dike(-3.3)},
  {k:'path',hw:.6,P:dike(3.3)},
  {k:'path',hw:.55,P:[[9.5,25.4],[9.5,WETERING.cy(9.5)],[9.5,36],[8,38.6]]},
  {k:'path',hw:.55,P:[[27.5,26],[27.5,WETERING.cy(27.5)],[27.6,36],[29,42]]},
  {k:'path',hw:.55,P:[[VAART.cx(21.5),21.5],[bS1.xl-.3,21.5],[37.4,21.5]]},
  {k:'path',hw:.55,P:[[VAART.cx(21.5),21.5],[bS1.xr+.3,21.5],[44.2,21.5]]},
  {k:'path',hw:.55,P:[[VAART.cx(27.5),27.5],[bS2.xl-.3,27.5],[37.4,27.5]]},
  {k:'path',hw:.55,P:[[VAART.cx(27.5),27.5],[bS2.xr+.3,27.5],[44.6,27.5]]},
  {k:'path',hw:.55,P:[[3,40.5],[8,33],[14,28],[16,25.4]]},
  {k:'path',hw:.55,P:[[16,25.4],[24,25],[31,26],[37.4,26.6]]},
  {k:'path',hw:.5,P:[[34.5,37.4],[37,36.2]]},
  {k:'path',hw:.5,P:[[45,30],[48.5,30.4]]},
  {k:'path',hw:.5,P:[[52.4,30],[58,32],[62,31.6]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(52,12,63,27);
 // sluisdeuren: in het water, aan de buitenkant van beide loopbruggen
 const gx=Math.floor(VAART.cx(22))-1,gx2=Math.floor(VAART.cx(27))-1;
 S.tanks=[{x:gx,y:19,w:2,h:1,kind:'pier',group:'sluis',destroyed:false},{x:gx2,y:29,w:2,h:1,kind:'pier',group:'sluis',destroyed:false}];
 for(const t of S.tanks)rect(t.x,t.y,t.x+t.w-1,t.y,'P');
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[55,13],[56,13],[61,18],[61,19],[59,25],[60,25]],'c');setT([[54,19],[62,24],[48,13]],'o');setT([[21,24],[22,24],[13,20]],'h');
 setT([[45,20],[45,23],[45,26],[45,29]],'s');setT([[36,20],[36,29]],'s');
 hedge([[3,13],[16,13.4]],.6);hedge([[17.4,4],[17.6,12]],.6);hedge([[19,30],[31,28.6]],.6);hedge([[46,34],[55,34.4]],.6);hedge([[25,33],[25.4,43]],.6);hedge([[2,33],[12,32.8]],.55);
 const exfil=[];for(let y=2;y<=5;y++)for(let x=62;x<=65;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[Math.floor(bN.xl)-2,9],looks:[0,PI,PI/2]},
  {p:[Math.ceil(bN.xr)+3,9],looks:[0,PI/2]},
  {p:[46,24],tower:true,beamMid:PI,beamSpan:.9},
  {p:[dx(23,-2.2),23],looks:[0,-PI/2,PI/2]},
  {p:[dx(30,2.4),30],looks:[PI,PI/2,-PI/2]},
  {route:[[dx(12,-3.3),12],[dx(36,-3.3),36]]},
  {route:[[dx(36,3.3),36],[dx(12,3.3),12]]},
  {route:[[53,13],[62,13],[62,26],[53,26]]},
  {p:[57,19],looks:[PI/2,-PI/2,0]},
  {p:[52,21],looks:[PI,PI/2,-PI/2]},
  {route:[[46,13],[52,13],[52,7],[46,7]]},
  {route:[[15,26],[23,26],[23,19],[15,19]]},
  {p:[19,8],looks:[PI/2,-PI/2,0]},
  {route:[[5,11],[30,11]]},
  {p:[35,38],looks:[PI/2,PI,0]},
  {route:[[29,34],[29,40],[33,40]]},
  {route:[[50,32],[60,36],[60,42],[50,42]]},
  {p:[62,34],looks:[PI,PI/2]},
  {p:[30,24],tower:true,beamMid:PI*.85,beamSpan:.8},
  {route:[[8,36],[20,36],[20,41]]},
  {route:[[58,3],[58,9],[64,9]]},
  {p:[53,32],looks:[-PI/2,PI,0]},
  {route:[[46,16],[50,16],[50,24],[46,24]]},
  {dog:true,route:[[54,20],[61,21]]},
  {dog:true,route:[[dx(14,-4.5),14],[dx(32,-4.5),32]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[bN,bS1,bS2,wA,wB],roads,dock:[],exfil,flare:[64.6,2.4]};
}

export const MISSION={
 id:'dubbele-dijk',name:'Operatie Dubbele Dijk',time:'Schemering',hard:true,W,H,
 sub:'Blaas beide sluisdeuren op en steel de dijkkaarten. Grote polder, vier man.',
 BRIEF:`<p>De vijand heeft de sluis in de vaart in handen. Met de dijkkaarten uit het dijkhuis kunnen ze de hele polder onder water zetten zodra wij oprukken. Blaas beide sluisdeuren op, dan loopt de polder nu leeg en is het water geen wapen meer. Steel ook de kaarten uit het dijkhuis aan de overkant.</p>
<p>Het gebied is groot. Langs de vaart lopen patrouilles op beide dijken, en twee zoeklichttorens houden de sluis in de gaten. Lotte verkent met de verrekijker en dekt van ver, Bram doet het stille werk en Jens heeft drie ladingen. Sanne kan door de vaart zwemmen naar de sluisdeuren, en op de wetering ligt een rubberboot. Ontsnap via het bos in het noordoosten.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:3}},['bram','lotte','jens','sanne']),START_CAM:[8,38],
 POSTNAMES:['brug west','brug oost','sluistoren','sluis west','sluis oost','westdijk','oostdijk','depot','depotplein','depotpoort','dijkhuis','boerderij','akkerweg','polderweg','gemaal','wetering','zuidakkers','zuidhoeve','poldertoren','westpolder','noordbos','kruispunt','loods'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS,GUARD_FAR:7.5,RADIO:40,
 NOISE:[{x:34.5,y:35,r:4}],
 AMBIENT:{dark:'rgba(40,36,70,.36)',mini:'rgba(30,26,60,.2)',fog:0},
 OBJECTIVES:[
  {id:'kaarten',type:'pickup',at:[49,12.6],item:'dijkkaarten',icon:'docs',text:'Steel de dijkkaarten uit het dijkhuis',doneText:'Dijkkaarten buitgemaakt!'},
  {id:'sluis',type:'destroy',text:'Blaas beide sluisdeuren op',doneText:'De sluis is kapot, de polder loopt leeg!'},
 ],
 EXFIL:{text:'Naar het bos in het noordoosten',icon:'flare',go:'Naar het bos in het noordoosten!',win:'De sluis ligt open en de kaarten zijn binnen. De polder blijft droog voor de opmars.'},
 buildMap,
};
