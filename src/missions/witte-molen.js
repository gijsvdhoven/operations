// Missie 3: Operatie Witte Molen — codeboek stelen en radiomast opblazen in de ochtendmist
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const STARTS=[[4,15],[3,16],[5,16]];
const BEEK={kind:'river',cx:y=>13.5+1.3*Math.sin(y*.24+.8)+.4*Math.sin(y*.7),hw:()=>.75};
const WATER=[BEEK,{kind:'pond',x:29,y:28.5,r:1.4,s:2}];
const BUILDINGS=[
 {x0:30,y0:4,x1:34,y1:7,roof:'tiles',ridge:'h',chimney:true,antenna:true,door:{x:32.5,y:8,s:'s'}},
 {x0:37,y0:3,x1:42,y1:7,roof:'wood',ridge:'v',door:{x:37,y:5.5,s:'w'}},
 {x0:21,y0:19,x1:22,y1:20,roof:'mill',sail:.5},
 {x0:44,y0:13,x1:46,y1:15,roof:'wood',ridge:'h'},
];
const LAMPS=[{x:32.6,y:8.4,r:2.2},{x:36.2,y:21.2,r:2.4},{x:40.5,y:21.1,r:2}];
const PROPS={trucks:[{x:30,y:10}],gates:[{x:36.5,y:22.5}]};
const YARDS=[{ell:[35.5,8.4,7.2,4.2]},{rect:[36.5,19.5,44.5,26.5]},{ell:[21.6,20.2,2.4,2]}];
const FIELDS=[
 {rect:[16,1.5,26,9.4],crop:'wheat',dir:'h'},
 {rect:[16,11,22.4,17.2],crop:'green',dir:'v'},
 {rect:[24,11,35.5,17.5],crop:'plough',dir:'h'},
 {rect:[26.5,26,35,31],crop:'wheat',dir:'v'},
];

