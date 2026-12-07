// Statische objecten: bomen, gebouwen, bruggen, hek
import {S} from '../state.js';
import {H,PI,SS,T,TAU,W,tc,circ,clamp,css,ell,hash,inb,mixC,rrect,shC} from '../core.js';
import {miniStat,objC,shadC,terrainC} from './terrain.js';
import {paintGun,paintRack,paintShelter,paintGen,paintLoco,paintPier,paintPlane,paintSteelBridge,paintWagon} from './objects2.js';

function collectObjs(){
 const L=[],isWt=(x,y)=>inb(x,y)&&S.map[y][x]==='~';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=S.map[y][x],cx=(x+.5)*T,cy=(y+.5)*T;
  if(t==='T'){const BI=S.M.BIOME,palm=BI==='desert',pine=!palm&&(BI==='alpine'||(BI==='coast'&&hash(x,y,3)<.7)||((x<=15||x>=46||y<=3)&&hash(x,y,3)<.38)),big=hash(x,y,12)<.12;L.push({k:palm?'palm':pine?'pine':'tree',x:cx+(hash(x,y,4)-.5)*12,y:cy+(hash(x,y,5)-.5)*12,r:pine?13+hash(x,y,6)*4:(big?20:14)+hash(x,y,6)*6,s:x*131+y*7,z:3});}
  else if(t==='g')L.push({k:'grass',x:cx,y:cy,s:x*29+y*13,z:0});
  else if(t==='b')L.push({k:'bush',x:cx+(hash(x,y,4)-.5)*6,y:cy+(hash(x,y,5)-.5)*6,s:x*31+y*17,z:2});
  else if(t==='R')L.push({k:'boulder',x:cx,y:cy,s:x*13+y*29,z:2});
  else if(t==='c')L.push({k:'crate',x:cx,y:cy,s:x*11+y,z:1});
  else if(t==='s')L.push({k:'sand',x:cx,y:cy,tx:x,ty:y,z:1});
  else if(t==='o')L.push({k:'barrel',x:cx,y:cy,s:x+y*3,z:1});
  else if(t==='q')L.push({k:'climb',x:cx,y:cy,s:x*5+y*11,z:1});
  else if(t==='h')L.push({k:'hay',x:cx,y:cy,s:x*7+y*13,z:2});
  else if(t==='f'||t==='x')L.push({k:'fence',x:cx,y:cy,tx:x,ty:y,cut:t==='x',z:0});
  if(t==='.'||t==='b'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(isWt(x+dx,y+dy)&&hash(x,y,21+dx*3+dy)<.75)L.push({k:'reeds',x:cx+dx*11,y:cy+dy*11,vert:!dx,s:x*7+y+dx*3,z:0});}
  if(t==='.'&&S.under[y][x]!=='d'){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inb(x+dx,y+dy)&&S.map[y+dy][x+dx]==='T')n++;
   if(n>=2&&hash(x,y,44)<.5)L.push({k:'fern',x:cx+(hash(x,y,45)-.5)*18,y:cy+(hash(x,y,46)-.5)*18,s:x*3+y*5,z:1});}
  if((t==='.'||t===',')&&hash(x,y,33)<.05)L.push({k:'rock',x:cx+(hash(x,y,34)-.5)*20,y:cy+(hash(x,y,35)-.5)*20,s:x+y*5,z:0});
 }
 for(const b of S.M.BUILDINGS)L.push({k:'bld',b,x:b.x0*T,y:(b.y1+1)*T,z:3});
 for(const t of S.tanks){const c=tc(t);L.push({k:'tank',t,x:c.x,y:c.y,z:3});}
 const P=S.M.PROPS||{};
 for(const pd of P.pads||[])L.push({k:'pad',pd,x:0,y:-99,z:0});
 if(P.pipes)L.push({k:'pipes',x:0,y:0,z:0});
 for(const gt of P.gates||[])L.push({k:'gate',x:gt.x*T,y:gt.y*T,z:2});
 for(const m of P.moored||[])L.push({k:'moored',m,x:m.x*T,y:m.y*T,z:0});
 for(const wg of P.wagons||[])L.push({k:'wagon',wg,x:(wg.x+wg.len/2)*T,y:(wg.y+.5)*T,z:3});
 for(const gn of P.gens||[])L.push({k:'gen',gn,x:(gn.x+.5)*T,y:(gn.y+.5)*T,z:2});
 for(const cr of P.cranes||[])L.push({k:'crane',cr,x:(cr.x+1)*T,y:(cr.y+1)*T,z:4});
 for(const g of S.GD)if(g.tower)L.push({k:'tower',x:(g.p[0]+.5)*T,y:(g.p[1]+.5)*T,z:4});
 if(S.LAY.boat)L.push({k:'boat',x:S.LAY.boat.x,y:S.LAY.boat.y*T,z:0});
 if(S.LAY.dock&&S.LAY.dock.length)L.push({k:'dock',x:0,y:-50,z:0});
 if(S.LAY.flare)L.push({k:'flare',x:S.LAY.flare[0]*T,y:S.LAY.flare[1]*T,z:2});
 for(const b of S.LAY.bridges){const xl=b.xl*T-12,xr=b.xr*T+12;L.push({k:'bridge',x:b.vert?b.yc*T:(xl+xr)/2,y:b.vert?(xl+xr)/2:b.yc*T,yc:b.yc*T,xl,xr,vert:!!b.vert,steel:b.style==='steel',broken:b.broken,z:1});}
 for(const r of S.racks||[])L.push({k:'rack',r,x:(r.x+.5)*T,y:(r.y+.5)*T,z:3});
 if(S.safe)L.push({k:'shelter',b:S.safe,x:0,y:-60,z:0});
 for(const l of S.M.LAMPS)L.push({k:'lamp',x:l.x*T,y:l.y*T,z:2});
 L.sort((a,b)=>a.z-b.z||a.y-b.y);
 return L;
}
function shadowOf(s,o){
 const x=o.x,y=o.y;
 switch(o.k){
  case'tree':case'pine':case'palm':for(let i=0;i<5;i++)ell(s,x+i*2.6,y+i*2.9,o.r*.92,o.r*.85);break;
  case'bush':ell(s,x+4,y+5,11,8);break;
  case'grass':break;
  case'crate':s.fillRect(x-11+5,y-11+6,22,22);break;
  case'sand':ell(s,x+3,y+4,13,11);break;
  case'barrel':circ(s,x+4,y+4,8);break;
  case'bld':{const b=o.b,bx=b.x0*T,by=b.y0*T,bw=(b.x1-b.x0+1)*T,bh=(b.y1-b.y0+1)*T;for(let i=0;i<=7;i++)s.fillRect(bx+i*1.8,by+i*2,bw,bh);break;}
  case'wagon':s.fillRect(o.wg.x*T+6,o.wg.y*T+9,o.wg.len*T-4,T-8);break;
  case'gen':s.fillRect(o.gn.x*T+8,o.gn.y*T+10,T-8,T-12);break;
  case'tank':if(o.t.kind==='plane'){s.save();s.translate(x+8,y+10);s.rotate(o.t.a||0);s.fillRect(-10,-44,18,88);s.fillRect(-42,-6,72,12);s.restore();}else if(o.t.kind==='loco'||o.t.kind==='pier'){s.fillRect(o.t.x*T+6,o.t.y*T+8,o.t.w*T,o.t.h*T-4);}else if(o.t.kind==='mast'){s.save();s.strokeStyle='#000';s.lineWidth=5;s.beginPath();s.moveTo(x,y);s.lineTo(x+60,y+68);s.stroke();s.restore();}else for(let i=0;i<=6;i++)circ(s,x+i*1.8,y+i*2,31);break;
  case'truck':s.fillRect(o.tr.x*T+10,o.tr.y*T+12,3*T-6,T-8);break;
  case'hay':ell(s,x+6,y+7,14,12);break;
  case'crane':s.fillRect(x-T+8,y-T+8,2*T,2*T);s.save();s.strokeStyle='#000';s.lineWidth=6;s.beginPath();s.moveTo(x+10,y+12);s.lineTo(x+10+Math.cos(o.cr.a)*o.cr.len*T,y+12+Math.sin(o.cr.a)*o.cr.len*T);s.stroke();s.restore();break;
  case'moored':ell(s,x+4,y+5,o.m.len*T*.5,10,o.m.a||0);break;
  case'tower':{s.fillRect(x+14,y+14,40,40);s.save();s.lineWidth=2.5;s.strokeStyle='#000';s.beginPath();for(const[a,b]of[[-16,-16],[16,-16],[-16,16],[16,16]]){s.moveTo(x+a,y+b);s.lineTo(x+a+30,y+b+34);}s.stroke();s.restore();break;}
  case'bridge':if(o.vert)s.fillRect(o.yc-28+8,o.xl+6,58,o.xr-o.xl);else s.fillRect(o.xl+6,o.yc-28+8,o.xr-o.xl,58);break;
  case'gate':s.fillRect(x-3+3,y-1.3*T+3,7,7);s.fillRect(x-3+3,y+1.3*T-4+3,7,7);break;
  case'boat':ell(s,x+4,y+5,22,40);break;
  case'boulder':ell(s,x+6,y+7,14,11);break;
  case'rack':s.fillRect(o.r.x*T+6,o.r.y*T+12,T-6,8);break;
  case'shelter':{const b=o.b;s.fillRect(b.x0*T+8,b.y0*T+10,(b.x1-b.x0+1)*T,(b.y1-b.y0+1)*T);break;}
  case'lamp':s.save();s.strokeStyle='#000';s.lineWidth=2;s.beginPath();s.moveTo(x,y);s.lineTo(x+16,y+18);s.stroke();s.restore();break;
  case'rock':ell(s,x+2,y+2,4,3);break;
 }
}
function paintObj(g,o){
 const x=o.x,y=o.y;
 switch(o.k){
  case'tree':{const r=o.r,pal=[[26,46,22],[40,66,30],[56,88,38],[82,116,52]];
   g.fillStyle=css(pal[0]);circ(g,x,y,r*.95);
   for(let i=0;i<10;i++){const a=hash(o.s,i,1)*TAU,rr=r*(.2+hash(o.s,i,2)*.45),ox=Math.cos(a)*rr,oy=Math.sin(a)*rr,br=r*(.36+hash(o.s,i,3)*.2);
    const lt=clamp(.55-(ox+oy)/(2.2*r),0,1),col=mixC(pal[1],pal[3],lt*.85);
    const gr=g.createRadialGradient(x+ox-br*.4,y+oy-br*.4,br*.1,x+ox,y+oy,br);gr.addColorStop(0,css(shC(col,16)));gr.addColorStop(.65,css(col));gr.addColorStop(1,css(shC(col,-30)));
    g.fillStyle=gr;circ(g,x+ox,y+oy,br);}
   for(let k=0;k<30;k++){const a=hash(o.s,k,9)*TAU,rr=Math.sqrt(hash(o.s,k,10))*r*.9;g.fillStyle=k%3?'rgba(16,30,12,.4)':'rgba(160,200,110,.28)';g.fillRect(x+Math.cos(a)*rr,y+Math.sin(a)*rr,1.6,1.6);}
   break;}
  case'pine':{const r=o.r,rot=hash(o.s,0,4)*TAU;
   [[1,[22,40,26]],[.74,[32,58,34]],[.48,[46,78,44]],[.24,[60,94,54]]].forEach(([sc,c])=>{g.fillStyle=css(c);g.beginPath();
    for(let i=0;i<=20;i++){const a=rot+i/20*TAU,rr=(i%2?r*sc*.6:r*sc)*(1+(hash(o.s,i,7)-.5)*.15);i?g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):g.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.fill();});
   g.fillStyle='rgba(180,210,140,.18)';ell(g,x-r*.25,y-r*.3,r*.3,r*.2,-.6);break;}
  case'grass':for(let i=0;i<14;i++){const ox=(hash(o.s,i,41)-.5)*30,oy=(hash(o.s,i,51)-.5)*30,a=-PI/2+(hash(o.s,i,61)-.5)*1.1,l=6+hash(o.s,i,71)*6,lt=hash(o.s,i,81);
   g.strokeStyle=css(S.M.BIOME==='desert'?mixC([150,124,70],[214,190,128],lt):mixC([92,104,52],[164,160,92],lt));g.lineWidth=1.3;g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(a)*l*.5+2,y+oy+Math.sin(a)*l*.5,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke();
   if(lt>.8){g.fillStyle='#6a5232';ell(g,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l,1.2,2.4,a);}}
   g.fillStyle='rgba(60,72,30,.22)';ell(g,x,y,15,13);break;
  case'palm':{const n=8;for(let i=0;i<n;i++){const a=i/n*TAU+hash(o.s,i,1)*.4,l=o.r*(1+hash(o.s,i,2)*.35),bend=(hash(o.s,i,3)-.5)*.5;
    const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l,mx=x+Math.cos(a+bend)*l*.55,my=y+Math.sin(a+bend)*l*.55;
    g.strokeStyle=css(mixC([46,74,30],[96,130,54],hash(o.s,i,4)));g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,ex,ey);g.stroke();
    g.strokeStyle='rgba(20,36,14,.55)';g.lineWidth=1;for(let k=1;k<6;k++){const t=k/6,px=x+(ex-x)*t,py=y+(ey-y)*t,na=a+PI/2;g.beginPath();g.moveTo(px-Math.cos(na)*3,py-Math.sin(na)*3);g.lineTo(px+Math.cos(na)*3,py+Math.sin(na)*3);g.stroke();}}
   g.fillStyle='#6a5030';circ(g,x,y,3.2);g.fillStyle='#4a3622';circ(g,x+1,y+1,1.6);break;}
  case'bush':for(let i=0;i<6;i++){const ox=(hash(o.s,i,40)-.5)*15,oy=(hash(o.s,i,50)-.5)*15,br=6+hash(o.s,i,60)*3.5,lt=clamp(.5-(ox+oy)/30,0,1),col=S.M.BIOME==='desert'?mixC([96,86,46],[150,136,80],lt):mixC([44,70,32],[90,124,58],lt);
   const gr=g.createRadialGradient(x+ox-2,y+oy-2,1,x+ox,y+oy,br);gr.addColorStop(0,css(shC(col,14)));gr.addColorStop(1,css(shC(col,-26)));g.fillStyle=gr;circ(g,x+ox,y+oy,br);}break;
  case'crate':{g.save();g.translate(x,y);g.rotate((hash(o.s,0,1)-.5)*.16);const olive=hash(o.s,1,1)>.6,base=olive?[84,92,58]:[142,106,64];
   g.fillStyle=css(base);g.fillRect(-11,-11,22,22);g.fillStyle='rgba(0,0,0,.2)';for(let i=-11;i<11;i+=5.5)g.fillRect(-11,i,22,.8);
   g.strokeStyle=css(shC(base,-45));g.lineWidth=2.2;g.strokeRect(-10,-10,20,20);
   if(!olive){g.lineWidth=1.6;g.beginPath();g.moveTo(-10,-10);g.lineTo(10,10);g.stroke();}else{g.fillStyle='rgba(220,210,160,.35)';g.fillRect(-11,-2,22,3);}
   g.fillStyle='#2a2720';for(const[a,b]of[[-11,-11],[8,-11],[-11,8],[8,8]])g.fillRect(a,b,3,3);
   g.fillStyle='rgba(255,240,200,.16)';g.fillRect(-11,-11,22,1.5);g.fillRect(-11,-11,1.5,22);g.restore();break;}
  case'sand':{const vert=(inb(o.tx,o.ty-1)&&S.map[o.ty-1][o.tx]==='s')||(inb(o.tx,o.ty+1)&&S.map[o.ty+1][o.tx]==='s');
   g.save();g.translate(x,y);if(vert)g.rotate(PI/2);
   for(let row=0;row<2;row++)for(let i=0;i<3;i++){const bx=-15+i*10+(row?5:0),by=-6+row*7;if(bx>12)continue;
    const gr=g.createLinearGradient(bx,by-4,bx,by+4);gr.addColorStop(0,'#cdb88a');gr.addColorStop(1,'#8f7a54');g.fillStyle=gr;rrect(g,bx,by-3.5,11,7.5,3.5);g.fill();
    g.strokeStyle='rgba(60,48,30,.5)';g.lineWidth=.7;g.stroke();g.beginPath();g.moveTo(bx+5.5,by-3);g.lineTo(bx+5.5,by+3.5);g.stroke();}
   g.restore();break;}
  case'climb':{g.strokeStyle='#c8b484';g.lineWidth=1.6;g.beginPath();g.moveTo(x-5,y-14);for(let i=0;i<=6;i++)g.lineTo(x-5+Math.sin(i*1.3+o.s)*3,y-14+i*4.6);g.stroke();
   g.fillStyle='#9aa0a4';for(const[px,py]of[[-2,-11],[4,-3],[-3,5],[3,12]]){circ(g,x+px,y+py,1.6);}g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.6;for(const[px,py]of[[-2,-11],[4,-3],[-3,5],[3,12]]){g.beginPath();g.arc(x+px,y+py,1.6,0,TAU);g.stroke();}break;}
  case'barrel':{const c=[168,46,34];
   const gr=g.createRadialGradient(x-3,y-3,1,x,y,8);gr.addColorStop(0,css(shC(c,30)));gr.addColorStop(1,css(shC(c,-25)));g.fillStyle=gr;circ(g,x,y,8);
   g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1;g.beginPath();g.arc(x,y,8,0,TAU);g.stroke();g.beginPath();g.arc(x,y,5.5,0,TAU);g.stroke();
   g.fillStyle='#e8c440';g.beginPath();g.moveTo(x,y-4);g.lineTo(x+3.4,y+2.4);g.lineTo(x-3.4,y+2.4);g.closePath();g.fill();g.fillStyle='#2a1a12';g.fillRect(x-.5,y-1.8,1,2.4);g.fillStyle='#222';circ(g,x+4.6,y-3.4,1.2);break;}
  case'fence':{const fz=(a,b)=>inb(a,b)&&(S.map[b][a]==='f'||S.map[b][a]==='x');
   for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(!fz(o.tx+dx,o.ty+dy))continue;
    const ex=x+dx*16,ey=y+dy*16;
    if(o.cut){g.strokeStyle='rgba(190,195,190,.55)';g.lineWidth=1;g.beginPath();g.moveTo(ex,ey);g.quadraticCurveTo(x+dx*8+dy*5,y+dy*8+dx*5,x+dx*6-dy*3,y+dy*6-dx*3);g.stroke();continue;}
    g.strokeStyle='rgba(190,195,190,.28)';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke();
    g.strokeStyle='rgba(215,220,214,.55)';g.lineWidth=.6;g.beginPath();
    for(let k=0;k<16;k+=2.5){const px=x+dx*k,py=y+dy*k;g.moveTo(px-dy*1.5,py-dx*1.5);g.lineTo(px+dx*2.5+dy*1.5,py+dy*2.5+dx*1.5);g.moveTo(px+dy*1.5,py+dx*1.5);g.lineTo(px+dx*2.5-dy*1.5,py+dy*2.5-dx*1.5);}g.stroke();
    g.strokeStyle='rgba(40,40,36,.8)';g.lineWidth=.7;g.beginPath();g.moveTo(x+dy*3,y+dx*3);g.lineTo(ex+dy*3,ey+dx*3);g.stroke();}
   if(!o.cut){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x-1,y-1,6,6);g.fillStyle='#9a9a92';g.fillRect(x-2.5,y-2.5,5,5);g.fillStyle='#c8c8c0';g.fillRect(x-2.5,y-2.5,5,1.4);}
   else{g.fillStyle='#8a8a82';g.save();g.translate(x,y);g.rotate(.6);g.fillRect(-2,-7,4,7);g.restore();}
   break;}
  case'reeds':g.lineWidth=.8;for(let i=0;i<10;i++){const a=(hash(o.s,i,1)-.5)*(o.vert?26:8),b2=(hash(o.s,i,2)-.5)*(o.vert?8:26),rx=x+a,ry=y+b2;g.strokeStyle=i%3?'#7d8a4a':'#56662f';g.beginPath();g.moveTo(rx,ry);g.lineTo(rx+(hash(o.s,i,3)-.5)*6,ry-6-hash(o.s,i,4)*6);g.stroke();if(i%4===0){g.fillStyle='#5a4128';ell(g,rx+(hash(o.s,i,3)-.5)*6,ry-9-hash(o.s,i,4)*4,1,2.2);}}break;
  case'fern':for(let i=0;i<7;i++){const a=i/7*TAU+hash(o.s,1,1)*3,l=6+hash(o.s,i,2)*4;g.strokeStyle=i%2?'rgba(76,112,48,.9)':'rgba(58,92,38,.9)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.3)*l*.6,y+Math.sin(a+.3)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}break;
  case'boulder':for(let i=0;i<3;i++){const ox=(hash(o.s,i,1)-.5)*13,oy=(hash(o.s,i,2)-.5)*13,rr=5+hash(o.s,i,3)*6,cx=x+ox,cy=y+oy;
   const gr=g.createRadialGradient(cx-rr*.45,cy-rr*.45,1,cx,cy,rr*1.1);gr.addColorStop(0,'#8f8b80');gr.addColorStop(.6,'#625e55');gr.addColorStop(1,'#37352f');g.fillStyle=gr;g.beginPath();
   for(let k=0;k<9;k++){const a=k/9*TAU,q=rr*(.72+hash(o.s+i,k,5)*.4);k?g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.85):g.moveTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.85);}g.closePath();g.fill();
   g.strokeStyle='rgba(20,18,15,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(cx-rr*.3,cy-rr*.1);g.lineTo(cx+rr*.2,cy+rr*.25);g.stroke();
   g.fillStyle='rgba(74,100,46,.5)';ell(g,cx+rr*.15,cy+rr*.35,rr*.5,rr*.22,.3);}break;
  case'rock':{const gr=g.createRadialGradient(x-1.5,y-1.5,.5,x,y,4.5);gr.addColorStop(0,'#a9a59a');gr.addColorStop(1,'#5d5a52');g.fillStyle=gr;ell(g,x,y,4.5,3.4,hash(o.s,1,1)*3);break;}
  case'bld':paintBuilding(g,o.b);break;
  case'tank':paintTank(g,o.t);break;
  case'pipes':{g.lineCap='butt';for(const[a,b,c,d]of S.M.PROPS.pipes.map(q=>q.map(v=>v*T))){g.strokeStyle='#4d504a';g.lineWidth=5;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.strokeStyle='#8f938c';g.lineWidth=1.4;g.beginPath();g.moveTo(a,b-1);g.lineTo(c,d-1);g.stroke();}break;}
  case'truck':paintTruck(g,o.tr);break;
  case'hay':paintHay(g,o);break;
  case'crane':paintCrane(g,o);break;
  case'moored':paintMoored(g,o);break;
  case'flare':{g.fillStyle='rgba(0,0,0,.35)';ell(g,x+3,y+4,6,4);g.fillStyle='#5a4a32';g.fillRect(x-1,y-12,2,12);g.fillStyle='#d8432f';rrect(g,x-3,y-16,6,6,2);g.fill();break;}
  case'tower':{const s=20;g.fillStyle='#3a2c1e';for(const[a,b]of[[-s,-s],[s-4,-s],[-s,s-4],[s-4,s-4]])g.fillRect(x+a,y+b,4,4);
   g.fillStyle='#6d5136';g.fillRect(x-s+2,y-s+2,2*s-4,2*s-4);g.fillStyle='rgba(0,0,0,.25)';for(let i=-s+2;i<s-2;i+=5)g.fillRect(x+i,y-s+2,.9,2*s-4);
   g.strokeStyle='#3e2e1e';g.lineWidth=2.5;g.strokeRect(x-s+2,y-s+2,2*s-4,2*s-4);g.strokeStyle='rgba(255,230,190,.18)';g.lineWidth=1;g.strokeRect(x-s+4,y-s+4,2*s-8,2*s-8);break;}
  case'wagon':paintWagon(g,o.wg);break;
  case'shelter':paintShelter(g,o.b);break;
  case'rack':paintRack(g,o.r);break;
  case'gen':paintGen(g,o.gn);break;
  case'bridge':if(o.vert){g.save();g.transform(0,1,1,0,0,0);paintObj(g,{...o,vert:false});g.restore();break;}
   if(o.steel){paintSteelBridge(g,o);break;}{const yc=o.yc,hd=27,xl=o.xl,xr=o.xr;
   for(const[ax,dir]of[[xl-12,1],[xr-4,-1]]){const gr=g.createLinearGradient(ax,0,ax+16,0);gr.addColorStop(dir>0?0:1,'rgba(120,108,84,0)');gr.addColorStop(dir>0?1:0,'#7d7466');g.fillStyle=gr;g.fillRect(ax,yc-hd-2,16,2*hd+4);
    g.fillStyle='#6e6a60';g.fillRect(dir>0?ax+10:ax,yc-hd-4,6,2*hd+8);g.strokeStyle='rgba(30,28,24,.5)';g.lineWidth=.8;for(let k=-hd;k<hd;k+=9){g.strokeRect(dir>0?ax+10:ax,yc+k,6,9);}}
   for(let x=xl;x<xr;x+=5){g.fillStyle=css(mixC([96,70,44],[126,96,62],hash(x|0,yc|0,3)));g.fillRect(x,yc-hd,4.3,2*hd);}
   g.fillStyle='rgba(0,0,0,.35)';for(let x=xl+4.3;x<xr;x+=5)g.fillRect(x,yc-hd,.7,2*hd);
   g.fillStyle='rgba(255,230,190,.08)';g.fillRect(xl,yc-hd,xr-xl,3);
   for(const ry of[yc-hd-3,yc+hd-2]){const gr=g.createLinearGradient(0,ry,0,ry+5);gr.addColorStop(0,'#8a6844');gr.addColorStop(1,'#3e2c1a');g.fillStyle=gr;g.fillRect(xl-2,ry,xr-xl+4,5);}
   g.fillStyle='#2e2114';for(let x=xl;x<=xr;x+=(xr-xl)/Math.max(2,Math.round((xr-xl)/16))){g.fillRect(x-2,yc-hd-4,4,7);g.fillRect(x-2,yc+hd-3,4,7);}
   break;}
  case'pad':{const x0=o.pd.x*T,y0=o.pd.y*T,w=o.pd.w*T,h=o.pd.h*T;g.fillStyle='rgba(0,0,0,.3)';rrect(g,x0+3,y0+3,w,h,6);g.fill();
   const gr=g.createLinearGradient(x0,y0,x0+w,y0+h);gr.addColorStop(0,'#8a877e');gr.addColorStop(1,'#68655d');g.fillStyle=gr;rrect(g,x0,y0,w,h,6);g.fill();
   g.strokeStyle='#4a4842';g.lineWidth=3;g.stroke();g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;rrect(g,x0+3,y0+3,w-6,h-6,4);g.stroke();
   g.strokeStyle='rgba(0,0,0,.15)';for(let k=1;k<4;k++){g.beginPath();g.moveTo(x0+w*k/4,y0);g.lineTo(x0+w*k/4,y0+h);g.stroke();g.beginPath();g.moveTo(x0,y0+h*k/4);g.lineTo(x0+w,y0+h*k/4);g.stroke();}
   for(let k=0;k<6;k++){g.fillStyle='rgba(30,26,20,.25)';ell(g,x0+hash(k,1,4)*w,y0+hash(k,2,4)*h,4+hash(k,3,4)*6,3+hash(k,4,4)*3);}break;}
  case'gate':{const top=y-1.25*T,bot=y+1.25*T;for(const py of[top,bot]){g.fillStyle='#4d4b45';g.fillRect(x-4,py-4,8,8);g.fillStyle='#8f8c83';g.fillRect(x-4,py-4,8,2);}
   g.save();g.translate(x+5,top);g.rotate(-PI/2-.12);for(let k=0;k<6;k++){g.fillStyle=k%2?'#e8e2d0':'#b8352a';g.fillRect(k*9,-1.8,9,3.6);}g.restore();
   g.fillStyle='#2a2824';circ(g,x+5,top,3);break;}
  case'dock':{for(const[tx,ty]of S.LAY.dock){const x0=tx*T,y0=ty*T;for(let j=0;j<T;j+=6){g.fillStyle=css(mixC([102,78,50],[130,100,64],hash(j+ty*7,tx,9)));g.fillRect(x0,y0+j,T,5.2);}}
   const xs=S.LAY.dock.map(d=>d[0]),ys=S.LAY.dock.map(d=>d[1]),X0=Math.min(...xs)*T,X1=(Math.max(...xs)+1)*T,Y0=Math.min(...ys)*T,Y1=(Math.max(...ys)+1)*T;
   g.strokeStyle='rgba(30,22,14,.6)';g.lineWidth=1.5;g.strokeRect(X0+.75,Y0+.75,X1-X0-1.5,Y1-Y0-1.5);
   g.fillStyle='#2e2216';for(const[a,b]of[[X0,Y0],[X1-4,Y0],[X0,Y1-4],[X1-4,Y1-4],[X0,(Y0+Y1)/2-2],[X1-4,(Y0+Y1)/2-2]])g.fillRect(a,b,4,4);break;}
  case'boat':{const cx=x,top=y-1.4*T,bot=y+1.4*T,hw=21;
   const hull=(ins)=>{g.beginPath();g.moveTo(cx,top+ins);g.bezierCurveTo(cx+hw-ins,top+8+ins,cx+hw-ins,top+28,cx+hw-ins,top+36);g.lineTo(cx+hw-ins,bot-8);g.quadraticCurveTo(cx+hw-ins,bot-ins,cx+hw-8,bot-ins);g.lineTo(cx-hw+8,bot-ins);g.quadraticCurveTo(cx-hw+ins,bot-ins,cx-hw+ins,bot-8);g.lineTo(cx-hw+ins,top+36);g.bezierCurveTo(cx-hw+ins,top+28,cx-hw+ins,top+8+ins,cx,top+ins);g.closePath();};
   const gr=g.createLinearGradient(cx-hw,0,cx+hw,0);gr.addColorStop(0,'#4a4f50');gr.addColorStop(.3,'#3a3e3f');gr.addColorStop(1,'#1f2223');g.fillStyle=gr;hull(0);g.fill();
   g.fillStyle='#5c605c';hull(7);g.fill();g.fillStyle='#6d5238';g.fillRect(cx-hw+7,top+40,2*hw-14,5);g.fillRect(cx-hw+7,top+62,2*hw-14,5);
   g.fillStyle='#151617';g.fillRect(cx-6,bot-4,12,12);g.fillStyle='#3a3c3d';g.fillRect(cx-5,bot-3,10,4);
   g.strokeStyle='#bba67e';g.lineWidth=1.2;g.beginPath();g.moveTo(cx-hw+3,top+44);g.quadraticCurveTo(cx-hw-8,y-.1*T,cx-hw-14,y+.1*T);g.stroke();break;}
  case'lamp':{g.fillStyle='#1e1e1c';circ(g,x,y,2.2);g.fillStyle='#3a3a36';circ(g,x,y,1.3);g.fillStyle='#e9dcae';circ(g,x+.5,y-.5,1.1);break;}
 }
}
function paintBuilding(g,b){
 if(b.roof==='mill')return paintMill(g,b);
 const x=b.x0*T,y=b.y0*T,w=(b.x1-b.x0+1)*T,h=(b.y1-b.y0+1)*T;
 g.fillStyle='#4f4c45';g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x-3,y-3,w+6,1.5);g.fillRect(x-3,y-3,1.5,h+6);
 for(const d of[b.door,...(b.doors||[])].filter(Boolean)){const dx=d.x*T,dy=d.y*T;g.fillStyle='rgba(0,0,0,.3)';
  if(d.s==='s'){g.fillRect(dx-10,dy+3,22,10);g.fillStyle='#8c887d';g.fillRect(dx-11,dy+2,22,9);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(dx-11,dy+9,22,2);g.fillStyle='#2a211a';g.fillRect(dx-6,dy-1,12,3);}
  else{g.fillRect(dx-12,dy-10,10,22);g.fillStyle='#8c887d';g.fillRect(dx-13,dy-11,10,22);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(dx-13,dy-11,2,22);g.fillStyle='#2a211a';g.fillRect(dx-2,dy-6,3,12);}}
 const R={metal:[92,100,92],tiles:[142,72,52],wood:[100,80,58],slate:[74,80,92],arch:[96,102,96],canvas:[196,178,134],flat:[128,126,118]}[b.roof],hz=b.ridge==='h';
 const lit=shC(R,18),dk=shC(R,-26);
 if(hz){let gr=g.createLinearGradient(0,y,0,y+h/2);gr.addColorStop(0,css(shC(lit,-6)));gr.addColorStop(1,css(lit));g.fillStyle=gr;g.fillRect(x,y,w,h/2);
  gr=g.createLinearGradient(0,y+h/2,0,y+h);gr.addColorStop(0,css(dk));gr.addColorStop(1,css(shC(dk,-10)));g.fillStyle=gr;g.fillRect(x,y+h/2,w,h/2);}
 else{let gr=g.createLinearGradient(x,0,x+w/2,0);gr.addColorStop(0,css(shC(lit,-6)));gr.addColorStop(1,css(lit));g.fillStyle=gr;g.fillRect(x,y,w/2,h);
  gr=g.createLinearGradient(x+w/2,0,x+w,0);gr.addColorStop(0,css(dk));gr.addColorStop(1,css(shC(dk,-10)));g.fillStyle=gr;g.fillRect(x+w/2,y,w/2,h);}
 if(b.roof==='metal'){for(let i=0;i<(hz?w:h);i+=4){g.fillStyle='rgba(255,255,255,.07)';hz?g.fillRect(x+i,y,1.2,h):g.fillRect(x,y+i,w,1.2);g.fillStyle='rgba(0,0,0,.13)';hz?g.fillRect(x+i+2,y,1.2,h):g.fillRect(x,y+i+2,w,1.2);}
  for(let k=0;k<6;k++){g.fillStyle='rgba(120,62,30,.16)';ell(g,x+hash(b.x0,k,1)*w,y+hash(b.y0,k,2)*h,6+hash(k,b.x0,3)*10,4+hash(k,b.y0,4)*6);}}
 else if(b.roof==='canvas'){g.strokeStyle='rgba(90,74,44,.4)';g.lineWidth=1;for(let i=10;i<(hz?w:h);i+=14){g.beginPath();hz?(g.moveTo(x+i,y),g.lineTo(x+i,y+h)):(g.moveTo(x,y+i),g.lineTo(x+w,y+i));g.stroke();}
  const gr=hz?g.createLinearGradient(0,y,0,y+h):g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'rgba(255,250,230,.18)');gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.strokeStyle='rgba(70,56,34,.6)';g.lineWidth=.8;for(const[cx2,cy2]of[[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){g.beginPath();g.moveTo(cx2,cy2);g.lineTo(cx2+(cx2===x?-8:8),cy2+(cy2===y?-8:8));g.stroke();}}
 else if(b.roof==='flat'){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x,y,w,4);g.fillRect(x,y+h-4,w,4);g.fillRect(x,y,4,h);g.fillRect(x+w-4,y,4,h);
  for(let k=0;k<8;k++){g.fillStyle=`rgba(${hash(b.x0,k,1)>.5?'255,255,255,.06':'0,0,0,.1'})`;ell(g,x+hash(b.x0,k,2)*w,y+hash(b.y0,k,3)*h,6+hash(k,b.x0,4)*10,3+hash(k,b.y0,5)*6,hash(k,1,1)*3);}
  g.fillStyle='#1a1a18';const sl=hz?w:h;for(let k=.2;k<.9;k+=.3)hz?g.fillRect(x+w*k,y+h-2,10,2):g.fillRect(x+w-2,y+h*k,2,10);}
 else if(b.roof==='arch'){g.fillStyle='rgba(0,0,0,.16)';for(let i=0;i<(hz?w:h);i+=7)hz?g.fillRect(x+i,y,1.2,h):g.fillRect(x,y+i,w,1.2);
  const gr=hz?g.createLinearGradient(0,y,0,y+h):g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'rgba(255,255,255,.14)');gr.addColorStop(.35,'rgba(255,255,255,.05)');gr.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=gr;g.fillRect(x,y,w,h);}
 else if(b.roof==='tiles'||b.roof==='slate'){g.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<(hz?h:w);i+=5){hz?g.fillRect(x,y+i,w,.9):g.fillRect(x+i,y,.9,h);}
  for(let i=0;i<(hz?h:w);i+=5)for(let j=(i/5%2)*3.5;j<(hz?w:h);j+=7){hz?g.fillRect(x+j,y+i,.8,5):g.fillRect(x+i,y+j,5,.8);}}
 else{for(let i=0;i<(hz?w:h);i+=6){g.fillStyle=`rgba(0,0,0,${.1+hash(i,b.x0,5)*.12})`;hz?g.fillRect(x+i,y,1,h):g.fillRect(x,y+i,w,1);}
  for(let k=0;k<20;k++){g.fillStyle='rgba(80,110,50,.25)';circ(g,x+hash(k,1,7)*w,y+hash(k,2,7)*h,1.5+hash(k,3,7)*2);}}
 if(b.roof!=='arch'&&b.roof!=='flat'){g.fillStyle=css(shC(R,-8));hz?g.fillRect(x,y+h/2-2,w,4):g.fillRect(x+w/2-2,y,4,h);
 g.fillStyle='rgba(255,255,255,.15)';hz?g.fillRect(x,y+h/2-2,w,1):g.fillRect(x+w/2-2,y,1,h);}
 g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.strokeRect(x+1,y+1,w-2,h-2);
 if(b.vents)for(let i=1;i<4;i++){const vx=x+w*i/4,vy=y+h/2-7;g.fillStyle='rgba(0,0,0,.35)';circ(g,vx+2,vy+2,3.4);g.fillStyle='#6c706a';circ(g,vx,vy,3.4);g.fillStyle='#2a2c28';circ(g,vx,vy,1.6);}
 if(b.turrets)for(const[tx,ty]of[[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){g.fillStyle='rgba(0,0,0,.35)';circ(g,tx+4,ty+5,15);g.fillStyle='#8f8a80';circ(g,tx,ty,15);
  const gr=g.createRadialGradient(tx-4,ty-4,1,tx,ty,13);gr.addColorStop(0,'#7c8494');gr.addColorStop(1,'#3d424c');g.fillStyle=gr;circ(g,tx,ty,13);
  g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=.8;for(let k=0;k<8;k++){const a=k/8*TAU;g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+Math.cos(a)*13,ty+Math.sin(a)*13);g.stroke();}g.fillStyle='#c9b25a';circ(g,tx,ty,1.6);}
 if(b.chimney){const cx=x+w*.72,cy=y+h*.22;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(cx+3,cy+3,10,10);g.fillStyle='#7a3e2c';g.fillRect(cx,cy,10,10);g.fillStyle='#1c1612';g.fillRect(cx+2.5,cy+2.5,5,5);}
 if(b.antenna){const ax=x+w*.25,ay=y+h*.72;g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.2;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+26,ay+30);g.stroke();g.fillStyle='#2c2c28';circ(g,ax,ay,2.4);}
}
function paintTank(g,t){
 if(t.kind==='mast')return paintMast(g,t);
 if(t.kind==='pier')return paintPier(g,t);
 if(t.kind==='plane')return paintPlane(g,t);
 if(t.kind==='loco')return paintLoco(g,t);
 if(t.kind==='gun')return paintGun(g,t);
 const{x:cx,y:cy}=tc(t),r=29;
 if(!t.destroyed){g.fillStyle='#7d7b72';circ(g,cx,cy,r+3);
  const gr=g.createRadialGradient(cx-r*.42,cy-r*.45,r*.08,cx,cy,r);gr.addColorStop(0,'#f1f0e9');gr.addColorStop(.55,'#c5c7c0');gr.addColorStop(1,'#858a83');
  g.fillStyle=gr;circ(g,cx,cy,r);g.strokeStyle='#3b3f39';g.lineWidth=1.6;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();
  g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.moveTo(cx+Math.cos(a)*r*.2,cy+Math.sin(a)*r*.2);g.lineTo(cx+Math.cos(a)*r*.95,cy+Math.sin(a)*r*.95);g.stroke();}
  g.beginPath();g.arc(cx,cy,r*.62,0,TAU);g.stroke();
  g.fillStyle='#555a52';circ(g,cx,cy,r*.17);g.fillStyle='#2b2e29';circ(g,cx,cy,r*.1);g.fillStyle='#7a7e76';circ(g,cx+r*.48,cy-r*.22,2.8);
  g.strokeStyle='#4a4d47';g.lineWidth=1.4;for(let a=.2;a<1.1;a+=.12){g.beginPath();g.moveTo(cx+Math.cos(a)*(r-1),cy+Math.sin(a)*(r-1));g.lineTo(cx+Math.cos(a)*(r+4),cy+Math.sin(a)*(r+4));g.stroke();}
  g.fillStyle='#b23a2c';g.save();g.translate(cx-r*.7,cy+r*.45);g.rotate(PI/4);g.fillRect(-3,-3,6,6);g.restore();}
 else{g.fillStyle='#1e1a17';g.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU,rr=22+hash(t.x,i,5)*11;i?g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):g.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.fill();
  g.strokeStyle='#58534c';g.lineWidth=3;for(let i=0;i<6;i++){const a=hash(t.y,i,8)*TAU;g.beginPath();g.moveTo(cx+Math.cos(a)*8,cy+Math.sin(a)*8);g.lineTo(cx+Math.cos(a+.35)*28,cy+Math.sin(a+.35)*28);g.stroke();}}
}
function paintTruck(g,tr){
 const x0=tr.x*T+3,y0=tr.y*T+4,L=3*T-6,w=T-8,cab=26;
 g.fillStyle='#141412';for(const fx of[10,24,L-14])for(const fy of[-2,w-3])g.fillRect(x0+fx,y0+fy,10,5);
 let gr=g.createLinearGradient(0,y0,0,y0+w);gr.addColorStop(0,'#7a7f56');gr.addColorStop(.5,'#666b46');gr.addColorStop(1,'#4b4f33');g.fillStyle=gr;rrect(g,x0,y0,L-cab-2,w,3);g.fill();
 g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let i=8;i<L-cab-4;i+=10){g.beginPath();g.moveTo(x0+i,y0+1);g.lineTo(x0+i,y0+w-1);g.stroke();}
 gr=g.createLinearGradient(0,y0,0,y0+w);gr.addColorStop(0,'#68704a');gr.addColorStop(1,'#444a30');g.fillStyle=gr;rrect(g,x0+L-cab,y0+1,cab,w-2,4);g.fill();
 g.fillStyle='#1f262a';g.fillRect(x0+L-cab+8,y0+3,5,w-6);g.fillStyle='rgba(160,190,200,.25)';g.fillRect(x0+L-cab+8,y0+3,5,3);
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x0+L-6,y0+3,1,w-6);g.fillStyle='#d8d0a0';g.fillRect(x0+L-2,y0+3,2,3);g.fillRect(x0+L-2,y0+w-6,2,3);
}
function paintMast(g,t){
 const{x:cx,y:cy}=tc(t);
 if(t.destroyed){g.fillStyle='#1e1a17';circ(g,cx,cy,12);g.strokeStyle='#58534c';g.lineWidth=2.5;for(let i=0;i<5;i++){const a=hash(t.x,i,3)*TAU;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*22,cy+Math.sin(a)*22);g.stroke();}return;}
 g.fillStyle='#6b6a62';g.fillRect(cx-11,cy-11,22,22);g.strokeStyle='#3e3d38';g.lineWidth=1.5;g.strokeRect(cx-11,cy-11,22,22);
 g.strokeStyle='#2c2c28';g.lineWidth=1.4;g.beginPath();g.moveTo(cx-9,cy-9);g.lineTo(cx+9,cy+9);g.moveTo(cx+9,cy-9);g.lineTo(cx-9,cy+9);g.stroke();
 g.strokeStyle='rgba(220,220,210,.45)';g.lineWidth=.8;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+a*30,cy+b*30);g.stroke();}
 g.fillStyle='#c33a2b';circ(g,cx,cy,3);g.fillStyle='#e9e3cf';circ(g,cx-1,cy-1,1);
}
function paintHay(g,o){const{x,y}=o,r=12+hash(o.s,1,1)*2;
 const gr=g.createRadialGradient(x-r*.35,y-r*.4,2,x,y,r);gr.addColorStop(0,'#e1c98a');gr.addColorStop(.7,'#b99a58');gr.addColorStop(1,'#7d6538');g.fillStyle=gr;circ(g,x,y,r);
 g.strokeStyle='rgba(90,70,35,.45)';g.lineWidth=.8;for(let k=0;k<3;k++){g.beginPath();g.arc(x,y,r*(.35+k*.22),0,TAU);g.stroke();}
 for(let k=0;k<14;k++){const a=hash(o.s,k,2)*TAU;g.strokeStyle='rgba(240,220,160,.5)';g.beginPath();g.moveTo(x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9);g.lineTo(x+Math.cos(a)*(r+2),y+Math.sin(a)*(r+2));g.stroke();}}
