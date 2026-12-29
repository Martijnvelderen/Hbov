# Projectafspraken

Leerspel voor de hbo-v (Avans Breda, start september 2027). De gebruiker is geen programmeur: leg keuzes uit in gewone taal, in het Nederlands.

## Werkwijze
- Lees eerst `CURRICULUM.md` en `VOORTGANG.md`. Werk in fases en per thema. Stop na elk onderdeel, vertel hoe het uit te proberen is en wacht op akkoord.
- Werk `VOORTGANG.md` en `CURRICULUM.md` bij na elke fase.
- Klaar is pas klaar als: `npm run build` slaagt, de app in een browser is doorlopen op 375 pixels breed en offline, voortgang bewaard blijft, en niets een lege knop is. Wat er nog niet is, heet "Komt later".

## Opdrachten
- `npm run dev`: app starten tijdens het bouwen
- `npm test`: alle tests. `npm run controle`: alleen de lesstof
- `npm run build`: typecontrole, tests en bouw. Foute lesstof houdt de bouw tegen.
- `npm run build:voorproef`: de hele app in één html-bestand

## Waar staat wat
- `inhoud/`: alle lesstof, los van de code. Het formaat staat in `src/inhoud/schema.ts`.
- `inhoud/app.json`: naam van de app, op één plek. `inhoud/avans-route.json`: jaren en modules.
- `src/rekenen/`: `breuk.ts` (exact rekenen), `formules.ts`, `sommen.ts` (maakt sommen), `som.ts` (herkent fouten)
- `src/opslag/`: `model.ts` (berekeningen op voortgang), `winkel.ts` (IndexedDB en back-up)
- `src/spellen/`, `src/schermen/`, `src/ui/`

## Regels voor de inhoud
- Verzin geen medische feiten, waarden, doseringen of bronnen. Niet te controleren? Weglaten en in `TE-CONTROLEREN.md` zetten.
- Elk item met medische inhoud heeft `bron`, `controledatum` en `status`. Zet zelf altijd `concept`. Alleen een mens maakt daar `gecontroleerd` van.
- Voorkeursbronnen: V&VN, RIVM, Thuisarts, NHG, Farmacotherapeutisch Kompas, wetten.overheid.nl. NHG-richtlijnen weigert automatische bezoekers: niet omzeilen.
- Eigen woorden. Niets overnemen uit lesboeken, toetsen, Avans-materiaal of NANDA-I, NIC en NOC. Geen echte patiëntgegevens.
- Normaalwaarden: vermeld de leeftijd en dat protocollen verschillen.
- Een nieuwere OER of studiegids van de gebruiker gaat altijd voor.

## Regels voor het rekenen
- Reken met `Breuk`, nooit met gewone kommagetallen. Rond pas aan het eind af en vermeld bij elke som hoe.
- Toon een komma. Accepteer komma en punt. `1.000` is dubbelzinnig: vraag na, gok niet.
- "microgram" voluit. Fictieve middelen ("middel A"). Geen tijdsdruk, behalve in de Proeftoets.
- Een som-id (`som:onderdeel:soort:zaad`) moet altijd dezelfde som geven. Verander je een bestaande generator, dan veranderen ook opgeslagen fouten.
- De 9 vaste sommen in `tests/rekenen.test.ts` moeten altijd slagen.

## Regels voor de app
- Geen server, account, tracking of AI-dienst. Alles offline, ook lettertypen.
- Nooit alleen kleur als signaal. Knoppen minstens 44 pixels hoog. Licht en donker. Animaties en geluid kunnen uit.
- Fouten kosten niets. Een gemiste dag zet de reeks nooit terug.
- Verander je het opslagformaat, zorg dan dat oude voortgang en back-ups blijven werken.
- Updates lopen via `src/update.ts` en `public/sw-hulp.js` (vervangt een geopende oude versie): bij openen en hervatten kijkt de app naar een nieuwe versie, en nooit tijdens een spel wordt er herladen. `skipWaiting` en `clientsClaim` in `vite.config.ts` zijn daarvoor nodig.
