// Eenmalige terreingeneratie (ruis, rivier, wegen)
import {S} from '../state.js';
import {H,SS,T,TAU,W,circ,clamp,ell,inb,mixC,mulberry32,vnoise} from '../core.js';

const terrainC=document.createElement('canvas');terrainC.width=W*T*SS;terrainC.height=H*T*SS;
const objC=document.createElement('canvas');objC.width=terrainC.width;objC.height=terrainC.height;
const shadC=document.createElement('canvas');shadC.width=terrainC.width;shadC.height=terrainC.height;
const miniStat=document.createElement('canvas');miniStat.width=W*4;miniStat.height=H*4;
function buildTerrain(){
 const w=W*T,h=H*T,tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;const tc=tmp.getContext('2d');
 // maskers: R = water (afstandsveld), G = wegen, B = paden
 const mk=document.createElement('canvas');mk.width=w;mk.height=h;const m=mk.getContext('2d');
 m.fillStyle='#000';m.fillRect(0,0,w,h);m.globalCompositeOperation='lighter';
 const river=(e,v)=>{m.fillStyle=`rgb(${v},0,0)`;const L=[],Rr=[];for(let y=-1;y<=H+1;y+=.25){const c=S.M.RIV.cx(y)*T,hh=Math.max(2,S.M.RIV.hw(y)*T+e);L.push([c-hh,y*T]);Rr.push([c+hh,y*T]);}
  m.beginPath();L.forEach((p,i)=>i?m.lineTo(p[0],p[1]):m.moveTo(p[0],p[1]));for(let i=Rr.length-1;i>=0;i--)m.lineTo(Rr[i][0],Rr[i][1]);m.closePath();m.fill();
  for(const p of S.M.PONDS){m.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,r=Math.max(2,S.M.pondR(p,a)*T+e);const X=p.x*T+Math.cos(a)*r,Y=p.y*T+Math.sin(a)*r;i?m.lineTo(X,Y):m.moveTo(X,Y);}m.fill();}};
 for(let i=8;i>=0;i--)river(i*3,14);
 for(let e=4;e<=24;e+=4)river(-e,21);
 m.lineCap='round';m.lineJoin='round';
 const stroke=(r,e,col)=>{m.strokeStyle=col;m.lineWidth=Math.max(1,2*(r.hw*T+e));m.beginPath();r.pts.forEach((p,i)=>i?m.lineTo(p[0]*T,p[1]*T):m.moveTo(p[0]*T,p[1]*T));m.stroke();};
 for(const r of S.LAY.roads){
  if(r.k==='road'){for(let i=5;i>=1;i--)stroke(r,i*2.5,'rgb(0,20,0)');stroke(r,0,'rgb(0,30,0)');stroke(r,-7,'rgb(0,40,0)');}
  else{for(let i=4;i>=1;i--)stroke(r,i*3,'rgb(0,0,25)');stroke(r,0,'rgb(0,0,55)');}}
 const md=m.getImageData(0,0,w,h).data;
 // tweede masker: R = erf binnen het hek en rond de hut
 const mk2=document.createElement('canvas');mk2.width=w;mk2.height=h;const m2=mk2.getContext('2d');
 m2.fillStyle='#000';m2.fillRect(0,0,w,h);m2.globalCompositeOperation='lighter';m2.fillStyle='rgb(28,0,0)';
 {const Yd=S.M.PROPS.yard;for(let e=-6;e<=12;e+=2)m2.fillRect(Yd.x0*T+e,Yd.y0*T+e,(Yd.x1-Yd.x0)*T-2*e,(Yd.y1-Yd.y0)*T-2*e);}
 for(let e=-6;e<=18;e+=3){m2.beginPath();for(let k=0;k<=40;k++){const a=k/40*TAU,rr=1+.12*Math.sin(3*a+1)+.08*Math.sin(5*a);const hy=S.M.PROPS.hutYard,X=hy.x*T+Math.cos(a)*(hy.rx*T*rr-e),Y=hy.y*T+Math.sin(a)*(hy.ry*T*rr-e);k?m2.lineTo(X,Y):m2.moveTo(X,Y);}m2.fill();}
 const md2=m2.getImageData(0,0,w,h).data;
 const img=tc.createImageData(w,h),d=img.data,mat=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=S.map[y][x];mat[y*W+x]=(t==='E'||t==='r')?1:(t==='T')?4:0;}
 const fa=new Float32Array(5);
 function bil(wx,wy,out){out.fill(0);const fx=wx/T-.5,fy=wy/T-.5,x0=Math.floor(fx),y0=Math.floor(fy),ax=fx-x0,ay=fy-y0;
  const add=(x,y,wt)=>{x=x<0?0:x>=W?W-1:x;y=y<0?0:y>=H?H-1:y;out[mat[y*W+x]]+=wt;};
  add(x0,y0,(1-ax)*(1-ay));add(x0+1,y0,ax*(1-ay));add(x0,y0+1,(1-ax)*ay);add(x0+1,y0+1,ax*ay);}
 const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
 let r,gg,b;const L=(c,t)=>{r+=(c[0]-r)*t;gg+=(c[1]-gg)*t;b+=(c[2]-b)*t;};
 const G1=[48,70,34],G2=[84,104,48],G3=[118,114,70],FF=[42,50,28],D1=[98,84,58],D2=[134,114,82],RD=[124,108,82],PA=[110,94,66],MUD=[58,52,36],WET=[78,70,50],WS=[50,80,78],WD=[18,40,52];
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
  if(mr>0)L(MUD,ss(25,112,mr+fine*30)*.85);
  if(mg>0){L(RD,ss(70,128,mg+fine*40));if(mg>110&&big>.62)L(WET,ss(.62,.75,big)*.5);}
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
 const Rn=mulberry32(5),grassy=(t,tx,ty)=>(t==='.'||t==='b'||t==='T')&&S.under[ty][tx]!=='d';
 for(let n=0;n<12000;n++){const x=Rn()*w,y=Rn()*h,tx=x/T|0,ty=y/T|0;if(!grassy(S.map[ty][tx],tx,ty))continue;const si=((y|0)*w+(x|0))*4;if(md[si]>60||md[si+1]>40||md2[si]>60)continue;
  g.strokeStyle=Rn()<.5?'rgba(28,44,20,.45)':'rgba(150,168,96,.32)';g.lineWidth=.7;g.beginPath();
  for(let k=0;k<3;k++){g.moveTo(x+k*1.1,y);g.lineTo(x+k*1.1+(Rn()-.5)*3,y-2-Rn()*3.5);}g.stroke();}
 const FL=['rgba(235,230,210,.7)','rgba(230,200,80,.7)','rgba(170,140,210,.6)'];
 for(let n=0;n<900;n++){const cx=Rn()*w,cy=Rn()*h,tx=cx/T|0,ty=cy/T|0;if(S.map[ty][tx]!=='.')continue;const si=((cy|0)*w+(cx|0))*4;if(md[si]>40||md[si+1]>20||md2[si]>40)continue;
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
 S.terrainReady=true;
}

export {terrainC,objC,shadC,miniStat,buildTerrain};
