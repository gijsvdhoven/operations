// Missie 12 (zwaar, finale): Operatie Zwaar Water — fabriekscomplex met het hele team van zes
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate} from '../engine/mapkit.js';

const W=68,H=46;
const STARTS=[[3,41],[2,42],[4,42],[3,43],[5,41],[2,40]];
const RIVIER={kind:'river',cx:y=>12+1.3*Math.sin(y*.13+1)+.4*Math.sin(y*.5),hw:()=>1.6};
const MEER={kind:'pond',x:60,y:7,r:4.6,s:.9};
const WATER=[RIVIER,MEER];
const BUILDINGS=[
 {x0:24,y0:12,x1:33,y1:16,roof:'arch',ridge:'h'},
 {x0:24,y0:20,x1:33,y1:24,roof:'arch',ridge:'h'},
 {x0:38,y0:11,x1:45,y1:15,roof:'slate',ridge:'h',chimney:true,antenna:true,door:{x:41.5,y:16,s:'s'}},
 {x0:47,y0:25,x1:51,y1:28,roof:'metal',ridge:'v',door:{x:47,y:26.5,s:'w'}},
 {x0:24,y0:29,x1:28,y1:31,roof:'wood',ridge:'h',door:{x:26,y:32,s:'s'}},
 {x0:52,y0:14,x1:54,y1:16,roof:'tiles',ridge:'v',door:{x:52,y:15.5,s:'w'}},
 {x0:20,y0:3,x1:24,y1:5,roof:'tiles',ridge:'h',chimney:true,door:{x:22,y:6,s:'s'}},
];
const LAMPS=[
 {x:36,y:19,r:2.8,grid:'noord'},{x:41.5,y:16.6,r:2.6,grid:'noord'},{x:46,y:19,r:2.8,grid:'noord'},{x:23,y:18,r:2.6,grid:'noord'},{x:34.6,y:12,r:2.4,grid:'noord'},
 {x:36,y:27,r:2.8,grid:'zuid'},{x:42,y:31,r:2.8,grid:'zuid'},{x:46.4,y:26.5,r:2.4,grid:'zuid'},{x:26,y:32.6,r:2.4,grid:'zuid'},{x:31,y:27,r:2.6,grid:'zuid'},
 {x:20.6,y:22.6,r:2.6},{x:52,y:22.6,r:2.6},{x:22,y:6.6,r:2.2},{x:57.4,y:12.6,r:2.2},
];
const PROPS={mgs:[{x:19,y:25,a:3.14},{x:54,y:25,a:0}],racks:[{x:24,y:6}],trucks:[{x:44,y:21},{x:30,y:34}],gens:[{x:35,y:10,grid:'noord'},{x:46,y:34,grid:'zuid'}],gates:[{x:20.8,y:22.6},{x:51.4,y:22.6}],
 wagons:[{x:31,y:38,len:3,col:[96,84,64]},{x:35,y:38,len:3,col:[112,70,46]}],moored:[{x:62,y:5,len:2.6,a:.4,col:'#4d3a2a'}]};
const YARDS=[{rect:[21.5,9.5,51.5,35.5],kind:'concrete'},{ell:[22,6.6,3.4,1.8]},{ell:[55.6,11,3,2.2]}];
const HANNA={id:'hanna',name:'Hanna',role:'Scheikundige',icon:'docs',ring:[200,230,250],uni:[150,150,140],trim:[90,90,84],head:'bare',gun:'none',ab:['stone','none'],ammo:0,bombs:0,dragSpd:30,hp:2,
 desc:'Gevangen scheikundige. Kan niet vechten, wel een steen gooien.'};

