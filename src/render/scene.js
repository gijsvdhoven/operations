// Per-frame tekenen: soldaten, schemering, licht, HUD
import {S} from '../state.js';
import {drawIcon} from '../icons.js';
import {H,NEAR,tc,NEAR_ALERT,PI,T,TAU,W,angTo,circ,clamp,css,ctx,darkC,dist,ell,hash,inBush,mctx,mini,rrect,seeThrough,shC} from '../core.js';
import {los} from '../engine/path.js';
import {effFar,inSafe} from '../engine/vision.js';
import {noiseSources} from '../engine/sound.js';
import {paintTruck} from './objects.js';
import {bodyVisible,mode,visibleToTeam} from '../engine/sight.js';
const fogC=document.createElement('canvas');fogC.width=W;fogC.height=H;const fogX=fogC.getContext('2d');let fogI=fogX.createImageData(W,H);
import {AB,hitChance} from '../engine/squad.js';
import {SCOPE_R,lightTargets,scopeSpots} from '../engine/specialists.js';
import {cam} from './camera.js';
import {miniStat,objC,terrainC} from './terrain.js';
import {drawIcon as icon2} from '../icons.js';

function drawTrooper(x,y,face,o){
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='rgba(0,0,0,.3)';ell(ctx,4.5,5,9.5,5.8,.75);
 ctx.rotate(face);const sc=o.crouch?.85:1;ctx.scale(sc,sc);
 const U=o.uni,D=shC(U,-38),Lt=shC(U,22),k=o.moving?Math.sin(o.walk*.3):0;
 if(o.kneel){ctx.fillStyle=css(D);ell(ctx,-2,-3.5,5,2.4);ell(ctx,3,3.5,4,2.3);}
 else{ctx.fillStyle=css(D);ell(ctx,-1+k*5,-3.3,4.6,2.2);ell(ctx,-1-k*5,3.3,4.6,2.2);
  ctx.fillStyle='#1c1914';ell(ctx,2.8+k*5,-3.3,1.9,1.9);ell(ctx,2.8-k*5,3.3,1.9,1.9);}
 if(o.pack){ctx.fillStyle=css(o.packCol||shC(U,-22));rrect(ctx,-10,-4.8,5.4,9.6,2);ctx.fill();ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-10,-.6,5.4,1.2);
  if(o.antenna){ctx.strokeStyle='#1a1a18';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-9,-3.5);ctx.lineTo(-19,-9);ctx.stroke();ctx.fillStyle='#1a1a18';circ(ctx,-19,-9,1);}}
 const la=-2.36-face,lx=Math.cos(la)*8,ly=Math.sin(la)*8;
 const gr=ctx.createLinearGradient(lx,ly,-lx,-ly);gr.addColorStop(0,css(Lt));gr.addColorStop(1,css(D));
 ctx.fillStyle=gr;ell(ctx,0,0,5.4,8.2);ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=.8;ctx.stroke();
 ctx.strokeStyle=css(o.trim);ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-3,-6.5);ctx.lineTo(3,5);ctx.moveTo(-3,6.5);ctx.lineTo(3,-5);ctx.stroke();
 const gl={rifle:17,sniper:22,pistol:8,smg:12,none:0}[o.gun]||0;
 if(gl){ctx.fillStyle='#14120e';ctx.fillRect(o.gun==='pistol'?5:2,.7,gl,2.1);}
 if(o.gun==='sniper'){ctx.fillStyle='#22201a';ctx.fillRect(7,-.6,6,1.5);}
 if(gl&&o.gun!=='pistol'){ctx.fillStyle='#4a3520';ctx.fillRect(-1,.4,5,2.6);}
 ctx.strokeStyle=css(U);ctx.lineWidth=2.8;ctx.lineCap='round';ctx.beginPath();
 let h1,h2;if(o.gun==='pistol'){h1=[9,1.6];h2=[8.5,2.4];}else if(!gl){h1=[3,-6];h2=[3,6];}else{h1=[10,1.2];h2=[4,2.6];}
 ctx.moveTo(1,-6.5);ctx.lineTo(h1[0],h1[1]);ctx.moveTo(0,6.5);ctx.lineTo(h2[0],h2[1]);ctx.stroke();
 ctx.fillStyle='#b48d70';circ(ctx,h1[0],h1[1],1.3);circ(ctx,h2[0],h2[1],1.3);
 const hd=o.head;
 if(hd==='guard'){const hg=ctx.createRadialGradient(-1.5+lx*.15,ly*.15,.5,0,0,5.8);hg.addColorStop(0,'#8e9488');hg.addColorStop(1,'#3f443c');ctx.fillStyle=hg;circ(ctx,.5,0,5.8);ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(.5,0,5.8,0,TAU);ctx.stroke();}
 else if(hd==='helmet'){const hg=ctx.createRadialGradient(lx*.15,ly*.15,.5,0,0,5.2);hg.addColorStop(0,'#7f8c64');hg.addColorStop(1,'#3a4630');ctx.fillStyle=hg;circ(ctx,.5,0,5.2);
  ctx.strokeStyle='rgba(20,24,14,.5)';ctx.lineWidth=.5;ctx.beginPath();for(let i=-4;i<=4;i+=2.5){ctx.moveTo(i,-4.5);ctx.lineTo(i+1,4.5);ctx.moveTo(-4.5,i);ctx.lineTo(4.5,i+1);}ctx.stroke();}
 else if(hd==='peak'){ctx.fillStyle='#2c2a26';ctx.beginPath();ctx.ellipse(3.6,0,3,4.4,0,-PI/2,PI/2);ctx.fill();ctx.fillStyle='#5a4a36';circ(ctx,-.4,0,4.7);ctx.fillStyle='#463a2a';circ(ctx,-.4,0,3);ctx.fillStyle='#d8c070';circ(ctx,2.6,0,.9);}
 else if(hd==='diver'){ctx.fillStyle='#1c2226';circ(ctx,-.4,0,4.8);ctx.fillStyle='rgba(140,190,210,.55)';ctx.beginPath();ctx.ellipse(2.6,0,1.8,3.4,0,0,TAU);ctx.fill();ctx.strokeStyle='#0e1214';ctx.lineWidth=1;ctx.stroke();}
 else if(hd==='cap'){ctx.fillStyle='#4a3a2c';circ(ctx,.5,0,4.4);ctx.fillStyle='#3d4436';circ(ctx,-.4,0,4.6);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=.6;ctx.beginPath();ctx.arc(-.4,0,3.2,0,TAU);ctx.stroke();ctx.fillStyle='#5a6450';circ(ctx,-1.4,0,1.3);}
 else if(hd==='officer'){ctx.fillStyle='#2a2e28';ctx.beginPath();ctx.ellipse(4,0,2.6,4.6,0,-PI/2,PI/2);ctx.fill();ctx.fillStyle='#4e5648';circ(ctx,-.2,0,5.4);ctx.strokeStyle='#8a2a22';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(-.2,0,4.4,0,TAU);ctx.stroke();ctx.fillStyle='#d8c070';circ(ctx,3.2,0,1);}
 else if(hd==='bare'){ctx.fillStyle='#d1a888';circ(ctx,.5,0,4.3);ctx.fillStyle='#3a2a1e';ell(ctx,-1.2,0,3.6,4.4);}
 else if(hd==='beret'){ctx.fillStyle='#4a3626';circ(ctx,.5,0,4.2);ctx.fillStyle='#2f4526';ell(ctx,-.6,-1,4.7,4.2,.3);ctx.fillStyle='#c9b25a';circ(ctx,1.8,-2.4,.9);}
 else{ctx.fillStyle='#6e6440';circ(ctx,.5,0,5.2);for(let i=0;i<7;i++){ctx.fillStyle=i%2?'rgba(60,74,34,.8)':'rgba(120,104,66,.8)';circ(ctx,(hash(i,1,1)-.5)*7,(hash(i,2,1)-.5)*7,1.4+hash(i,3,1)*1.2);}}
 ctx.restore();
}
// Waakhond van boven: romp met donker zadel, kop met oren en snuit, bewegende poten en staart.
function drawDog(x,y,face,o){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.3)';ell(ctx,3,4,11,5.5,.6);ctx.rotate(face);
 const k=o.moving?Math.sin(o.walk*.45):0,B='#7a5a38',D='#2e231a';
 ctx.fillStyle=D;for(const[lx,ly,s]of[[6,-3.6,1],[6,3.6,-1],[-6,-3.6,-1],[-6,3.6,1]])ell(ctx,lx+k*3*s,ly*1.25,2.2,1.4);
 ctx.strokeStyle=B;ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-9,0);ctx.quadraticCurveTo(-13,Math.sin((o.walk||0)*.3+o.wag)*4,-15,Math.sin((o.walk||0)*.3+o.wag)*5);ctx.stroke();
 const gr=ctx.createLinearGradient(0,-5,0,5);gr.addColorStop(0,'#94724a');gr.addColorStop(1,'#5a4128');ctx.fillStyle=gr;ell(ctx,-1,0,10,4.6);
 ctx.fillStyle=D;ell(ctx,-2,0,6.5,3.2);
 ctx.fillStyle=B;circ(ctx,9.4,0,3.8);ctx.fillStyle='#6a4c30';ell(ctx,13.2,0,2.6,1.9);ctx.fillStyle='#111';circ(ctx,15.2,0,.9);
 ctx.fillStyle=D;ell(ctx,8.2,-3.2,2,1.2,-.5);ell(ctx,8.2,3.2,2,1.2,.5);
 ctx.restore();
}
function drawDogCorpse(b){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.face);let al=1;if(inBush(b)&&!b.dragged)al=.35;if(b.floating)al=clamp(1-(b.ft-1)/4,0,1)*.8;ctx.globalAlpha=al;
 ctx.fillStyle='rgba(70,12,8,.3)';ell(ctx,1,1.5,8,5);ctx.fillStyle='#5a4128';ell(ctx,-1,1,9.5,4.4,.15);ctx.fillStyle='#2e231a';ell(ctx,-2,1,6,3,.15);
 ctx.fillStyle='#7a5a38';circ(ctx,9,3,3.4);ctx.strokeStyle='#2e231a';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(4,4);ctx.lineTo(6,9);ctx.moveTo(-5,4);ctx.lineTo(-6,9);ctx.stroke();ctx.restore();}
