// Extra objecten voor de missies 4 t/m 7: spoor, stalen brug, vliegtuig, locomotief, wagons, aggregaat.
import {S} from '../state.js';
import {PI,T,TAU,tc,circ,css,ell,hash,mixC,rrect,shC} from '../core.js';

// Landhoofd van een brug: een betonblok met natuursteen.
function paintPier(g,t){
 const x=t.x*T,y=t.y*T,w=t.w*T,h=t.h*T;
 if(t.destroyed){g.fillStyle='#1e1a17';rrect(g,x+2,y+2,w-4,h-4,8);g.fill();
  for(let i=0;i<9;i++){g.fillStyle=i%2?'#6f6a60':'#4d4943';const a=hash(t.x,i,2)*TAU,r=hash(t.y,i,3)*w*.45;rrect(g,x+w/2+Math.cos(a)*r-4,y+h/2+Math.sin(a)*r-3,8,6,2);g.fill();}
  return;}
 const gr=g.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#a29c8e');gr.addColorStop(1,'#6e695f');g.fillStyle=gr;g.fillRect(x+1,y+1,w-2,h-2);
 g.strokeStyle='rgba(40,36,30,.45)';g.lineWidth=.8;
 for(let yy=y+3;yy<y+h-2;yy+=8)for(let xx=x+3+((yy-y)/8%2)*6;xx<x+w-2;xx+=12)g.strokeRect(xx,yy,Math.min(11,x+w-2-xx),7);
 g.strokeStyle='#3c3934';g.lineWidth=2;g.strokeRect(x+1,y+1,w-2,h-2);
 g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+1,y+1,w-2,2);
}
// Vliegtuig van boven: romp, vleugels, staart en propeller. t.a is de neusrichting.
function paintPlane(g,t){
 const{x:cx,y:cy}=tc(t);g.save();g.translate(cx,cy);g.rotate(t.a||0);
 if(t.destroyed){g.fillStyle='#1b1815';ell(g,0,0,40,30);g.strokeStyle='#4a4540';g.lineWidth=3;
  for(let i=0;i<7;i++){const a=hash(t.x,i,4)*TAU;g.beginPath();g.moveTo(Math.cos(a)*6,Math.sin(a)*6);g.lineTo(Math.cos(a+.4)*38,Math.sin(a+.4)*30);g.stroke();}
  g.fillStyle='#2c2824';g.fillRect(-30,-4,52,8);g.restore();return;}
 const C1=[104,112,92],C2=[78,86,70],C3=[60,64,56];
 // vleugels
 let gr=g.createLinearGradient(0,-46,0,46);gr.addColorStop(0,css(shC(C1,10)));gr.addColorStop(.5,css(C1));gr.addColorStop(1,css(C3));g.fillStyle=gr;
 g.beginPath();g.moveTo(8,-6);g.lineTo(2,-46);g.lineTo(-8,-46);g.lineTo(-10,-6);g.lineTo(-10,6);g.lineTo(-8,46);g.lineTo(2,46);g.lineTo(8,6);g.closePath();g.fill();
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.stroke();
 g.fillStyle='rgba(40,44,36,.35)';for(const s of[-1,1]){g.beginPath();g.moveTo(4,s*14);g.lineTo(1,s*40);g.lineTo(-6,s*38);g.lineTo(-7,s*16);g.fill();}
 g.fillStyle='#e8e0c8';g.fillRect(-6,-44,5,3);g.fillRect(-6,41,5,3);
 // staart
 g.fillStyle=css(C2);g.beginPath();g.moveTo(-34,-2);g.lineTo(-38,-16);g.lineTo(-44,-16);g.lineTo(-44,16);g.lineTo(-38,16);g.lineTo(-34,2);g.closePath();g.fill();g.stroke();
 // romp
 gr=g.createLinearGradient(0,-7,0,7);gr.addColorStop(0,css(shC(C1,26)));gr.addColorStop(.45,css(C1));gr.addColorStop(1,css(shC(C3,-10)));g.fillStyle=gr;
 g.beginPath();g.moveTo(30,0);g.bezierCurveTo(30,-7,20,-8,10,-7);g.lineTo(-40,-3);g.quadraticCurveTo(-46,0,-40,3);g.lineTo(10,7);g.bezierCurveTo(20,8,30,7,30,0);g.fill();g.stroke();
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-20,-1,30,2);
 // cockpit en motor
 g.fillStyle='#2a3438';ell(g,4,0,7,3.6);g.fillStyle='rgba(180,210,220,.4)';ell(g,5.5,-1,3.5,1.4);
 g.fillStyle='#2a2a26';ell(g,29,0,3,5);g.fillStyle='rgba(200,200,190,.18)';circ(g,33,0,11);
 g.strokeStyle='rgba(30,30,26,.8)';g.lineWidth=1.6;g.beginPath();g.moveTo(33,-11);g.lineTo(33,11);g.stroke();
 g.fillStyle='#d8d0b0';g.fillRect(-28,-4.5,3,9);
 g.restore();
}
// Locomotief: ketel, rookkast en machinistenhuis (horizontaal, neus naar rechts).
function paintLoco(g,t){
 const x=t.x*T,y=t.y*T,w=t.w*T,h=t.h*T;
 if(t.destroyed){g.fillStyle='#1b1815';rrect(g,x,y+3,w,h-6,6);g.fill();g.strokeStyle='#4a4540';g.lineWidth=2.5;
  for(let i=0;i<6;i++){g.beginPath();g.moveTo(x+12+i*14,y+6);g.lineTo(x+20+i*14,y+h-6);g.stroke();}return;}
 g.fillStyle='#1a1916';g.fillRect(x+2,y+3,w-4,h-6);
 g.fillStyle='#8a2a22';g.fillRect(x+w-4,y+4,4,h-8);g.fillRect(x,y+4,3,h-8);
 const gr=g.createLinearGradient(0,y+5,0,y+h-5);gr.addColorStop(0,'#5d605c');gr.addColorStop(.4,'#3a3c3a');gr.addColorStop(1,'#1e1f1e');
 g.fillStyle=gr;rrect(g,x+w*.3,y+6,w*.66,h-12,6);g.fill();
 g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1;for(let i=1;i<5;i++){g.beginPath();g.moveTo(x+w*.3+i*w*.13,y+6);g.lineTo(x+w*.3+i*w*.13,y+h-6);g.stroke();}
 g.fillStyle='#151514';circ(g,x+w*.82,y+h/2,5);g.fillStyle='#2b2b29';circ(g,x+w*.6,y+h/2,3.6);
 g.fillStyle='#3d3226';g.fillRect(x+4,y+4,w*.26,h-8);g.fillStyle='#2a221a';g.fillRect(x+7,y+7,w*.2,h-14);
 g.fillStyle='rgba(255,230,190,.12)';g.fillRect(x+4,y+4,w*.26,2);
}
// Goederenwagon met plankendak; o.mark zet een kleurstreep (de wagon met de gevangene).
function paintWagon(g,wg){
 const x=wg.x*T+2,y=wg.y*T+4,w=wg.len*T-4,h=T-8,col=wg.col||[112,70,46];
 g.fillStyle='#141412';g.fillRect(x+8,y-2,10,h+4);g.fillRect(x+w-18,y-2,10,h+4);
 const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,css(shC(col,22)));gr.addColorStop(.5,css(col));gr.addColorStop(1,css(shC(col,-30)));g.fillStyle=gr;rrect(g,x,y,w,h,3);g.fill();
 g.fillStyle='rgba(0,0,0,.22)';for(let i=6;i<w;i+=7)g.fillRect(x+i,y+1,1,h-2);
 g.fillStyle='rgba(255,240,210,.1)';g.fillRect(x,y+h/2-1,w,2);
 g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=1.2;g.strokeRect(x+.5,y+.5,w-1,h-1);
 if(wg.mark){g.fillStyle='#d8bf62';g.fillRect(x+w/2-6,y+h-3,12,3);}
}
// Aggregaat: een stalen kist met rooster en kabel.
function paintGen(g,gn){
 const x=gn.x*T+4,y=gn.y*T+6,w=T-8,h=T-12;
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+3,y+3,w,h);
 const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#7b8070');gr.addColorStop(1,'#4c5046');g.fillStyle=gr;g.fillRect(x,y,w,h);
 g.strokeStyle='#2c2e28';g.lineWidth=1.2;g.strokeRect(x,y,w,h);
 g.fillStyle='#262824';for(let i=0;i<4;i++)g.fillRect(x+4,y+4+i*3.6,w*.45,1.6);
 g.fillStyle='#c9a640';g.fillRect(x+w-8,y+4,4,4);
 g.strokeStyle='#1c1c1a';g.lineWidth=1.4;g.beginPath();g.moveTo(x+w,y+h-3);g.quadraticCurveTo(x+w+10,y+h+6,x+w+16,y+h+2);g.stroke();
}
// Stalen spoorbrug: dek met dwarsliggers en rails, vakwerk aan beide kanten.
function paintSteelBridge(g,o){
 const yc=o.yc,hd=20,xl=o.xl,xr=o.xr;
 g.fillStyle='#3a3b38';g.fillRect(xl,yc-hd,xr-xl,2*hd);
 for(let x=xl+2;x<xr;x+=7){g.fillStyle=css(mixC([74,58,40],[96,76,52],hash(x|0,yc|0,5)));g.fillRect(x,yc-hd*.62,4.5,hd*1.24);}
 g.fillStyle='#8c8f8a';for(const dy of[-hd*.32,hd*.32-2])g.fillRect(xl,yc+dy,xr-xl,2);
 for(const ry of[yc-hd-4,yc+hd-2]){g.fillStyle='#555a56';g.fillRect(xl-2,ry,xr-xl+4,6);
  g.strokeStyle='#2e312e';g.lineWidth=1.4;g.beginPath();const n=Math.max(3,Math.round((xr-xl)/14)),st=(xr-xl)/n;
  for(let i=0;i<n;i++){const a=xl+i*st;g.moveTo(a,ry);g.lineTo(a+st,ry+6);g.moveTo(a,ry+6);g.lineTo(a+st,ry);}g.stroke();
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(xl-2,ry,xr-xl+4,1.2);}
 if(o.broken){const mx=(xl+xr)/2;g.fillStyle='#16303a';g.fillRect(mx-14,yc-hd-5,28,2*hd+10);
  g.strokeStyle='#3a3b38';g.lineWidth=3;g.beginPath();g.moveTo(mx-14,yc-hd);g.lineTo(mx-6,yc-hd+8);g.moveTo(mx+14,yc+hd);g.lineTo(mx+5,yc+hd-6);g.stroke();}
}

