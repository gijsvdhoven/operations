// Oefenterrein: een apart level waar alles beschikbaar is om mee te testen.
// Alle acht specialisten, kogels en ladingen raken niet op, en niemand kan sneuvelen.
import {S} from '../state.js';
import {PI,T} from '../core.js';
import {team} from './team.js';
import {blob,boulders,clearGuardPaths,fenceRect,hedge,layRoads,newMap,paintWater,placeBridge,rect,setT,underRect,vegetate,massif} from '../engine/mapkit.js';

const STARTS=[[3,26],[4,26],[5,26],[3,27],[4,27],[5,27],[3,28],[4,28]];
const RIVIER={kind:'river',cx:y=>32.5+1.2*Math.sin(y*.2),hw:()=>1.5};
const WATER=[RIVIER,{kind:'pond',x:9,y:9,r:1.9,s:.7}];
const BUILDINGS=[
 {x0:12,y0:4,x1:15,y1:6,roof:'tiles',ridge:'h',chimney:true,door:{x:13.5,y:7,s:'s'}},
 {x0:38,y0:5,x1:40,y1:7,roof:'metal',ridge:'h',door:{x:39,y:8,s:'s'}},
 {x0:42,y0:15,x1:45,y1:17,roof:'wood',ridge:'h',door:{x:43.5,y:18,s:'s'}},
];
const LAMPS=[
 {x:40.5,y:11.5,r:2.8,grid:'depot'},{x:44.5,y:11.5,r:2.8,grid:'depot'},{x:39,y:8.6,r:2.4,grid:'depot'},
 {x:13.5,y:7.6,r:2.2},{x:42,y:23.4,r:2.2},
];
const PROPS={mgs:[{x:22,y:19,a:0}],trucks:[{x:9,y:15},{x:39,y:18}],gens:[{x:38,y:14,grid:'depot'}],racks:[{x:16,y:7},{x:45,y:19}],boats:[{x:32,y:20,face:PI/2}],gates:[]};
const YARDS=[{rect:[36.5,3.5,46.5,20.5],kind:'concrete'},{ell:[14,8,3.6,1.8]},{ell:[20,20,3.4,2.4]}];
const FIELDS=[{rect:[20,25,28,30],crop:'wheat',dir:'h'}];

function buildMap(){
 newMap();
 vegetate(4242,(x,y)=>{if(x<=1||y>=30||y<=1)return .28;if(x>=36)return -1;if(x>11&&x<29&&y>9&&y<24)return -.7;return -.35;});
 blob(4,27,2.6,'.');
 boulders([[24,14,2],[6,4,2],[28,29,2]]);
 // een rotsknobbel met een klimplek voor Bram
 massif(22.5,5,3.6,2,9);
 underRect(36,3,47,21);
 paintWater(WATER);
 const brug=placeBridge(RIVIER,9);
 const roads=layRoads([
  {k:'road',hw:.9,P:[[4,31.5],[8,24],[8.5,16],[14,12.6],[22,11],[29,9.2],[RIVIER.cx(9),9],[brug.xr+.4,9],[38,9.6],[42,12.5],[43.5,18]]},
  {k:'path',hw:.55,P:[[8.6,14],[11,9.6],[13.5,7.6]]},
  {k:'path',hw:.5,P:[[8,22],[14,21],[18,20.6]]},
  {k:'path',hw:.5,P:[[RIVIER.cx(25)+2,25],[38,24],[41,24]]},
 ]);
 for(const b of BUILDINGS)rect(b.x0,b.y0,b.x1,b.y1,'#');
 fenceRect(36,3,47,21);
 // kleine ren met de gevangene (hek knippen of de poort zoeken)
 fenceRect(40,24,45,29);
 // doelen: een brandstoftank in het depot en een zendmast bij de ren
 S.tanks=[{x:41,y:9,w:2,h:2,kind:'tank',group:'tank',destroyed:false},{x:46,y:27,w:1,h:1,kind:'mast',group:'mast',destroyed:false}];
 rect(41,9,42,10,'F');S.map[27][46]='M';
 for(const g of PROPS.gens)S.map[g.y][g.x]='G';
 for(const tr of PROPS.trucks)rect(tr.x,tr.y,tr.x+2,tr.y,'v');
 // brandstofvaten: een groepje bij het kampvuur en twee naast de tank
 setT([[19,19],[20,19],[19,20],[44,9],[44,10]],'o');
 setT([[37,4],[37,5],[46,4],[38,19]],'c');
 hedge([[11,17],[11.4,23]],.55);hedge([[16,24],[25,23.6]],.55);
 const exfil=[];for(let y=0;y<=2;y++)for(let x=39;x<=42;x++){S.map[y][x]='.';exfil.push([x,y]);}
 S.GD=[
  {p:[22,21],looks:[PI,-PI/2]},
  {p:[18,21],looks:[0,-PI/2]},
  {p:[21,18],looks:[PI/2,PI]},
  {p:[Math.floor(RIVIER.cx(16))-3,16],looks:[PI,PI/2]},
  {route:[[10,11],[22,11]]},
  {p:[16,8],looks:[PI/2,0]},
  {p:[Math.floor(brug.xl)-2,10],looks:[0,PI/2]},
  {p:[46,5],tower:true,beamMid:PI*.75,beamSpan:.9},
  {route:[[37,12],[46,12],[46,14],[37,14]]},
  {p:[43,8],looks:[PI,PI/2]},
  {p:[41,19],looks:[-PI/2,PI]},
  {route:[[38,23],[46,23]]},
  {p:[39,26],looks:[0,-PI/2]},
  {dog:true,route:[[37,16],[37,20],[40,20]]},
 ];
 for(const g of S.GD)if(g.tower)S.map[g.p[1]][g.p[0]]='W';
 clearGuardPaths(S.GD,STARTS);
 S.LAY={bridges:[brug],roads,dock:[],exfil,flare:[42.6,.6]};
}

