// Missie 11 (zwaar): Operatie Grensovergang — brug, douanepost en zendmast aan een grensrivier in de mist
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=68,H=46;
const STARTS=[[3,4],[2,5],[4,5],[3,6],[5,4]];
const GRENS={kind:'river',cx:y=>36+1.6*Math.sin(y*.12+.4)+.4*Math.sin(y*.45),hw:y=>1.9+.25*Math.sin(y*.3)};
const WATER=[GRENS,{kind:'pond',x:12,y:30,r:1.8,s:.5},{kind:'pond',x:60,y:38,r:1.6,s:2}];
const BUILDINGS=[
 {x0:22,y0:17,x1:27,y1:19,roof:'wood',ridge:'h',door:{x:24.5,y:20,s:'s'}},
 {x0:22,y0:25,x1:25,y1:27,roof:'tiles',ridge:'h',chimney:true,door:{x:23.5,y:24,s:'s'}},
 {x0:44,y0:17,x1:48,y1:20,roof:'tiles',ridge:'h',chimney:true,antenna:true,door:{x:46,y:21,s:'s'}},
 {x0:51,y0:25,x1:57,y1:28,roof:'metal',ridge:'h',vents:true,door:{x:54,y:24,s:'s'}},
 {x0:58,y0:9,x1:60,y1:10,roof:'metal',ridge:'h',door:{x:59,y:11,s:'s'}},
 {x0:8,y0:12,x1:11,y1:14,roof:'tiles',ridge:'v',chimney:true,door:{x:9.5,y:15,s:'s'}},
 {x0:50,y0:36,x1:53,y1:38,roof:'wood',ridge:'v',door:{x:50,y:37,s:'w'}},
];
const LAMPS=[{x:30,y:21,r:2.6},{x:30,y:23.4,r:2.6},{x:42.6,y:21,r:2.6},{x:42.6,y:23.4,r:2.6},{x:24.5,y:20.6,r:2.2},{x:46,y:21.6,r:2.4},{x:54,y:23.4,r:2.2},{x:59,y:11.6,r:2},{x:9.5,y:15.6,r:2}];
const PROPS={trucks:[{x:18,y:23},{x:49,y:23}],gates:[{x:28.6,y:22.2},{x:44.4,y:22.2}]};
const YARDS=[{ell:[25,21.6,5,2.2]},{ell:[47,22.4,5,2]},{rect:[50.5,22.5,58.5,29.5]},{rect:[55.5,6.5,63.5,13.5]},{ell:[9.6,16,3,1.6]}];
const FIELDS=[{rect:[4,18,14,24],crop:'wheat',dir:'h'},{rect:[14,34,26,41],crop:'plough',dir:'v'},{rect:[46,30,56,34.5],crop:'green',dir:'h'},{rect:[16,4,26,10],crop:'green',dir:'v'}];

