// Horen: zichtbare geluidskringen, lawaai als dekking, bewakers die je hoort lopen, en waakhonden.
import {S} from '../state.js';
import {sfx} from '../audio.js';
import {T,clamp,dist} from '../core.js';
import {mode,visibleToTeam} from './sight.js';
import {cam} from '../render/camera.js';
import {engineNoise} from './vehicles.js';

// ---- zichtbare geluiden ----
// k: 'step' (voetstap), 'heard' (stap van een bewaker die je niet ziet), 'bark' of een makeNoise-soort.
function ring(x,y,r,k){if(r<=0)return;S.rings.push({x,y,r,k,t:0,dur:k==='step'||k==='heard'?.75:1.1});while(S.rings.length>60)S.rings.shift();}
function updateRings(dt){for(let i=S.rings.length-1;i>=0;i--){const g=S.rings[i];g.t+=dt;if(g.t>=g.dur)S.rings.splice(i,1);}}

// ---- lawaai als dekking ----
// Draaiende aggregaten en de bronnen in S.M.NOISE overstemmen voetstappen.
function noiseSources(){
 const L=[];for(const g of S.gens||[])if(g.on)L.push({x:(g.x+.5)*T,y:(g.y+.5)*T,r:4});
 for(const n of S.M.NOISE||[])L.push({x:n.x*T,y:n.y*T,r:n.r});
 L.push(...engineNoise());
 return L;
}
const masked=p=>noiseSources().some(n=>dist(p,n)<n.r*T);

// ---- bewakers horen ----
// Stappen en gefluit van bewakers in de buurt van het team, links of rechts in je koptelefoon.
function nearestTeam(p){let d=1e9;for(const c of S.squad)if(c.alive)d=Math.min(d,dist(c,p));return d;}
const panOf=p=>clamp((p.x-cam.x)*cam.z/(S.VW/2),-1,1);
function updateGuardSounds(g,dt){
 if(!g.alive||g.tower)return;
 const walking=g.path.length>0&&g.state!=='post';
 g.stepT=(g.stepT||Math.random()*.5)-dt;
 const near=nearestTeam(g),hearR=(g.dog?5:6.5)*T;
 if(walking&&g.stepT<=0){g.stepT=g.dog?.32:(g.state==='alert'?.32:.55);
  if(near<hearR&&!masked(g)){const v=1-near/hearR;
   sfx.step(v*(g.dog?.5:1),panOf(g),g.dog);
   if(mode().fog&&!visibleToTeam(g))ring(g.x+(Math.random()-.5)*T,g.y+(Math.random()-.5)*T,.9,'heard');}}
 // af en toe fluit een bewaker op patrouille een deuntje
 if(!g.dog&&g.state==='patrol'&&near<11*T&&Math.random()<dt/38){sfx.whistle(.6*(1-near/(11*T))+.15,panOf(g));
  if(mode().fog&&!visibleToTeam(g))ring(g.x,g.y,1.4,'heard');}
}

// ---- waakhonden ----
// Een hond ruikt je van dichtbij, ook gebukt in een bosje, en hoort voetstappen twee keer zo ver.
const SMELL=1.7;
function dogHear(c,r){if(!c.moving)return 0;return Math.max(r*2,1.8);}
function bark(g){
 if((g.barkT||0)>0)return;g.barkT=1.1;sfx.bark(Math.max(.25,1-nearestTeam(g)/(16*T)),panOf(g));ring(g.x,g.y,9,'bark');
 for(const o of S.guards)if(o.alive&&o!==g&&!o.dog&&dist(o,g)<9*T&&o.state!=='alert'&&o.state!=='search'){o.sus=Math.max(o.sus,.5);o.susPos={x:g.x,y:g.y};o.susKind='noise';if(o.state!=='investigate'){o.state='suspicious';o.path=[];o.suspT=0;}}
}

export {ring,updateRings,noiseSources,masked,nearestTeam,panOf,updateGuardSounds,SMELL,dogHear,bark};
