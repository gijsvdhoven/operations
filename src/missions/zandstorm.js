// Missie 15: Operatie Zandstorm — woestijn met rotsplateaus, een oase en een brandstofdepot
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,grass,layRoads,massif,newMap,paintWater,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=56,H=38;
const STARTS=[[3,3],[2,4],[4,4],[3,5],[5,3]];
const WATER=[{kind:'pond',x:34,y:27,r:2.1,s:.8}];
const BUILDINGS=[
 {x0:22,y0:13,x1:26,y1:15,roof:'canvas',ridge:'h',door:{x:24,y:16,s:'s'}},
 {x0:18,y0:19,x1:20,y1:20,roof:'canvas',ridge:'h',door:{x:19,y:21,s:'s'}},
 {x0:28,y0:18,x1:30,y1:19,roof:'canvas',ridge:'h',door:{x:29,y:20,s:'s'}},
 {x0:47,y0:15,x1:50,y1:17,roof:'flat',ridge:'h',door:{x:48.5,y:18,s:'s'}},
 {x0:31,y0:30,x1:33,y1:31,roof:'canvas',ridge:'v',door:{x:31,y:30.5,s:'w'}},
];
const LAMPS=[{x:24,y:16.6,r:2.4},{x:48.5,y:18.6,r:2.4},{x:43,y:13,r:2.6},{x:31,y:31,r:2}];
const PROPS={trucks:[{x:9,y:30},{x:34,y:22},{x:41,y:19}],racks:[{x:21,y:21}],gates:[]};
const YARDS=[{rect:[39.5,9.5,51.5,19.5],kind:'concrete'},{ell:[24.5,17,5,2.4]},{ell:[24,20.5,7,2.4]}];

function buildMap(){
 newMap();
 vegetate(1515,(x,y)=>{const d=Math.hypot(x-34,y-27);if(d<5)return d<2.6?-1:.25;return -1.2;},.74,.66);
 // rotsplateaus
 massif(11,9,5,3.4,1);massif(31,6,4,2.6,2);massif(45,28,5,3.6,3);massif(17,30,4,2.8,4);massif(53,6,2.6,4,5);massif(6,19,2.4,3,6);
 paintWater(WATER);
 blob(3,4,2.6,'.');blob(52.5,34,2.4,'.');
 boulders([[22,4,3],[38,34,3],[26,26,3],[48,22,2],[10,24,2]]);
 underRect(39,9,52,20);
 const roads=layRoads([
  {k:'road',hw:.9,P:[[-.5,32],[12,30.6],[20,25],[27,21.6],[35,20.4],[39.6,19.6],[46,19],[52,14],[56.5,10]]},
  {k:'path',hw:.55,P:[[24,16.4],[24.5,21.6]]},
  {k:'path',hw:.55,P:[[27,21.6],[33,25],[32,29.6]]},
  {k:'path',hw:.5,P:[[46,19],[50,26],[52,33]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(39,9,52,20);
 S.tanks=[{x:41,y:11},{x:44,y:11},{x:47,y:11}].map(t=>({...t,w:2,h:2,kind:'tank',group:'brandstof',destroyed:false}));
 for(const t of S.tanks)rect(t.x,t.y,t.x+1,t.y+1,'F');
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[50,11],[50,12],[40,16],[40,17],[44,14]],'o');setT([[26,16],[27,16],[21,17]],'c');setT([[16,21],[16,22]],'o');
 // de wadi: een droge bedding met struiken en dor gras als dekking
 for(const[x,y,r]of[[6,13,1.6],[9,15,1.8],[13,17,1.6],[15,21,1.4],[37,30,1.8],[41,33,1.6],[46,35,1.6]])grass(x,y,r);
 setT([[7,12],[11,16],[14,18],[38,31],[43,34]],'b');
 // palmen rond de oase
 for(let k=0;k<12;k++){const ang=k/12*Math.PI*2,x=Math.round(34+Math.cos(ang)*3.4),y=Math.round(27+Math.sin(ang)*3.1);if(S.map[y][x]==='.'||S.map[y][x]==='g')S.map[y][x]='T';}
 const exfil=[];for(let y=32;y<=35;y++)for(let x=51;x<=54;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[24,17],looks:[PI/2,0]},
  {route:[[19,22],[29,21],[29,17]]},
  {p:[20,18],looks:[PI,-PI/2]},
  {route:[[14,26],[22,24],[27,22]]},
  {p:[38,19],looks:[PI,PI/2]},
  {p:[38,21],looks:[PI,-PI/2]},
  {route:[[40,10],[51,10],[51,18],[40,18]]},
  {p:[45,14],looks:[0,PI]},
  {p:[49,19],looks:[PI/2,0]},
  {route:[[33,23],[36,25],[37,29],[33,32]]},
  {p:[30,29],looks:[PI,PI/2]},
  {route:[[50,22],[51,30]]},
  {p:[35,10],looks:[PI/2,PI]},
  {route:[[18,10],[25,10],[25,4]]},
  {p:[9,27],looks:[0,-PI/2]},
  {route:[[53,17],[53,25]]},
  {dog:true,route:[[42,15],[50,15]]},
 ];
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[],roads,dock:[],exfil,flare:[54.6,32.4]};
}

export const MISSION={
 id:'zandstorm',name:'Operatie Zandstorm',time:'Middag',group:'Nieuwe terreinen',BIOME:'desert',W,H,
 sub:'Woestijn: steel de aanvalsplannen uit de commandotent en blaas het brandstofdepot op.',
 BRIEF:`<p>Midden in de woestijn ligt een vijandelijk kamp bij een oase, met een omheind brandstofdepot dat hun tanks rijdend houdt. Steel de aanvalsplannen uit de grote commandotent, blaas alle drie de brandstoftanks op en haal het ophaalpunt in het zuidoosten.</p>
<p>Het is klaarlichte dag en het zand is open: bewakers zien je van ver. Dekking vind je achter de rotsplateaus, tussen de tenten, in de droge bedding van de wadi en bij de palmen van de oase. Ruben kan een van de vrachtwagens nemen, Mira kan een uniform van het rek bij de tenten halen, Lotte dekt van ver, Bram doet het stille werk en Jens heeft drie ladingen.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:3}},['ruben','mira','bram','lotte','jens']),START_CAM:[8,6],
 POSTNAMES:['commandotent','tentenkamp','kamprand','piste','depotpoort noord','depotpoort zuid','depot','tussen de tanks','depotkantoor','oase','oasetent','zuidpiste','noordrots','rotspad','westpiste','oostrand'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,GUARD_FAR:8.5,
 AMBIENT:{dark:'rgba(255,200,120,.05)',mini:'rgba(120,90,40,.06)',fog:0,crickets:false},
 OBJECTIVES:[
  {id:'plannen',type:'pickup',at:[24,16.7],item:'aanvalsplannen',icon:'docs',text:'Steel de aanvalsplannen uit de commandotent',doneText:'Aanvalsplannen buitgemaakt!'},
  {id:'brandstof',type:'destroy',text:'Blaas alle drie de brandstoftanks op',doneText:'Het depot staat in brand!'},
 ],
 EXFIL:{text:'Naar het ophaalpunt in het zuidoosten',icon:'flare',go:'Naar het ophaalpunt in het zuidoosten!',win:'Het depot brandt en de plannen zijn binnen. Hun tanks staan stil in het zand.'},
 CLIMB:[[53,1,53,9]],
 buildMap,
};