// Schuilplaats: een camouflagenet op palen met loofvlekken, net doorzichtig genoeg om eronder te kijken.
function paintShelter(g,b){
 const x=b.x0*T+3,y=b.y0*T+3,w=(b.x1-b.x0+1)*T-6,h=(b.y1-b.y0+1)*T-6;
 g.save();rrect(g,x,y,w,h,10);g.clip();
 const des=S.M.BIOME==='desert'||S.M.BIOME==='coast';
 g.fillStyle=des?'rgba(150,126,84,.55)':'rgba(58,70,40,.55)';g.fillRect(x,y,w,h);
 for(let i=0;i<Math.round(w*h/90);i++){const px=x+hash(b.x0*7+i,b.y0,1)*w,py=y+hash(b.y0*5+i,b.x0,2)*h,r=4+hash(i,b.x1,3)*7;
  g.fillStyle=(des?['rgba(120,96,60,.7)','rgba(176,150,104,.65)','rgba(140,118,76,.55)','rgba(96,76,48,.6)']:['rgba(40,52,26,.7)','rgba(86,98,52,.65)','rgba(110,96,62,.55)','rgba(30,40,22,.6)'])[i%4];ell(g,px,py,r,r*.7,hash(i,2,9)*3);}
 g.strokeStyle='rgba(20,24,14,.35)';g.lineWidth=.7;g.beginPath();
 for(let k=-h;k<w;k+=7){g.moveTo(x+k,y);g.lineTo(x+k+h,y+h);g.moveTo(x+k+h,y);g.lineTo(x+k,y+h);}g.stroke();
 g.restore();
 g.strokeStyle='rgba(150,190,110,.55)';g.lineWidth=1.6;g.setLineDash([5,5]);rrect(g,x,y,w,h,10);g.stroke();g.setLineDash([]);
 for(const[px,py]of[[x+4,y+4],[x+w-4,y+4],[x+4,y+h-4],[x+w-4,y+h-4]]){g.fillStyle='rgba(0,0,0,.4)';circ(g,px+2,py+2,3);g.fillStyle='#5a4128';circ(g,px,py,2.6);}
}

