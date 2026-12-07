// Missie 9 (zwaar): Operatie IJzeren Woud — munitiedepot in het bos, gevangenkamp en zendmast
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,layRoads,newMap,paintWater,placeVBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=68,H=46;
const STARTS=[[3,30],[2,31],[4,31],[3,32],[2,29],[4,29]];
const BEEK={kind:'hriver',cy:x=>39.5+1.3*Math.sin(x*.14+.3)+.4*Math.sin(x*.5),hw:()=>.8,x0:-1,x1:69};
const WATER=[BEEK,{kind:'pond',x:27,y:10,r:1.6,s:.8}];
const BUILDINGS=[
 {x0:10,y0:6,x1:14,y1:8,roof:'wood',ridge:'h',door:{x:12,y:9,s:'s'}},
 {x0:16,y0:5,x1:18,y1:8,roof:'wood',ridge:'v',door:{x:16,y:6.5,s:'w'}},
 {x0:39,y0:24,x1:44,y1:26,roof:'metal',ridge:'h',vents:true,door:{x:41.5,y:27,s:'s'}},
 {x0:46,y0:24,x1:50,y1:26,roof:'metal',ridge:'h',vents:true,door:{x:48,y:27,s:'s'}},
 {x0:28,y0:20,x1:31,y1:22,roof:'tiles',ridge:'h',chimney:true,door:{x:29.5,y:23,s:'s'}},
 {x0:60,y0:4,x1:62,y1:5,roof:'metal',ridge:'h',antenna:true,door:{x:61,y:6,s:'s'}},
 {x0:55,y0:31,x1:58,y1:33,roof:'wood',ridge:'h',door:{x:56.5,y:34,s:'s'}},
];
const LAMPS=[
 {x:38,y:16.4,r:2.8,grid:'depot'},{x:44,y:16.4,r:2.8,grid:'depot'},{x:50,y:16.4,r:2.8,grid:'depot'},
 {x:41.5,y:27.6,r:2.6,grid:'depot'},{x:48,y:27.6,r:2.6,grid:'depot'},{x:35.6,y:22,r:2.4,grid:'depot'},
 {x:12,y:9.6,r:2.4},{x:14,y:12.6,r:2.2},{x:29.5,y:23.6,r:2.2},{x:61,y:6.6,r:2.2},{x:56.5,y:34.6,r:2},
];
const PROPS={mgs:[{x:32,y:19,a:3.14}],racks:[{x:31,y:23}],trucks:[{x:46,y:21},{x:25,y:24}],gens:[{x:37,y:28,grid:'depot'}],gates:[]};
const YARDS=[{rect:[34.5,14.5,52.5,29.5]},{rect:[8.5,4.5,20.5,12.5]},{ell:[29.6,23.4,3.6,2]},{rect:[56.5,3.5,64.5,9.5]},{ell:[56.6,34.6,3,1.8]}];
const PILOOT={id:'wim',name:'Wim',role:'Verzetsman',icon:'stone',ring:[220,200,160],uni:[100,86,66],trim:[64,54,40],head:'bare',gun:'none',ab:['stone','none'],ammo:0,bombs:0,dragSpd:34,hp:2,
 desc:'Opgepakte verzetsman. Gewond, maar kan nog lopen en een steen gooien.'};
const clear=[[33,13,54,31],[7,3,22,14],[26,18,33,25],[55,2,66,11],[53,29,60,36]];

