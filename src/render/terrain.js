// Eenmalige terreingeneratie (ruis, rivier, wegen)
import {S} from '../state.js';
import {H,SS,T,TAU,W,circ,clamp,ell,inb,mixC,mulberry32,vnoise} from '../core.js';
import {islandPoly,waterPoly} from '../engine/mapkit.js';

const terrainC=document.createElement('canvas');terrainC.width=W*T*SS;terrainC.height=H*T*SS;
const objC=document.createElement('canvas');objC.width=terrainC.width;objC.height=terrainC.height;
const shadC=document.createElement('canvas');shadC.width=terrainC.width;shadC.height=terrainC.height;
const miniStat=document.createElement('canvas');miniStat.width=W*4;miniStat.height=H*4;
// Kleuren per omgeving. MUD is de oever (strand bij kust en woestijn).
const BIOMES={
 temperate:{G1:[48,70,34],G2:[84,104,48],G3:[118,114,70],FF:[42,50,28],D1:[98,84,58],D2:[134,114,82],RD:[124,108,82],PA:[110,94,66],MUD:[58,52,36],WET:[78,70,50],WS:[50,80,78],WD:[18,40,52],RK1:[124,120,112],RK2:[78,76,72],SNOW:[232,236,242]},
 alpine:{G1:[62,82,50],G2:[96,112,70],G3:[138,134,104],FF:[34,42,30],D1:[112,106,96],D2:[146,140,128],RD:[122,116,106],PA:[128,120,104],MUD:[96,94,86],WET:[90,88,80],WS:[54,104,112],WD:[16,52,72],RK1:[150,148,144],RK2:[88,88,92],SNOW:[236,240,246]},
 coast:{G1:[92,102,60],G2:[134,136,86],G3:[184,174,126],FF:[56,62,38],D1:[196,182,142],D2:[222,208,166],RD:[176,160,120],PA:[192,176,134],MUD:[220,204,160],WET:[186,170,128],WS:[50,106,122],WD:[12,44,74],RK1:[150,144,130],RK2:[96,92,84],SNOW:[236,236,236]},
 desert:{G1:[196,160,108],G2:[214,182,130],G3:[232,206,152],FF:[150,128,80],D1:[176,140,96],D2:[200,166,114],RD:[168,138,98],PA:[186,152,106],MUD:[160,136,92],WET:[150,124,84],WS:[60,114,112],WD:[22,66,74],RK1:[176,116,80],RK2:[112,70,50],SNOW:[240,236,226]},
};
function buildTerrain(){
 terrainC.width=objC.width=shadC.width=W*T*SS;terrainC.height=objC.height=shadC.height=H*T*SS;miniStat.width=W*4;miniStat.height=H*4;
 const w=W*T,h=H*T,tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const tc=tmp.getContext('2d');
 // maskers: R = water (afstandsveld), G = wegen, B = paden
 const mk=document.createElement('canvas');mk.width=w;mk.height=h;const m=mk.getContext('2d');
 m.fillStyle='#000';m.fillRect(0,0,w,h);m.globalCompositeOperation='lighter';
 const poly=(pts)=>{m.beginPath();pts.forEach((p,k)=>k?m.lineTo(p[0],p[1]):m.moveTo(p[0],p[1]));m.closePath();m.fill();};
 const sea=document.createElement('canvas');sea.width=w;sea.height=h;const sx2=sea.getContext('2d');
 const water=(e,v)=>{m.fillStyle=`rgb(${v},0,0)`;for(const wt of S.M.WATER){
  if(wt.kind==='sea'){sx2.globalCompositeOperation='source-over';sx2.clearRect(0,0,w,h);sx2.fillStyle=`rgb(${v},0,0)`;sx2.fillRect(0,0,w,h);sx2.globalCompositeOperation='destination-out';sx2.fillStyle='#fff';
   for(const o of wt.islands){const P=islandPoly(o,e,T);sx2.beginPath();P.forEach((p,k)=>k?sx2.lineTo(p[0],p[1]):sx2.moveTo(p[0],p[1]));sx2.closePath();sx2.fill();}
   m.drawImage(sea,0,0);}
  else poly(waterPoly(wt,e,T));}};
 for(let i=8;i>=0;i--)water(i*3,14);
 for(let e=4;e<=24;e+=4)water(-e,21);
 m.lineCap='round';m.lineJoin='round';
 const stroke=(r,e,col)=>{m.strokeStyle=col;m.lineWidth=Math.max(1,2*(r.hw*T+e));m.beginPath();r.pts.forEach((p,i)=>i?m.lineTo(p[0]*T,p[1]*T):m.moveTo(p[0]*T,p[1]*T));m.stroke();};
 for(const r of S.LAY.roads){
  if(r.k==='road'){for(let i=5;i>=1;i--)stroke(r,i*2.5,'rgb(0,20,0)');stroke(r,0,'rgb(0,30,0)');stroke(r,-7,'rgb(0,40,0)');}
  else if(r.k==='rail'){for(let i=3;i>=1;i--)stroke(r,i*3,'rgb(0,0,25)');stroke(r,2,'rgb(0,0,60)');}
  else{for(let i=4;i>=1;i--)stroke(r,i*3,'rgb(0,0,25)');stroke(r,0,'rgb(0,0,55)');}}
 const md=m.getImageData(0,0,w,h).data;
 // tweede masker: R = erf binnen het hek en rond de hut
 const mk2=document.createElement('canvas');mk2.width=w;mk2.height=h;const m2=mk2.getContext('2d');
 m2.fillStyle='#000';m2.fillRect(0,0,w,h);m2.globalCompositeOperation='lighter';m2.fillStyle='rgb(28,0,0)';
 for(const yd of S.M.YARDS||[]){m2.fillStyle=yd.kind==='concrete'?'rgb(0,40,0)':'rgb(28,0,0)';
  if(yd.rect&&yd.kind==='concrete'){const[x0,y0,x1,y1]=yd.rect;for(let e=0;e<=6;e+=2)m2.fillRect(x0*T+e,y0*T+e,(x1-x0)*T-2*e,(y1-y0)*T-2*e);}
  else if(yd.rect){const[x0,y0,x1,y1]=yd.rect;for(let e=-6;e<=12;e+=2)m2.fillRect(x0*T+e,y0*T+e,(x1-x0)*T-2*e,(y1-y0)*T-2*e);}
  else{const[ex,ey,rx,ry]=yd.ell;for(let e=-6;e<=18;e+=3){m2.beginPath();for(let k=0;k<=40;k++){const a=k/40*TAU,rr=1+.12*Math.sin(3*a+1)+.08*Math.sin(5*a);const X=ex*T+Math.cos(a)*(rx*T*rr-e),Y=ey*T+Math.sin(a)*(ry*T*rr-e);k?m2.lineTo(X,Y):m2.moveTo(X,Y);}m2.fill();}}}
 const md2=m2.getImageData(0,0,w,h).data;
 const img=tc.createImageData(w,h),d=img.data,mat=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=S.map[y][x];mat[y*W+x]=(t==='E'||t==='r')?1:(t==='T')?4:(t==='Q'||t==='q')?3:0;}
 const fa=new Float32Array(5),fb=new Float32Array(5);
 function bil(wx,wy,out){out.fill(0);const fx=wx/T-.5,fy=wy/T-.5,x0=Math.floor(fx),y0=Math.floor(fy),ax=fx-x0,ay=fy-y0;
  const add=(x,y,wt)=>{x=x<0?0:x>=W?W-1:x;y=y<0?0:y>=H?H-1:y;out[mat[y*W+x]]+=wt;};
  add(x0,y0,(1-ax)*(1-ay));add(x0+1,y0,ax*(1-ay));add(x0,y0+1,(1-ax)*ay);add(x0+1,y0+1,ax*ay);}
 const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
 let r,gg,b;const L=(c,t)=>{r+=(c[0]-r)*t;gg+=(c[1]-gg)*t;b+=(c[2]-b)*t;};
 const P=BIOMES[S.M.BIOME||'temperate'];
 const{G1,G2,G3,FF,D1,D2,RD,PA,MUD,WET,WS,WD,RK1,RK2,SNOW}=P,CO1=[112,112,104],CO2=[136,134,124],snowAt=S.M.SNOWLINE;
 let i=0;
 for(let py=0;py<h;py++)for(let px=0;px<w;px++,i+=4){
  const nx=vnoise(px*.035,py*.035)-.5,ny=vnoise(px*.035+91,py*.035+37)-.5;
  bil(px+nx*16,py+ny*16,fa);
  const si0=(py*w+px)*4;const sx=clamp(px+nx*5|0,0,w-1),sy=clamp(py+ny*5|0,0,h-1),si=(sy*w+sx)*4,mr=md[si],mg=md[si+1],mb=md[si+2];
  const big=vnoise(px*.008,py*.008)*.65+vnoise(px*.025+40,py*.025)*.35,fine=vnoise(px*.22,py*.22)-.5;
  r=G1[0];gg=G1[1];b=G1[2];L(G2,ss(.25,.75,big));L(G3,ss(.62,.85,vnoise(px*.011+300,py*.011))*.5);
  L(FF,fa[4]*.75);
  const dirtT=Math.max(ss(.38,.62,fa[1]+fine*.4),ss(90,200,md2[si0]+fine*50));if(dirtT>0)L(mixC(D1,D2,big),dirtT);
  if(mb>0)L(PA,ss(45,140,mb+fine*60)*.85);
  const cg=md2[si0+1];if(cg>0)L(mixC(CO1,CO2,big+fine*.6),ss(60,150,cg+fine*20));
  if(mr>0)L(MUD,ss(25,112,mr+fine*30)*.85);
  if(mg>0){L(RD,ss(70,128,mg+fine*40));if(mg>110&&big>.62)L(WET,ss(.62,.75,big)*.5);}
  // rots: reliëf uit ruis (licht van linksboven), gelaagd gesteente en schaduw op de grond eronder
  let rockK=0;
  if(fa[3]>.02){rockK=ss(.36,.5,fa[3]);
   const hh=(X,Y)=>vnoise(X*.022,Y*.022)+.55*vnoise(X*.07+40,Y*.07)+.25*vnoise(X*.16+80,Y*.16);
   const sh=(hh(px-3,py-3)-hh(px+3,py+3))*5.5,lay=.5+.5*Math.sin(py*.13+vnoise(px*.02,py*.02)*8);
   const det=vnoise(px*.11+5,py*.11);const base=mixC(RK2,RK1,clamp(.5+sh*.45+lay*.1+(det-.5)*.25,0,1));L(base,rockK);
   if(fa[3]<.95){bil(px-8,py-8,fb);const e=fb[3]-fa[3];if(e<-.04){const k=1-.35*ss(.04,.2,-e)*rockK;r*=k;gg*=k;b*=k;}else if(e>.04&&rockK>0){r+=22*rockK;gg+=22*rockK;b+=20*rockK;}}}
  if(rockK<.5){bil(px-12,py-14,fb);if(fb[3]>.4){const k=1-.32*ss(.4,.75,fb[3])*(1-rockK);r*=k;gg*=k;b*=k;}}
  // sneeuw boven de sneeuwgrens: grillige rand, blauwige schaduwplekken; op rots alleen plukken
  if(snowAt!==undefined){const ty=py/T,edge=ss(snowAt+1.5,snowAt-2.5,ty+(vnoise(px*.006,py*.006)-.5)*7+(vnoise(px*.02,py*.02)-.5)*2);
   const patch=vnoise(px*.025+7,py*.025),sn=edge*(rockK>.5?ss(.55,.68,patch+(vnoise(px*.08,py*.08)-.5)*.15)*.85:ss(.18,.35,patch+.25));
   if(sn>0){const shade=.88+.12*vnoise(px*.05+3,py*.05)+fine*.05;L([SNOW[0]*shade-6*(1-shade)*10,SNOW[1]*shade,SNOW[2]*Math.min(1.02,shade+.05)],sn*.92);}}
  if(mr>100)L(mixC(WS,WD,ss(135,240,mr)),ss(118,132,mr+fine*8));
  const k=fine*16;d[i]=r+k;d[i+1]=gg+k;d[i+2]=b+k*.8;d[i+3]=255;
 }
 tc.putImageData(img,0,0);
 const g=terrainC.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(tmp,0,0,terrainC.width,terrainC.height);
 const gn=document.createElement('canvas');gn.width=gn.height=128;const gx=gn.getContext('2d'),gd=gx.createImageData(128,128);
 for(let j=0;j<gd.data.length;j+=4){const v=Math.random()*255;gd.data[j]=gd.data[j+1]=gd.data[j+2]=v;gd.data[j+3]=255;}gx.putImageData(gd,0,0);
 g.globalCompositeOperation='overlay';g.globalAlpha=.13;g.fillStyle=g.createPattern(gn,'repeat');g.fillRect(0,0,terrainC.width,terrainC.height);
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 g.setTransform(SS,0,0,SS,0,0);
 for(const f of S.M.FIELDS||[]){const[x0,y0,x1,y1]=f.rect,X=x0*T,Y=y0*T,Wd=(x1-x0)*T,Hd=(y1-y0)*T;
  const col=f.crop==='wheat'?[150,132,78]:f.crop==='plough'?[96,76,52]:[74,104,48];
  g.save();g.beginPath();g.rect(X,Y,Wd,Hd);g.clip();
  g.fillStyle=`rgba(${col},.62)`;g.fillRect(X,Y,Wd,Hd);
  for(let i=0;i<(f.dir==='h'?Hd:Wd);i+=6){g.fillStyle=`rgba(${col.map(v=>v-34)},.5)`;f.dir==='h'?g.fillRect(X,Y+i,Wd,2.2):g.fillRect(X+i,Y,2.2,Hd);
   g.fillStyle=`rgba(${col.map(v=>v+26)},.35)`;f.dir==='h'?g.fillRect(X,Y+i+3,Wd,1.2):g.fillRect(X+i+3,Y,1.2,Hd);}
  g.restore();}
 const Rn=mulberry32(5),grassy=(t,tx,ty)=>(t==='.'||t==='b'||t==='T')&&S.under[ty][tx]!=='d';
 const BI=S.M.BIOME||'temperate',NB=BI==='desert'?2200:BI==='coast'?7000:12000,GC=BI==='desert'?['rgba(120,90,50,.35)','rgba(230,210,150,.4)']:BI==='coast'?['rgba(70,80,40,.45)','rgba(200,190,130,.4)']:['rgba(28,44,20,.45)','rgba(150,168,96,.32)'];
 for(let n=0;n<NB;n++){const x=Rn()*w,y=Rn()*h,tx=x/T|0,ty=y/T|0;if(!grassy(S.map[ty][tx],tx,ty))continue;if(snowAt!==undefined&&ty<snowAt+1)continue;const si=((y|0)*w+(x|0))*4;if(md[si]>60||md[si+1]>40||md2[si]>60)continue;
  g.strokeStyle=Rn()<.5?GC[0]:GC[1];g.lineWidth=.7;g.beginPath();
  for(let k=0;k<3;k++){g.moveTo(x+k*1.1,y);g.lineTo(x+k*1.1+(Rn()-.5)*3,y-2-Rn()*3.5);}g.stroke();}
 const FL=['rgba(235,230,210,.7)','rgba(230,200,80,.7)','rgba(170,140,210,.6)'];
 for(let n=0;n<(BI==='desert'?60:BI==='alpine'?1400:900);n++){const cx=Rn()*w,cy=Rn()*h,tx=cx/T|0,ty=cy/T|0;if(S.map[ty][tx]!=='.')continue;const si=((cy|0)*w+(cx|0))*4;if(md[si]>40||md[si+1]>20||md2[si]>40)continue;
  const col=FL[(Rn()*3)|0];for(let k=0;k<5;k++){g.fillStyle=col;circ(g,cx+(Rn()-.5)*12,cy+(Rn()-.5)*12,.8);}}
 for(let n=0;n<5000;n++){const x=Rn()*w,y=Rn()*h,tx=x/T|0,ty=y/T|0,si=((y|0)*w+(x|0))*4;
  if(!(md[si+1]>70||md[si+2]>60||md2[si]>120))continue;
  g.fillStyle='rgba(40,30,20,.35)';ell(g,x+.6,y+.6,1.4,1);g.fillStyle=Rn()<.5?'rgba(180,165,135,.6)':'rgba(120,110,95,.6)';ell(g,x,y,1.3,.9);}
 for(let n=0;n<2500;n++){const x=Rn()*w,y=Rn()*h,tx=x/T|0,ty=y/T|0;if(S.map[ty][tx]!=='T'&&!(inb(tx+1,ty)&&S.map[ty][tx+1]==='T'))continue;
  g.fillStyle=Rn()<.5?'rgba(110,80,40,.4)':'rgba(70,52,30,.4)';ell(g,x,y,1.6,1,Rn()*3);}
 g.lineCap='round';g.lineJoin='round';
 for(const rd of S.LAY.roads){if(rd.k!=='road')continue;const P=rd.pts;
  for(const off of[-.34,.34]){g.beginPath();P.forEach((p,i)=>{const q=P[Math.min(i+1,P.length-1)],pp=P[Math.max(i-1,0)],dx=q[0]-pp[0],dy=q[1]-pp[1],l=Math.hypot(dx,dy)||1;
   const X=(p[0]-dy/l*off)*T,Y=(p[1]+dx/l*off)*T;i?g.lineTo(X,Y):g.moveTo(X,Y);});g.strokeStyle='rgba(58,44,28,.24)';g.lineWidth=3.2;g.stroke();}}
 // betonplaten: voegen en (voor een startbaan) witte strepen
 for(const yd of S.M.YARDS||[]){if(yd.kind!=='concrete')continue;const[x0,y0,x1,y1]=yd.rect,X=x0*T,Y=y0*T,Wd=(x1-x0)*T,Hd=(y1-y0)*T;
  g.strokeStyle='rgba(50,50,46,.28)';g.lineWidth=.8;
  for(let x=X+64;x<X+Wd;x+=64){g.beginPath();g.moveTo(x,Y+2);g.lineTo(x,Y+Hd-2);g.stroke();}
  for(let y=Y+64;y<Y+Hd;y+=64){g.beginPath();g.moveTo(X+2,y);g.lineTo(X+Wd-2,y);g.stroke();}
  for(let k=0;k<40;k++){g.fillStyle='rgba(40,36,30,.12)';ell(g,X+Rn()*Wd,Y+Rn()*Hd,4+Rn()*14,2+Rn()*6,Rn()*3);}
  if(yd.marks==='runway'){g.fillStyle='rgba(232,228,210,.55)';const cy=Y+Hd/2;
   for(let x=X+70;x<X+Wd-70;x+=56)g.fillRect(x,cy-2,30,4);
   for(const ex of[X+16,X+Wd-40])for(let k=-3;k<=3;k++)if(k)g.fillRect(ex,cy+k*Hd/9-3,24,5);}}
 // spoor: grindbed, dwarsliggers en twee rails
 for(const rd of S.LAY.roads){if(rd.k!=='rail')continue;const P=rd.pts,seg=(i)=>{const q=P[Math.min(i+1,P.length-1)],pp=P[Math.max(i-1,0)],dx=q[0]-pp[0],dy=q[1]-pp[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l];};
  let acc=0;for(let i=0;i<P.length;i++){const[ux,uy]=seg(i);if(i)acc+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])*T;
   if(acc>=9||i===0){acc=0;const X=P[i][0]*T,Y=P[i][1]*T;g.strokeStyle=Rn()<.5?'#4a3a28':'#3e3022';g.lineWidth=4.2;g.beginPath();g.moveTo(X-uy*13,Y+ux*13);g.lineTo(X+uy*13,Y-ux*13);g.stroke();}}
  for(const off of[-.24,.24]){g.beginPath();P.forEach((p,i)=>{const[ux,uy]=seg(i),X=(p[0]-uy*off)*T,Y=(p[1]+ux*off)*T;i?g.lineTo(X,Y):g.moveTo(X,Y);});
   g.strokeStyle='#2a2a28';g.lineWidth=2.6;g.stroke();g.strokeStyle='rgba(210,210,200,.55)';g.lineWidth=.9;g.stroke();}}
 S.terrainReady=true;
}

export {terrainC,objC,shadC,miniStat,buildTerrain};
