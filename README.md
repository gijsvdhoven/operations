# Operations

Sluiptactiek in de browser, in de geest van de jaren-90-klassiekers. Je stuurt een klein team specialisten ongezien door vijandelijk gebied: kijkkegels ontwijken, bewakers uitschakelen, lichamen verstoppen en het doel saboteren. Werkt met touch (telefoon) en met muis en toetsenbord.

**Spelen:** [gijsvdhoven.github.io/operations](https://gijsvdhoven.github.io/operations/)

## Missies

| Missie | Doel |
| --- | --- |
| **Operatie Zwarte Rivier** | Steek in de schemering de rivier over, blaas het brandstofdepot op en ontsnap met de rubberboot. |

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
src/missions/
  zwarte-rivier.js      missie: kaartopbouw, team, bewakers, lampen, rekwisieten
```

### Principes

- **Alle veranderlijke status zit in `S`** (`src/state.js`): kaart, bewakers, team, camera-instellingen, timers. Modules importeren functies van elkaar, maar delen data alleen via `S`.
- **De engine kent de missie alleen via `S.M`.** Een missiebestand exporteert één `MISSION`-object met o.a. `buildMap()`, `COMMANDO_DEFS`, `LAMPS`, `BUILDINGS`, `PROPS`, `RIV` en `START_CAM`. `buildMap()` vult `S.map`, `S.GD` (bewakers) en `S.LAY` (bruggen, wegen, steiger).
- **De kaart is een tegelraster** (48×32, tegels van 32 px). Tegeltypes en of ze beloopbaar en doorzichtig zijn staan in `TP` in `core.js`. De weergave is los van het raster: terrein, rivier en wegen worden vloeiend getekend uit ruis en splines.

## Een nieuwe missie maken

1. Kopieer `src/missions/zwarte-rivier.js` naar een nieuw bestand.
2. Pas `buildMap()`, de bewakers, lampen en rekwisieten aan.
3. Laat `src/main.js` de nieuwe `MISSION` in `S.M` zetten.

Nog missie-specifiek buiten dat bestand: de briefingtekst in `index.html` en de doelteksten in `main.js` en `engine/effects.js`.

## Bediening

- Tik op een teamlid of zijn kaartje om te selecteren, tik op de kaart om te lopen. Slepen = scrollen, knijpen = zoomen.
- Toetsenbord: `1`–`3` kiezen, `C` bukken, `Q`/`W` vaardigheden, `E` slepen, `S` stop, spatie pauze, pijltjes scrollen.
