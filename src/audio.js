// Geluidseffecten (Web Audio)
import {S} from './state.js';
import {T,clamp} from './core.js';
import {alarm} from './engine/guards.js';
import {hurt} from './engine/squad.js';
import {drag} from './input.js';
import {cam} from './render/camera.js';

function initAudio(){if(S.AC){S.AC.resume&&S.AC.resume();return;}try{S.AC=new(window.AudioContext||window.webkitAudioContext)();
 S.noiseBuf=S.AC.createBuffer(1,S.AC.sampleRate*2,S.AC.sampleRate);const d=S.noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}catch(e){S.AC=null;}}
const out=pan=>{if(!pan||!S.AC.createStereoPanner)return S.AC.destination;const p=S.AC.createStereoPanner();p.pan.value=pan;p.connect(S.AC.destination);return p;};
function noise(dur,vol,freq,type,delay,pan){if(!S.AC||S.muted||vol<=0)return;const t=S.AC.currentTime+(delay||0),s=S.AC.createBufferSource(),f=S.AC.createBiquadFilter(),g=S.AC.createGain();
 s.buffer=S.noiseBuf;f.type=type||'lowpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 s.connect(f);f.connect(g);g.connect(out(pan));s.start(t);s.stop(t+dur+.05);}
function tone(f0,dur,vol,type,f1,delay,pan){if(!S.AC||S.muted||vol<=0)return;const t=S.AC.currentTime+(delay||0),o=S.AC.createOscillator(),g=S.AC.createGain();
 o.type=type||'square';o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out(pan));o.start(t);o.stop(t+dur+.05);}
const vAt=p=>p?clamp(1-Math.hypot(p.x-cam.x,p.y-cam.y)/(22*T),.15,1):1;
const sfx={
 click(){tone(1100,.03,.04,'square');},
 knife(){noise(.12,.35,3500,'highpass');tone(300,.08,.1,'triangle',120);},
 rifle(){noise(.45,.7,1300);tone(110,.2,.3,'sine',40);noise(.8,.12,600,'lowpass',.12);},
 pistol(){noise(.09,.25,2200,'bandpass');tone(500,.04,.06,'square',200);},
 shot(g){const v=vAt(g);noise(.22,.35*v,1800);},
 stone(){tone(800,.05,.12,'triangle',500);noise(.05,.15,4000,'bandpass');},
 boom(big){noise(big?2:1.4,1,big?280:450);tone(70,big?1.3:.8,.6,'sine',22);},
 alarm(){for(let i=0;i<4;i++)tone(620,.3,.07,'square',920,i*.32);},
 hurt(){tone(240,.16,.18,'sawtooth',100);},
 cut(){noise(.07,.3,5000,'highpass');noise(.07,.3,5000,'highpass',.13);},
 drag(){noise(.5,.08,700,'lowpass');},
 splash(){noise(.6,.3,900,'bandpass');noise(.3,.15,2500,'highpass',.1);},
 tick(){tone(1800,.04,.05,'square');},
 radio(){noise(.25,.06,1800,'bandpass');tone(900,.06,.04,'square',0,.28);tone(900,.06,.04,'square',0,.4);noise(.4,.05,1500,'bandpass',.5);},
 cricket(){for(let i=0;i<3;i++)tone(4300,.04,.012,'sine',0,i*.07);},
 bird(){tone(2400,.12,.06,'sine',3300);tone(3100,.1,.05,'sine',2200,.16);tone(2600,.14,.05,'sine',3500,.3);},
 jam(){noise(1.2,.08,2600,'bandpass');for(let i=0;i<6;i++)tone(400+i*170,.08,.03,'sawtooth',900,i*.12);},
 step(v,pan,dog){noise(dog?.04:.07,(dog?.05:.09)*v,dog?2600:900,'bandpass',0,pan);},
 whistle(v,pan){const f=1500+Math.random()*300;tone(f,.18,.035*v,'sine',f*1.25,0,pan);tone(f*1.25,.22,.035*v,'sine',f*.95,.24,pan);},
 scuffle(){noise(.18,.14,600,'lowpass');noise(.06,.08,2400,'bandpass',.08);},
 engine(){for(let i=0;i<8;i++)tone(70+Math.random()*10,.14,.05,'sawtooth',60,i*.12);noise(1,.05,300,'lowpass');},
 splash(){noise(.25,.12,900,'lowpass');},
 harpoon(){noise(.08,.05,3000,'bandpass');tone(900,.1,.03,'triangle',300);},
 heal(){tone(660,.12,.05,'sine',880);tone(880,.16,.05,'sine',990,.14);},
 bite(){noise(.12,.3,1400,'bandpass');tone(200,.1,.12,'sawtooth',90);},
 bark(v,pan){for(let i=0;i<2;i++){tone(320,.1,.16*v,'sawtooth',180,i*.2,pan);noise(.08,.12*v,900,'bandpass',i*.2,pan);}},
 win(){[523,659,784,1046].forEach((f,i)=>tone(f,.35,.12,'triangle',0,i*.16));},
 fail(){[392,330,262,196].forEach((f,i)=>tone(f,.45,.12,'triangle',0,i*.22));},
};

export {initAudio,noise,tone,vAt,sfx};