function buildMap(){
 newMap();
 vegetate(1111,(x,y)=>{const rc=GRENS.cx(y+.5);if(x<=3)return .25;if(y>=43&&x>20)return .25;if(x>=64)return .25;if(y<=2&&x>12)return .2;
  if(Math.abs(x-rc)<4.5&&Math.abs(y-22)>4)return -.05;return -.34;});
 blob(3.2,4.6,2.6,'.');blob(3.4,41.4,2.6,'.');
 boulders([[30,4,3],[40,42,3],[64,20,2],[6,26,2]]);
 underRect(50,22,59,30);underRect(55,6,64,14);
 paintWater(WATER);
 const bR=placeBridge(GRENS,22.3);bR.style='steel';
 const bN=placeBridge(GRENS,6.5);
 const roads=layRoads([
  {k:'road',hw:1,P:[[-.5,21],[12,21.4],[20,22],[29,22.3],[GRENS.cx(22.3),22.3],[44,22.3],[52,22.6],[60,20],[68.5,19]]},
  {k:'road',hw:.8,P:[[52,22.6],[58,16],[59,11.6]]},
  {k:'road',hw:.75,P:[[12,21.4],[10,17],[9.6,15.4]]},
  {k:'path',hw:.55,P:[[3,5.6],[10,6.6],[20,6.8],[GRENS.cx(6.5),6.5],[46,6.6],[52,8],[56,10]]},
  {k:'path',hw:.55,P:[[20,22],[18,30],[10,34],[4,40.6]]},
  {k:'path',hw:.5,P:[[44,22.6],[44,32],[50,36.6]]},
  {k:'path',hw:.5,P:[[23.6,24],[23.6,22.6]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(50,22,59,30);fenceRect(55,6,64,14);
 const wx=Math.floor(bR.xl)-2,ex=Math.ceil(bR.xr)+1;
 S.tanks=[{x:wx,y:19,w:2,h:2,kind:'pier',group:'brug',destroyed:false},{x:ex,y:24,w:2,h:2,kind:'pier',group:'brug',destroyed:false},{x:61,y:11,w:1,h:1,kind:'mast',group:'mast',destroyed:false}];
 for(const t of S.tanks)if(t.kind==='pier')rect(t.x,t.y,t.x+1,t.y+1,'P');
 S.map[11][61]='M';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 setT([[21,20],[21,21],[27,24],[28,24],[57,24]],'c');setT([[26,20],[49,21],[56,8]],'o');
 setT([[31,20],[31,24],[41,20],[41,24]],'s');
 hedge([[4,16.6],[14,17]],.6);hedge([[14.6,18],[14.8,24]],.6);hedge([[46,29.4],[56,29.6]],.55);hedge([[16,10.6],[26,11]],.6);
 const exfil=[];for(let y=40;y<=43;y++)for(let x=2;x<=5;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[29,21],looks:[0,PI,-PI/2]},
  {p:[29,24],looks:[0,PI,PI/2]},
  {p:[43,21],looks:[PI,0,-PI/2]},
  {p:[43,24],looks:[PI,0,PI/2]},
  {p:[31,27],tower:true,beamMid:-PI*.25,beamSpan:.9},
  {p:[41,17],tower:true,beamMid:PI*.75,beamSpan:.9},
  {route:[[19,17],[28,16],[28,26],[19,26]]},
  {route:[[44,16],[50,16],[50,21],[44,21]]},
  {p:[46,22],looks:[PI/2,PI,0]},
  {route:[[51,23],[58,23],[58,29],[51,29]]},
  {p:[54,24],looks:[-PI/2,PI,0]},
  {p:[57,12],looks:[PI,PI/2,-PI/2]},
  {route:[[56,7],[63,7],[63,13]]},
  {p:[Math.floor(bN.xl)-2,6],looks:[0,PI,PI/2]},
  {p:[Math.ceil(bN.xr)+1,7],looks:[PI,0,-PI/2]},
  {route:[[GRENS.cx(10)-4|0,10],[GRENS.cx(18)-4|0,18]]},
  {route:[[GRENS.cx(27)+4|0,27],[GRENS.cx(40)+4|0,40]]},
  {route:[[GRENS.cx(27)-4|0,27],[GRENS.cx(40)-4|0,40]]},
  {p:[10,16],looks:[PI/2,PI,0]},
  {route:[[14,21],[4,21]]},
  {route:[[18,29],[10,34],[10,40]]},
  {p:[51,37],looks:[PI,PI/2]},
  {route:[[44,30],[44,38],[56,40]]},
  {route:[[60,17],[66,17],[66,25]]},
  {route:[[20,4],[30,4],[30,10]]},
  {p:[18,38],looks:[-PI/2,PI,0]},
  {route:[[46,4],[52,8],[52,13]]},
  {p:[26,30],looks:[-PI/2,PI/2,0]},
  {dog:true,route:[[20,24],[28,24]]},
  {dog:true,route:[[45,25],[49,26],[49,31]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[bR,bN],roads,dock:[],exfil,flare:[4.6,40.4]};
}

export const MISSION={
 id:'grensovergang',name:'Operatie Grensovergang',time:'Ochtendmist',hard:true,W,H,
 sub:'Steel het douaneregister, blaas de grensbrug en de zendmast op. Vijf man, dichte mist.',
 BRIEF:`<p>Over deze grensbrug komen de versterkingen binnen. Aan de overkant ligt in het douanehuis een register met de namen van iedereen die voor de vijand werkt. Steel het, blaas beide landhoofden van de brug op en leg ook de zendmast op de oostheuvel plat. Ontsnap daarna naar de bosrand in het zuidwesten.</p>
<p>Er hangt dichte mist: de bewakers zien minder ver, maar jij ook. Aan beide kanten van de brug staat een slagboom met wachtposten, en op beide oevers draait een zoeklicht. Noor verkent, Mira stoort de radio en stuurt bewakers weg, Lotte dekt, Bram doet het mes en Jens heeft vier bommen.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:4}},['noor','mira','bram','lotte','jens']),START_CAM:[8,8],
 POSTNAMES:['slagboom west noord','slagboom west zuid','slagboom oost noord','slagboom oost zuid','toren west','toren oost','grenskamp west','douanehuis','douaneplein','kazerne','kazernedeur','mast','mastomheining','voetbrug west','voetbrug oost','westoever noord','oostoever zuid','westoever zuid','boerderij','landweg','zuidpad','schuur','oostpad','oostrand','noordakkers','zuidakkers','noordoost','wachthuis'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS,GUARD_FAR:6,RADIO:35,
 AMBIENT:{dark:'rgba(70,84,108,.24)',mini:'rgba(60,70,90,.16)',fog:.2,crickets:false},
 OBJECTIVES:[
  {id:'register',type:'pickup',at:[46,21.6],item:'register',icon:'docs',text:'Steel het register uit het douanehuis aan de overkant',doneText:'Register buitgemaakt!'},
  {id:'brug',type:'destroy',text:'Blaas beide landhoofden van de grensbrug op',doneText:'De grensbrug is onbruikbaar!'},
  {id:'mast',type:'destroy',text:'Blaas de zendmast op de oostheuvel op',doneText:'De zendmast ligt plat!'},
 ],
 EXFIL:{text:'Naar de bosrand in het zuidwesten',icon:'flare',go:'Naar de bosrand in het zuidwesten!',win:'De brug ligt in de rivier, de mast zwijgt en het register is binnen.'},
 onGroupDone:{brug:()=>{for(const b of S.LAY.bridges)if(b.style==='steel'){b.broken=true;const mx=Math.floor((b.xl+b.xr)/2);for(let y=21;y<=23;y++)for(let x=mx-1;x<=mx;x++)if(S.map[y][x]==='B')S.map[y][x]='~';}}},
 buildMap,
};
