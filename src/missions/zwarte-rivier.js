// Missie 1: Operatie Zwarte Rivier — brandstofdepot opblazen in de schemering
import {S} from '../state.js';
import {H,PI,T,W,hash} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const STARTS=[[4,28],[3,29],[5,29],[4,30]];
const RIV={kind:'river',cx:y=>17+2*Math.sin(y*.33+1.2)+.8*Math.sin(y*.71+.3),hw:y=>1.05+.28*Math.sin(y*.27+2)};
const WATER=[RIV,{kind:'pond',x:21.6,y:15.2,r:1.5,s:3},{kind:'pond',x:7.4,y:11.4,r:1.25,s:9}];
const BUILDINGS=[
 {x0:30,y0:6,x1:34,y1:9,roof:'metal',ridge:'h',vents:true,door:{x:32.5,y:10,s:'s'}},
 {x0:38,y0:6,x1:43,y1:8,roof:'metal',ridge:'h',vents:true,door:{x:40.9,y:9,s:'s'}},
 {x0:38,y0:20,x1:42,y1:24,roof:'tiles',ridge:'v',chimney:true,antenna:true,door:{x:38,y:22.6,s:'w'}},
 {x0:21,y0:1,x1:24,y1:3,roof:'wood',ridge:'h',door:{x:22.6,y:4,s:'s'}},
];
const LAMPS=[{x:28.55,y:20.6,r:3},{x:28.55,y:24.4,r:3},{x:37.6,y:21.3,r:2.8},{x:32.4,y:10.45,r:2.6},{x:38.4,y:11.35,r:2.6},{x:22.5,y:4.35,r:2.4},{x:40.9,y:9.4,r:2.4}];
const PROPS={trucks:[{x:30,y:16}],gates:[{x:28.5,y:22.5}],pads:[{x:38.6,y:11.5,w:5.8,h:5.9}],pipes:[[41,12.6,42,12.6],[43,14,43,15],[39.5,14,39.5,14.6]]};
const YARDS=[{rect:[28.5,4.5,45.5,27.5]},{ell:[22.7,2.8,3.3,2.6]}];

