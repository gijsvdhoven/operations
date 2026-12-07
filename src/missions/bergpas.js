// Missie 13: Operatie Bergpas — radarpost op de top en de brug over de kloof, in de sneeuw
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,layRoads,massif,newMap,paintWater,placeBridge,rect,ridge,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=56,H=38;
const STARTS=[[3,34],[2,35],[4,35],[3,36]];
const KLOOF={kind:'river',cx:y=>40+1.8*Math.sin(y*.13+.5),hw:()=>1.2};
const WATER=[KLOOF,{kind:'pond',x:29,y:26,r:2.3,s:1.4}];
const BUILDINGS=[
 {x0:46,y0:3,x1:48,y1:4,roof:'metal',ridge:'h',antenna:true,door:{x:47,y:5,s:'s'}},
 {x0:24,y0:19,x1:26,y1:21,roof:'wood',ridge:'v',chimney:true,door:{x:25,y:22,s:'s'}},
 {x0:31,y0:12,x1:33,y1:13,roof:'wood',ridge:'h',chimney:true,door:{x:32,y:14,s:'s'}},
 {x0:46,y0:22,x1:49,y1:24,roof:'wood',ridge:'h',door:{x:47.5,y:25,s:'s'}},
];
const LAMPS=[{x:47,y:5.6,r:2.4},{x:50.5,y:8.6,r:2.6},{x:32,y:14.6,r:2},{x:47.5,y:25.6,r:2.2},{x:44.5,y:17,r:2.4}];
const PROPS={trucks:[{x:42,y:20}],gates:[]};
const YARDS=[{rect:[45.5,2.5,54.5,10.5]},{ell:[25,22.6,3.2,1.6]},{ell:[32,14.6,3,1.6]},{ell:[47.6,25.6,3,1.6]}];

function buildMap(){
 newMap();
 vegetate(1301,(x,y)=>{if(x>=45&&x<=54&&y<=10)return -1;if(y<=11)return -.1;return .02;},.74,.6);
 // bergmassieven
 massif(12,7,8,4.6,1);massif(26,4,6,3,2);massif(21,31,6.5,4,3);massif(5,20,3,5,4);massif(54,28,4,6,5);massif(33,34,4,3,6);
 paintWater(WATER);
 // kloofwanden langs de rivier, behalve bij de brug
 const wall=(off,a,b)=>{const P=[];for(let y=a;y<=b;y+=2)P.push([KLOOF.cx(y)+off,y]);return P;};
 ridge(wall(-2.4,-1,12),.75);ridge(wall(2.4,-1,12),.75);ridge(wall(-2.4,22,39),.75);ridge(wall(2.4,22,39),.75);
 blob(3,35,2.6,'.');blob(51,33.5,2.4,'.');
 boulders([[18,15,3],[36,28,3],[8,28,2],[44,30,2]]);
 underRect(45,2,55,11);
 const brug=placeBridge(KLOOF,17);
 const roads=layRoads([
  {k:'road',hw:.85,P:[[2,37.5],[6,33],[10,27],[13,22],[11,18],[17,16],[24,15.4],[31,16.4],[KLOOF.cx(17),17],[brug.xr+.4,17],[46,17],[48,12.6],[49.6,10.6]]},
  {k:'path',hw:.55,P:[[24,15.6],[25,22]]},
  {k:'path',hw:.55,P:[[31,16.4],[32,14.4]]},
  {k:'path',hw:.55,P:[[46,17],[47.5,25.2],[50,31],[51,33]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(45,2,55,11);
 const wx=Math.floor(brug.xl)-2,ex=Math.ceil(brug.xr)+1;
 S.tanks=[{x:wx,y:14,w:2,h:2,kind:'pier',group:'brug',destroyed:false},{x:ex,y:19,w:2,h:2,kind:'pier',group:'brug',destroyed:false},{x:51,y:5,w:1,h:1,kind:'mast',group:'radar',destroyed:false}];
 for(const t of S.tanks)if(t.kind==='pier')rect(t.x,t.y,t.x+1,t.y+1,'P');
 S.map[5][51]='M';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[49,3],[53,3],[53,4]],'c');setT([[46,9],[52,9]],'o');setT([[27,21],[27,22]],'c');
 const exfil=[];for(let y=32;y<=35;y++)for(let x=49;x<=52;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[wx-1,17],looks:[0,PI]},
  {p:[ex+2,16],looks:[PI,0]},
  {p:[54,9],tower:true,beamMid:PI*.8,beamSpan:.9},
  {route:[[46,6],[53,6]]},
  {p:[49,10],looks:[PI/2,PI]},
  {route:[[44,13],[47,13],[47,9]]},
  {route:[[13,22],[11,18],[17,16],[24,15]]},
  {p:[25,23],looks:[PI/2,PI]},
  {p:[32,15],looks:[PI/2,0]},
  {route:[[31,20],[35,23],[33,29]]},
  {p:[45,19],looks:[PI,PI/2]},
  {route:[[47,26],[50,31]]},
  {p:[9,27],looks:[-PI/2,0]},
  {route:[[17,23],[17,27],[13,28]]},
  {dog:true,route:[[46,14],[52,14]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[brug],roads,dock:[],exfil,flare:[52.6,32.4]};
}

export const MISSION={
 id:'bergpas',name:'Operatie Bergpas',time:'Ochtend, sneeuw',group:'Nieuwe terreinen',BIOME:'alpine',SNOWLINE:12,W,H,
 sub:'Bergen en sneeuw: blaas de radarpost op de top en de brug over de kloof op.',
 BRIEF:`<p>Hoog in de bergen ziet een radarpost elk vliegtuig dat over de pas komt. Blaas de radarmast in de omheinde post op de top op, en daarna beide landhoofden van de brug over de kloof. Dan is de pas voor hun bevoorrading dicht. Het ophaalpunt ligt in het dal ten zuidoosten van de brug.</p>
<p>De rotsen zijn onbegaanbaar en ondoorzichtig: ze geven dekking, maar laten je ook maar een paar wegen over. Boven de sneeuwgrens is het open terrein. Lotte kijkt met haar verrekijker over de kloof en heeft lange schootslijnen, Bram klimt waar anderen niet kunnen, Bram doet het stille werk en Jens heeft drie ladingen. Er loopt een hond bij de post.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:3}},['lotte','bram','jens']),START_CAM:[8,30],
 POSTNAMES:['brug west','brug oost','radartoren','radarpost','postpoort','bergweg','haarspeld','berghut','chalet','meerpad','wagen','dalweg','pasweg','rotspad'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,GUARD_FAR:8,
 AMBIENT:{dark:'rgba(70,90,120,.12)',mini:'rgba(60,70,90,.1)',fog:.06,crickets:false},
 OBJECTIVES:[
  {id:'radar',type:'destroy',text:'Blaas de radarmast op de top op',doneText:'De radar is blind!'},
  {id:'brug',type:'destroy',text:'Blaas beide landhoofden van de brug over de kloof op',doneText:'De brug ligt in de kloof!'},
 ],
 EXFIL:{text:'Naar het dal ten zuidoosten van de brug',icon:'flare',go:'Naar het dal ten zuidoosten van de brug!',win:'De radar is blind en de brug ligt in de kloof. De pas is dicht.'},
 onGroupDone:{brug:()=>{for(const b of S.LAY.bridges){b.broken=true;const mx=Math.floor((b.xl+b.xr)/2);for(let y=16;y<=17;y++)for(let x=mx-1;x<=mx;x++)if(S.map[y][x]==='B')S.map[y][x]='~';}}},
 CLIMB:[[14,30,27,30]],
 buildMap,
};
