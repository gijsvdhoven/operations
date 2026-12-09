import {peekObjectives,toggleObjectives} from './engine/objectives.js';
// Knoppen, kaartjes, meldingen en toetsenbord
import {S} from './state.js';
import {initAudio,sfx} from './audio.js';
import {$,css,inBush,shC} from './core.js';
import {AB,detonate,dropBody} from './engine/squad.js';
import {dropBarrel,leaveMg} from './engine/gear.js';
import {startJam} from './engine/specialists.js';
import {startDress,undress,uniformSource} from './engine/disguise.js';
import {leave} from './engine/vehicles.js';
import {inSafe,isLit} from './engine/vision.js';
import {init} from './main.js';
import {svg} from './icons.js';
import {cam,clampCam,panTo} from './render/camera.js';

const toastBox=$('toasts');
function toast(msg,bad,icon){const d=document.createElement('div');d.className='toast'+(bad?' bad':'');if(icon){d.innerHTML=svg(icon)+'<span></span>';d.lastChild.textContent=msg;}else d.textContent=msg;toastBox.appendChild(d);
 while(toastBox.children.length>3)toastBox.firstChild.remove();
 setTimeout(()=>d.classList.add('out'),2800);setTimeout(()=>d.remove(),3300);}
function buildSquadUI(){const box=$('squad');box.innerHTML='';box.classList.toggle('many',S.squad.length>=5);
 S.squad.forEach(c=>{const b=document.createElement('button');b.className='card';
  b.innerHTML=`<span class="ic" style="background:${css(shC(c.uni,-14))};border-color:${css(c.ring)}">${c.name[0]}</span><span class="tx"><span class="nm">${c.name}</span><span class="rl">${svg(c.icon)} ${c.short||c.role}</span><span class="hp"></span></span><span class="st"></span>`;
  b.onclick=()=>{if(!c.alive)return;select(c);panTo(c);sfx.click();};box.appendChild(b);c.el=b;});}
function select(c){if(S.selected!==c)setMode(null,true);S.selected=c;updateUI();}
function setMode(m,silent){S.mode=m;S.orderG=null;const h=$('hint');if(m){$('hintTx').textContent=AB[m].hint;h.classList.add('show');}else h.classList.remove('show');if(!silent)updateUI();}
function abLabel(c,a){
 if(a==='rifle')return[AB.rifle.icon,`Geweer ${c.ammo}`];
 if(a==='pistol')return[AB.pistol.icon,`Pistool ${c.ammo}`];
 if(a==='bomb')return[AB.bomb.icon,`Lading ${c.bombs}`];
 if(a==='medkit')return[AB.medkit.icon,`Verband ${c.meds}`];
 if(a==='grenade')return[AB.grenade.icon,`Granaat ${c.grenades}`];
 if(a==='harpoon')return[AB.harpoon.icon,`Harpoen ${c.ammo}`];
 if(a==='inject')return[AB.inject.icon,`Spuit ${c.shots}`];
 if(a==='distract'&&(c.cool.distract||0)>0)return[AB.distract.icon,'Afleiden…'];
 if(a==='jam')return[AB.jam.icon,S.jamT>0?`Storen ${Math.ceil(S.jamT)}s`:`Storen ${c.jams}`];
 if(a==='order')return[AB.order.icon,`Order ${c.orders}`];
 if(a==='trap')return[AB.trap.icon,`Draad ${c.traps}`];
 if(a==='scope'&&c.cool.scope>0)return[AB.scope.icon,'Kijker…'];
 if(a==='drive'&&c.inVeh)return['truck','Uitstappen'];
 if(a==='dive')return['dive',c.diving?`Boven ${Math.ceil(c.breath)}s`:c.cool.dive>0?'Adem…':'Duiken'];
 return[AB[a].icon,AB[a].label];}