export const MISSION={
 id:'oefenterrein',name:'Oefenterrein',time:'Schemering',sandbox:true,
 sub:'Alles om mee te oefenen: alle zes specialisten, kogels en ladingen raken niet op, niemand sneuvelt.',
 BRIEF:`<p>Een oefenterrein om alles uit te proberen. Kogels, bommen, stoorzenders, orders en struikeldraden raken niet op, en wie neergaat, staat meteen weer op.</p>
<p>Wat je hier vindt: een rivier met een rubberboot en een bewaker aan de waterkant (voor Sanne), twee vrachtwagens (voor Ruben), kledingrekken (voor Mira), een mitrailleursnest (voor Ruben), een klimplek in de rotsen (voor Bram), een kampvuur met brandstofvaten tussen drie bewakers, een fel verlicht depot met een aggregaat (voor Ruben), een zoeklichttoren, een waakhond, hoog gras, bosjes en een hek. Als doelen staan er een brandstoftank, een zendmast, een gevangene in een ren en documenten bij het huisje. Het ophaalpunt ligt ten noorden van het depot.</p>`,
 COMMANDO_DEFS:team(STARTS,{},['bram','lotte','jens','sanne','ruben','mira']),START_CAM:[8,24],
 POSTNAMES:['kampvuur oost','kampvuur west','kampvuur noord','waterkant','akkerweg','huisje','brug','toren','depot','depotdeur','loods','renweg','ren'],
 BUILDINGS,LAMPS,PROPS,WATER,YARDS,FIELDS,NOISE:[{x:25,y:5,r:3}],GRASS:[[16,27,2.6],[27,16,2.2]],
 AMBIENT:{dark:'rgba(40,36,70,.3)',mini:'rgba(30,26,60,.18)',fog:0},
 OBJECTIVES:[
  {id:'docs',type:'pickup',at:[13.5,7.7],item:'documenten',icon:'docs',text:'Pak de documenten bij het huisje',doneText:'Documenten gepakt!'},
  {id:'tank',type:'destroy',text:'Blaas de brandstoftank in het depot op',doneText:'Tank opgeblazen!'},
  {id:'mast',type:'destroy',text:'Blaas de zendmast bij de ren op',doneText:'Mast opgeblazen!'},
  {id:'joost',type:'rescue',at:[42.5,26.5],face:PI/2,who:{id:'joost',name:'Joost',role:'Gevangene',icon:'stone',ring:[220,220,200],uni:[120,110,90],trim:[80,72,58],head:'bare',gun:'none',ab:['stone','none'],ammo:0,bombs:0,dragSpd:30,hp:2,desc:''},text:'Bevrijd de gevangene uit de ren',doneText:'Gevangene bevrijd!'},
 ],
 EXFIL:{text:'Naar het ophaalpunt ten noorden van het depot',icon:'flare',go:'Naar het ophaalpunt ten noorden van het depot!',win:'Oefening geslaagd. Alles werkt, nu het echte werk.'},
 OFFICERS:[5],CLIMB:[[17,5,28,5]],
 buildMap,
};
