// Missie 7: Operatie Laatste Trein — een piloot bevrijden uit een goederenwagon en de locomotief opblazen, met het hele specialistenteam
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const STARTS=[[3,28],[2,29],[4,29],[3,30],[4,27]];
const WATER=[{kind:'river',cx:y=>45.6+.5*Math.sin(y*.3),hw:()=>.9}];
const BUILDINGS=[
 {x0:18,y0:6,x1:25,y1:8,roof:'tiles',ridge:'h',chimney:true,door:{x:21.5,y:9,s:'s'}},
 {x0:9,y0:6,x1:11,y1:8,roof:'wood',ridge:'v',door:{x:10,y:9,s:'s'}},
 {x0:32,y0:21,x1:39,y1:24,roof:'metal',ridge:'h',vents:true,door:{x:35.5,y:25,s:'s'}},
 {x0:28,y0:5,x1:29,y1:7,roof:'wood',ridge:'v',antenna:true,door:{x:28,y:6.5,s:'w'}},
];
const LAMPS=[
 {x:14,y:10.4,r:2.6,grid:'perron'},{x:21.5,y:10.4,r:2.6,grid:'perron'},{x:29,y:10.4,r:2.6,grid:'perron'},
 {x:11,y:16.9,r:2.6,grid:'perron'},{x:18,y:16.9,r:2.6,grid:'perron'},{x:33,y:16.3,r:2.6,grid:'perron'},
 {x:35.5,y:25.6,r:2.4},{x:10,y:9.5,r:2},
];
// De goederentrein staat op het middelste spoor; de gemarkeerde wagon is die met de piloot.
const PROPS={mgs:[{x:31,y:12,a:3.14}],racks:[{x:12,y:9}],wagons:[{x:12,y:14,len:3,col:[112,70,46]},{x:16,y:14,len:3,col:[96,84,64]},{x:20,y:14,len:3,col:[118,62,44],mark:true},{x:24,y:14,len:3,col:[84,90,72]}],gens:[{x:31,y:9,grid:'perron'}],trucks:[{x:40,y:26}]};
const YARDS=[{rect:[8,9.4,40,10.6],kind:'concrete'},{rect:[7,16.4,21.5,17.4],kind:'concrete'},{rect:[30.5,20,41,27],kind:'concrete'},{ell:[10,10,3,1.6]}];
const PILOOT={id:'kees',name:'Kees',role:'Piloot',icon:'plane',ring:[200,210,240],uni:[96,90,70],trim:[60,56,42],head:'bare',gun:'none',ab:['stone','none'],ammo:0,bombs:0,dragSpd:30,hp:2,
 desc:'Neergeschoten piloot. Gewond, maar kan nog lopen en een steen gooien.'};

