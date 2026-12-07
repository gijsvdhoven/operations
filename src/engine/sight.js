// Wat het team ziet: verkende gebieden, huidig zicht en laatst geziene bewakers.
// Verkenner: zoals de klassiekers, alle vijanden zichtbaar en kijkkegels op aanvraag.
// Veteraan: onverkend gebied is donker; wat je eenmaal ontdekt hebt, blijft zichtbaar.
// Elite: alleen wat je team op dit moment ziet; eerder verkend gebied is gedimd.
import {S} from '../state.js';
import {H,T,W,inb,seeThrough} from '../core.js';

const MODES={
 easy:{name:'Verkenner',desc:'Zoals de klassiekers: je ziet de hele kaart en alle bewakers. Tik op een bewaker om zijn kijkkegel te zien.',fog:false,live:false,ghost:0,view:[48,32],alert:1},
 normal:{name:'Veteraan',desc:'Onverkend gebied is donker. Wat je eenmaal ontdekt hebt blijft zichtbaar, bewakers ook. Tik op een bewaker voor zijn kijkkegel.',fog:true,live:false,ghost:20,view:[26,18],alert:1},
 hard:{name:'Elite',desc:'Je ziet bewakers alleen zolang je team ze ziet. Merktekens verdwijnen snel, je overziet minder en bewakers reageren sneller.',fog:true,live:true,ghost:6,view:[20,14],alert:1.25},
};
const mode=()=>MODES[S.diff]||MODES.normal;

function resetSight(){
 S.seen=new Uint8Array(W*H);S.vis=new Uint8Array(W*H);S.ghosts={};S.visT=0;
 S.showCones=false;
 computeVis();
}
// Zichtstralen vanuit elk levend teamlid; muren, bomen en gebouwen houden het zicht tegen.
function computeVis(){
 const vis=S.vis;vis.fill(0);
 for(const c of S.squad||[]){if(!c.alive)continue;
  const R=(c.crouch?7:8.5)*T,n=96;
  vis[Math.floor(c.y/T)*W+Math.floor(c.x/T)]=1;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);
   for(let d=8;d<=R;d+=10){const tx=Math.floor((c.x+dx*d)/T),ty=Math.floor((c.y+dy*d)/T);if(!inb(tx,ty))break;
    vis[ty*W+tx]=1;if(!seeThrough(tx,ty))break;}}}
 for(let i=0;i<vis.length;i++)if(vis[i])S.seen[i]=1;
}
const tileVis=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);return inb(tx,ty)&&S.vis[ty*W+tx]===1;};
const tileSeen=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);return inb(tx,ty)&&S.seen[ty*W+tx]===1;};
// Is deze bewaker (of dit lichaam) nu voor de speler zichtbaar?
const visibleToTeam=g=>!mode().fog||(mode().live?tileVis(g.x,g.y):tileSeen(g.x,g.y));
const bodyVisible=g=>!mode().fog||tileSeen(g.x,g.y);

function updateSight(dt){
 S.visT-=dt;if(S.visT>0)return;S.visT=.12;
 computeVis();
 if(!mode().fog)return;
 const now=performance.now()/1000;
 for(const g of S.guards){
  if(!g.alive){delete S.ghosts[g.id];continue;}
  if(visibleToTeam(g)){g.wasSeen=true;delete S.ghosts[g.id];}
  else{if(g.inspect)g.inspect=false;
   if(g.wasSeen&&!S.ghosts[g.id]&&mode().ghost>0)S.ghosts[g.id]={x:g.x,y:g.y,face:g.face,t:now};g.wasSeen=false;}
 }
 for(const k in S.ghosts)if(now-S.ghosts[k].t>mode().ghost)delete S.ghosts[k];
}

export {MODES,mode,resetSight,computeVis,tileVis,tileSeen,visibleToTeam,bodyVisible,updateSight};
