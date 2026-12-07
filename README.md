# Operations

Sluiptactiek in de browser, in de geest van de jaren-90-klassiekers. Je stuurt een klein team specialisten ongezien door vijandelijk gebied: kijkkegels ontwijken, bewakers uitschakelen, lichamen verstoppen en het doel saboteren. Werkt met touch (telefoon) en met muis en toetsenbord.

**Spelen:** [gijsvdhoven.github.io/operations](https://gijsvdhoven.github.io/operations/)

## Missies

Kies een missie in het menu. Gehaalde missies krijgen een vinkje (opgeslagen in je browser).

| # | Missie | Tijd | Doel |
| --- | --- | --- | --- |
| 1 | **Operatie Zwarte Rivier** | Schemering | Steek de rivier over, blaas het brandstofdepot op en ontsnap met de rubberboot. |
| 2 | **Operatie Stille Haven** | Nacht | Knip radiotelegrafiste Mira los uit een ren achter een pakhuis en breng haar naar de roeiboot. Mira loopt daarna mee, ongewapend en gewond. |
| 3 | **Operatie Witte Molen** | Ochtendmist | Steel het codeboek uit de boerderij, blaas de radiomast op en verdwijn in het bos. Een uitkijkpost in de molen kijkt met een verrekijker heel ver over de akkers. |
| 4 | **Operatie Spoorbrug** | Schemering | Blaas beide landhoofden van een stalen spoorbrug op, één aan elke oever. Introduceert **Noor**, de verkenner. |
| 5 | **Operatie Stoorzender** | Nacht | Steel een codemachine uit een kasteel en blaas de zendmast in de tuin op. De radio controleert hier elke 30 seconden. Introduceert **Mira** als radiotelegrafiste. |
| 6 | **Operatie Lichtval** | Nacht | Vernietig twee jagers op een fel verlicht vliegveld met twee zoeklichttorens. Introduceert **Daan**, de monteur. Bram gaat mee. |
| 7 | **Operatie Laatste Trein** | Mistige nacht | Bevrijd een piloot uit een goederenwagon en blaas de locomotief op, met Noor, Mira, Daan, Jens en Bram. |

### Nieuwe terreinen

| # | Missie | Omgeving | Doel |
| --- | --- | --- | --- |
| 13 | **Operatie Bergpas** | Bergen, sneeuw (ochtend) | Blaas de radarmast op de top en beide landhoofden van de brug over de kloof op. Rotsmassieven zijn onbegaanbaar en blokkeren het zicht. |
| 14 | **Operatie Eilandrijk** | Eilanden, duinen, zee (nacht) | Steel het codeboek uit de bunker en blaas twee kustkanonnen op. Alleen Sanne kan varen; tussen twee eilanden ligt een dam. |
| 15 | **Operatie Zandstorm** | Woestijn (middag) | Steel de aanvalsplannen uit de commandotent en blaas drie brandstoftanks op. Open terrein; dekking bij rotsplateaus, tenten, de wadi en de oase. |

Een missie kiest zijn omgeving met `BIOME` (`alpine`, `coast`, `desert`); `SNOWLINE` legt sneeuw boven een rij. Nieuwe bouwstenen: `massif()` en `ridge()` voor rotsen (tegel `Q`), een zee met eilanden (`{kind:'sea',islands:[...]}`), `causeway()` voor een dam, daken `canvas` (tent) en `flat` (bunker), en het doelwit `gun` (kustkanon).

### Oefenterrein

Een apart level bovenaan het menu om alles uit te proberen: alle acht specialisten, kogels, bommen en ladingen raken niet op, en wie zou sneuvelen staat weer op. Er is een rivier met rubberboot, vrachtwagens, kledingrekken, brandstofvaten tussen bewakers, een verlicht depot met aggregaat, een zoeklichttoren, een waakhond, hoog gras en een ren met een gevangene. Telt niet mee voor de sterren. Bestand: `src/missions/oefenterrein.js` (`sandbox:true`).

### Zware missies

Twee keer zo veel terrein (68×46 tegels), meer bewakers en grotere teams.

| # | Missie | Tijd | Team | Doel |
| --- | --- | --- | --- | --- |
| 8 | **Operatie Dubbele Dijk** | Schemering | 4 | Blaas beide sluisdeuren in de vaart op en steel de dijkkaarten. Patrouilles op beide dijken, twee zoeklichttorens. |
| 9 | **Operatie IJzeren Woud** | Nacht | 5 (+1) | Blaas drie brandstoftanks en een zendmast op en bevrijd verzetsman Wim uit een gevangenkamp, diep in het bos. |
| 10 | **Operatie Havenlicht** | Nacht | 5 | Steel de konvooiroutes uit het havenkantoor en blaas vijf olietanks op. Ontsnappen per boot. |
| 11 | **Operatie Grensovergang** | Ochtendmist | 5 | Steel het douaneregister, blaas beide landhoofden van de grensbrug en de zendmast op. |
| 12 | **Operatie Zwaar Water** | Nacht | 6 (+1) | Finale in een fabriekscomplex met vier torens en twee aggregaten: bevrijd scheikundige Hanna, steel de formules en blaas drie tanks op. |

## Moeilijkheid

Kies in het menu een modus; je keuze wordt onthouden.

| Modus | Wat je ziet |
| --- | --- |
| **Verkenner** | Zoals de klassiekers: de hele kaart en alle bewakers. Kijkkegels zie je door een bewaker aan te tikken. |
| **Veteraan** (standaard) | Onverkend gebied is donker. Wat je eenmaal ontdekt hebt blijft zichtbaar, inclusief de bewakers die er lopen. Loopt een bewaker het donker in, dan blijft 20 seconden een merkteken staan. Je kunt minder ver uitzoomen. |
| **Elite** | Bewakers en lichamen zie je alleen zolang je team ze ziet; eerder verkend gebied is gedimd. Merktekens verdwijnen na 6 seconden, je overziet nog minder en bewakers reageren sneller. |

In alle modi zie je kijkkegels door een bewaker aan te tikken.

Doelen en het ophaalpunt zijn in elke modus zichtbaar.

## Het team

| | Rol | Vaardigheden |
| --- | --- | --- |
| **Bram** | Soldaat | Mes: een worsteling. Van achteren en gebukt kort en vrij stil (1 s), rechtop wat langer en luider, van voren 2,2 s, met hulpgeroep en kans op verwonding. Pistool met demper. Sleept lichamen het snelst. |
| **Lotte** | Sluipschutter | Geweer met groot bereik en trefkans, steen gooien om bewakers af te leiden. |
| **Jens** | Genist | Tijdbommen, hek doorknippen. |
| **Noor** | Verkenner | Verrekijker: kijkt 7 seconden in een gebied tot 16 tegels ver, ook in het donker, en toont daar de kijkkegels. Lokroep: een vogelroep lokt precies één bewaker naar een plek, zonder argwaan. Loopt het snelst. |
| **Mira** | Radiotelegrafiste | Storen (2×): 25 seconden geen radio, dus geen paraatheid na een gevonden lichaam, geen radiocontrole en alarm blijft lokaal. Valse order (3×): stuur een bewaker naar een plek waar hij even post. |
| **Ruben** | Chauffeur | Rijden: stap in een vijandelijke vrachtwagen (`PROPS.trucks`) en rijd waar je wilt; bewakers kijken niet naar hun eigen wagen. Tot vier anderen verstoppen zich in de laadbak. Motor starten: 25 s lawaai als dekking, maar een bewaker komt kijken. |
| **Sanne** | Marinier | Zwemmen (alleen van dichtbij te zien, geen voetstappen), duiken (10 s onzichtbaar), rubberboot besturen (`PROPS.boats`, drie passagiers). Mes: op het land een worsteling, vanuit het water trekt ze een bewaker onder water, zonder lichaam. |
| **Daan** | Monteur | Licht uit: saboteer een lamp, het zoeklicht van een toren of een aggregaat (dan gaan alle lampen op dat net uit). Een bewaker in de buurt komt kijken. Struikeldraad (3×): een bewaker die erover loopt, valt stil uit. |

Elke missie kiest zijn eigen team. In de briefing staat wie er meegaat en wat ze kunnen.

## Spelregels in het kort

- **Kijkkegels:** in het nabije deel word je altijd gezien, in het verre deel alleen als je rechtop staat of onder een lamp.
- **Zoeklicht:** de wachttoren ziet je in de lichtbundel, behalve gebukt in een bosje.
- **Geluid:** een kring laat zien hoe ver een geluid draagt. Rechtop lopen op grind, weg of hout hoor je verder dan op gras. Een bewaker die iets hoorde, krijgt een oor-icoon.
- **Dekking:** gebukt in bosjes, hoog gras of riet ben je verborgen (behalve van heel dichtbij). Langs al het water groeit automatisch een rietkraag; met `GRASS:[[x,y,r],...]` leg je extra plukken hoog gras.
- **Sluiproutes:** elke missie is nagemeten op een route waarlangs je gebukt ongezien bij elk doel en bij het ophaalpunt komt. Je moet soms wel op je moment wachten, maar je hoeft niemand dood te maken. Er staan geen wachtposten meer pal op een doel.
- **Verkleden** (alleen Noor en Mira): uniform van een uitgeschakelde bewaker of van een kledingrek (`PROPS.racks`, 2 uniformen per rek) aantrekken duurt 2 s. Rechtop en rustig lopend negeren bewakers je; binnen 1,7 tegel groeit langzaam argwaan. Bukken, rennen, slepen en taken (behalve de verrekijker) vallen op, honden laten zich niet foppen, en wie ontdekt wordt verliest de vermomming. Met een rek kun je vermomd spelen zonder iemand uit te schakelen.
- **Brandstofvaten:** de rode vaten ontploffen (1,9 tegel) als je erop schiet of als er een explosie in de buurt is, en nemen andere vaten en doelen mee.
- **Sterren:** per missie maximaal drie: gehaald, nooit ontdekt en niemand uitgeschakeld. Alle drie geeft de titel *Spook*. Het alarm na het opblazen van een doel telt niet als ontdekt. De beste score per missie staat in het menu (opgeslagen in de browser).
- **Rennen:** dubbel tikken op dezelfde plek. Snel, maar overal goed te horen.
- **Lawaai als dekking:** rond aggregaten en bronnen in `NOISE` (motor, molen, gemaal) hoort niemand je voetstappen.
- **Bewakers horen:** stappen en gefluit van bewakers in de buurt klinken links of rechts; in Veteraan en Elite zie je een oor-kringetje waar je een onzichtbare bewaker hoort.
- **Waakhonden** (zware missies): ruiken je van dichtbij, ook gebukt in een bosje, horen twee keer zo ver, blaffen bewakers erbij en bijten. Ze staan niet op de radio.
- **Lichamen:** sleep ze weg en verstop ze in een bosje, in het donker of in de rivier.
- **Radio:** standaard elke 45 seconden roept het hoofdkwartier de posten op. Wie niet antwoordt, krijgt bezoek.
- **Schuilplaats:** het startpunt ligt onder een camouflagenet. Daaronder ziet en hoort niemand je, en ook lichamen blijven er onzichtbaar. Geen enkele patrouille loopt erdoorheen.
- **Pistool:** in elke missie gaat iemand mee met een pistool (Bram).
- **Missie mislukt** zodra één teamlid sneuvelt.

## Starten

```bash
npm install
npm run dev       # dev-server met hot reload
npm run build     # productiebuild in dist/
npm run preview   # build lokaal bekijken
```

Er is geen framework en er zijn geen runtime-dependencies, alleen Vite als dev-tool. De bron bestaat uit gewone ES-modules, dus `python3 -m http.server` in de projectmap werkt ook.

## Online zetten

Elke push naar `main` bouwt het spel en zet het op [GitHub Pages](https://gijsvdhoven.github.io/operations/) via `.github/workflows/deploy.yml`. Je kunt de workflow ook handmatig starten onder **Actions → Deploy naar GitHub Pages → Run workflow**. Dankzij `base: './'` in `vite.config.js` werken de paden ook in de submap `/operations/`.

## Structuur

```
index.html              markup, briefing en overlays
src/style.css
src/main.js             opstart, init en game loop
src/state.js            gedeelde, veranderlijke spelstatus (S)
src/core.js             constanten, wiskunde, ruis, tegeltypes
src/engine/
  path.js               A*-padvinding, bewegen, zichtlijnen
  vision.js             kijkkegels, licht, voetstapgeluid
  squad.js              teamleden: vaardigheden, schieten, slepen, bommen
  guards.js             bewaker-AI: patrouille, argwaan, alarm, radio
  effects.js            explosies
  update.js             spelstap per frame, einde missie
  mapkit.js             hulpjes voor kaartbouw (rechthoeken, splines)
  specialists.js        vaardigheden van Noor, Mira en Daan, lampen als speltoestand, struikeldraden
  vehicles.js           vrachtwagens en rubberboten: instappen, rijden en varen, motorlawaai
  disguise.js           verkleden: kledingrekken, uniform aan- en uittrekken, wanneer bewakers je doorhebben
  sound.js              geluidskringen, lawaai als dekking, bewakers horen (stereo), waakhonden
src/render/
  terrain.js            eenmalige terreingeneratie (ruis, rivier, wegen)
  objects.js            statische objecten: bomen, gebouwen, bruggen, hek
  objects2.js           spoor-, vliegveld- en treinobjecten: landhoofd, jager, locomotief, wagon, aggregaat, stalen brug
  scene.js              per-frame tekenen: soldaten, schemering, licht, HUD
  camera.js             camera, zoom, schermformaat
src/ui.js · input.js · audio.js
src/progress.js         gehaalde missies (localStorage)
src/icons.js            eigen iconenset (SVG-paden, ook op de canvas)
src/engine/objectives.js  doelen: vernietigen, ophalen, bevrijden, ophaalpunt
src/engine/sight.js     moeilijkheidsmodi, zicht van het team, verkende gebieden, merktekens
src/missions/
  index.js              lijst met missies in speelvolgorde
  team.js               alle specialisten; een missie kiest wie meegaat
  zwarte-rivier.js      missie 1
  stille-haven.js       missie 2
  witte-molen.js        missie 3
  spoorbrug.js          missie 4
  stoorzender.js        missie 5
  lichtval.js           missie 6
  laatste-trein.js      missie 7
  dubbele-dijk.js … zwaar-water.js   zware missies 8 t/m 12
```

### Principes

- **Alle veranderlijke status zit in `S`** (`src/state.js`): kaart, bewakers, team, camera-instellingen, timers. Modules importeren functies van elkaar, maar delen data alleen via `S`.
- **De engine kent de missie alleen via `S.M`.** Een missiebestand exporteert één `MISSION`-object met o.a. `buildMap()`, `COMMANDO_DEFS`, `LAMPS`, `BUILDINGS`, `PROPS`, `RIV` en `START_CAM`. `buildMap()` vult `S.map`, `S.GD` (bewakers) en `S.LAY` (bruggen, wegen, steiger).
- **De kaart is een tegelraster** (standaard 48×32, zware missies 68×46; tegels van 32 px). `setMapSize()` in `core.js` zet de grootte per missie; grote kaarten krijgen een lagere overbemonstering om geheugen te sparen. Tegeltypes en of ze beloopbaar en doorzichtig zijn staan in `TP` in `core.js`. De weergave is los van het raster: terrein, rivier en wegen worden vloeiend getekend uit ruis en splines.

## Een nieuwe missie maken

Een missie is één bestand in `src/missions/` dat een `MISSION`-object exporteert. Zet het daarna in `src/missions/index.js`.

| Veld | Wat |
| --- | --- |
| `id`, `name`, `time`, `sub`, `BRIEF` | naam, tijdstip, korte omschrijving en briefing (HTML) |
| `W`, `H`, `hard` | kaartgrootte in tegels (standaard 48×32) en of de missie onder *Zware missies* valt |
| `COMMANDO_DEFS` | `team(starts, aanpassingen, ids)`: startposities, eventuele aanpassingen (`{jens:{bombs:3}}`) en wie meegaat (`['noor','bram','jens']`) |
| `buildMap()` | vult `S.map`, `S.tanks` (doelen om op te blazen), `S.GD` (bewakers) en `S.LAY` (bruggen, wegen, steiger, `exfil`-tegels, boot) |
| `WATER` | rivieren (`river`), horizontaal water (`hriver`) en vijvers (`pond`) |
| `BUILDINGS`, `LAMPS`, `PROPS`, `YARDS`, `FIELDS` | gebouwen (daken `tiles`, `wood`, `metal`, `slate`, `arch`, met `turrets` en extra `doors`), lampen (met `grid` hangen ze aan een aggregaat), rekwisieten (trucks, poorten, kranen, boten, `wagons`, `gens`), erven (`kind:'concrete'`, `marks:'runway'`) en akkers |
| `RADIO` | seconden tussen radiocontroles (standaard 45) |
| `NOISE` | lawaaibronnen `{x,y,r}` die voetstappen overstemmen; aggregaten tellen automatisch mee |
| `S.GD` met `dog:true` | een waakhond in plaats van een bewaker (`route` of `p`) |
| `onGroupDone` | functie per doelgroep die draait als de hele groep vernietigd is (bijvoorbeeld de brug laten instorten) |
| `AMBIENT` | duisternis, mist en of er krekels zijn |
| `GUARD_FAR` | standaard kijkbereik van de bewakers; per bewaker kan ook `far` en `fov` |
| `OBJECTIVES` | doelen van het type `destroy` (groep in `S.tanks`, soorten `tank`, `mast`, `pier`, `plane`, `loco`; klaar als de hele groep weg is), `pickup` (plek + voorwerp) of `rescue` (plek + nieuw teamlid) |
| `EXFIL` | tekst en icoon voor het ophaalpunt en de eindtekst |

`src/engine/mapkit.js` heeft hulpjes voor het meeste werk: `vegetate`, `paintWater`, `placeBridge` (met `style:'steel'` voor een spoorbrug), `placeVBridge` (brug over horizontaal water), `layRoads` (`road`, `path` of `rail`), `fenceRect`, `hedge` en `clearGuardPaths`.

## Bediening

- Tik op een teamlid of zijn kaartje om te selecteren, tik op de kaart om te lopen. Slepen = scrollen, knijpen = zoomen.
- Toetsenbord: `1`–`7` kiezen, `C` bukken, `Q`/`W` vaardigheden, `E` slepen, `S` stop, spatie pauze, pijltjes scrollen.