function buildMap(){
 newMap();
 vegetate(1212,(x,y)=>{if(x>=21&&x<=52&&y>=9&&y<=36)return -1;const rc=RIVIER.cx(y+.5);if(x<rc-2)return .12;if(y>=40)return .1;if(x>=60&&y>=16)return .15;return -.32;});
 blob(3,41.6,2.8,'.');blob(57,12.6,2.4,'.');
 boulders([[18,42,3],[56,42,3],[60,22,2],[6,10,2]]);
 underRect(19,1,26,8);
 paintWater(WATER);
 const bA=placeBridge(RIVIER,22.5),bB=placeBridge(RIVIER,38.4);bB.style='steel';
 const roads=layRoads([
  {k:'road',hw:1,P:[[-.5,22.6],[RIVIER.cx(22.5),22.5],[bA.xr+.4,22.5],[20.8,22.6],[36,22.6],[51.4,22.6],[60,24],[68.5,24.4]]},
  {k:'rail',hw:.7,P:[[-.5,38.4],[RIVIER.cx(38.4),38.4],[30,38.4],[40,38.4],[46,37],[50,35.6]]},
  {k:'road',hw:.8,P:[[36,22.6],[36,36],[34,38],[30,44],[29,46.5]]},
  {k:'road',hw:.75,P:[[36,22.6],[36,17.6],[41.5,16.4]]},
  {k:'path',hw:.55,P:[[22,6.4],[18,10],[16,18],[16.4,22.4]]},
  {k:'path',hw:.55,P:[[51.4,22.6],[55,16],[56.4,11]]},
  {k:'path',hw:.5,P:[[3,40.6],[6,34],[8,28],[9.4,22.8]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(21,9,52,36);
 // tanks met zwaar water
 S.tanks=[{x:38,y:24},{x:41,y:24},{x:44,y:28}].map(t=>({...t,w:2,h:2,kind:'tank',group:'water',destroyed:false}));
 for(const t of S.tanks)rect(t.x,t.y,t.x+1,t.y+1,'F');
 for(const g of PROPS.gens)S.map[g.y][g.x]='G';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 for(const w of PROPS.wagons)rect(w.x,w.y,w.x+w.len-1,w.y,'v');
 setT([[23,10],[24,10],[34,17],[35,17],[49,30],[50,30],[29,33],[48,12],[49,12]],'c');setT([[22,26],[22,27],[50,33],[33,33]],'o');
 setT([[19,21],[19,24],[53,21],[53,24]],'s');
 hedge([[54,26],[60,30]],.6);hedge([[4,30],[9,30.4]],.55);
 // steiger aan het meer
 const dock=[];for(let y=8;y<=10;y++)for(let x=56;x<=57;x++){S.map[y][x]='E';dock.push([x,y]);}
 S.GD=[
  {p:[20,21],looks:[PI,PI/2,-PI/2]},
  {p:[20,24],looks:[PI,PI/2,-PI/2]},
  {p:[52,21],looks:[0,PI/2,-PI/2]},
  {p:[52,24],looks:[0,PI/2,-PI/2]},
  {p:[22,10],tower:true,beamMid:PI*.75,beamSpan:.9},
  {p:[51,10],tower:true,beamMid:-PI*.25,beamSpan:.9},
  {p:[22,35],tower:true,beamMid:PI*.75,beamSpan:.9},
  {p:[51,35],tower:true,beamMid:PI*.25,beamSpan:.9},
  {route:[[23,18],[34,18],[34,26],[23,26]]},
  {route:[[37,18],[50,18],[50,24],[37,24]]},
  {route:[[34,19],[40,19]]},
  {p:[50,31],looks:[PI,-PI/2]},
  {route:[[37,27],[43,27],[43,33],[37,33]]},
  {p:[40,22],looks:[PI/2,PI]},
  {route:[[23,33],[35,33]]},
  {p:[34,11],looks:[PI/2,0,PI]},
  {p:[47,34],looks:[PI,0]},
  {route:[[23,11],[36,11],[36,8]]},
  {route:[[46,11],[50,11],[50,16]]},
  {p:[Math.floor(bA.xl)-2,23],looks:[0,PI,PI/2]},
  {p:[Math.ceil(bA.xr)+1,22],looks:[PI,0,-PI/2]},
  {p:[Math.ceil(bB.xr)+2,37],looks:[PI,0,-PI/2]},
  {route:[[16,10],[16,20]]},
  {route:[[18,26],[18,34],[28,40]]},
  {p:[22,7],looks:[PI/2,PI,0]},
  {route:[[54,17],[57,13],[60,14]]},
  {route:[[55,25],[66,25],[62,34]]},
  {route:[[38,40],[50,40],[52,44]]},
  {p:[30,43],looks:[-PI/2,PI,0]},
  {route:[[6,20],[6,8],[9,4]]},
  {p:[56,19],looks:[PI,PI/2,-PI/2]},
  {route:[[24,7],[34,5],[40,5]]},
  {dog:true,route:[[24,27],[34,27]]},
  {dog:true,route:[[38,34],[44,34]]},
  {dog:true,route:[[55,26],[60,31]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[bA,bB],roads,dock,exfil:dock,boat:{x:59*T,y:9.4}};
}

export const MISSION={
 id:'zwaar-water',name:'Operatie Zwaar Water',time:'Nacht',hard:true,W,H,
 sub:'Finale: bevrijd de scheikundige, steel de formules en blaas de tanks op. Het hele team van zes.',
 BRIEF:`<p>Dit is de grootste opdracht tot nu toe. In dit fabriekscomplex werkt de vijand aan iets waarvan het einde van de oorlog kan afhangen. Ze dwingen scheikundige Hanna om voor hen te werken. Haal haar uit de werkplaats aan de oostkant, steel de formules uit het hoofdgebouw en blaas alle drie de tanks met zwaar water op. Een boot wacht aan de steiger bij het meer in het noordoosten.</p>
<p>Het terrein is omheind en vier torens houden het met zoeklichten in de gaten. De schijnwerpers hangen aan twee aggregaten, één in het noorden en één in het zuiden. Je hebt het hele team: Bram, Lotte, Jens, Sanne, Ruben en Mira. Jens heeft vier ladingen.</p>`,
 COMMANDO_DEFS:team(STARTS,{jens:{bombs:4}},['bram','lotte','jens','mira','ruben','sanne']),START_CAM:[8,38],
 POSTNAMES:['westpoort noord','westpoort zuid','oostpoort noord','oostpoort zuid','toren noordwest','toren noordoost','toren zuidwest','toren zuidoost','hallen','hoofdplein','hoofdgebouw','werkplaats','tankput','tussen de tanks','zuidhallen','aggregaat noord','aggregaat zuid','noordkant','noordoosthoek','brug west','brug oost','spoorbrug','westoever','zuidwestpad','directiehuis','meerpad','oostveld','zuidspoor','zuidweg','westbos','oostwacht','noordweg'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,GUARD_FAR:7.5,RADIO:30,
 NOISE:[{x:28.5,y:14,r:4.2},{x:28.5,y:22,r:4.2}],
 AMBIENT:{dark:'rgba(6,10,28,.66)',mini:'rgba(10,14,34,.32)',fog:0,crickets:false},
 OBJECTIVES:[
  {id:'hanna',type:'rescue',at:[46.4,26.6],face:PI,who:HANNA,text:'Bevrijd Hanna uit de werkplaats aan de oostkant',doneText:'Hanna is vrij en gaat met jullie mee!'},
  {id:'formules',type:'pickup',at:[41.5,16.6],item:'formules',icon:'docs',text:'Steel de formules uit het hoofdgebouw',doneText:'Formules buitgemaakt!'},
  {id:'water',type:'destroy',text:'Blaas alle drie de tanks met zwaar water op',doneText:'De tanks zijn vernietigd!'},
 ],
 EXFIL:{text:'Naar de boot aan het meer',icon:'boat',go:'Iedereen naar de boot aan het meer!',win:'Hanna is veilig, de formules zijn binnen en de tanks zijn leeg. Missie volbracht.'},
 OFFICERS:[24],
 buildMap,
};
