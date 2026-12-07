// Missie 5: Operatie Stoorzender — codemachine uit een kasteel stelen en de zendmast opblazen, met Mira op de radio
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const STARTS=[[3,28],[2,29],[4,29]];
const WATER=[{kind:'pond',x:15.5,y:19.5,r:2.2,s:.6},{kind:'pond',x:40,y:26,r:1.5,s:2.1}];
const BUILDINGS=[
 {x0:20,y0:7,x1:29,y1:11,roof:'slate',ridge:'h',turrets:true,chimney:true,door:{x:24.5,y:12,s:'s'},doors:[{x:20,y:9.5,s:'w'}]},
 {x0:12,y0:6,x1:15,y1:8,roof:'wood',ridge:'h',door:{x:13.5,y:9,s:'s'}},
 {x0:33,y0:16,x1:35,y1:18,roof:'tiles',ridge:'v',door:{x:33,y:17.5,s:'w'}},
 {x0:22,y0:26,x1:23,y1:27,roof:'tiles',ridge:'h',door:{x:22,y:26.5,s:'w'}},
 {x0:39,y0:4,x1:41,y1:5,roof:'metal',ridge:'h',antenna:true,door:{x:40,y:6,s:'s'}},
];
const LAMPS=[
 {x:24.5,y:12.6,r:2.6},{x:19.4,y:9.6,r:2.2},
 {x:23.2,y:16,r:2},{x:25.8,y:20,r:2},{x:23.2,y:24,r:2},
 {x:21.6,y:27.6,r:2.2},{x:33,y:18.6,r:2},{x:40,y:6.6,r:2.2},{x:13.5,y:9.4,r:2},
];
const PROPS={racks:[{x:15,y:9}],trucks:[{x:27,y:14}],gates:[{x:25.3,y:28.6}]};
const YARDS=[{ell:[24.6,13.6,6.4,2.4]},{ell:[37.5,7,4.2,3]},{ell:[13.6,9.6,3,1.6]},{ell:[23,27.4,2.6,1.6]}];
const FIELDS=[{rect:[30,21,37,26.5],crop:'green',dir:'v'}];

function buildMap(){
 newMap();
 vegetate(9120,(x,y)=>{if(x<9||x>43)return .34;if(y<3)return .3;if(y>29)return .28;return -.5;});
 blob(3.2,28.4,2.2,'.');blob(4,4,2.4,'.');
 boulders([[6,14,3],[44,14,2],[10,30,2]]);
 underRect(19,12,30,15);underRect(34,4,42,10);
 paintWater(WATER);
 const roads=layRoads([
  {k:'road',hw:.95,P:[[24.6,32.5],[24.6,28],[24.4,22],[24.6,15.6],[24.6,13]]},
  {k:'road',hw:.75,P:[[24.6,14.4],[29,14.8],[33,12],[36,8.6],[38.6,7]]},
  {k:'path',hw:.55,P:[[24.4,22],[20,21.6],[17,22.6],[13,21.6],[11.6,18]]},
  {k:'path',hw:.5,P:[[19.6,14],[16,11.6],[13.6,9.4]]},
  {k:'path',hw:.5,P:[[29.4,14.6],[31.6,17.6],[32.8,17.6]]},
  {k:'path',hw:.55,P:[[24.6,30.5],[18,30.8],[10,30.2],[5,28.8]]},
  {k:'path',hw:.5,P:[[3.4,27],[5.6,21],[4.4,14],[6.4,9],[4,5]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 // het park ligt binnen een hek; de oprijlaan gaat door de poort
 fenceRect(9,3,43,29);
 // de zendmast heeft zijn eigen hek
 fenceRect(34,3,42,10);
 S.tanks=[{x:37,y:6,w:1,h:1,kind:'mast',group:'mast',destroyed:false}];
 S.map[6][37]='M';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[41,8],[41,9],[39,4]],'c');setT([[36,4],[41,5]],'o');setT([[19,13],[30,13]],'c');
 // formele tuin: hagen in rijen voor het kasteel
 hedge([[18,16],[22.6,16]],.55);hedge([[26.6,16],[31,16]],.55);hedge([[18,18.6],[22.4,18.6]],.55);hedge([[26.8,18.6],[31,18.6]],.55);
 hedge([[17.6,23.4],[22.4,24.4]],.55);hedge([[26.6,24.4],[31,23.4]],.55);
 hedge([[30.4,4.6],[32.6,11]],.6);hedge([[10,12.6],[18,13.2]],.6);
 const exfil=[];for(let y=2;y<=5;y++)for(let x=2;x<=5;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[24,13],looks:[PI/2,PI*.75,PI*.25]},
  {p:[23,29],looks:[PI/2,PI,-PI/2]},
  {p:[26,29],looks:[PI/2,0,-PI/2]},
  {route:[[23,15],[23,25],[26,25],[26,15]]},
  {route:[[11,5],[19,5],[19,13],[11,13]]},
  {route:[[30,13],[33,13],[33,20],[30,20]]},
  {p:[38,8],looks:[PI/2,PI,-PI/2]},
  {route:[[35,5],[35,8],[39,8],[39,6]]},
  {p:[19,10],looks:[PI,PI/2]},
  {route:[[12,16],[12,26],[20,27],[20,21]]},
  {p:[38,13],looks:[PI/2,0,PI]},
  {route:[[29,22],[38,22],[38,27],[29,27]]},
  {p:[30,8],looks:[0,PI/2,-PI/2]},
  {p:[15,24],looks:[-PI/2,PI,0]},
 ];
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[],roads,dock:[],exfil,flare:[4.6,2.4]};
}

export const MISSION={
 id:'stoorzender',name:'Operatie Stoorzender',time:'Nacht',
 sub:'Steel de codemachine uit het kasteel en blaas de zendmast op. Nieuw: Mira op de radio.',
 BRIEF:`<p>In dit kasteel zit een verbindingsstaf. Bij de westelijke zijdeur ligt een codemachine klaar voor transport, en in de oosttuin staat de zendmast waarmee ze het hele gebied besturen. Steel de machine, blaas de mast op en verlaat het park via de bosrand in het noordwesten.</p>
<p>Het hoofdkwartier roept hier elke halve minuut de posten op. Daarom gaat <b>Mira</b> mee, onze radiotelegrafiste. Ze kan de radio storen, zodat niemand alarm slaat over de radio. En ze kan één bewaker met een valse order wegsturen. Jens heeft twee ladingen. Er staat een hek om het hele park.</p>`,
 COMMANDO_DEFS:team(STARTS,{},['mira','bram','jens']),START_CAM:[8,24],
 POSTNAMES:['bordes','poort west','poort oost','oprijlaan','stallen','oosttuin','zendmast','mastomheining','zijdeur','vijver','tuinhuis','moestuin','haag','vijverpad'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS,RADIO:30,
 AMBIENT:{dark:'rgba(8,14,36,.62)',mini:'rgba(10,16,38,.3)',fog:0},
 OBJECTIVES:[
  {id:'code',type:'pickup',at:[19.5,9.5],item:'codemachine',icon:'cipher',text:'Steel de codemachine bij de westelijke zijdeur',doneText:'Codemachine buitgemaakt!'},
  {id:'mast',type:'destroy',text:'Blaas de zendmast in de oosttuin op',doneText:'De zendmast ligt plat!'},
 ],
 EXFIL:{text:'Naar de bosrand in het noordwesten',icon:'flare',go:'Naar de bosrand in het noordwesten!',win:'De machine is binnen en de zender zwijgt. Hun verbindingen liggen dagen plat.'},
 buildMap,
};