function drawCorpse(b,uni,head){
 if(b.dog)return drawDogCorpse(b);
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.face);
 let al=1;if(inBush(b)&&!b.dragged)al=.35;if(b.floating)al=clamp(1-(b.ft-1)/4,0,1)*.8;ctx.globalAlpha=al;
 if(!b.floating&&!b.dragged){ctx.fillStyle=b.sleeping?'rgba(0,0,0,.22)':'rgba(70,12,8,.35)';ell(ctx,2,1.5,9,6);}
 ctx.fillStyle=css(shC(uni,-35));ell(ctx,-9,-3.6,6,2.3,-.25);ell(ctx,-9,3.2,6,2.3,.3);
 ctx.fillStyle='#1c1914';ell(ctx,-14.5,-5,1.8,1.8);ell(ctx,-14.3,4.8,1.8,1.8);
 ctx.fillStyle=css(uni);ell(ctx,0,0,6.8,5.2);ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=.8;ctx.stroke();
 ctx.strokeStyle=css(uni);ctx.lineWidth=2.6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(2,-4);ctx.lineTo(7,-9);ctx.moveTo(2,4);ctx.lineTo(5,10);ctx.stroke();
 ctx.fillStyle='#4a3626';circ(ctx,8.4,0,3.8);
 if(head==='guard'||head==='officer'){ctx.fillStyle=head==='officer'?'#3a4036':'#5a6054';circ(ctx,13,-7,5);ctx.strokeStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.arc(13,-7,5,0,TAU);ctx.stroke();}
 ctx.restore();
}
function render(){
 ctx.setTransform(S.DPR,0,0,S.DPR,0,0);ctx.fillStyle='#090c08';ctx.fillRect(0,0,S.VW,S.VH);
 const sx=(Math.random()-.5)*S.shake*14,sy=(Math.random()-.5)*S.shake*14,z=cam.z,now=performance.now()/1000;
 const wt=[S.DPR*z,0,0,S.DPR*z,S.DPR*(S.VW/2-cam.x*z+sx),S.DPR*(S.VH/2-cam.y*z+sy)];
 ctx.setTransform(...wt);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(terrainC,0,0,W*T,H*T);
 // water
 const vy0=Math.max(0,Math.floor((cam.y-S.VH/2/z)/T)),vy1=Math.min(H-1,Math.ceil((cam.y+S.VH/2/z)/T));
 const vx0=Math.max(0,Math.floor((cam.x-S.VW/2/z)/T)),vx1=Math.min(W-1,Math.ceil((cam.x+S.VW/2/z)/T));ctx.lineWidth=1.1;for(let y=vy0;y<=vy1;y++)for(let x=vx0;x<=vx1;x++){if(S.map[y][x]!=='~')continue;
  for(let i=0;i<3;i++){const ox=x*T+4+hash(x,y,i)*22,oy=y*T+((hash(x,y,i+5)*32+now*14)%32);ctx.strokeStyle=`rgba(180,210,220,${.08+.08*Math.sin(now*2+i+y)})`;ctx.beginPath();ctx.moveTo(ox,oy);ctx.quadraticCurveTo(ox+4,oy-2,ox+9,oy);ctx.stroke();}}
 // decals
 for(const d of S.decals){
  if(d.k==='scorch'){const gr=ctx.createRadialGradient(d.x,d.y,0,d.x,d.y,d.r);gr.addColorStop(0,'rgba(14,11,9,.8)');gr.addColorStop(1,'rgba(14,11,9,0)');ctx.fillStyle=gr;circ(ctx,d.x,d.y,d.r);}
  else if(d.k==='blood'){ctx.fillStyle='rgba(84,14,10,.55)';circ(ctx,d.x,d.y,d.r);}
  else if(d.k==='casing'){ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.fillStyle='#b8953e';ctx.fillRect(-1.2,-.5,2.4,1);ctx.restore();}
  else if(d.k==='drag'){ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.fillStyle='rgba(40,30,18,.22)';ctx.fillRect(-5,-3.5,10,1.6);ctx.fillRect(-5,2,10,1.6);ctx.restore();}}
 ctx.drawImage(objC,0,0,W*T,H*T);
 // mist van onwetendheid: nooit gezien = donker, eerder gezien = gedimd, nu in zicht = helder
 if(fogC.width!==W||fogC.height!==H){fogC.width=W;fogC.height=H;fogI=fogX.createImageData(W,H);}
 if(mode().fog&&S.seen){const d=fogI.data;for(let i=0;i<W*H;i++){d[i*4]=4;d[i*4+1]=6;d[i*4+2]=12;d[i*4+3]=S.vis[i]?0:S.seen[i]?(mode().live?105:0):205;}
  fogX.putImageData(fogI,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(fogC,0,0,W*T,H*T);}
 // ophaalpunt: altijd zichtbaar, fel zodra alle doelen klaar zijn
 if(!S.objectiveDone){ctx.strokeStyle='rgba(216,191,98,.5)';ctx.lineWidth=2;ctx.setLineDash([6,8]);{const xs=S.LAY.exfil.map(d=>d[0]),ys=S.LAY.exfil.map(d=>d[1]),a=Math.min(...xs),b=Math.min(...ys);ctx.strokeRect(a*T-3,b*T-3,(Math.max(...xs)-a+1)*T+6,(Math.max(...ys)-b+1)*T+6);}ctx.setLineDash([]);}
 // doelen om op te blazen: altijd gemarkeerd
 for(const t of S.tanks){if(t.destroyed)continue;const c=tc(t),p=.5+.5*Math.sin(now*3);ctx.strokeStyle=`rgba(255,110,80,${.35+.3*p})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(c.x,c.y,(t.w*.5+.45)*T+p*3,0,TAU);ctx.stroke();icon2(ctx,'target',c.x,c.y-(t.w*.5+.45)*T-10,14,'#ff9a7a');}
 if(S.objectiveDone){ctx.strokeStyle=`rgba(216,191,98,${.5+.4*Math.sin(now*5)})`;ctx.lineWidth=3;ctx.setLineDash([8,6]);{const xs=S.LAY.exfil.map(d=>d[0]),ys=S.LAY.exfil.map(d=>d[1]),a=Math.min(...xs),b=Math.min(...ys);ctx.strokeRect(a*T-3,b*T-3,(Math.max(...xs)-a+1)*T+6,(Math.max(...ys)-b+1)*T+6);}ctx.setLineDash([]);}
 // doelen om op te halen of te bevrijden
 for(const o of S.obj){if(o.done)continue;const ox=o.at?o.at[0]*T:0,oy=o.at?o.at[1]*T:0;
  if(o.type==='pickup'){const p=.5+.5*Math.sin(now*3);ctx.fillStyle=`rgba(216,191,98,${.15+.15*p})`;circ(ctx,ox,oy,12+p*4);icon2(ctx,o.icon||'docs',ox,oy,14,'#f3dc8a');}
  else if(o.type==='rescue')drawTrooper(ox,oy,o.face??PI/2,{uni:o.who.uni,trim:o.who.trim,head:o.who.head,gun:'none',kneel:true});}
 // lichamen
 for(const g of S.guards)if(!g.alive&&!g.sunk&&!g.dragged&&!g.tower&&bodyVisible(g)){drawCorpse(g,g.stripped?[176,168,148]:[116,122,110],g.stripped?'bare':g.officer?'officer':'guard');
  if(g.sleeping&&!g.floating){const k=(now*.6+g.id*.37)%1;ctx.globalAlpha=1-k;ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillStyle='#cfd8e8';ctx.fillText('z',g.x+6+k*6,g.y-8-k*12);ctx.font='bold 7px system-ui';ctx.fillText('z',g.x+3+k*4,g.y-4-k*7);ctx.globalAlpha=1;}}
 // mitrailleursnesten: een ring zandzakken met een loop die meedraait
 for(const m of S.mgs||[]){const x=(m.x+.5)*T,y=(m.y+.5)*T;ctx.fillStyle='rgba(0,0,0,.28)';circ(ctx,x+3,y+4,15);
  for(let i=0;i<9;i++){const a=i/9*TAU;ctx.save();ctx.translate(x+Math.cos(a)*11,y+Math.sin(a)*11);ctx.rotate(a+PI/2);ctx.fillStyle=i%2?'#b49e72':'#a08a60';rrect(ctx,-5,-3,10,6,3);ctx.fill();ctx.strokeStyle='rgba(60,48,30,.55)';ctx.lineWidth=.7;ctx.stroke();ctx.restore();}
  ctx.fillStyle='#4a4436';circ(ctx,x,y,7);ctx.save();ctx.translate(x,y);ctx.rotate(m.a||0);ctx.fillStyle='#22241f';ctx.fillRect(-4,-2.5,9,5);ctx.fillRect(4,-1.1,16,2.2);ctx.fillStyle='#3a3c34';ctx.fillRect(-1,-4,3,8);ctx.restore();
  if(m.man){ctx.fillStyle=css(m.man.ring);circ(ctx,x-Math.cos(m.a||0)*4,y-Math.sin(m.a||0)*4,4.4);ctx.fillStyle='#2c2a26';circ(ctx,x-Math.cos(m.a||0)*4,y-Math.sin(m.a||0)*4,3.2);}}
 for(const c of S.squad)if(!c.alive)drawCorpse(c,c.uni,c.head);
 // bommen
 for(const b of S.bombs){ctx.fillStyle='#2a2a22';rrect(ctx,b.x-5,b.y-4,10,8,2);ctx.fill();ctx.fillStyle='#5c4a2a';ctx.fillRect(b.x-5,b.y-1,10,2);}
 // struikeldraden: alleen het team weet waar ze liggen
 for(const tr of S.traps){ctx.save();ctx.translate(tr.x,tr.y);ctx.rotate(tr.a+PI/2);ctx.strokeStyle='rgba(225,225,210,.75)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-12,0);ctx.lineTo(12,0);ctx.stroke();ctx.fillStyle='#3a2c1e';ctx.fillRect(-14,-1.5,3,3);ctx.fillRect(11,-1.5,3,3);ctx.restore();}
 // bewakers
 for(const g of S.guards){if(!g.alive){if(g.tower&&!g.sunk&&bodyVisible(g))drawCorpse(g,[116,122,110],'guard');continue;}
  if(!visibleToTeam(g))continue;
  const jx=g.grappled?(Math.random()-.5)*4:0,jy=g.grappled?(Math.random()-.5)*4:0;
  if(g.dog){drawDog(g.x+jx,g.y+jy,g.face,{moving:g.path.length>0||!!g.grappled,walk:g.grappled?now*40:g.walk,wag:g.id});continue;}
  drawTrooper(g.x+jx,g.y+jy,g.face,{uni:g.officer?[88,96,84]:[116,122,110],trim:g.officer?[138,42,34]:[62,66,56],head:g.officer?'officer':'guard',gun:'rifle',pack:true,packCol:[86,90,80],moving:g.path.length>0&&g.state!=='alert'||g.path.length>0,walk:g.walk});
  if(g.tower){ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.face);ctx.fillStyle='#2c2e2a';rrect(ctx,8,-5,12,10,3);ctx.fill();ctx.fillStyle='#d9dcc8';ctx.fillRect(19,-4,2,8);ctx.restore();}}
 // laatst gezien: vervagend merkteken
 {const gl=mode().ghost;for(const k in S.ghosts){const h=S.ghosts[k],a=Math.max(0,1-(now-h.t)/gl);
  ctx.globalAlpha=.55*a;ctx.strokeStyle='#e8dcb0';ctx.lineWidth=1.5;ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(h.x,h.y,10,0,TAU);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(h.x+Math.cos(h.face)*14,h.y+Math.sin(h.face)*14);ctx.stroke();
  ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#e8dcb0';ctx.fillText('?',h.x,h.y+4);ctx.globalAlpha=1;}}
 // commando's
 // voertuigen: vrachtwagens en rubberboten (met de hoofden van wie erin zit)
 for(const v of S.vehicles||[]){ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.face);
  if(v.kind==='boat'){ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.ellipse(-4,0,26,13,0,0,TAU);ctx.fill();
   ctx.fillStyle='#2b2f30';ctx.beginPath();ctx.ellipse(0,0,22,10,0,0,TAU);ctx.fill();ctx.fillStyle='#3c4244';ctx.beginPath();ctx.ellipse(1,0,17,6.5,0,0,TAU);ctx.fill();
   ctx.strokeStyle='#1a1d1e';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,22,10,0,0,TAU);ctx.stroke();ctx.fillStyle='#5a5246';ctx.fillRect(-4,-6.5,2,13);
   const crew=[v.driver,...v.pass].filter(Boolean);crew.forEach((c,i)=>{const px=-11+i*8;ctx.fillStyle=css(c.ring);circ(ctx,px,0,4.2);ctx.fillStyle='#2a2622';circ(ctx,px,0,3);});
   if(v.driver){ctx.strokeStyle='#6a5a40';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-14,-12+Math.sin(now*5)*3);ctx.lineTo(-8,12-Math.sin(now*5)*3);ctx.stroke();}}
  else{ctx.fillStyle='rgba(0,0,0,.32)';ctx.fillRect(-42,-9,90,24);paintTruck(ctx,{x:-1.5,y:-.5});
   const n=(v.driver?1:0)+v.pass.length;if(n){ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(String(n),-10,4);}}
  ctx.restore();
  if(v.driver||v.pass.length){ctx.strokeStyle=css((v.driver||v.pass[0]).ring,.7);ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.ellipse(v.x,v.y,v.kind==='boat'?28:52,v.kind==='boat'?16:24,v.face,0,TAU);ctx.stroke();ctx.setLineDash([]);}}
 for(const c of S.squad){if(!c.alive||c.inVeh||c.mg)continue;
  if(c.inWater){ // zwemmend of duikend: alleen kringen, hoofd en armen
   const k=(now*1.4)%1;ctx.strokeStyle=`rgba(220,235,240,${.35*(1-k)})`;ctx.lineWidth=1;ctx.beginPath();ctx.arc(c.x,c.y,6+k*12,0,TAU);ctx.stroke();
   ctx.strokeStyle=css(c.ring,.75);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(c.x,c.y,11,8,0,0,TAU);ctx.stroke();
   if(c.diving){ctx.globalAlpha=.3;ctx.fillStyle='#0e1a20';ctx.beginPath();ctx.ellipse(c.x,c.y,9,4,c.face,0,TAU);ctx.fill();ctx.globalAlpha=1;
    if(Math.random()<.2)S.particles.push({x:c.x+(Math.random()-.5)*6,y:c.y+(Math.random()-.5)*6,vx:0,vy:-6,life:.6,max:.6,size:1.6,type:'spark'});}
   else{ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.face);const sw=Math.sin((c.walk||0)*.15)*4;ctx.strokeStyle=css(c.uni);ctx.lineWidth=2.4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(1,-3);ctx.lineTo(6+sw,-7);ctx.moveTo(1,3);ctx.lineTo(6-sw,7);ctx.stroke();ctx.fillStyle='#1c2226';circ(ctx,0,0,4.6);ctx.fillStyle='rgba(140,190,210,.55)';ctx.beginPath();ctx.ellipse(2.8,0,1.6,3,0,0,TAU);ctx.fill();ctx.restore();}
   continue;}
  ctx.strokeStyle=css(c.ring,.75);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(c.x,c.y+2,12.5,9.5,0,0,TAU);ctx.stroke();
  if(c.drag)drawCorpse(c.drag,[116,122,110],'guard');
  const hid=c.crouch&&inBush(c)||inSafe(c);if(hid)ctx.globalAlpha=.55;
  const kneel=c.task&&!c.path.length&&['bomb','cut','jam','lights','trap','dress','heal'].includes(c.task.type);
  const sj=c.task&&c.task.type==='struggle'?(Math.random()-.5)*4:0;
  const dz=c.disguised;
  drawTrooper(c.x+sj,c.y-sj,c.face,{uni:c.hurt>0&&Math.sin(now*40)>0?[200,60,50]:dz?[116,122,110]:c.uni,trim:dz?[62,66,56]:c.trim,head:dz?'guard':c.head,gun:c.gun,pack:true,packCol:dz?[86,90,80]:c.packCol||null,antenna:c.antenna,moving:c.moving,walk:c.walk,crouch:c.crouch,kneel});
  if(c.carrying){const bx=c.x-Math.cos(c.face)*8,by=c.y-Math.sin(c.face)*8;ctx.fillStyle='#a82e22';circ(ctx,bx,by,6);ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(bx,by,6,0,TAU);ctx.stroke();ctx.beginPath();ctx.arc(bx,by,4,0,TAU);ctx.stroke();ctx.fillStyle='#e8c440';circ(ctx,bx,by,1.6);}
  ctx.globalAlpha=1;}
 // gesprekken: een tekstwolkje boven de bewaker die Mira aan de praat houdt
 for(const g of S.guards)if(g.alive&&g.state==='chat'&&visibleToTeam(g))drawIcon(ctx,'talk',g.x,g.y-20,12,'#e8dcb0');
 // granaten in de lucht
 for(const s of S.grenadesF||[]){const k=s.t/s.dur,x=s.sx+(s.tx-s.sx)*k,y=s.sy+(s.ty-s.sy)*k-Math.sin(k*PI)*46;
  ctx.fillStyle='rgba(0,0,0,.3)';circ(ctx,s.sx+(s.tx-s.sx)*k,s.sy+(s.ty-s.sy)*k,3.5);ctx.fillStyle='#3e4a2c';circ(ctx,x,y,4);ctx.fillStyle='#22281a';ctx.fillRect(x-1,y-6,2,3);}
 // stenen, tracers
 for(const s of S.stones){const k=s.t/s.dur,x=s.sx+(s.tx-s.sx)*k,y=s.sy+(s.ty-s.sy)*k-Math.sin(k*PI)*40;
  ctx.fillStyle='rgba(0,0,0,.3)';circ(ctx,s.sx+(s.tx-s.sx)*k,s.sy+(s.ty-s.sy)*k,3);ctx.fillStyle='#bdb8aa';circ(ctx,x,y,3.5);}
 for(const t of S.tracers){ctx.strokeStyle=`rgba(255,230,150,${t.t/.12*.8})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(t.x1,t.y1);ctx.lineTo(t.x2,t.y2);ctx.stroke();}
 // rook en stof (onder het donker)
 for(const p of S.particles){const a=p.life/p.max;
  if(p.type==='smoke')ctx.fillStyle=`rgba(36,34,32,${a*.5})`;
  else if(p.type==='dust')ctx.fillStyle=`rgba(150,140,120,${a*.5})`;
  else if(p.type==='blood')ctx.fillStyle=`rgba(120,20,14,${a})`;
  else if(p.type==='debris')ctx.fillStyle=`rgba(40,36,30,${a})`;
  else continue;circ(ctx,p.x,p.y,p.size);}
 // ===== schemering + lichtbronnen =====
 const lights=[];
 for(const l of S.lamps)if(l.on)lights.push({x:l.x*T,y:l.y*T,r:l.r*T*1.15,i:.92-Math.random()*.04,c:'255,196,120',g:.13});
 for(const a of scopeSpots())lights.push({x:a.x,y:a.y,r:SCOPE_R*T,i:.35,c:'200,230,255',g:.04});
 for(const g of S.guards)if(g.tower&&g.alive&&!g.lightOff)lights.push({x:g.spot.x,y:g.spot.y,r:1.7*T,i:1,c:'225,235,255',g:.28});
 for(const t of S.tanks)if(t.destroyed){const c=tc(t);lights.push({x:c.x,y:c.y,r:3*t.w*T,i:.85+Math.random()*.1,c:'255,140,50',g:.2});}
 for(const f of S.flashes)lights.push({x:f.x,y:f.y,r:f.r*T,i:1,c:'255,210,140',g:f.boom?.5:.3});
 for(const b of S.bombs)if(Math.sin(now*(b.remote?3:b.t<2?28:12))>0)lights.push({x:b.x,y:b.y,r:.7*T,i:.7,c:'255,40,30',g:.4});
 for(const c of S.squad)if(c.alive&&c.task&&c.task.type==='cut'&&!c.path.length)lights.push({x:c.task.fc.x,y:c.task.fc.y,r:.8*T,i:.5,c:'255,230,170',g:.2});
 const dc=darkC.getContext('2d');dc.setTransform(1,0,0,1,0,0);dc.globalCompositeOperation='source-over';dc.clearRect(0,0,darkC.width,darkC.height);
 dc.fillStyle=S.M.AMBIENT.dark;dc.fillRect(0,0,darkC.width,darkC.height);
 dc.globalCompositeOperation='destination-out';dc.setTransform(...wt);
 for(const L of lights){const gr=dc.createRadialGradient(L.x,L.y,0,L.x,L.y,L.r);gr.addColorStop(0,`rgba(0,0,0,${L.i})`);gr.addColorStop(.55,`rgba(0,0,0,${L.i*.55})`);gr.addColorStop(1,'rgba(0,0,0,0)');dc.fillStyle=gr;circ(dc,L.x,L.y,L.r);}
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(darkC,0,0);
 ctx.setTransform(...wt);ctx.globalCompositeOperation='lighter';
 for(const L of lights){const gr=ctx.createRadialGradient(L.x,L.y,0,L.x,L.y,L.r*.8);gr.addColorStop(0,`rgba(${L.c},${L.g})`);gr.addColorStop(1,`rgba(${L.c},0)`);ctx.fillStyle=gr;circ(ctx,L.x,L.y,L.r*.8);}
 for(const g of S.guards)if(g.tower&&g.alive&&!g.lightOff){const a=angTo(g,g.spot),d=dist(g,g.spot),px=-Math.sin(a),py=Math.cos(a);
  const gr=ctx.createLinearGradient(g.x,g.y,g.spot.x,g.spot.y);gr.addColorStop(0,'rgba(230,240,255,.22)');gr.addColorStop(1,'rgba(230,240,255,.05)');ctx.fillStyle=gr;ctx.beginPath();
  ctx.moveTo(g.x+px*3,g.y+py*3);ctx.lineTo(g.spot.x+px*1.5*T,g.spot.y+py*1.5*T);ctx.lineTo(g.spot.x-px*1.5*T,g.spot.y-py*1.5*T);ctx.lineTo(g.x-px*3,g.y-py*3);ctx.fill();
  ctx.fillStyle='rgba(235,242,255,.18)';ell(ctx,g.spot.x,g.spot.y,1.35*T,1.2*T,a);void d;}
 for(const p of S.particles){if(p.type!=='fire'&&p.type!=='spark')continue;const a=p.life/p.max;
  ctx.fillStyle=p.type==='fire'?`rgba(255,${(120+a*110)|0},40,${a*.8})`:`rgba(255,240,170,${a})`;circ(ctx,p.x,p.y,p.size);}
 for(const f of S.flashes){if(f.boom)continue;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);ctx.fillStyle='rgba(255,235,170,.9)';ctx.beginPath();ctx.moveTo(0,-2.5);ctx.lineTo(f.r*3.5,0);ctx.lineTo(0,2.5);ctx.lineTo(-2,0);ctx.fill();ctx.restore();}
 ctx.globalCompositeOperation='source-over';
 if(S.M.AMBIENT.fog){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=`rgba(208,214,220,${S.M.AMBIENT.fog})`;ctx.fillRect(0,0,darkC.width,darkC.height);ctx.setTransform(...wt);
  for(let i=0;i<7;i++){const fx=((i*317+now*6)%(W*T+400))-200,fy=(i*173)%(H*T),gr=ctx.createRadialGradient(fx,fy,0,fx,fy,7*T);gr.addColorStop(0,`rgba(220,226,230,${S.M.AMBIENT.fog*.9})`);gr.addColorStop(1,'rgba(220,226,230,0)');ctx.fillStyle=gr;circ(ctx,fx,fy,7*T);}}
 // kijkkegels: zacht licht dat naar de rand uitdooft; het nabije deel is iets helderder
 for(const g of S.guards){if(!g.alive||!(S.showCones||g.inspect||g.peekT>0)||!visibleToTeam(g))continue;const[fp,np]=conePoly(g);
  const al=g.state==='alert'||g.state==='search',su=g.state==='suspicious'||g.state==='investigate';
  const col=al?'255,80,60':su?'255,180,80':'255,236,190',k=al?1.7:su?1.35:1,far=effFar(g)*T,near=(al?NEAR_ALERT:NEAR)*T;
  let gr=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,far);
  gr.addColorStop(0,`rgba(${col},${.09*k})`);gr.addColorStop(.5,`rgba(${col},${.045*k})`);gr.addColorStop(1,`rgba(${col},0)`);
  ctx.fillStyle=gr;fillPoly(g.x,g.y,fp);
  gr=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,near);
  gr.addColorStop(0,`rgba(${col},${.07*k})`);gr.addColorStop(1,`rgba(${col},${.035*k})`);
  ctx.fillStyle=gr;fillPoly(g.x,g.y,np);}
 // geluid: lawaaibronnen zoemen, kringen tonen hoe ver een geluid draagt
 for(const n of noiseSources()){for(let i=0;i<3;i++){const k=((now*.5+i/3)%1);ctx.strokeStyle=`rgba(170,200,255,${.16*(1-k)})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(n.x,n.y,n.r*T*k,0,TAU);ctx.stroke();}
  ctx.strokeStyle='rgba(170,200,255,.1)';ctx.setLineDash([3,7]);ctx.beginPath();ctx.arc(n.x,n.y,n.r*T,0,TAU);ctx.stroke();ctx.setLineDash([]);}
 for(const r of S.rings){const k=r.t/r.dur,rad=r.r*T*Math.min(1,.25+k*1.1),a=1-k;
  const col=r.k==='step'?'230,236,210':r.k==='heard'?'200,190,255':r.k==='bark'?'255,120,90':r.k==='explosion'?'255,160,90':'255,200,110';
  ctx.strokeStyle=`rgba(${col},${(r.k==='step'?.38:r.k==='heard'?.55:.6)*a})`;ctx.lineWidth=r.k==='step'?1.2:1.8;ctx.beginPath();ctx.arc(r.x,r.y,rad,0,TAU);ctx.stroke();
  if(r.k==='heard'&&k<.6)drawIcon(ctx,'ear',r.x,r.y,12,`rgba(210,200,255,${a})`);}
 // bomtimer
 ctx.font='bold 13px system-ui';ctx.textAlign='center';
 for(const b of S.bombs){if(b.remote){drawIcon(ctx,'detonate',b.x,b.y-13,12,'#ffd24a');continue;}ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(Math.ceil(b.t),b.x,b.y-11);ctx.fillStyle='#ffd24a';ctx.fillText(Math.ceil(b.t),b.x,b.y-11);}
 // route / bereik
 const sel=S.selected;
 if(sel&&sel.alive&&sel.path.length){ctx.strokeStyle=sel.run?'rgba(255,170,90,.7)':'rgba(227,239,106,.55)';ctx.lineWidth=2;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(sel.x,sel.y);for(const p of sel.path)ctx.lineTo(p.x,p.y);ctx.stroke();ctx.setLineDash([]);
  const e=sel.path[sel.path.length-1];ctx.strokeStyle='#e3ef6a';ctx.beginPath();ctx.moveTo(e.x-5,e.y-5);ctx.lineTo(e.x+5,e.y+5);ctx.moveTo(e.x+5,e.y-5);ctx.lineTo(e.x-5,e.y+5);ctx.stroke();}
 if(sel&&sel.alive&&S.mode&&AB[S.mode].range){ctx.strokeStyle='rgba(216,191,98,.75)';ctx.lineWidth=1.5;ctx.setLineDash([6,6]);ctx.beginPath();ctx.arc(sel.x,sel.y,AB[S.mode].range*T,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(216,191,98,.05)';ctx.fill();}
 if(sel&&sel.alive&&(S.mode==='rifle'||S.mode==='pistol'||S.mode==='harpoon')){ctx.font='bold 12px system-ui';
  for(const g of S.guards){if(!g.alive||!visibleToTeam(g)||dist(sel,g)>AB[S.mode].range*T||!los(sel.x,sel.y,g.x,g.y))continue;const p=hitChance(sel,g,S.mode==='rifle'?'rifle':'pistol')*(S.mode==='harpoon'?.95:1);
   const tx=`${Math.round(p*100)}%`;ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.strokeText(tx,g.x,g.y+24);ctx.fillStyle=p>.85?'#9be36a':p>.65?'#ffd24a':'#ff6a55';ctx.fillText(tx,g.x,g.y+24);}}
 if(S.mode==='medkit')for(const o of S.squad)if(o.alive&&o.hp<3){ctx.strokeStyle='rgba(120,220,120,.9)';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(o.x,o.y,17,0,TAU);ctx.stroke();}
 if(S.mode==='distract')for(const g of S.guards)if(g.alive&&!g.officer&&!g.dog&&!g.tower&&visibleToTeam(g)){ctx.strokeStyle='rgba(232,220,176,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(g.x,g.y,15,0,TAU);ctx.stroke();}
 if(S.mode==='knife'||S.mode==='inject'||S.mode==='rifle'||S.mode==='pistol'||S.mode==='harpoon')for(const g of S.guards)if(g.alive&&visibleToTeam(g)&&!(S.mode==='inject'&&g.tower)){ctx.strokeStyle='rgba(224,72,60,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(g.x,g.y,15,0,TAU);ctx.stroke();}
 if(S.mode==='drag')for(const g of S.guards)if(!g.alive&&!g.dragged&&!g.floating&&!g.tower){ctx.strokeStyle='rgba(216,191,98,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(g.x,g.y,17,0,TAU);ctx.stroke();}
 for(const a of scopeSpots()){ctx.strokeStyle='rgba(200,230,255,.55)';ctx.lineWidth=1.5;ctx.setLineDash([4,6]);ctx.beginPath();ctx.arc(a.x,a.y,SCOPE_R*T,0,TAU);ctx.stroke();ctx.setLineDash([]);}
 if(S.mode==='order'){for(const g of S.guards)if(g.alive&&!g.tower&&visibleToTeam(g)&&g!==S.orderG){ctx.strokeStyle='rgba(200,150,240,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(g.x,g.y,15,0,TAU);ctx.stroke();}
  if(S.orderG){const g=S.orderG;ctx.strokeStyle='#d9a6ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(g.x,g.y,17+Math.sin(now*6)*2,0,TAU);ctx.stroke();}}
 if(S.mode==='lights')for(const L of lightTargets()){ctx.strokeStyle='rgba(255,214,120,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(L.x,L.y,L.kind==='tower'?24:13,0,TAU);ctx.stroke();}
 for(const g of S.guards)if(g.alive&&g.state==='ordered'&&visibleToTeam(g))drawIcon(ctx,'order',g.x,g.y-20,12,'#d9a6ff');
 // richten en voortgang
 for(const c of S.squad){if(!c.alive||!c.task)continue;const t=c.task;
  if(t.type==='aim'){const g=t.target,k=1-t.t/t.dur;ctx.strokeStyle='rgba(255,90,70,.9)';ctx.lineWidth=1.3;const r=6+k*14;ctx.beginPath();ctx.arc(g.x,g.y,r,0,TAU);ctx.moveTo(g.x-r-4,g.y);ctx.lineTo(g.x-r+3,g.y);ctx.moveTo(g.x+r+4,g.y);ctx.lineTo(g.x+r-3,g.y);ctx.moveTo(g.x,g.y-r-4);ctx.lineTo(g.x,g.y-r+3);ctx.moveTo(g.x,g.y+r+4);ctx.lineTo(g.x,g.y+r-3);ctx.stroke();}
  else if(t.type==='struggle'){const k=Math.min(1,t.t/t.dur);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(c.x-14,c.y-23,28,5);ctx.fillStyle=t.front?'#ff6a55':'#d8bf62';ctx.fillRect(c.x-14,c.y-23,28*k,5);}
  else if(['cut','bomb','jam','lights','trap','dress','heal'].includes(t.type)&&!c.path.length){const k=Math.min(1,(t.prog||0)/({cut:1.8,bomb:1.1,jam:1.5,lights:1.6,trap:1.2,dress:2,heal:2}[t.type]));ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(c.x-14,c.y-23,28,5);ctx.fillStyle='#d8bf62';ctx.fillRect(c.x-14,c.y-23,28*k,5);}}
 // statusiconen
 ctx.textAlign='center';ctx.font='bold 17px system-ui';ctx.lineWidth=3.5;
 for(const g of S.guards){if(!g.alive||!visibleToTeam(g))continue;let s='',col='';
  if(g.state==='alert'||g.state==='search'){s='!';col='#ff4a3a';}else if(g.state==='suspicious'||g.state==='investigate'){if(g.susKind==='noise'&&g.sus<.9){drawIcon(ctx,'ear',g.x,g.y-21,15,'#ffc44a');}else{s='?';col='#ffc44a';}}
  if(s){ctx.strokeStyle='#000';ctx.strokeText(s,g.x,g.y-17);ctx.fillStyle=col;ctx.fillText(s,g.x,g.y-17);}
  if(g.sus>0&&g.state!=='alert'&&g.state!=='search'){ctx.strokeStyle='rgba(255,170,60,.9)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(g.x,g.y,14,-PI/2,-PI/2+g.sus*TAU);ctx.stroke();ctx.lineWidth=3.5;}}
 if(sel&&sel.alive){ctx.strokeStyle='#e3ef6a';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.lineDashOffset=-now*14;ctx.beginPath();ctx.arc(sel.x,sel.y,16,0,TAU);ctx.stroke();ctx.setLineDash([]);}
 ctx.font='bold 10px system-ui';ctx.textAlign='left';for(const c of S.squad)if(c.alive){const col=c===sel?'#e3ef6a':css(c.ring),tw=ctx.measureText(c.name).width,x0=c.x-(11+3+tw)/2;
  drawIcon(ctx,c.icon,x0+5.5,c.y+22.5,11,col);ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(c.name,x0+14,c.y+26);ctx.fillStyle=col;ctx.fillText(c.name,x0+14,c.y+26);}
 ctx.textAlign='center';
 drawMini();
}
function conePoly(g){
 const far=effFar(g)*T,FOV=g.fov,alert=g.state==='alert'||g.state==='search',near=(alert?NEAR_ALERT:NEAR)*T,n=24,fp=[],np=[];
 for(let i=0;i<=n;i++){const a=g.face-FOV/2+FOV*i/n,c=Math.cos(a),s=Math.sin(a);let d=0;
  while(d<far){d+=6;if(!seeThrough(Math.floor((g.x+c*d)/T),Math.floor((g.y+s*d)/T))){d-=3;break;}}
  d=Math.min(d,far);fp.push(g.x+c*d,g.y+s*d);const dn=Math.min(d,near);np.push(g.x+c*dn,g.y+s*dn);}
 return[fp,np];
}
function fillPoly(x,y,pts){ctx.beginPath();ctx.moveTo(x,y);for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fill();}
function sizeMini(){mini.width=132*S.DPR;mini.height=88*S.DPR;}
function drawMini(){
 const w=mini.width,h=mini.height,sx=w/(W*T),sy=h/(H*T);
 mctx.setTransform(1,0,0,1,0,0);mctx.drawImage(miniStat,0,0,w,h);
 if(mode().fog&&S.seen){mctx.imageSmoothingEnabled=true;mctx.drawImage(fogC,0,0,w,h);}mctx.fillStyle=S.M.AMBIENT.mini||'rgba(10,16,38,.3)';mctx.fillRect(0,0,w,h);
 if(mode().fog)for(const k in S.ghosts){const hg=S.ghosts[k];mctx.strokeStyle='rgba(240,234,204,.7)';mctx.lineWidth=S.DPR;mctx.strokeRect(hg.x*sx-1.5*S.DPR,hg.y*sy-1.5*S.DPR,3*S.DPR,3*S.DPR);}
 for(const g of S.guards){if(!g.alive||!visibleToTeam(g))continue;mctx.fillStyle=g.state==='alert'||g.state==='search'?'#ff4a3a':'#f0eacc';mctx.fillRect(g.x*sx-1.5*S.DPR,g.y*sy-1.5*S.DPR,3*S.DPR,3*S.DPR);}
 for(const c of S.squad){if(!c.alive)continue;mctx.fillStyle=c===S.selected?'#e3ef6a':'#7ee05a';mctx.beginPath();mctx.arc(c.x*sx,c.y*sy,2.6*S.DPR,0,TAU);mctx.fill();}
 mctx.strokeStyle='rgba(255,255,255,.8)';mctx.lineWidth=S.DPR;
 mctx.strokeRect((cam.x-S.VW/2/cam.z)*sx,(cam.y-S.VH/2/cam.z)*sy,S.VW/cam.z*sx,S.VH/cam.z*sy);
}

export {drawTrooper,drawCorpse,render,conePoly,fillPoly,sizeMini,drawMini};
