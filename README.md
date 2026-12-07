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
| **Bram** | Soldaat | Mes (stil, alleen van achteren), pistool met demper. Sleept lichamen het snelst. |
| **Lotte** | Sluipschutter | Geweer met groot bereik en trefkans, steen gooien om bewakers af te leiden. |
| **Jens** | Genist | Tijdbommen, hek doorknippen. |

## Spelregels in het kort

- **Kijkkegels:** in het nabije deel word je altijd gezien, in het verre deel alleen als je rechtop staat of onder een lamp.
- **Zoeklicht:** de wachttoren ziet je in de lichtbundel, behalve gebukt in een bosje.
- **Geluid:** rechtop lopen op grind, weg of hout hoor je verder dan op gras.
- **Lichamen:** sleep ze weg en verstop ze in een bosje, in het donker of in de rivier.
- **Radio:** elke 45 seconden roept het hoofdkwartier de posten op. Wie niet antwoordt, krijgt bezoek.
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
src/render/
  terrain.js            eenmalige terreingeneratie (ruis, rivier, wegen)
  objects.js            statische objecten: bomen, gebouwen, bruggen, hek
  scene.js              per-frame tekenen: soldaten, schemering, licht, HUD
  camera.js             camera, zoom, schermformaat
src/ui.js · input.js · audio.js
src/progress.js         gehaalde missies (localStorage)
src/icons.js            eigen iconenset (SVG-paden, ook op de canvas)
src/engine/objectives.js  doelen: vernietigen, ophalen, bevrijden, ophaalpunt
src/engine/sight.js     moeilijkheidsmodi, zicht van het team, verkende gebieden, merktekens
src/missions/
  index.js              lijst met missies in speelvolgorde
  team.js               het vaste team (Bram, Lotte, Jens)
  zwarte-rivier.js      missie 1
  stille-haven.js       missie 2
  witte-molen.js        missie 3
```

### Principes

- **Alle veranderlijke status zit in `S`** (`src/state.js`): kaart, bewakers, team, camera-instellingen, timers. Modules importeren functies van elkaar, maar delen data alleen via `S`.
- **De engine kent de missie alleen via `S.M`.** Een missiebestand exporteert één `MISSION`-object met o.a. `buildMap()`, `COMMANDO_DEFS`, `LAMPS`, `BUILDINGS`, `PROPS`, `RIV` en `START_CAM`. `buildMap()` vult `S.map`, `S.GD` (bewakers) en `S.LAY` (bruggen, wegen, steiger).
- **De kaart is een tegelraster** (48×32, tegels van 32 px). Tegeltypes en of ze beloopbaar en doorzichtig zijn staan in `TP` in `core.js`. De weergave is los van het raster: terrein, rivier en wegen worden vloeiend getekend uit ruis en splines.

## Een nieuwe missie maken

Een missie is één bestand in `src/missions/` dat een `MISSION`-object exporteert. Zet het daarna in `src/missions/index.js`.

| Veld | Wat |
| --- | --- |
| `id`, `name`, `time`, `sub`, `BRIEF` | naam, tijdstip, korte omschrijving en briefing (HTML) |
| `COMMANDO_DEFS` | `team([[x,y],...])` met de startposities |
| `buildMap()` | vult `S.map`, `S.tanks` (doelen om op te blazen), `S.GD` (bewakers) en `S.LAY` (bruggen, wegen, steiger, `exfil`-tegels, boot) |
| `WATER` | rivieren (`river`), horizontaal water (`hriver`) en vijvers (`pond`) |
| `BUILDINGS`, `LAMPS`, `PROPS`, `YARDS`, `FIELDS` | gebouwen, lampen, rekwisieten (trucks, poorten, kranen, boten), erven en akkers |
| `AMBIENT` | duisternis, mist en of er krekels zijn |
| `GUARD_FAR` | standaard kijkbereik van de bewakers; per bewaker kan ook `far` en `fov` |
| `OBJECTIVES` | doelen van het type `destroy` (groep in `S.tanks`), `pickup` (plek + voorwerp) of `rescue` (plek + nieuw teamlid) |
| `EXFIL` | tekst en icoon voor het ophaalpunt en de eindtekst |

`src/engine/mapkit.js` heeft hulpjes voor het meeste werk: `vegetate`, `paintWater`, `placeBridge`, `layRoads`, `fenceRect`, `hedge` en `clearGuardPaths`.

## Bediening

- Tik op een teamlid of zijn kaartje om te selecteren, tik op de kaart om te lopen. Slepen = scrollen, knijpen = zoomen.
- Toetsenbord: `1`–`4` kiezen, `C` bukken, `Q`/`W` vaardigheden, `E` slepen, `S` stop, spatie pauze, pijltjes scrollen.
