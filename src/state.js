// Gedeelde, veranderlijke spelstatus. Alle modules lezen en schrijven via S.
export const S={
 M:null,                                   // actieve missie (data + kaartopbouw)
 DPR:Math.min(window.devicePixelRatio||1,2.5),VW:innerWidth,VH:innerHeight,
 map:null,under:null,tanks:null,GD:[],LAY:null,
 squad:null,guards:null,bombs:[],stones:[],tracers:[],particles:[],decals:[],timers:[],flashes:[],
 selected:null,mode:null,paused:false,showCones:true,started:false,over:false,objectiveDone:false,ready:false,
 stats:null,alarmT:0,shake:0,endTimer:-1,endInfo:null,uiT:0,radioT:45,cricketT:3,time:0,
 obj:[],alertT:0,diff:'normal',seen:null,vis:null,ghosts:{},visT:0,exfilSet:null,mi:0,
 rings:[],lastTap:null,
 terrainReady:false,AC:null,muted:false,noiseBuf:null,
};