function paintCrane(g,o){const{x,y}=o,c=o.cr;
 g.fillStyle='#5e5a50';g.fillRect(x-T+4,y-T+4,2*T-8,2*T-8);g.strokeStyle='#36342e';g.lineWidth=2;g.strokeRect(x-T+4,y-T+4,2*T-8,2*T-8);
 g.fillStyle='#b8902e';g.fillRect(x-14,y-14,28,28);g.strokeStyle='#5a4512';g.strokeRect(x-14,y-14,28,28);
 g.save();g.translate(x,y);g.rotate(c.a);const L=c.len*T;
 g.fillStyle='#c99c34';g.fillRect(0,-6,L,12);g.strokeStyle='#5a4512';g.lineWidth=1.4;g.strokeRect(0,-6,L,12);
 g.beginPath();for(let i=0;i<L;i+=12){g.moveTo(i,-6);g.lineTo(i+12,6);}g.stroke();
 g.fillStyle='#3e3a30';g.fillRect(-26,-9,22,18);g.fillStyle='#2a2a26';g.fillRect(L-6,-2,6,4);g.restore();}
function paintMoored(g,o){const{x,y}=o,m=o.m,L=m.len*T/2,wd=11;
 g.save();g.translate(x,y);g.rotate(m.a||0);
 g.fillStyle=m.col||'#5b4632';g.beginPath();g.moveTo(-L,-wd);g.lineTo(L-12,-wd);g.quadraticCurveTo(L+6,0,L-12,wd);g.lineTo(-L,wd);g.closePath();g.fill();
 g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1.5;g.stroke();
 g.fillStyle='#8a7354';g.fillRect(-L+4,-wd+3,2*L-20,2*wd-6);g.fillStyle='rgba(0,0,0,.2)';for(let i=-L+8;i<L-16;i+=6)g.fillRect(i,-wd+3,1,2*wd-6);
 g.fillStyle='#e2dccb';g.fillRect(-L*.2,-6,L*.5,12);g.strokeStyle='#5a5245';g.strokeRect(-L*.2,-6,L*.5,12);g.restore();}