function buildMap(){
 newMap();
 vegetate(7123,(x,y)=>{if(y>=25&&x<20)return .22;if(y<4)return .3;if(x>=42)return .2;if(y>=20&&y<25&&x<28)return -.05;return -.7;});
 blob(3.2,28.8,2.4,'.');blob(24,1.8,2,'.');
 boulders([[5,22,2],[27,29,2],[43,3,2]]);
 underRect(30,20,41,27);
 paintWater(WATER);
 const b1=placeBridge(WATER[0],11.5),b2=placeBridge(WATER[0],14.5);b1.style=b2.style='steel';
 const roads=layRoads([
  {k:'rail',hw:.7,P:[[-.5,11.5],[48.5,11.5]]},
  {k:'rail',hw:.7,P:[[-.5,14.5],[48.5,14.5]]},
  {k:'rail',hw:.7,P:[[-.5,20.5],[12,20.4],[22,18.6],[30,16.6],[38,15.2],[44,14.6]]},
  {k:'road',hw:.85,P:[[36,32.5],[35.6,28],[35.6,25.4]]},
  {k:'road',hw:.75,P:[[35.6,26.6],[40,26.6],[44,25],[48.5,24.6]]},
  {k:'path',hw:.5,P:[[4,27.6],[9,25.6],[16,24.6],[24,25.2],[30,27]]},
  {k:'path',hw:.5,P:[[10,9.4],[8,6],[6,2.4]]},
  {k:'path',hw:.5,P:[[21.5,9.2],[22.6,4],[24,2]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 // locomotief vooraan de trein, wagons erachter
 S.tanks=[{x:28,y:14,w:3,h:1,kind:'loco',group:'loco',destroyed:false}];
 rect(28,14,30,14,'v');
 for(const w of PROPS.wagons)rect(w.x,w.y,w.x+w.len-1,w.y,'v');
 for(const g of PROPS.gens)S.map[g.y][g.x]='G';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[13,8],[14,8],[26,8],[33,8]],'c');setT([[15,8],[34,9],[40,19]],'o');setT([[38,8],[39,8]],'h');
 setT([[30,19],[31,19],[41,22],[41,23]],'c');
 fenceRect(30,20,41,27);
 hedge([[2,18],[10,18.4]],.55);hedge([[20,22.6],[27,22.8]],.55);hedge([[40.6,4],[41,10]],.6);
 const exfil=[];for(let y=0;y<=3;y++)for(let x=22;x<=25;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[21,15],looks:[-PI/2,PI,0]},
  {route:[[8,13],[18,13]]},
  {route:[[34,15],[26,15]]},
  {p:[32,14],looks:[0,PI,PI/2]},
  {p:[42,17],tower:true,beamMid:PI*1.05,beamSpan:.85},
  {route:[[28,10],[38,10]]},
  {p:[21,10],looks:[-PI/4,-PI*3/4]},
  {route:[[21,17],[8,17]]},
  {p:[35,26],looks:[PI/2,PI,0]},
  {route:[[31,21],[31,26],[40,26],[40,21]]},
  {p:[10,10],looks:[PI/2,-PI/2]},
  {p:[31,8],looks:[PI/2,PI]},
  {route:[[6,21],[18,22],[18,25]]},
  {route:[[40,5],[40,10],[43,10]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[b1,b2],roads,dock:[],exfil,flare:[25.4,.6]};
}

export const MISSION={
 id:'laatste-trein',name:'Operatie Laatste Trein',time:'Mistige nacht',
 sub:'Bevrijd de piloot uit de goederentrein en blaas de locomotief op. Vijf man.',
 BRIEF:`<p>Vannacht is een van onze piloten neergeschoten. Ze hebben hem opgesloten in een goederenwagon (die met de gele streep) en bij het eerste licht vertrekt de trein. Haal hem eruit, blaas de locomotief op en verdwijn met z'n allen in het bos ten noorden van het station.</p>
<p>Het is nacht en er hangt dichte mist over het emplacement, dus de bewakers zien minder ver, en jij ook. Lotte kijkt vooruit, Mira houdt de radio stil, Ruben legt het perronlicht plat via het aggregaat achter het station, Jens heeft twee ladingen en Bram doet het stille werk met mes en pistool. De piloot is gewond en loopt langzaam.</p>`,
 COMMANDO_DEFS:team(STARTS,{},['lotte','mira','ruben','jens','bram']),START_CAM:[8,24],
 POSTNAMES:['wagon','middenspoor','zuidspoor','locomotief','seinpost','perron noord','stationsdeur','perron zuid','loods','loodserf','goederenkantoor','aggregaat','spoorberm','noordoost'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,GUARD_FAR:6,
 NOISE:[{x:29.5,y:14.5,r:3}],
 AMBIENT:{dark:'rgba(18,26,46,.5)',mini:'rgba(30,38,60,.22)',fog:.13,crickets:false},
 OBJECTIVES:[
  {id:'piloot',type:'rescue',at:[21.5,13.4],face:PI/2,who:PILOOT,text:'Bevrijd de piloot uit de wagon met de gele streep',doneText:'Piloot bevrijd! Hij sluit zich aan bij het team.'},
  {id:'loco',type:'destroy',text:'Blaas de locomotief op',doneText:'De locomotief is een wrak!'},
 ],
 EXFIL:{text:'Naar het bos ten noorden van het station',icon:'flare',go:'Naar het bos ten noorden van het station!',win:'De piloot is vrij en de trein vertrekt nergens meer heen. Het hele team is veilig.'},
 OFFICERS:[6],
 buildMap,
};
