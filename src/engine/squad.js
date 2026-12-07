// Teamleden: vaardigheden, schieten, slepen, bommen
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {FOV,PI,T,angDiff,angTo,clamp,dist,inBush,inb,tAt,tileOf} from '../core.js';
import {explodeBarrel,spark} from './effects.js';
import {alarm,goAlert,killGuard,makeNoise,spotted} from './guards.js';
import {los,moveAlong,pathWorld} from './path.js';
import {footR,inSafe,isLit} from './vision.js';
import {ring} from './sound.js';
import {updateSpecialTask} from './specialists.js';
import {climbTile,gearTask,leaveMg} from './gear.js';
import {renderObjects} from '../render/objects.js';
import {toast,updateUI} from '../ui.js';

const AB={
 knife:{label:'Mes',icon:'knife',hint:'Tik op een bewaker. Benader hem gebukt van achteren.'},
 pistol:{label:'Pistool',icon:'pistol',range:5,hint:'Tik op een bewaker binnen de cirkel'},
 rifle:{label:'Geweer',icon:'rifle',range:11,hint:'Tik op een bewaker binnen de cirkel'},
 stone:{label:'Steen',icon:'stone',range:8,hint:'Tik waar de steen moet landen'},
 bomb:{label:'Lading',icon:'bomb',hint:'Tik waar Jens de lading moet plaatsen. Laat hem knallen met Ontsteken.'},
 cut:{label:'Knippen',icon:'cut',hint:'Tik op een stuk hek om erdoor te knippen'},
 none:{label:'—',icon:'',hint:''},
 drag:{label:'Slepen',icon:'drag',hint:'Tik op een lichaam om het weg te slepen'},
 scope:{label:'Kijker',icon:'scope',range:16,hint:'Tik op de plek waar Lotte naar moet kijken'},
 call:{label:'Lokroep',icon:'bird',range:9,hint:'Tik waar de bewaker heen moet komen'},
 jam:{label:'Storen',icon:'jam',instant:true,hint:''},
 order:{label:'Order',icon:'order',hint:'Tik op de bewaker die de valse order krijgt',hint2:'Tik nu op de plek waar hij heen moet'},
 lights:{label:'Licht uit',icon:'bulbOff',hint:'Tik op een lamp, een wachttoren of een aggregaat'},
 trap:{label:'Draad',icon:'trap',hint:'Tik waar Jens de struikeldraad moet spannen'},
 drive:{label:'Rijden',icon:'truck',hint:'Tik op een vrachtwagen om in te stappen'},
 engine:{label:'Motor',icon:'engine',hint:'Tik op een geparkeerde vrachtwagen om de motor te starten'},
 dive:{label:'Duiken',icon:'dive',instant:true,hint:''},
 medkit:{label:'Verband',icon:'medkit',hint:'Tik op een gewond teamlid (of op jezelf)'},
 grenade:{label:'Granaat',icon:'grenade',range:7,hint:'Tik waar de granaat moet landen'},
 harpoon:{label:'Harpoen',icon:'harpoon',range:6,hint:'Tik op een bewaker binnen de cirkel'},
 distract:{label:'Afleiden',icon:'talk',hint:'Tik op een bewaker om hem aan de praat te houden (alleen in uniform)'},
 inject:{label:'Spuit',icon:'inject',hint:'Tik op een bewaker. Van achteren werkt het het best.'},
};
function hitChance(c,g,w){
 const d=dist(c,g)/T;let p;
 if(w==='rifle')p=d<=4?.97:.97-(d-4)*.035;else p=d<=2.5?.95:.95-(d-2.5)*.1;
 if(g.path.length&&g.state!=='alert')p*=.8;
 if(g.state==='alert')p*=.75;
 if(c.hp<3)p*=.9;
 if(g.dog)p*=.85;
 return clamp(p,.05,.99);
}
function updateCommando(c,dt){
 if(!c.alive)return;
 if(c.inVeh){c.task=null;c.path=[];return;}
 if(c.mg&&c.path.length)leaveMg(c);
 // zwemmen en duiken (alleen de marinier)
 c.inWater=!!c.swim&&tAt(c)==='~';
 if(!c.inWater&&c.diving){c.diving=false;}
 if(c.diving){c.breath-=dt;if(c.breath<=0){c.diving=false;c.cool.dive=4;sfx.splash();toast(`${c.name} moet even boven water komen`);}}
 if(c.inWater&&c.wasDry){sfx.splash();}c.wasDry=!c.inWater;
 c.hurt=Math.max(0,c.hurt-dt);c.cd=Math.max(0,c.cd-dt);for(const k in c.cool)c.cool[k]=Math.max(0,c.cool[k]-dt);
 const wound=[0,.7,.85,1][Math.max(0,c.hp)];
 if(c.run&&(c.crouch||!c.path.length))c.run=false;
 let speed=(c.drag?c.dragSpd*(c.run?1.4:1):c.crouch?50:c.run?132:84)*wound*(c.drag?1:c.spd||1);
 if(c.inWater)speed=c.diving?40:48;
 const t=c.task;
 if(c.carrying)speed*=.7;
 if(c.climb&&!c.inWater&&climbTile(c))speed=Math.min(speed,34);
 if(t&&!updateSpecialTask(c,t,dt)&&!gearTask(c,t,dt)){
  if(t.type==='knife'){const g=t.target;
   if(!g.alive)c.task=null;
   else{const d=dist(c,g);
    if(d<36){startStruggle(c,g,t.sedate);c.path=[];}
    else{t.re-=dt;if(t.re<=0){c.path=pathWorld(c,g)||[];t.re=.3;}if(d<1.8*T)speed=150;}}}
  else if(t.type==='pickup'){const b=t.target;
   if(b.dragged||b.alive||b.floating)c.task=null;
   else if(dist(c,b)<30){c.drag=b;b.dragged=true;c.crouch=false;c.task=null;c.path=[];sfx.drag();toast(`${c.name} sleept het lichaam. Leg het in een bosje, in het donker of in de rivier.`);updateUI();}
   else if(!c.path.length)c.path=pathWorld(c,b)||[];}
  else if(t.type==='struggle'){const g=t.target;
   if(!g.alive){g.grappled=null;c.task=null;}
   else{t.t+=dt;c.face=angTo(c,g);g.face=angTo(g,c);
    t.nT-=dt;if(t.nT<=0){t.nT=.45;sfx.scuffle();makeNoise(c.x,c.y,t.noise,'struggle');
     for(let i=0;i<3;i++)S.particles.push({x:(c.x+g.x)/2,y:(c.y+g.y)/2,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*50,life:.4,max:.4,size:3,type:'dust'});}
    if(t.t>=t.dur){c.task=null;finishStruggle(c,g,t);}}}
  else if(t.type==='aim'){const g=t.target;
   if(!g.alive)c.task=null;else{c.face=angTo(c,g);t.t+=dt;if(t.t>=t.dur){fireAt(c,g,t.w);c.task=null;}}}
  else if(t.type==='bomb'){if(!c.path.length){t.prog=(t.prog||0)+dt;if(t.prog>=1.1){placeBomb(c);c.task=null;}}}
  else if(t.type==='cut'){if(!c.path.length){t.prog=(t.prog||0)+dt;c.face=angTo(c,t.fc);
   if(Math.random()<dt*6)spark(t.fc.x,t.fc.y);
   if(t.prog>=1.8){cutFence(t.fx,t.fy);c.task=null;}}}
 }
 c.moving=c.path.length>0;
 if(c.moving){c.stepT=(c.stepT||0)-dt;if(c.stepT<=0){c.stepT=c.run?.3:.55;const r=footR(c);if(r>0)ring(c.x,c.y,r,'step');}}
 if(c.path.length){const ox=c.x,oy=c.y;moveAlong(c,speed,dt);
  if(c.drag){c.dragAcc+=Math.hypot(c.x-ox,c.y-oy);if(c.dragAcc>9){c.dragAcc=0;S.decals.push({k:'drag',x:c.x-Math.cos(c.face)*16,y:c.y-Math.sin(c.face)*16,a:c.face});}}
  else if(!c.crouch&&Math.random()<dt*(c.run?9:3)&&'=,'.includes(tAt(c)))S.particles.push({x:c.x,y:c.y+4,vx:(Math.random()-.5)*10,vy:-4,life:.6,max:.6,size:3,type:'dust'});}
 if(c.drag){const b=c.drag;b.x=c.x-Math.cos(c.face)*15;b.y=c.y-Math.sin(c.face)*15;b.face=c.face+PI;}
 if(c.hp<3&&c.moving&&Math.random()<dt*(3-c.hp)*1.2)S.decals.push({k:'blood',x:c.x+(Math.random()-.5)*6,y:c.y+(Math.random()-.5)*6,r:1.2+Math.random()});
 while(S.decals.length>700)S.decals.shift();
}
// Mes: geen klik maar een worsteling. Van achteren en gebukt is het kort en vrij stil;
// van voren duurt het langer, schreeuwt de bewaker om hulp en kun je gewond raken.
function startStruggle(c,g,sedate){
 if(sedate){const a=Math.abs(angDiff(angTo(g,c),g.face)),front=(a<g.fov/2&&g.state!=='post')||a<.6||g.state==='alert'||g.state==='search';
  c.shots--;c.task={type:'struggle',target:g,t:0,dur:front?1.6:.8,front,noise:front?2.5:.6,nT:.4,sedate:true};g.grappled=c;g.path=[];c.crouch=false;sfx.click();
  if(front){toast('Hij ziet de spuit aankomen en verzet zich!',true);for(const o of S.guards)if(o.alive&&o!==g&&dist(o,g)<6*T&&o.state!=='alert')goAlert(o,{x:c.x,y:c.y},null);alarm({x:c.x,y:c.y});spotted();}
  updateUI();return;}
 if(c.inWater){c.task={type:'struggle',target:g,t:0,dur:.9,front:false,noise:.7,nT:.3,drown:true};g.grappled=c;g.path=[];sfx.splash();updateUI();return;}
 const a=Math.abs(angDiff(angTo(g,c),g.face)),front=(a<g.fov/2&&g.state!=='post')||a<.6||g.state==='alert'||g.state==='search';
 const sneak=!front&&c.crouch,dur=(front?2.2:sneak?1:1.5)+(c.hp<3?.4:0)+(g.dog?.2:0);
 c.task={type:'struggle',target:g,t:0,dur,front,noise:front?3:sneak?1.2:2,nT:0};g.grappled=c;g.path=[];
 c.crouch=false;sfx.knife();
 if(front){toast(g.dog?'De hond sloeg aan en vecht terug!':'Hij zag je aankomen: een worsteling, en hij schreeuwt om hulp!',true);
  for(const o of S.guards)if(o.alive&&o!==g&&dist(o,g)<6*T&&o.state!=='alert')goAlert(o,{x:c.x,y:c.y},null);alarm({x:c.x,y:c.y});spotted();}
 updateUI();
}
function finishStruggle(c,g,t){
 g.grappled=null;
 if(t.sedate){c.face=angTo(c,g);killGuard(g,true);toast(`${c.name} heeft ${g.dog?'een waakhond':'een bewaker'} verdoofd. Nog ${c.shots} spuit${c.shots===1?'':'en'}.`,false,'sleep');updateUI();return;}
 if(t.drown){killGuard(g);g.x=c.x;g.y=c.y;g.floating=true;g.ft=3;sfx.splash();toast(`${c.name} trekt een bewaker onder water. Er blijft geen lichaam achter.`);return;}
 const hurtP=t.front?(g.dog?.55:.35):t.noise>1.5?.08:0;
 if(Math.random()<hurtP){toast(`${c.name} raakt gewond in de worsteling`,true);hurt(c);if(!c.alive)return;}
 knifeKill(c,g,true);
}
function knifeKill(c,g,quiet){
 if(quiet){c.face=angTo(c,g);killGuard(g);S.decals.push({k:'blood',x:g.x,y:g.y,r:3});sfx.knife();
  toast(`${c.name} heeft ${g.dog?'een waakhond':'een bewaker'} uitgeschakeld`);return;}
 c.face=angTo(c,g);sfx.knife();
 const front=Math.abs(angDiff(angTo(g,c),g.face))<g.fov/2&&g.state!=='post'||Math.abs(angDiff(angTo(g,c),g.face))<.6;
 killGuard(g);S.decals.push({k:'blood',x:g.x,y:g.y,r:3});
 if(front){toast(g.dog?'De hond sloeg nog aan!':'De bewaker zag je aankomen en kon nog schreeuwen!',true);
  for(const o of S.guards)if(o.alive&&dist(o,g)<6*T&&o.state!=='alert')goAlert(o,{x:c.x,y:c.y},null);alarm();}
 else toast(`${c.name} heeft ${g.dog?'een waakhond':'een bewaker'} stil uitgeschakeld`);
}
function fireAt(c,g,w){
 if(g.barrel){const range=AB[w].range*T;if(dist(c,g)>range||!los(c.x,c.y,g.x,g.y)){toast('Vat uit zicht, schot afgebroken',true);return;}
  c.ammo--;S.tracers.push({x1:c.x,y1:c.y,x2:g.x,y2:g.y,t:.12});w==='rifle'?sfx.rifle():sfx.pistol();
  if(Math.random()<(w==='rifle'?.95:.85)){explodeBarrel(g.tx,g.ty);toast(`Raak, het vat ontploft. Nog ${c.ammo} kogel${c.ammo===1?'':'s'}.`);}else toast('Mis!',true);return;}
 const range=AB[w].range*T;
 if(dist(c,g)>range||!los(c.x,c.y,g.x,g.y)){toast('Doel uit zicht, schot afgebroken',true);return;}
 c.ammo--;const p=hitChance(c,g,w),hit=Math.random()<p,a=angTo(c,g);
 if(w!=='harpoon'){S.flashes.push({x:c.x+Math.cos(a)*(w==='rifle'?22:12),y:c.y+Math.sin(a)*(w==='rifle'?22:12),a,t:.07,r:w==='rifle'?3:1.6});
 S.decals.push({k:'casing',x:c.x+Math.cos(a+1.6)*9,y:c.y+Math.sin(a+1.6)*9,a:Math.random()*PI});}
 const mx=hit?g.x:g.x+(Math.random()-.5)*30,my=hit?g.y:g.y+(Math.random()-.5)*30;
 S.tracers.push({x1:c.x,y1:c.y,x2:mx,y2:my,t:w==='harpoon'?.25:.12,harpoon:w==='harpoon'});
 w==='rifle'?sfx.rifle():w==='harpoon'?sfx.harpoon():sfx.pistol();
 if(hit){killGuard(g);S.decals.push({k:'blood',x:g.x+Math.cos(a)*6,y:g.y+Math.sin(a)*6,r:3.5});toast(w==='harpoon'?`Raak. Nog ${c.ammo} harpoen${c.ammo===1?'':'en'}.`:`Raak. Nog ${c.ammo} kogel${c.ammo===1?'':'s'}.`);}
 else{for(let i=0;i<6;i++)S.particles.push({x:mx,y:my,vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*60,life:.4,max:.4,size:2.5,type:'dust'});
  goAlert(g,{x:c.x,y:c.y},c);alarm({x:c.x,y:c.y});spotted();toast('Mis! De bewaker is gewaarschuwd.',true);}
 if(w==='rifle'){makeNoise(c.x,c.y,6,'shot');
  for(const o of S.guards)if(o.alive&&!o.tower&&o.state!=='alert'&&o.state!=='search'&&dist(o,c)>=6*T&&dist(o,c)<11*T){o.sus=Math.max(o.sus,.45);o.susPos={x:c.x,y:c.y};o.susKind='noise';if(o.state!=='investigate'){o.state='suspicious';o.path=[];o.suspT=0;}}}
 else makeNoise(c.x,c.y,w==='harpoon'?.8:2,'shot');
 updateUI();
}
function hurt(c){
 if(!c.alive)return;c.hp--;c.hurt=.5;sfx.hurt();
 for(let i=0;i<5;i++)S.particles.push({x:c.x,y:c.y,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*50,life:.35,max:.35,size:1.6,type:'blood'});
 S.decals.push({k:'blood',x:c.x,y:c.y,r:2.5});
 if(c.el){c.el.classList.remove('hurt');void c.el.offsetWidth;c.el.classList.add('hurt');}
 if(c.hp<=0&&S.M.sandbox){c.hp=3;toast(`Oefenterrein: ${c.name} zou zijn gesneuveld, maar staat weer op`,true);}
 else if(c.hp<=0)killCommando(c);else toast(`${c.name} is geraakt en loopt langzamer`,true);
 updateUI();
}
function killCommando(c){
 if(S.M.sandbox){c.hp=3;c.hurt=.5;toast(`Oefenterrein: ${c.name} zou zijn gesneuveld, maar staat weer op`,true);updateUI();return;}
 if(!c.alive)return;c.alive=false;c.hp=0;c.path=[];
 if(c.drag)dropBody(c,true);if(c.mg)leaveMg(c);c.carrying=false;
 if(c.task&&c.task.type==='struggle')c.task.target.grappled=null;c.task=null;
 toast(`${c.name} is gesneuveld!`,true);
 if(S.endTimer<0){S.endTimer=1.8;S.endInfo={win:false,tx:`${c.name} is gesneuveld. Niemand blijft achter, dus de missie is afgeblazen.`};}
 updateUI();
}
function dropBody(c,silent){
 const b=c.drag;if(!b)return;b.dragged=false;c.drag=null;
 const[tx,ty]=tileOf(b);let water=null,bd=1e9;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=tx+dx,y=ty+dy;if(inb(x,y)&&S.map[y][x]==='~'){const d=Math.hypot((x+.5)*T-b.x,(y+.5)*T-b.y);if(d<bd){bd=d;water={x:(x+.5)*T,y:(y+.5)*T};}}}
 if(!silent){
  if(water){b.floating=true;b.ft=0;b.fx=water.x;b.fy=water.y;sfx.splash();toast('Het lichaam glijdt de rivier in en drijft weg');}
  else if(inSafe(b))toast('Lichaam verstopt in de schuilplaats');
  else if(inBush(b))toast('Lichaam verstopt in de bosjes');
  else if(isLit(b))toast('Lichaam ligt in het licht. Dat wordt snel gevonden!',true);
  else toast('Lichaam ligt in het donker: alleen van dichtbij te zien');
 }
 updateUI();
}
// Alle geplaatste ladingen van dit teamlid laten knallen.
function detonate(c){let n=0;for(const b of S.bombs)if(b.remote&&b.owner===c){b.remote=false;b.t=.35+n*.15;n++;}if(n){sfx.click();toast(n>1?`${n} ladingen ontsteken!`:'Lading ontsteken!',true);}updateUI();}
function placeBomb(c){
 if(c.bombs<=0)return;c.bombs--;
 S.bombs.push({x:c.x,y:c.y,t:Infinity,beep:-1,remote:true,owner:c});sfx.click();
 toast('Lading geplaatst. Ga op veilige afstand staan en tik op Ontsteken.',false,'detonate');updateUI();
}
function cutFence(fx,fy){
 S.map[fy][fx]='x';renderObjects();sfx.cut();
 toast('Doorgang in het hek geknipt');
 makeNoise((fx+.5)*T,(fy+.5)*T,1.5,'cut');
}

export {detonate,AB,hitChance,updateCommando,startStruggle,finishStruggle,knifeKill,fireAt,hurt,killCommando,dropBody,placeBomb,cutFence};
