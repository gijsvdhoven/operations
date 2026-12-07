// Aanraken, muis en tikken op de kaart
import {S} from './state.js';
import {bodyVisible,visibleToTeam} from './engine/sight.js';
import {sfx} from './audio.js';
import {$,H,T,W,angTo,clamp,cv,dist,mini,walkable} from './core.js';
import {los,pathWorld} from './engine/path.js';
import {AB} from './engine/squad.js';
import {birdCall,issueOrder,lightTargets,startLights,startScope} from './engine/specialists.js';
import {canDrive,driveTo,leave,nearVeh,startEngine} from './engine/vehicles.js';
import {barrelAt,leaveMg,mgFire,mgNear,startCarry,startDistract,startHeal,startMan,throwGrenade} from './engine/gear.js';
import {cam,clampCam,minZoom,resize,s2w,stopPan} from './render/camera.js';
import {select,setMode,toast,updateUI} from './ui.js';

addEventListener('resize',resize);

const ptrs=new Map();let drag=null,pinch=null;
cv.addEventListener('pointerdown',e=>{stopPan();
 cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(e.button===2){setMode(null);return;}
 if(ptrs.size===1)drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,moved:false};
 else if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.z,w:s2w((a.x+b.x)/2,(a.y+b.y)/2)};if(drag)drag.moved=true;}
});
cv.addEventListener('pointermove',e=>{
 if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&ptrs.size>=2){const[a,b]=[...ptrs.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  cam.z=clamp(pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d,minZoom(),2.6);cam.x=pinch.w.x-(mx-S.VW/2)/cam.z;cam.y=pinch.w.y-(my-S.VH/2)/cam.z;clampCam();}
 else if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>10)drag.moved=true;
  if(drag.moved){cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;clampCam();}}
});
const endPtr=e=>{
 if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
 if(e.type==='pointerup'&&drag&&!drag.moved&&!pinch&&e.button!==2)onTap(e.clientX,e.clientY);
 if(ptrs.size<2)pinch=null;
 if(ptrs.size===0)drag=null;else if(ptrs.size===1){const p=[...ptrs.values()][0];drag={x:p.x,y:p.y,cx:cam.x,cy:cam.y,moved:true};}
};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();stopPan();const w=s2w(e.clientX,e.clientY);cam.z=clamp(cam.z*Math.exp(-e.deltaY*.0015),minZoom(),2.6);
 cam.x=w.x-(e.clientX-S.VW/2)/cam.z;cam.y=w.y-(e.clientY-S.VH/2)/cam.z;clampCam();},{passive:false});
mini.addEventListener('pointerdown',e=>{stopPan();const r=mini.getBoundingClientRect();cam.x=(e.clientX-r.left)/r.width*W*T;cam.y=(e.clientY-r.top)/r.height*H*T;clampCam();});

