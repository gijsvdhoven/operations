// Missie 2: Operatie Stille Haven — Mira bevrijden uit een havendorp bij nacht
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const STARTS=[[3,3],[2,4],[4,4],[3,5]];
const BASIN={kind:'hriver',cy:x=>28.8+.45*Math.sin(x*.21+1),hw:x=>2.4+.25*Math.sin(x*.33)};
const CANAL={kind:'river',cx:y=>23.5+.7*Math.sin(y*.35+.5),hw:()=>.85,y0:7.4,y1:29};
const WATER=[BASIN,CANAL,{kind:'pond',x:23.7,y:7.4,r:1.25,s:1}];
const BUILDINGS=[
 {x0:3,y0:9,x1:6,y1:12,roof:'tiles',ridge:'h',chimney:true,door:{x:4.5,y:13,s:'s'}},
 {x0:12,y0:8,x1:15,y1:11,roof:'tiles',ridge:'v',door:{x:12,y:9.5,s:'w'}},
 {x0:3,y0:17,x1:7,y1:20,roof:'tiles',ridge:'h',chimney:true,door:{x:5,y:21,s:'s'}},
 {x0:13,y0:17,x1:16,y1:20,roof:'tiles',ridge:'v',door:{x:14.5,y:21,s:'s'}},
 {x0:17,y0:9,x1:20,y1:11,roof:'wood',ridge:'h',door:{x:18.5,y:12,s:'s'}},
 {x0:26,y0:19,x1:31,y1:22,roof:'metal',ridge:'h',vents:true,door:{x:28.5,y:23,s:'s'}},
 {x0:36,y0:19,x1:42,y1:22,roof:'metal',ridge:'h',vents:true,door:{x:39,y:23,s:'s'}},
 {x0:28,y0:11,x1:31,y1:14,roof:'tiles',ridge:'v',chimney:true,antenna:true,door:{x:29.5,y:15,s:'s'}},
 {x0:40,y0:5,x1:44,y1:8,roof:'metal',ridge:'h',vents:true,door:{x:42,y:9,s:'s'}},
];
const LAMPS=[{x:6,y:23.2,r:2.6},{x:12.5,y:23.2,r:2.6},{x:19,y:23.2,r:2.6},{x:27,y:23.2,r:2.8},{x:34,y:23.2,r:2.8},{x:44,y:23.2,r:2.8},
 {x:29.5,y:15.4,r:2.4},{x:35.4,y:12.2,r:2.2},{x:10.9,y:9,r:2.4},{x:10.9,y:17,r:2.4},{x:42,y:9.4,r:2.2}];
const PROPS={boats:[{x:8,y:27}],
 cranes:[{x:30,y:25,a:PI/2,len:2.6},{x:40,y:25,a:PI/2+.25,len:2.4}],
 moored:[{x:14,y:28.6,len:3,a:.05,col:'#4d3a2a'},{x:35.5,y:28.9,len:3.4,a:-.08,col:'#3e4b52'},{x:45.2,y:28.4,len:2.6,a:.1,col:'#5b4632'}],
 trucks:[{x:43,y:13}],
};
const YARDS=[{rect:[24.6,9,47.5,23.6]},{ell:[15,13.6,3.2,2.4]},{ell:[9,15,8,7]}];
const MIRA={id:'mira',name:'Mira',role:'Radiotelegrafiste',short:'Telegrafiste',icon:'radio',ring:[230,150,220],uni:[92,88,104],trim:[58,54,66],head:'bare',gun:'none',ab:['stone','none'],ammo:0,bombs:0,dragSpd:30,hp:2};