function abDisabled(c,a){return!c.alive||a==='none'||((a==='rifle'||a==='pistol'||a==='harpoon')&&c.ammo<=0)||(a==='medkit'&&c.meds<=0)||(a==='grenade'&&(c.grenades<=0||c.cd>0))||(a==='inject'&&c.shots<=0)||(a==='distract'&&(!c.disguised||(c.cool.distract||0)>0))||!!c.mg||(a==='bomb'&&c.bombs<=0)||(a==='jam'&&(c.jams<=0||S.jamT>0))||(a==='order'&&c.orders<=0)||(a==='trap'&&c.traps<=0)||((a==='scope'||a==='call')&&(c.cool[a]||0)>0)||(a==='dive'&&!c.diving&&(!c.inWater||(c.cool.dive||0)>0))||(c.inVeh&&a!=='drive');}
function statusIcon(c){if(!c.alive)return['dead',''];if(c.inVeh)return[c.inVeh.kind==='boat'?'boat':'truck','hid'];if(c.diving)return['dive','hid'];if(c.inWater)return['wave',''];if(c.task&&c.task.type==='aim')return['rifle','aim'];if(c.task&&c.task.type==='scope')return['scope','aim'];if(c.task&&c.task.type==='jam')return['jam','aim'];if(c.task&&c.task.type==='struggle')return['knife','aim'];if(c.disguised)return['uniform','hid'];if(c.drag)return['drag',''];if(c.run)return['run','lit'];if(inSafe(c))return['shelter','hid'];if(c.crouch&&inBush(c))return['bush','hid'];if(isLit(c))return['lamp','lit'];if(c.crouch)return['crouch',''];return['',''];}
function setIcon(el,name){if(el.dataset.i!==name){el.dataset.i=name;el.innerHTML=svg(name);}}
function updateUI(){
 if(!S.squad)return;
 for(const c of S.squad){const e=c.el;if(!e)continue;e.classList.toggle('sel',c===S.selected);e.classList.toggle('dead',!c.alive);
  const hp=Math.max(0,c.hp),hk='h'+hp;if(e.dataset.hp!==hk){e.dataset.hp=hk;e.querySelector('.hp').innerHTML=svg('heart').repeat(hp)+svg('heartEmpty').repeat(3-hp);}
  const[si,sc]=statusIcon(c),st=e.querySelector('.st');if(st.dataset.i!==si){st.dataset.i=si;st.innerHTML=si?svg(si):'';st.className='st '+sc;}}
 const c=S.selected;if(!c)return;
 const cr=$('aCrouch');setIcon(cr.querySelector('.i'),c.crouch?'stand':'crouch');cr.querySelector('.l').textContent=c.crouch?'Opstaan':'Bukken';cr.classList.toggle('on',c.crouch);cr.disabled=!c.alive||!!c.drag;
 ['aA1','aA2','aA3','aA4'].forEach((id,i)=>{const a=c.ab[i],b=$(id);b.hidden=!a;if(!a)return;const[ic,l]=abLabel(c,a);setIcon(b.querySelector('.i'),ic);b.querySelector('.l').textContent=l;b.classList.toggle('on',S.mode===a);b.disabled=abDisabled(c,a);});
 const x=$('aCtx'),[ci,cl,,on]=ctxAction(c);setIcon(x.querySelector('.i'),ci);x.querySelector('.l').textContent=cl;x.classList.toggle('on',!!on);x.disabled=!c.alive;
}
// Eén knop die meebeweegt met wat er nu kan: loslaten, neerzetten, ontsteken, opstaan, uniform of slepen.
function ctxAction(c){
 if(c.inVeh)return[c.inVeh.kind==='boat'?'boat':'truck','Uitstappen',()=>leave(c),1];
 if(c.drag)return['drop','Loslaten',()=>dropBody(c),1];
 if(c.carrying)return['drum','Neerzetten',()=>dropBarrel(c),1];
 if(c.mg)return['mg','Opstaan',()=>leaveMg(c),1];
 if(S.bombs.some(b=>b.remote&&b.owner===c))return['detonate','Ontsteken',()=>detonate(c),1];
 if(c.disguised)return['uniform','Uittrekken',()=>undress(c),1];
 if(c.disguise&&uniformSource(c))return['uniform','Uniform',()=>startDress(c),c.task&&c.task.type==='dress'];
 return['drag','Slepen',()=>setMode(S.mode==='drag'?null:'drag'),S.mode==='drag'];
}
function toggleCrouch(){const c=S.selected;if(!c||!c.alive||c.drag)return;c.crouch=!c.crouch;c.run=false;sfx.click();updateUI();}
function useAbility(i){const c=S.selected;if(!c||!c.alive)return;const a=c.ab[i];if(!a||abDisabled(c,a))return;if(a==='drive'&&c.inVeh){leave(c);return;}if(AB[a].instant){setMode(null);if(a==='jam')startJam(c);if(a==='dive'){if(c.diving){c.diving=false;c.cool.dive=2;}else{c.diving=true;c.breath=10;sfx.splash();}}updateUI();return;}setMode(S.mode===a?null:a);sfx.click();}
function ctxButton(){const c=S.selected;if(!c||!c.alive)return;ctxAction(c)[2]();sfx.click();updateUI();}
function stopUnit(){const c=S.selected;if(!c)return;c.path=[];c.task=null;setMode(null);}
function togglePause(){if(!S.started||S.over)return;S.paused=!S.paused;$('paused').style.display=S.paused?'block':'none';setIcon($('bPause'),S.paused?'play':'pause');}
$('aCrouch').onclick=toggleCrouch;['aA1','aA2','aA3','aA4'].forEach((id,i)=>$(id).onclick=()=>useAbility(i));$('aCtx').onclick=ctxButton;
$('hintX').onclick=()=>setMode(null);
$('bPause').onclick=togglePause;
$('bEye').onclick=()=>{S.showCones=!S.showCones;$('bEye').classList.toggle('on',S.showCones);toast(S.showCones?'Alle kijkkegels zichtbaar':'Kijkkegels uit: tik op een bewaker om de zijne te zien');};
$('bSnd').onclick=()=>{S.muted=!S.muted;setIcon($('bSnd'),S.muted?'mute':'sound');};
// Uitleg: een apart paneel, te openen met ? in het spel of vanuit de briefing
function openHelp(){S.helpPaused=S.started&&!S.paused&&!S.over;if(S.helpPaused)togglePause();$('ovHelp').classList.add('show');}
$('bHelp').onclick=openHelp;$('bHow').onclick=openHelp;
$('bHelpClose').onclick=()=>{$('ovHelp').classList.remove('show');if(S.helpPaused){S.helpPaused=false;togglePause();}};
$('obj').onclick=toggleObjectives;
$('bStart').onclick=()=>{if(!S.ready)return;initAudio();$('ovIntro').classList.remove('show');setTimeout(()=>peekObjectives(5),400);
 if(!S.started){S.started=true;toast('Tip: kijk eerst hoe de bewakers bewegen. Pauzeren mag altijd.');}
 else if(S.paused)togglePause();};
$('bAgain').onclick=()=>{$('ovEnd').classList.remove('show');init();};
addEventListener('keydown',e=>{
 if(!S.started||S.over)return;const k=e.key.toLowerCase();
 if(k>='1'&&k<='9'){const c=S.squad[+k-1];if(c&&c.alive){select(c);panTo(c);}}
 else if(k==='c')toggleCrouch();else if('qwer'.includes(k)&&k)useAbility('qwer'.indexOf(k));else if(k==='f')ctxButton();else if(k==='s')stopUnit();
 else if(k===' '){e.preventDefault();togglePause();}else if(k==='escape')setMode(null);
 else if(k.startsWith('arrow')){const s=120/cam.z;if(k==='arrowleft')cam.x-=s;if(k==='arrowright')cam.x+=s;if(k==='arrowup')cam.y-=s;if(k==='arrowdown')cam.y+=s;clampCam();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.started&&!S.paused&&!S.over)togglePause();});

export {setIcon,toastBox,toast,buildSquadUI,select,setMode,abLabel,abDisabled,statusIcon,updateUI,toggleCrouch,useAbility,ctxButton,ctxAction,stopUnit,togglePause};
