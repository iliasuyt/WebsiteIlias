# QA-verslag redesign (2026-12-08)

Basis: ontwerp `docs/superpowers/specs/2026-12-08-site-redesign-design.md`, plan `docs/superpowers/plans/2026-12-08-site-redesign.md`.

## Bewezen met een uitgevoerde run
| Controle | Resultaat |
|---|---|
| `node tools/check-site.mjs` | OK: lang/title/description/h1, lokale links, alt+width/height, geen CDN, afbeeldingsbudget, JS-budget, shell op 7 pagina's |
| Tekst in `<main>` tegenover `main` | Gelijk op alle 7 pagina's |
| JS totaal (gzip) | 5,8 KB (budget 100 KB) |
| Afbeeldingen | selfie-800.jpg 107,9 KB; ius-logo-800.png 84,1 KB; ius-logo-420.png 28,6 KB |
| Mobiel 375 px, 7 pagina's | Geen horizontale scroll, geen blijvend verborgen blokken, juiste `aria-current` |
| 320 px (index, ius, ervaring, vaardigheden, contact) | Geen horizontale scroll |
| Verminderde beweging | Niets beweegt, alles zichtbaar, canvas verborgen, marquee stil |
| Zonder JavaScript | Alles leesbaar, `<noscript>`-navigatie met 7 links |
| Zonder WebGL | Geen fouten, CSS-gloed blijft |
| Thema-schakelaar | Werkt, keuze blijft na herladen |
| Toetsenbord | Logische tabvolgorde, zichtbare focus (3 px) |
| Ankerlink `#waarom` | Landt op 88 px, onder de sticky header |
| Terug-knop | Alle blokken in beeld zichtbaar |
| Console | Geen fouten (favicon toegevoegd) |

## Niet gecontroleerd
- fps en laadtijd op een echte gsm; Lighthouse-score (budget mobiel >= 90): door Ilias te meten.
- Firefox en Safari; pagina-overgangen visueel.
- Tilt en magnetische knoppen met een echte muis.
- Opleiding, stage en 320 px op die twee pagina's: enkel structureel, niet visueel.
- Contrast WCAG AA is niet met een tool gemeten.
- Geen onafhankelijke code-review uitgevoerd (`/code-review` is aan Ilias).

## Nulmeting
Niet ontvangen van Ilias (PageSpeed op de live site). Vergelijk later met de score na deploy.

## Aanvulling 2026-12-08 (IUS-rondes en homepage-scroll)
Getest met Playwright: echt muiswiel (4 hoofdstukken doorlopen), licht thema (screenshot), verminderde beweging, telefoon-emulatie 390 px met aanraking: geen overflow, geen verborgen blokken.

Lighthouse 13.7.0 op de lokale homepage (zonder compressie, headless Chrome, simulatie):
| | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Mobiel | 97 | 100 | 100 | 100 | 2,0 s | 90 ms | 0 |
| Desktop | 98 | 100 | 100 | 100 | 0,3 s | 130 ms | 0 |
Enkel de homepage gemeten (zwaarste pagina). Online kan het verschillen. Nog niet getest: echte gsm, Firefox, Safari.

## Aanvulling: traag aanvoelende paginawissel (2026-12-08)
Oorzaak (uit de code): cross-document view transition (0,2 s uit + 0,3 s in) plus koppen (0,9 s) en blokken (0,8 s) die vanuit onzichtbaar binnenkomen, ook als ze al in beeld stonden.
Oplossing: view transition verwijderd; op alle pagina's behalve de homepage is wat bij het laden in beeld staat meteen zichtbaar (geen animatie); op de homepage komt het in 0,35 s binnen; scroll-reveal lager op de pagina blijft.
Bewijs: op 6 pagina's is direct na het uitvoeren van het script 0 van de zichtbare elementen nog doorzichtig; scroll-reveal getest met muiswiel.
Beperking: laadtijd in beeldtijd is niet betrouwbaar meetbaar in de headless testbrowser (die levert na het laden ~1 s geen frames); de ervaring in een echte browser moet Ilias bevestigen. De pagina-overgang (view transition) is bewust geschrapt; het ontwerp noemde die als optionele verbetering.
