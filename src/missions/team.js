// Het vaste team. Een missie geeft alleen de startposities mee (en eventueel aanpassingen).
export const TEAM=[
 {id:'bram',name:'Bram',role:'Soldaat',icon:'knife',ring:[150,220,90],uni:[84,112,58],trim:[46,62,32],head:'beret',gun:'pistol',ab:['knife','pistol'],ammo:3,bombs:0,dragSpd:48},
 {id:'lotte',name:'Lotte',role:'Sluipschutter',short:'Schutter',icon:'rifle',ring:[240,200,90],uni:[128,112,72],trim:[84,70,42],head:'hood',gun:'sniper',ab:['rifle','stone'],ammo:5,bombs:0,dragSpd:34},
 {id:'jens',name:'Jens',role:'Genist',icon:'bomb',ring:[110,200,230],uni:[70,96,80],trim:[38,56,46],head:'helmet',gun:'smg',ab:['bomb','cut'],ammo:0,bombs:2,dragSpd:34},
];
export const team=(starts,over={})=>TEAM.map((d,i)=>({...d,...(over[d.id]||{}),start:starts[i]}));