function buildMap(){
 newMap();
 vegetate(9901,(x,y)=>{for(const[a,b,c,d]of clear)if(x>=a&&x<=c&&y>=b&&y<=d)return -1;
  const by=BEEK.cy(x+.5);if(Math.abs(y-by)<3)return -.15;return .2;},.74,.58);
 blob(3,30.6,2.6,'.');blob(63.5,42.5,2.6,'.');blob(22,32,2.4,'.');blob(46,6,2.6,'.');blob(12,22,2.2,'.');
 boulders([[24,14,3],[52,38,3],[6,40,2],[32,4,3]]);
 underRect(34,14,53,30);underRect(8,4,21,13);
 paintWater(WATER);
 const brS=placeVBridge(BEEK,56.5),brW=placeVBridge(BEEK,14.5);
 const roads=layRoads([
  {k:'road',hw:.9,P:[[-.5,34],[8,33.6],[16,30],[22,25],[28,24.2],[34.6,22],[46,22],[52.6,22],[58,17],[60.6,10],[61,6.6]]},
  {k:'road',hw:.8,P:[[22,25],[17,18],[14,13],[13,9.6]]},
  {k:'road',hw:.8,P:[[46,22.6],[48,30],[54,34.6],[56.5,36],[56.5,BEEK.cy(56.5)],[57,44],[57.4,46.5]]},
  {k:'path',hw:.55,P:[[14.5,30.8],[14.5,BEEK.cy(14.5)],[14,44],[13,46.5]]},
  {k:'path',hw:.5,P:[[3,31.6],[6,26],[10,22],[13,20]]},
  {k:'path',hw:.5,P:[[29.5,23.4],[27,15],[26.4,11.6]]},
  {k:'path',hw:.5,P:[[46,7],[52,8],[56,7]]},
  {k:'path',hw:.5,P:[[61,43.6],[58,41]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(34,14,53,30);fenceRect(8,4,21,13);fenceRect(56,3,65,10);
 S.tanks=[{x:37,y:18},{x:42,y:18},{x:47,y:18}].map(t=>({...t,w:2,h:2,kind:'tank',group:'depot',destroyed:false}));
 S.tanks.push({x:59,y:7,w:1,h:1,kind:'mast',group:'mast',destroyed:false});
 for(const t of S.tanks)if(t.kind==='tank')rect(t.x,t.y,t.x+1,t.y+1,'F');
 S.map[7][59]='M';
 for(const g of PROPS.gens)S.map[g.y][g.x]='G';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[36,24],[36,25],[51,24],[51,25],[44,28],[45,28],[50,20],[51,20]],'c');setT([[37,25],[52,27],[39,15],[40,15]],'o');
 setT([[19,10],[19,11],[9,11]],'c');setT([[63,8],[63,9]],'c');
 const exfil=[];for(let y=41;y<=44;y++)for(let x=62;x<=65;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[35,15],tower:true,beamMid:PI*.75,beamSpan:.8},
  {p:[52,29],tower:true,beamMid:PI*.2,beamSpan:.8},
  {p:[33,21],looks:[PI,PI/2,-PI/2]},
  {p:[33,23],looks:[PI,PI/2,-PI/2]},
  {route:[[36,16],[51,16],[51,22]]},
  {route:[[36,28],[50,28],[50,23],[36,23]]},
  {p:[44,21],looks:[0,PI,PI/2,-PI/2]},
  {p:[53,23],looks:[0,PI/2,-PI/2]},
  {route:[[9,5],[20,5],[20,12],[9,12]]},
  {p:[13,13],looks:[PI/2,PI,0]},
  {p:[15,10],looks:[PI/2,0]},
  {p:[8,7],tower:true,beamMid:PI*.6,beamSpan:.9},
  {route:[[22,25],[17,18],[14,14]]},
  {route:[[10,33],[22,26],[33,22]]},
  {p:[29,24],looks:[PI/2,PI,0]},
  {route:[[26,11],[26,22]]},
  {p:[57,8],looks:[PI,PI/2,-PI/2]},
  {route:[[57,4],[64,4],[64,9]]},
  {route:[[53,21],[58,17],[60,11]]},
  {route:[[47,30],[54,35],[57,37]]},
  {p:[56,35],looks:[PI/2,PI,0]},
  {p:[57,BEEK.cy(56.5)+3|0],looks:[PI,0]},
  {p:[14,BEEK.cy(14.5)-3|0],looks:[PI/2,PI,0]},
  {route:[[40,32],[52,32],[52,36],[40,36]]},
  {route:[[46,6],[46,11],[52,11]]},
  {route:[[22,33],[30,33],[30,28]]},
  {p:[63,13],looks:[PI,PI/2,-PI/2]},
  {dog:true,route:[[24,16],[24,22]]},
  {dog:true,route:[[36,22],[51,22]]},
  {dog:true,route:[[40,33],[52,35]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[brS,brW],roads,dock:[],exfil,flare:[64.6,41.4]};
}

export const MISSION={
 id:'ijzeren-woud',name:'Operatie IJzeren Woud',time:'Nacht',hard:true,W,H,
 sub:'Brandstofdepot, gevangenkamp en zendmast diep in het bos. Vijf man.',
 BRIEF:`<p>Diep in het bos ligt een brandstofdepot dat de hele vijandelijke divisie bevoorraadt. Blaas alle drie de tanks op. In een kamp ten noordwesten zit verzetsman Wim gevangen, en op de heuvel in het noordoosten staat een zendmast die het depot met het hoofdkwartier verbindt. Haal Wim eruit en leg de mast plat.</p>
<p>Het depot is fel verlicht. De schijnwerpers hangen aan een aggregaat in de zuidwesthoek, en op drie torens draaien zoeklichten. Ruben saboteert het licht, Mira houdt de radio stil, Lotte dekt, Bram doet het mes, Jens heeft drie ladingen en Ruben rijdt als het moet ook een vrachtwagen het depot in. Ga daarna over de beek naar het ophaalpunt in het zuidoosten.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:3}},['bram','lotte','jens','mira','ruben']),START_CAM:[8,28],
 POSTNAMES:['toren west','toren oost','depotpoort noord','depotpoort zuid','depot noord','depot zuid','tussen de tanks','depotpoort oost','kamp','kamppoort','barak','kamptoren','kampweg','bosweg','boswachterij','vijverpad','mast','mastomheining','heuvelweg','zuidweg','schuur','beekbrug oost','beekbrug west','zuidbos','noordbos','open plek','oostrand'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,GUARD_FAR:7,RADIO:35,
 AMBIENT:{dark:'rgba(6,12,30,.64)',mini:'rgba(10,16,36,.32)',fog:0},
 OBJECTIVES:[
  {id:'wim',type:'rescue',at:[12.5,10.4],face:PI/2,who:PILOOT,text:'Bevrijd Wim uit het gevangenkamp',doneText:'Wim is vrij en sluit zich aan!'},
  {id:'depot',type:'destroy',text:'Blaas alle drie de brandstoftanks op',doneText:'Het depot staat in brand!'},
  {id:'mast',type:'destroy',text:'Blaas de zendmast op de heuvel op',doneText:'De zendmast ligt plat!'},
 ],
 EXFIL:{text:'Over de beek naar het zuidoosten',icon:'flare',go:'Over de beek naar het ophaalpunt in het zuidoosten!',win:'Het depot brandt, de mast zwijgt en Wim is vrij. De divisie staat zonder brandstof.'},
 OFFICERS:[10],
 buildMap,
};