// Kledingrek met uniformen (het aantal dat er nog hangt).
function paintRack(g,r){
 const x=r.x*T+3,y=r.y*T+8,w=T-6;
 g.strokeStyle='#4a3524';g.lineWidth=2.2;g.beginPath();g.moveTo(x,y+14);g.lineTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+14);g.stroke();
 for(let i=0;i<r.n;i++){const cx=x+7+i*12;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(cx-3,y+3,9,13);
  const gr=g.createLinearGradient(0,y,0,y+14);gr.addColorStop(0,'#7c8274');gr.addColorStop(1,'#4c5246');g.fillStyle=gr;
  g.beginPath();g.moveTo(cx-5,y+1);g.lineTo(cx+5,y+1);g.lineTo(cx+6,y+5);g.lineTo(cx+3.6,y+5);g.lineTo(cx+3.6,y+14);g.lineTo(cx-3.6,y+14);g.lineTo(cx-3.6,y+5);g.lineTo(cx-6,y+5);g.closePath();g.fill();
  g.fillStyle='#3a3e34';g.fillRect(cx-.4,y+2,.8,12);g.fillStyle='#c8b060';circ(g,cx+2,y+6,.8);}
}

// Kustkanon: een betonnen opstelling met draaikrans en een lange loop in richting t.a.
function paintGun(g,t){
 const{x:cx,y:cy}=tc(t);
 if(t.destroyed){g.fillStyle='#1e1a17';circ(g,cx,cy,26);g.strokeStyle='#4a4540';g.lineWidth=4;g.beginPath();g.moveTo(cx-6,cy+2);g.lineTo(cx+24,cy-14);g.stroke();
  for(let i=0;i<6;i++){g.fillStyle='#5a5650';const a=hash(t.x,i,6)*TAU;rrect(g,cx+Math.cos(a)*18-3,cy+Math.sin(a)*18-3,6,5,1.5);g.fill();}return;}
 let gr=g.createRadialGradient(cx-8,cy-8,4,cx,cy,30);gr.addColorStop(0,'#a8a598');gr.addColorStop(1,'#6a675e');g.fillStyle=gr;circ(g,cx,cy,29);
 g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=2;g.beginPath();g.arc(cx,cy,29,0,TAU);g.stroke();
 g.fillStyle='#4e5248';circ(g,cx,cy,17);g.fillStyle='#5f6458';circ(g,cx,cy,13);
 g.save();g.translate(cx,cy);g.rotate(t.a||0);
 gr=g.createLinearGradient(0,-3,0,3);gr.addColorStop(0,'#6c7064');gr.addColorStop(1,'#2c2e28');g.fillStyle=gr;g.fillRect(6,-3,40,6);g.fillStyle='#24261f';g.fillRect(44,-3.6,5,7.2);
 g.fillStyle='#545a4c';rrect(g,-12,-11,22,22,4);g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.stroke();
 g.fillStyle='rgba(255,255,255,.12)';g.fillRect(-10,-9,18,3);g.restore();
}

export {paintGun,paintRack,paintShelter,paintPier,paintPlane,paintLoco,paintWagon,paintGen,paintSteelBridge};
