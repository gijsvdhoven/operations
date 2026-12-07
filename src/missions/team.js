// Alle specialisten. Een missie kiest wie meegaat (ids) en geeft de startposities mee.
// desc staat in de briefing; [icoon] wordt daar een icoon.
export const TEAM=[
 {id:'bram',name:'Bram',role:'Soldaat',icon:'knife',ring:[150,220,90],uni:[84,112,58],trim:[46,62,32],head:'beret',gun:'pistol',ab:['knife','pistol'],ammo:3,bombs:0,dragSpd:48,
  desc:'[knife] Mes: een korte worsteling. Van achteren en gebukt duurt die een seconde en is hij vrij stil. Van voren duurt hij langer, schreeuwt de bewaker om hulp en kan Bram gewond raken.<br>[pistol] Pistool met demper: 3 kogels, kort bereik, zacht.<br>Sleept lichamen het snelst.'},
 {id:'lotte',name:'Lotte',role:'Sluipschutter',short:'Schutter',icon:'rifle',ring:[240,200,90],uni:[128,112,72],trim:[84,70,42],head:'hood',gun:'sniper',ab:['rifle','stone'],ammo:5,bombs:0,dragSpd:34,
  desc:'[rifle] Geweer: 5 kogels, groot bereik. Richten kost tijd en je ziet de trefkans. Een schot is luid.<br>[stone] Steen: lokt bewakers naar een plek.'},
 {id:'jens',name:'Jens',role:'Genist',icon:'bomb',ring:[110,200,230],uni:[70,96,80],trim:[38,56,46],head:'helmet',gun:'smg',ab:['bomb','cut'],ammo:0,bombs:2,dragSpd:34,packCol:[60,64,44],
  desc:'[bomb] Tijdbom: 2 stuks. Planten duurt even, daarna 5 seconden.<br>[cut] Hek knippen: maakt een stille doorgang.'},
 {id:'noor',name:'Noor',role:'Verkenner',icon:'scope',ring:[120,230,190],uni:[92,98,74],trim:[56,60,44],head:'cap',gun:'none',ab:['scope','call'],ammo:0,bombs:0,dragSpd:36,spd:1.12,disguise:true,packCol:[74,66,48],
  desc:'[scope] Verrekijker: kijk een tijdje in een gebied tot 16 tegels ver, ook in het donker. Bewakers daar tonen hun kijkkegel.<br>[bird] Lokroep: een vogelroep lokt precies één bewaker naar een plek, zonder dat hij argwanend wordt.<br>[uniform] Verkleden: trek het uniform aan van een uitgeschakelde bewaker of pak er een van een kledingrek. Rechtop lopend laten bewakers haar met rust, maar wie haar van dichtbij bekijkt, kan argwaan krijgen.<br>Loopt het snelst.'},
 {id:'mira',name:'Mira',role:'Radiotelegrafiste',short:'Radio',icon:'radio',ring:[230,140,200],uni:[96,82,92],trim:[60,48,56],head:'bare',gun:'none',ab:['jam','order'],ammo:0,bombs:0,dragSpd:30,jams:2,orders:3,antenna:true,disguise:true,packCol:[58,62,56],
  desc:'[jam] Storen: 25 seconden kunnen bewakers elkaar niet oproepen. Geen paraatheid, geen radiocontrole, alarm blijft lokaal. 2 keer.<br>[order] Valse order: tik op een bewaker en dan op een plek. Hij gaat daar even posten. 3 keer.<br>[uniform] Verkleden: net als Noor kan ze een vijandelijk uniform aantrekken.'},
 {id:'daan',name:'Daan',role:'Monteur',icon:'wrench',ring:[240,150,80],uni:[78,80,86],trim:[46,48,52],head:'cap',gun:'smg',ab:['lights','trap'],ammo:0,bombs:0,dragSpd:40,packCol:[70,60,44],traps:3,
  desc:'[bulbOff] Licht uit: saboteer een lamp, het zoeklicht van een toren of een aggregaat (dan gaan alle lampen eromheen uit). Een bewaker in de buurt komt kijken.<br>[trap] Struikeldraad: 3 stuks. Een bewaker die erover loopt, valt stil uit.'},
 {id:'ruben',name:'Ruben',role:'Chauffeur',icon:'truck',ring:[255,140,110],uni:[104,90,70],trim:[66,56,42],head:'peak',gun:'none',ab:['drive','engine'],ammo:0,bombs:0,dragSpd:38,drive:true,packCol:[80,70,52],
  desc:'[truck] Rijden: stap in een vijandelijke vrachtwagen en rijd waar je wilt. Bewakers kijken niet naar hun eigen wagen. Andere teamleden kunnen zich in de laadbak verstoppen: tik op de wagen.<br>[engine] Motor starten: laat een geparkeerde wagen 25 seconden draaien. Het lawaai overstemt voetstappen, maar er komt wel iemand kijken.'},
 {id:'sanne',name:'Sanne',role:'Marinier',icon:'dive',ring:[90,160,255],uni:[46,56,64],trim:[28,34,40],head:'diver',gun:'none',ab:['dive','knife'],ammo:0,bombs:0,dragSpd:40,swim:true,packCol:[40,48,54],
  desc:'[wave] Zwemmen: Sanne kan door water. Aan de oppervlakte zie je haar alleen van dichtbij, en ze maakt geen voetstappen.<br>[dive] Duiken: tot 10 seconden onder water, helemaal onzichtbaar.<br>[knife] Mes: op het land zoals Bram. Vanuit het water trekt ze een bewaker aan de waterkant onder water, dan blijft er geen lichaam achter.'},
];
const BY=Object.fromEntries(TEAM.map(d=>[d.id,d]));
// starts: één startpositie per teamlid; ids: wie er meegaan (standaard Bram, Lotte en Jens).
export const team=(starts,over={},ids=['bram','lotte','jens'])=>ids.map((id,i)=>({...BY[id],...(over[id]||{}),start:starts[i]}));