function paintMill(g,b){
 const cx=(b.x0+b.x1+1)/2*T,cy=(b.y0+b.y1+1)/2*T,r=(b.x1-b.x0+1)*T/2-2;
 g.fillStyle='#4f4c45';circ(g,cx,cy,r+4);
 const gr=g.createRadialGradient(cx-r*.4,cy-r*.4,2,cx,cy,r);gr.addColorStop(0,'#9b8a72');gr.addColorStop(1,'#5a4c3c');g.fillStyle=gr;circ(g,cx,cy,r);
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;for(let i=0;i<12;i++){const a=i/12*TAU;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.stroke();}
 g.fillStyle='#3a3026';circ(g,cx,cy,5);
 g.save();g.translate(cx,cy);g.rotate(b.sail||.6);
 for(let k=0;k<4;k++){g.rotate(PI/2);g.fillStyle='rgba(60,46,32,.95)';g.fillRect(3,-2,r*1.9,4);g.fillStyle='rgba(235,228,210,.75)';g.fillRect(14,-9,r*1.7-12,7);
  g.strokeStyle='rgba(60,46,32,.8)';g.lineWidth=.8;for(let i=16;i<r*1.9;i+=6){g.beginPath();g.moveTo(i,-9);g.lineTo(i,-2);g.stroke();}}
 g.restore();
}
function renderObjects(){
 const g=objC.getContext('2d'),s=shadC.getContext('2d');
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,objC.width,objC.height);
 s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,shadC.width,shadC.height);s.setTransform(SS,0,0,SS,0,0);s.fillStyle='#000';
 const L=collectObjs();
 for(const o of L)shadowOf(s,o);
 g.globalAlpha=.42;g.drawImage(shadC,0,0);g.globalAlpha=1;
 g.setTransform(SS,0,0,SS,0,0);
 for(const o of L)paintObj(g,o);
 const m=miniStat.getContext('2d');m.imageSmoothingEnabled=true;m.drawImage(terrainC,0,0,miniStat.width,miniStat.height);m.drawImage(objC,0,0,miniStat.width,miniStat.height);
}

export {paintMast,paintHay,paintCrane,paintMoored,paintMill,collectObjs,shadowOf,paintObj,paintBuilding,paintTank,paintTruck,renderObjects};