function nearestOf(list,p,r){let best=null,bd=r;for(const o of list){const d=dist(o,p);if(d<bd){bd=d;best=o;}}return best;}
const draggable=()=>S.guards.filter(g=>!g.alive&&!g.dragged&&!g.floating&&!g.sunk&&bodyVisible(g));
const seenGuards=()=>S.guards.filter(g=>g.alive&&visibleToTeam(g));
function startDrag(c,b){
 if(b.tower){toast('Dat lichaam ligt boven op de toren',true);return;}
 if(c.drag){toast('Laat eerst het andere lichaam los',true);return;}
 c.task={type:'pickup',target:b};c.path=pathWorld(c,b)||[];
}
function onTap(sx,sy){
 if(!S.started||S.over)return;
 const wp=s2w(sx,sy),hr=30/cam.z;
 const own=nearestOf(S.squad.filter(c=>c.alive&&!c.inVeh),wp,hr);
 // op het geselecteerde teamlid zelf tikken: stoppen
 if(!S.mode&&own&&own===S.selected){own.path=[];own.task=null;own.run=false;sfx.click();updateUI();return;}
 if(!S.mode&&own){select(own);sfx.click();return;}
 const c=S.selected;if(!c||!c.alive)return;
 if(S.mode){abilityTap(c,S.mode,wp,hr);return;}
 // achter het mitrailleursnest: tik op een bewaker om te vuren, ergens anders om op te staan
 if(c.mg){const g=nearestOf(seenGuards(),wp,hr*1.3);if(g){mgFire(c,g);return;}leaveMg(c);}
 // een nest bemannen (alleen Ruben)
 const mg=mgNear(wp);if(mg){if(!c.drive){toast('Alleen Ruben kan het mitrailleursnest bedienen',true);return;}if(mg.man){toast('Daar zit al iemand',true);return;}startMan(c,mg);return;}
 // een brandstofvat oppakken (alleen Bram)
 if(c.carry&&!c.carrying&&!c.drag){const b=barrelAt(wp,hr*1.2+T*.3);if(b){startCarry(c,b);return;}}
 // in een voertuig: de bestuurder stuurt, een passagier stapt uit en loopt
 if(c.inVeh){if(driveTo(c,wp))return;leave(c);const p=pathWorld(c,wp);if(p)c.path=p;return;}
 // op een voertuig tikken: instappen (bestuurder of passagier)
 const veh=nearVeh(wp,1.4);if(veh&&!c.drag){const p=pathWorld(c,veh);if(!p){toast('Daar kan niemand komen',true);return;}
  if(!veh.driver&&!canDrive(c,veh)&&veh.kind==='boat'&&!(S.squad.some(o=>o.alive&&o.swim))){toast('Alleen de marinier kan de boot besturen',true);}
  c.path=p;c.task={type:'board',v:veh};return;}
 const body=nearestOf(draggable(),wp,hr*1.1);
 if(body&&!c.drag){startDrag(c,body);return;}
 if(!S.showCones){const g=nearestOf(seenGuards(),wp,hr);if(g){g.inspect=!g.inspect;return;}}
 c.task=null;
 const now=performance.now(),lt=S.lastTap,dbl=lt&&lt.c===c&&now-lt.t<400&&Math.hypot(sx-lt.x,sy-lt.y)<40;S.lastTap={t:now,x:sx,y:sy,c};
 const p=pathWorld(c,wp);if(!p){toast('Daar kan niemand komen',true);return;}
 c.path=p;
 if(dbl&&!c.run){c.run=true;c.crouch=false;updateUI();}else if(!dbl)c.run=false;
}
function abilityTap(c,m,wp,hr){
 if(m==='knife'){const g=nearestOf(seenGuards(),wp,hr*1.3);if(!g){toast('Tik op een bewaker');return;}
  c.task={type:'knife',target:g,re:0};}
 else if(m==='drag'){const b=nearestOf(draggable(),wp,hr*1.3);if(!b){toast('Tik op een lichaam');return;}startDrag(c,b);}
 else if(m==='rifle'||m==='pistol'||m==='harpoon'){let g=nearestOf(seenGuards(),wp,hr*1.3);
  // geen bewaker? dan misschien een brandstofvat
  if(!g&&m!=='harpoon'){const tx=Math.floor(wp.x/T),ty=Math.floor(wp.y/T);for(let dy=-1;dy<=1&&!g;dy++)for(let dx=-1;dx<=1;dx++){const x=tx+dx,y=ty+dy;if(S.map[y]&&S.map[y][x]==='o'&&Math.hypot((x+.5)*T-wp.x,(y+.5)*T-wp.y)<hr*1.4+T*.5){g={barrel:true,alive:true,tx:x,ty:y,x:(x+.5)*T,y:(y+.5)*T,path:[],state:'post'};break;}}}
  if(!g){toast('Tik op een bewaker of een brandstofvat');return;}
  if(dist(c,g)>AB[m].range*T){toast('Buiten bereik',true);return;}
  if(!los(c.x,c.y,g.x,g.y)){toast('Geen vrij schootsveld',true);return;}
  c.path=[];c.task={type:'aim',target:g,t:0,w:m,dur:m==='rifle'?(c.crouch?.9:1.25):.45};}
 else if(m==='medkit'){const o=nearestOf(S.squad.filter(o=>o.alive&&!o.inVeh),wp,hr*1.4);if(!o){toast('Tik op een teamlid');return;}if(!startHeal(c,o))return;}
 else if(m==='grenade'){if(dist(c,wp)>AB.grenade.range*T){toast('Te ver om te gooien',true);return;}if(c.cd>0)return;throwGrenade(c,wp);}
 else if(m==='distract'){const g=nearestOf(seenGuards(),wp,hr*1.3);if(!g){toast('Tik op een bewaker');return;}if(!startDistract(c,g))return;}
 else if(m==='inject'){const g=nearestOf(seenGuards().filter(g=>!g.tower),wp,hr*1.3);if(!g){toast('Tik op een bewaker');return;}c.task={type:'knife',target:g,re:0,sedate:true};}
 else if(m==='stone'){if(dist(c,wp)>AB.stone.range*T){toast('Te ver om te gooien',true);return;}
  if(c.cd>0)return;c.cd=1.5;c.face=angTo(c,wp);c.path=[];c.task=null;S.stones.push({sx:c.x,sy:c.y,tx:wp.x,ty:wp.y,t:0,dur:.6});}
 else if(m==='bomb'){const p=pathWorld(c,wp);if(!p){toast('Daar kan Jens niet komen',true);return;}c.path=p;c.task={type:'bomb'};}
 else if(m==='cut'){let ft=null,bd=hr*1.4;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(S.map[y][x]==='f'){const d=Math.hypot((x+.5)*T-wp.x,(y+.5)*T-wp.y);if(d<bd){bd=d;ft=[x,y];}}
  if(!ft){toast('Tik op een stuk hek');return;}
  let bestP=null,bl=1e9;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=ft[0]+dx,ny=ft[1]+dy;if(!walkable(nx,ny))continue;
   const p=pathWorld(c,{x:(nx+.5)*T,y:(ny+.5)*T});if(!p)continue;let l=0,q=c;for(const s of p){l+=dist(q,s);q=s;}if(l<bl){bl=l;bestP=p;}}
  if(!bestP){toast('Jens kan dat stuk hek niet bereiken',true);return;}
  c.path=bestP;c.task={type:'cut',fx:ft[0],fy:ft[1],fc:{x:(ft[0]+.5)*T,y:(ft[1]+.5)*T}};}
 else if(m==='scope'){if(dist(c,wp)>AB.scope.range*T){toast('Te ver, ook met een verrekijker',true);return;}if(!startScope(c,wp))return;}
 else if(m==='call'){if(dist(c,wp)>AB.call.range*T){toast('Te ver weg voor een vogelroep',true);return;}if(c.cool.call>0)return;if(!birdCall(c,wp))return;}
 else if(m==='order'){
  if(!S.orderG){const g=nearestOf(seenGuards().filter(g=>!g.tower&&!g.dog),wp,hr*1.3);if(!g){toast('Tik op een bewaker (honden luisteren niet naar de radio)');return;}
   if(g.state==='alert'||g.state==='search'){toast('Hij is al gealarmeerd en luistert niet meer naar de radio',true);return;}
   S.orderG=g;$('hintTx').textContent=AB.order.hint2;sfx.click();return;}
  if(!issueOrder(S.orderG,wp))return;S.orderG=null;}
 else if(m==='lights'){const tg=nearestOf(lightTargets(),wp,hr*1.6);if(!tg){toast('Tik op een brandende lamp, een toren of een aggregaat');return;}if(!startLights(c,tg))return;}
 else if(m==='drive'){const v=nearVeh(wp,1.6);if(!v||v.kind!=='truck'){toast('Tik op een vrachtwagen',true);return;}if(v.driver){toast('Er zit al iemand achter het stuur',true);return;}const p=pathWorld(c,v);if(!p){toast('Ruben kan niet bij de wagen',true);return;}c.path=p;c.task={type:'board',v};}
 else if(m==='engine'){const v=nearVeh(wp,1.6);if(!v||v.kind!=='truck'||v.driver){toast('Tik op een geparkeerde vrachtwagen',true);return;}if(!startEngine(c,v))return;}
 else if(m==='trap'){const[tx,ty]=[Math.floor(wp.x/T),Math.floor(wp.y/T)];if(!walkable(tx,ty)){toast('Daar kun je geen draad spannen',true);return;}
  const p=pathWorld(c,{x:(tx+.5)*T,y:(ty+.5)*T});if(!p){toast('Daar kan Jens niet komen',true);return;}c.path=p;c.task={type:'trap',prog:0};}
 setMode(null);updateUI();
}

export {ptrs,drag,pinch,endPtr,nearestOf,draggable,startDrag,onTap,abilityTap};