function buildMap(){
 newMap();
 vegetate(311,(x,y)=>{if(y<=5)return .34;if(x>=45&&y<=9)return .2;if(x<=22&&y<=23)return -.32;if(x>24&&y>8)return -.9;return -.1;});
 blob(3.5,3.8,2.6,'.');
 boulders([[8.5,2.2,2],[15.5,3.5,2],[46,2.5,2]]);
 underRect(0,7,47,25);
 paintWater(WATER);
 const isW=(x,y)=>S.map[y][x]==='~'||S.map[y][x]==='B';
 const cE=y=>{let b=-1;for(let x=19;x<=28;x++)if(isW(x,y))b=x;return b;};
 const bQ=placeBridge(CANAL,24.4),bF=placeBridge(CANAL,14.5);
 const roads=layRoads([
  {k:'road',hw:1.1,P:[[-.5,24.3],[8,24.6],[16,24.2],[bQ.xl-.3,24.4],[CANAL.cx(24.4),24.4]]},
  {k:'road',hw:1.1,P:[[CANAL.cx(24.4),24.4],[bQ.xr+.3,24.4],[31,24.5],[40,24.2],[48.5,24.4]]},
  {k:'road',hw:.9,P:[[10,-.5],[10.4,8],[9.8,15],[10.2,23.5]]},
  {k:'road',hw:.9,P:[[33.6,-.5],[33.4,9],[33.8,17],[33.5,23.5]]},
  {k:'path',hw:.6,P:[[3,15],[10,15.2],[15,14.2],[bF.xl-.3,14.5],[CANAL.cx(14.5),14.5]]},
  {k:'path',hw:.6,P:[[CANAL.cx(14.5),14.5],[bF.xr+.3,14.5],[27.4,15.6],[33.4,16.4]]},
  {k:'path',hw:.55,P:[[25,17.4],[33.5,17.2],[45,17]]},
  {k:'path',hw:.55,P:[[3.5,5.5],[6.5,6.5],[9.8,7.6]]},
  {k:'path',hw:.5,P:[[33.6,9.5],[38,9.6],[42,9.2]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 // ren met Mira achter het pakhuis; alleen Jens kan erdoor knippen
 fenceRect(36,12,40,16);rect(37,13,39,15,'.');
 setT([[24,22],[25,22],[32,21],[32,22],[35,21],[44,20],[45,20],[44,21],[18,22],[7,22],[27,18],[42,18],[43,18],[38,11]],'c');
 setT([[26,25],[43,25],[44,25],[20,25],[36,25],[23,18]],'o');
 for(const cr of PROPS.cranes)rect(cr.x,cr.y,cr.x+1,cr.y+1,'K');
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[2,14],[2,15],[8,13],[17,15],[18,15],[20,19],[21,19],[1,22],[34,13],[34,14],[45,12],[46,12],[46,13],[25,11],[26,11]],'b');
 // steiger met de roeiboot, links in de haven
 const dock=[];for(let y=25;y<=28;y++)for(let x=5;x<=6;x++){S.map[y][x]='E';dock.push([x,y]);}
 S.GD=[
  {route:[[3,24],[20,24]]},
  {p:[cE(23)+2,23],looks:[PI,-PI/2,PI]},
  {p:[cE(15)+2,15],looks:[PI,PI/2,-PI/2]},
  {route:[[10,6],[10,21]]},
  {p:[30,16],looks:[PI/2,0,PI]},
  {p:[35,14],looks:[0,PI/2,-PI/2]},
  {route:[[26,17],[45,17]]},
  {route:[[27,24],[45,24]]},
  {p:[42,10],looks:[PI/2,PI]},
  {p:[33,4],looks:[PI/2,PI,0]},
  {p:[16,13],looks:[0,PI/2,PI,-PI/2]},
  {p:[46,22],tower:true,beamMid:PI,beamSpan:.48},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.tanks=[];
 S.LAY={bridges:[bQ,bF],roads,dock,exfil:dock,boat:{x:7.7*T,y:28.4}};
}

export const MISSION={
 id:'stille-haven',name:'Operatie Stille Haven',time:'Nacht',
 sub:'Bevrijd radiotelegrafiste Mira en ontsnap per roeiboot.',
 BRIEF:`<p>Nacht in een bezet havendorp. Radiotelegrafiste Mira is gepakt en zit in een omheinde ren achter het tweede pakhuis aan de kade. Knip haar vrij en breng haar naar de roeiboot aan de steiger.</p>
<p>Zodra je bij haar bent, loopt Mira mee als vierde teamlid. Ze is ongewapend en gewond, dus houd haar uit het zicht. In het donker zien de bewakers minder ver, maar de kade is goed verlicht en er staat een zoeklicht op het eind.</p>
<p>Nieuw is <b>Sanne</b>, de marinier. Zij zwemt en duikt, en trekt bewakers aan de waterkant onder water. In de haven ligt een rubberboot die zij kan besturen, met plaats voor drie anderen.</p>`,
 COMMANDO_DEFS:team(STARTS,{},['bram','lotte','jens','sanne']),START_CAM:[8,6],
 POSTNAMES:['kade west','kanaalbrug','voetbrug','dorpsstraat','havenkantoor','ren','pakhuisstraat','kade oost','kazerne','noordweg','dorpsplein','wachttoren'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS:[],GUARD_FAR:6,
 AMBIENT:{dark:'rgba(5,9,26,.6)',mini:'rgba(5,9,26,.42)'},
 OBJECTIVES:[{id:'mira',type:'rescue',at:[38.5,14.5],face:PI,who:MIRA,text:'Bevrijd Mira uit de ren achter het pakhuis',doneText:'Mira is vrij!'}],
 EXFIL:{text:'Breng iedereen naar de roeiboot',icon:'boat',go:'Op naar de roeiboot!',win:'Mira en het hele team glijden ongezien de haven uit.'},
 buildMap,
};
