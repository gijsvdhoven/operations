// Kijkkegels, licht en voetstapgeluid
import {S} from '../state.js';
import {NEAR,NEAR_ALERT,T,tc,angDiff,dist,inBush,inb,tAt,tileOf} from '../core.js';
import {los} from './path.js';
import {SMELL,masked} from './sound.js';

function isLit(p){
 for(const l of S.lamps)if(l.on&&Math.hypot(p.x-l.x*T,p.y-l.y*T)<l.r*T*.8)return true;
 for(const t of S.tanks)if(t.destroyed){const c=tc(t);if(Math.hypot(p.x-c.x,p.y-c.y)<4.5*T)return true;}
 return false;
}
// Kijkbereik, een tegel verder tijdens verhoogde paraatheid.
const effFar=g=>g.far+(S.alertT>0?1:0);
function visZone(g,x,y,low,hidden,lit){
 const dx=x-g.x,dy=y-g.y,d=Math.hypot(dx,dy);
 if(d<T*.9)return 2;
 const a=Math.abs(angDiff(Math.atan2(dy,dx),g.face));
 if(d<1.8*T&&a<1.35&&!(low&&hidden))return los(g.x,g.y,x,y)?2:0;
 if(d>effFar(g)*T||a>g.fov/2)return 0;
 const alert=g.state==='alert'||g.state==='search';
 const zone=d<=(alert?NEAR_ALERT:NEAR)*T?2:1;
 if(zone===1&&low&&!lit)return 0;
 if(hidden&&low&&d>T*1.4)return 0;
 return los(g.x,g.y,x,y)?zone:0;
}
function inSpot(g,c){return g.tower&&g.alive&&!g.lightOff&&dist(c,g.spot)<1.35*T&&!(c.crouch&&inBush(c))&&los(g.x,g.y,c.x,c.y);}
// In de schuilplaats bij het startpunt ziet en hoort niemand je (ook lichamen niet).
const inSafe=p=>!!S.safe&&p.x>=S.safe.x0*T&&p.x<(S.safe.x1+1)*T&&p.y>=S.safe.y0*T&&p.y<(S.safe.y1+1)*T;
function seeCommando(g,c){if(inSafe(c))return 0;
 // in een vrachtwagen ben je onzichtbaar; in een boot of zwemmend laag op het water (alleen van dichtbij of in het licht)
 if(c.inVeh&&c.inVeh.kind==='truck')return 0;if(c.diving)return 0;
 if(c.inWater||c.inVeh)return visZone(g,c.x,c.y,true,true,isLit(c));
 if(g.dog&&dist(g,c)<SMELL*T&&los(g.x,g.y,c.x,c.y))return 2;let z=visZone(g,c.x,c.y,c.crouch&&!c.drag,inBush(c),isLit(c));if(!z&&inSpot(g,c))z=2;return z;}
function seeBody(g,o){
 if(o.tower||o.floating||o.dragged||inSafe(o))return false;
 if(g.dog&&dist(g,o)<3*T&&los(g.x,g.y,o.x,o.y))return true;
 if(inBush(o)&&dist(g,o)>T*1.4)return false;
 if(visZone(g,o.x,o.y,true,false,isLit(o))>0)return true;
 return g.tower&&g.alive&&!g.lightOff&&dist(o,g.spot)<1.35*T&&!inBush(o)&&los(g.x,g.y,o.x,o.y);
}
function footR(c){
 if(!c.moving||c.inVeh||c.inWater||inSafe(c)||masked(c))return 0;
 if(c.run)return c.drag?4:3.6;
 const t=tAt(c),[x,y]=tileOf(c),hard='=,BE'.includes(t)||(inb(x,y)&&S.under[y][x]==='d');
 if(c.crouch)return hard?.9:0;
 return(hard?2.5:1.7)*(c.drag?1.2:1);
}

export {inSafe,effFar,isLit,visZone,inSpot,seeCommando,seeBody,footR};