function buildMap(){
 newMap();
 vegetate(1944,(x,y)=>{const rc=RIV.cx(y+.5);let b=x<rc-1.5?.2:0;
  if(x>=46||(y>=28&&x>=20)||(y<=3&&x>=25))b=.32;else if(x>rc+1.5&&x<=27)b=-.22;return b;});
 blob(4.5,28.3,3.4,'.');blob(12.3,26.6,2.4,'.');blob(13.2,5.8,2.2,'.');blob(21,7.5,2.6,'.');
 boulders([[9.3,6.2,3],[2.2,15.5,3],[11.6,15.4,2],[46.5,10.5,3],[26.4,1.4,2],[3.3,4.2,2],[20.6,29.5,2],[1.5,9.5,2]]);
 rect(28,4,45,27,'.');underRect(29,5,44,26);underRect(20,0,25,4);
 paintWater(WATER);
 const isW=(x,y)=>S.map[y][x]==='~'||S.map[y][x]==='B';
 const rowSpan=y=>{let a=99,b=-1;for(let x=11;x<=24;x++)if(isW(x,y)&&Math.abs(x+.5-RIV.cx(y+.5))<3){a=Math.min(a,x);b=Math.max(b,x);}return[a,b];};
 const rE=y=>rowSpan(y)[1],rW=y=>rowSpan(y)[0];
 const bS=placeBridge(RIV,22.95),bN=placeBridge(RIV,5.92);
 const roads=layRoads([
  {k:'road',hw:1,P:[[-.5,23.3],[4.6,22.5],[8.8,23.5],[12.4,22.8],[bS.xl-.4,22.95],[RIV.cx(22.95),22.95]]},
  {k:'road',hw:1,P:[[RIV.cx(22.95),22.95],[bS.xr+.4,22.95],[21.4,23.5],[24.6,22.5],[28.5,22.95],[33,22.8],[37.7,22.95]]},
  {k:'road',hw:.9,P:[[RIV.cx(5.92),5.92],[bN.xr+.4,5.92],[bN.xr+1.9,5.5],[22.6,4.3]]},
  {k:'path',hw:.55,P:[[4.7,23.2],[4.1,25.3],[4.6,27.2]]},
  {k:'path',hw:.55,P:[[RIV.cx(5.92),5.92],[bN.xl-.4,5.92],[12.8,6.9],[10.6,9.4],[9.7,13.4],[7.2,17.6],[6,21.9]]},
  {k:'path',hw:.55,P:[[11.6,23.5],[12.1,25.4],[rW(27)-2.5,27.3]]},
  {k:'path',hw:.5,P:[[29.4,22.6],[30.4,19.6],[29.8,15.4],[30.6,11.3],[32.6,10.5]]},
  {k:'path',hw:.5,P:[[33.2,22.3],[35.6,19.6],[37.6,17.4],[39.6,14.5]]},
  {k:'path',hw:.45,P:[[36.8,22.4],[37.2,25.6]]},
  {k:'path',hw:.45,P:[[32.6,10.6],[36.5,11.1],[40.9,9.5]]},
 ]);
 fenceRect(28,4,45,27);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 S.tanks=[{x:39,y:12},{x:42,y:12},{x:42,y:15}].map(t=>({...t,w:2,h:2,kind:'tank',group:'depot',destroyed:false}));
 for(const t of S.tanks)rect(t.x,t.y,t.x+1,t.y+1,'F');
 setT([[30,13],[31,13],[30,14],[34,16],[34,17],[33,17],[44,20],[44,21],[33,25],[34,25],[29,18],[39,15]],'c');
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[40,16],[41,16],[43,22],[43,23],[23,4]],'o');
 const sA=Math.max(rE(20),rE(21))+1,sB=Math.max(rE(24),rE(25))+1;setT([[26,20],[26,21],[26,24],[26,25],[sA,20],[sA,21],[sB,24],[sB,25]],'s');
 setT([[44,25],[43,26],[44,26],[29,10],[29,11],[44,5],[43,5],[27,12],[27,13],[26,13]],'b');
 hedge([[19.6,18.4],[21.4,19.3],[23.2,18.7]]);
 // aanlegsteiger met de rubberboot
 const dRows=[27,28,29],xw=Math.min(...dRows.map(rW)),dock=[];
 for(const y of dRows)for(let x=xw-3;x<rW(y);x++){S.map[y][x]='E';dock.push([x,y]);}
 S.GD=[
  {p:[sA+1,21],looks:[PI,-2.5,PI,2.8]},
  {p:[sB+1,24],looks:[PI,2.4,PI,-2.9]},
  {route:[[rE(7)+2,7],[rE(7)+6,7],[rE(9)+6,9],[rE(9)+2,9]]},
  {route:[[25,8],[25,26]]},
  {p:[27,21],looks:[PI,-2.1]},
  {p:[27,24],looks:[PI,2.1]},
  {route:[[30,11],[36,11],[36,19],[30,19]]},
  {route:[[37,10],[44,10],[44,18],[37,18]]},
  {p:[37,25],looks:[PI,-PI/2,0,-PI/2]},
  {p:[36,5],looks:[PI,PI/2,0,PI/2]},
  {p:[29,26],tower:true,beamMid:PI,beamSpan:.62},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[bS,bN],roads,dock,exfil:dock,boat:{x:RIV.cx(28.5)*T,y:28.5}};
}

export const MISSION={
 id:'zwarte-rivier',name:'Operatie Zwarte Rivier',time:'Schemering',
 sub:'Blaas het brandstofdepot op en ontsnap met de rubberboot.',
 BRIEF:`<p>Schemering. Aan de overkant van de rivier ligt een brandstofdepot dat het front bevoorraadt. Breng je specialisten ongezien achter het hek, blaas de tanks op en ontsnap met de rubberboot.</p>
<p>Nieuw is <b>Ruben</b>, de chauffeur. In het depot staat een vrachtwagen: bewakers kijken niet naar hun eigen wagen, dus wie in de laadbak zit, rijdt ongezien mee. Een draaiende motor overstemt ook je voetstappen. Pas op voor de rode brandstofvaten: één kogel en ze ontploffen.</p>`,
 COMMANDO_DEFS:team(STARTS,{},['bram','lotte','jens','ruben']),START_CAM:[8.5,25],
 POSTNAMES:['brug zuid','brug zuid','noordbrug','veldpatrouille','poort','poort','binnenpatrouille','depotpatrouille','hoofdkwartier','noordhoek','wachttoren'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS:[],
 AMBIENT:{dark:'rgba(10,16,38,.46)',mini:'rgba(10,16,38,.3)'},
 OBJECTIVES:[{id:'depot',type:'destroy',text:'Blaas het brandstofdepot op',doneText:'Brandstofdepot vernietigd!'}],
 EXFIL:{text:'Breng iedereen naar de boot',icon:'boat',go:'Iedereen terug naar de boot!',win:'Het depot staat in lichterlaaie en het hele team is veilig aan boord.'},
 buildMap,
};
void H;void W;void hash;
