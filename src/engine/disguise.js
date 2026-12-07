// Verkleden: Mira kan een vijandelijk uniform aantrekken, van een uitgeschakelde
// bewaker of van een kledingrek. Rechtop en rustig lopend laten bewakers hen met rust;
// bukken, rennen, slepen of een taak uitvoeren valt wel op, en wie van dichtbij kijkt kan argwaan krijgen.
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {T,dist,walkable} from '../core.js';
import {toast,updateUI} from '../ui.js';

const DRESS_T=2,CLOSE=1.7;
// Kledingrekken: in de missie als PROPS.racks; zet ze op de dichtstbijzijnde vrije grastegel.
function placeRacks(){
 S.racks=[];
 for(const r of(S.M.PROPS&&S.M.PROPS.racks)||[]){let spot=null;
  for(let d=0;d<=2&&!spot;d++)for(let dy=-d;dy<=d&&!spot;dy++)for(let dx=-d;dx<=d;dx++){const x=r.x+dx,y=r.y+dy;if(y>=0&&x>=0&&S.map[y]&&S.map[y][x]==='.'){spot=[x,y];break;}}
  if(spot){S.map[spot[1]][spot[0]]='U';S.racks.push({x:spot[0],y:spot[1],n:r.n||2});}}
}
// Wat valt op aan iemand in uniform?
const suspicious=c=>c.crouch||c.run||!!c.drag||(c.task&&c.task.type!=='scope'&&c.task.type!=='distract');
// Een officier kijkt beter: binnen 4 tegels prikt hij door de vermomming heen.
const passes=(g,c)=>c.disguised&&!g.dog&&!suspicious(c)&&!(g.officer&&dist(g,c)<4*T);
// Waar kan dit teamlid een uniform vandaan halen?
function uniformSource(c){
 if(!c.disguise||c.disguised)return null;
 let best=null,bd=1e9;
 for(const g of S.guards){if(g.alive||g.dog||g.stripped||g.floating||g.dragged||g.sunk)continue;const d=dist(c,g);if(d<1.4*T&&d<bd){bd=d;best={kind:'body',ref:g,x:g.x,y:g.y};}}
 for(const r of S.racks){if(r.n<=0)continue;const p={x:(r.x+.5)*T,y:(r.y+.5)*T},d=dist(c,p);if(d<1.7*T&&d<bd){bd=d;best={kind:'rack',ref:r,x:p.x,y:p.y};}}
 return best;
}
function startDress(c){const src=uniformSource(c);if(!src)return false;c.path=[];c.crouch=false;c.run=false;c.task={type:'dress',src,prog:0};sfx.click();return true;}
function updateDress(c,t,dt){
 t.prog+=dt;
 const ok=t.src.kind==='body'?!t.src.ref.stripped&&!t.src.ref.dragged:t.src.ref.n>0;
 if(!ok){c.task=null;return;}
 if(t.prog>=DRESS_T){c.task=null;c.disguised=true;
  if(t.src.kind==='body')t.src.ref.stripped=true;else t.src.ref.n--;
  S.redrawObjects=true;
  toast(`${c.name} draagt nu een vijandelijk uniform. Rechtop en rustig lopen!`,false,'uniform');updateUI();}
}
function undress(c){if(!c.disguised)return;c.disguised=false;toast(`${c.name} heeft het uniform uitgetrokken`);updateUI();}
function unmask(c){if(!c.disguised)return;c.disguised=false;toast(`${c.name} is ontmaskerd!`,true,'uniform');updateUI();}
export {DRESS_T,CLOSE,placeRacks,suspicious,passes,uniformSource,startDress,updateDress,undress,unmask};