function buildMap(){
 newMap();
 vegetate(77,(x,y)=>{const bc=BEEK.cx(y+.5);if(x<bc-2)return .3;if(x>=46)return .3;if(y>=29&&x>36)return .3;return -.45;});
 blob(4,15.6,3,'.');blob(7.6,23.8,1.8,'.');
 boulders([[3,4,3],[7,9,2],[2,26,3],[9,28,2],[46.5,5,2]]);
 underRect(29,3,43,12);underRect(37,20,43,25);
 paintWater(WATER);
 const isW=(x,y)=>S.map[y][x]==='~'||S.map[y][x]==='B';
 const bE=y=>{let b=-1;for(let x=9;x<=19;x++)if(isW(x,y))b=x;return b;};
 const bS=placeBridge(BEEK,23.5),bN=placeBridge(BEEK,7.5);
 const roads=layRoads([
  {k:'road',hw:.95,P:[[48.5,28.4],[42,28.2],[36.5,27.6],[32,24.6],[30,22],[24,24],[18,24],[bS.xr+.3,23.5],[BEEK.cx(23.5),23.5]]},
  {k:'road',hw:.8,P:[[30,22],[33,22.5],[36.6,22.5]]},
  {k:'road',hw:.95,P:[[BEEK.cx(23.5),23.5],[bS.xl-.3,23.5],[9,23.8],[5,25],[-.5,26]]},
  {k:'road',hw:.8,P:[[30,22],[30.6,15],[31.4,10.5],[32.4,8.8]]},
  {k:'path',hw:.55,P:[[BEEK.cx(7.5),7.5],[bN.xr+.3,7.5],[20,7.2],[26,6.8],[29.4,7.6]]},
  {k:'path',hw:.55,P:[[BEEK.cx(7.5),7.5],[bN.xl-.3,7.5],[8,9],[5.5,12.6]]},
  {k:'path',hw:.5,P:[[24.4,23.8],[23.2,21.6]]},
  {k:'path',hw:.5,P:[[34,8.6],[36.6,6.2]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 // omheinde radiopost met de mast
 fenceRect(36,19,44,26);
 S.tanks=[{x:40,y:22,w:1,h:1,kind:'mast',group:'mast',destroyed:false}];
 S.map[22][40]='M';
 setT([[38,22],[38,23],[42,22],[42,23],[40,24]],'c');setT([[39,24],[41,21]],'o');
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[38,9],[39,9],[40,10],[28,9],[27,10],[44,9],[19,13],[20,15],[25,13],[34,15]],'h');
 setT([[36,11],[35,11],[29,10]],'o');
 // houtwallen tussen de akkers
 hedge([[16,10.2],[21,10.5],[26,10.1]]);hedge([[26.6,1.5],[26.7,9.4]]);hedge([[23.2,11.2],[23.3,17.4]]);
 hedge([[36.5,12],[36.6,17.6]]);hedge([[16,18.6],[20,19.2]]);hedge([[25,18.6],[34,19.2]]);
 // ophaalpunt: de open plek in het bos
 const exfil=[];for(let y=14;y<=17;y++)for(let x=2;x<=5;x++){if(S.map[y][x]!=='~')S.map[y][x]=S.map[y][x]==='T'||S.map[y][x]==='R'?'.':S.map[y][x];exfil.push([x,y]);}
 S.GD=[
  {p:[23,21],looks:[-1.4,-.7,0,-.7],far:11,fov:.26},
  {p:[bE(22)+2,22],looks:[PI,PI/2,-PI/2]},
  {route:[[20,24],[33,22]]},
  {route:[[29,9],[36,9],[36,12],[29,12]]},
  {p:[33,9],looks:[PI/2,PI,0]},
  {p:[36,4],looks:[PI,PI/2]},
  {p:[35,21],looks:[PI,-PI/2]},
  {route:[[38,20],[43,20],[43,25],[38,25]]},
  {route:[[17,3],[25,3],[25,8],[17,8]]},
  {p:[bE(7)+2,6],looks:[PI,-PI/2,PI/2]},
  {route:[[27,11],[27,18]]},
 ];
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[bS,bN],roads,dock:[],exfil,flare:[4.6,13.4]};
}

export const MISSION={
 id:'witte-molen',name:'Operatie Witte Molen',time:'Ochtendmist',
 sub:'Steel het codeboek, blaas de radiomast op en verdwijn in het bos.',
 BRIEF:`<p>Vroege ochtend, er hangt mist over de akkers. In de boerderij ligt een codeboek dat het verzet goed kan gebruiken, en verderop staat een radiomast die de vijand waarschuwt bij elke aanval. Steel het boek, blaas de mast op en kom terug naar de open plek in het bos.</p>
<p>Pas op voor de molen: daarvandaan houdt een uitkijkpost met een verrekijker de akkers in de gaten. Zijn blik is smal maar reikt heel ver. De houtwallen tussen de akkers geven dekking.</p>`,
 COMMANDO_DEFS:team(STARTS),START_CAM:[8,16],
 POSTNAMES:['molen','beekbrug','landweg','boerenerf','boerderij','schuur','radiopost poort','radiopost','tarweveld','voetbrug','houtwal'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS,GUARD_FAR:7,
 NOISE:[{x:21.5,y:20,r:3}],
 AMBIENT:{dark:'rgba(70,84,112,.2)',mini:'rgba(60,70,90,.12)',fog:.13,crickets:false},
 OBJECTIVES:[
  {id:'docs',type:'pickup',at:[32.5,8.5],item:'codeboek',icon:'docs',text:'Steel het codeboek uit de boerderij',doneText:'Codeboek buitgemaakt!'},
  {id:'mast',type:'destroy',text:'Blaas de radiomast op',doneText:'Radiomast vernietigd!'},
 ],
 EXFIL:{text:'Terug naar de bosrand',icon:'flare',go:'Terug naar de bosrand!',win:'Codeboek binnen, mast plat, en het team verdwijnt in het bos.'},
 buildMap,
};
