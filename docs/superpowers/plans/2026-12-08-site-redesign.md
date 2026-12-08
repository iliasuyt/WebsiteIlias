# Site-redesign: uitvoeringsplan

> **Voor uitvoerders:** gebruik superpowers:executing-plans (inline in deze sessie, zoals Ilias' globale CLAUDE.md vraagt). Stappen gebruiken checkboxen (`- [ ]`).

**Doel:** de 7 pagina's van iliasuyttenbroeck.com herbouwen in de goedgekeurde cinematische stijl, binnen het prestatiebudget.

**Architectuur:** zuiver statisch HTML/CSS/vanilla JS (ES-modules), geen buildstap. Eén gedeeld `styles/style.css`, kleine JS-modules per verantwoordelijkheid, WebGL-hero als eigen shader, native view transitions. Elke animatie is progressive enhancement: zonder JS, WebGL of beweging blijft de site volledig leesbaar.

**Tech Stack:** HTML5, CSS (custom properties, `@view-transition`), vanilla JS, WebGL1, Node (enkel voor `tools/check-site.mjs`, geen dependencies). Lenis (MIT) optioneel in Task 8.

**Spec:** `docs/superpowers/specs/2026-12-08-site-redesign-design.md` (referentie-implementatie van de hero: `spike/hero.html`)

## Globale beperkingen
- Alleen gratis tools. Geen frameworks, geen buildstap, geen CDN: libraries lokaal.
- Geen wijzigingen aan Netlify, DNS, Cloudflare of GitHub-instellingen. Claude commit, pusht en deployt nooit zelf.
- Inhoud van de teksten blijft ongewijzigd (tekstronde komt apart, na deze stijlronde).
- Nederlands (`lang="nl"`), licht én donker thema (systeeminstelling + handmatige schakelaar).
- Budget: mobiel laden < 2,5 s, Lighthouse mobiel >= 90, JS totaal < 100 KB gzip, elk logo <= 100 KB, enkel `transform`/`opacity` animeren.
- `prefers-reduced-motion`, geen WebGL en trage gsm: statische CSS-gloed, geen animatie.
- Contrast WCAG AA, zichtbare focus, volledig bedienbaar met toetsenbord.
- Externe links: `target="_blank" rel="noopener noreferrer"`. Navigatie op alle 7 pagina's identiek, `aria-current="page"` per pagina.
- Niet lezen of tonen: `.env`, `data/`, `LOGIN DATABASE.txt`.

## Review Focus (door de tests gedekt, in de genoemde taak)
1. **JS uit of mislukt:** alle tekst blijft zichtbaar. Verberg content enkel via een klasse die JS zelf zet (`html.js`). (Task 5, 9)
2. **WebGL niet beschikbaar of context verloren:** CSS-gloed blijft, geen foutmelding, geen lege hero. (Task 4)
3. **Heen/terug-knop (bfcache) en `#anker`-links:** geen sectie die verborgen blijft, vaste header bedekt geen kop. (Task 5, 9)
4. **Smal scherm (320 px), liggend scherm, 200% zoom:** geen horizontale scroll, niets afgesneden. (Task 9)
5. **Verminderde beweging aan:** niets beweegt, ook marquee en overgangen niet. (Task 5, 9)

---

### Task 0: Controlescript en nulmeting
**Files:** Create `tools/check-site.mjs` · Create `docs/superpowers/notes/baseline.md`
**Interfaces:** Produces: `node tools/check-site.mjs` → exit 0 en `OK` bij slagen, anders exit 1 met lijst van fouten.
- [ ] **Step 1: schrijf `check-site.mjs`** (zonder dependencies, `fs`, `zlib`) met deze asserties over de 7 root-HTML-bestanden: elk heeft `lang="nl"`, `<title>`, `meta name="description"`, precies één `<h1>`; elke lokale `href`/`src` verwijst naar een bestaand bestand; elke `<img>` heeft `alt`, `width` en `height`; geen `src`/`href` naar een externe host voor `script`/`link rel=stylesheet`; elke afbeelding <= 150 KB en `ius-logo-*` <= 100 KB; som van `scripts/**/*.js` en `vendor/**/*.js` gzip < 100 KB.
- [ ] **Step 2: run** `node tools/check-site.mjs` · Verwacht: FAIL (logo's 441 KB en 1028 KB, afmetingen ontbreken).
- [ ] **Step 3: nulmeting.** Ilias meet `https://iliasuyttenbroeck.com/` op pagespeed.web.dev (Mobiel) en geeft Performance, LCP en TBT door. Noteer ze in `baseline.md`, plus de huidige `check-site`-fouten.
- [ ] **Step 4: Ilias commit** (Claude stelt bericht voor, vraagt toestemming).

### Task 1: Afbeeldingen optimaliseren
**Files:** Modify `img/ius-logo-transparent.png`, `img/ius-logo-white-background.png`, `img/selfieCV.jpeg` · Create WebP-varianten (`.webp`) naast de originelen
**Interfaces:** Produces: `img/<naam>.webp` bestanden, elk <= budget uit Task 0.
- [ ] **Step 1:** kies de methode met Ilias: handmatig via squoosh.app (geen installatie, leermoment) of `npx` met een imagetool (vraagt toestemming, installeert niets in het project). Originelen blijven staan tot alles slaagt.
- [ ] **Step 2:** logo's naar WebP/optimaliseerde PNG <= 100 KB, selfie <= 150 KB, op 2x van de getoonde grootte.
- [ ] **Step 3:** run `node tools/check-site.mjs` · Verwacht: de gewichtsfouten zijn weg.

### Task 2: Ontwerpbasis en thema
**Files:** Modify `styles/style.css` · Create `scripts/theme.js`
**Interfaces:** Produces: CSS-variabelen op `:root` en `[data-theme="light"]` (`--bg --surface --text --muted --accent --line --radius --font-display --font-body`), klassen `.container .section .btn .btn-primary .card .kicker`; `export function initTheme(button: HTMLElement): void` (bewaart keuze in `localStorage`, volgt anders `prefers-color-scheme`).
- [ ] **Step 1:** herschrijf `style.css` rond tokens: donker standaard, licht via `@media (prefers-color-scheme: light)` én `[data-theme]`. Fluid typografie met `clamp()`, systeemlettertypes (geen webfont-download). Breekpunten 920 px en 640 px blijven.
- [ ] **Step 2:** implementeer `initTheme`. Verwacht gedrag: klik wisselt thema en bewaart; zonder keuze volgt het systeem.
- [ ] **Step 3:** controleer met Playwright (`browser_snapshot`, screenshots 375/768/1280 px, donker en licht) op `index.html`. Verwacht: leesbaar, geen overflow.

### Task 3: Gedeelde header en footer
**Files:** Create `scripts/shell.js` · Modify alle 7 `*.html`
**Interfaces:** Produces: `export function mountShell(current: string): void` (zet header met 7 links, themaknop, `aria-current` en footer in `<header id="site-header">` en `<footer id="site-footer">`); elk HTML-bestand bevat die twee elementen met vaste hoogte (geen verspringen) en een `<noscript>`-linklijst.
- [ ] **Step 1:** voeg aan `check-site.mjs` toe: elke pagina bevat `id="site-header"`, `id="site-footer"`, `scripts/shell.js`, en `shell.js` bevat alle 7 bestaande hrefs. Run: FAIL.
- [ ] **Step 2:** implementeer `mountShell`; pas de 7 pagina's aan (verwijder de gekopieerde navigatie, voeg `<script type="module">` toe).
- [ ] **Step 3:** run `node tools/check-site.mjs` · Verwacht: OK. Controleer in Playwright dat de navigatie op elke pagina klopt en dat de link van de huidige pagina `aria-current="page"` heeft.

### Task 4: WebGL-hero
**Files:** Create `scripts/hero-gl.js` · Modify `styles/style.css` (`.hero`, `.hero-fallback`, `#gl`)
**Interfaces:** Produces: `export function initHeroGlow(canvas: HTMLCanvasElement, opts?: { scale?: number }): () => void` (retourneert een `destroy`-functie); doet niets bij `prefers-reduced-motion` of ontbrekende WebGL; luistert naar `webglcontextlost` en laat dan de CSS-gloed staan.
- [ ] **Step 1:** verplaats de shader en lus uit `spike/hero.html` naar de module (schaal 0,5, auto-terugschalen bij `dt > 34`, pauze buiten beeld en bij verborgen tab).
- [ ] **Step 2:** verifieer in Playwright: canvas krijgt klasse `on`; met geëmuleerde `reduced-motion` blijft het canvas verborgen en de CSS-gloed zichtbaar; met `getContext` overschreven naar `null` geen fout in de console.
- [ ] **Step 3:** Ilias meet fps op gsm met `?debug` (behouden uit spike).

### Task 5: Bewegings-modules
**Files:** Create `scripts/motion.js` · Modify `styles/style.css`
**Interfaces:** Produces: `initReveal(root?: ParentNode)` (woord-reveal voor `[data-split]`, fade voor `.fade`, via één `IntersectionObserver`); `initProgress(bar: HTMLElement)`; `initTilt(root?)` en `initMagnetic(root?)` (alleen bij `(hover:hover) and (pointer:fine)` en zonder reduced-motion). Marquee is pure CSS. `document.documentElement.classList.add('js')` gebeurt in `motion.js`; verborgen beginstaten gelden alleen onder `html.js`.
- [ ] **Step 1:** port de gedragingen uit de spike; verplaats `html.js`-gating naar CSS.
- [ ] **Step 2:** Playwright-checks: zonder JS (script geblokkeerd) is alle tekst zichtbaar; met reduced-motion zijn `.fade` en `[data-split]` meteen zichtbaar en staat de marquee stil; na `pageshow` met `persisted=true` blijven eerder getoonde secties zichtbaar.

### Task 6: Homepage
**Files:** Modify `index.html`, `styles/style.css`
**Interfaces:** Consumes: Task 2 tot 5. Produces: homepage met hero (bestaande h1 en lead blijven), vaardighedenmarquee, bestaande kaartsecties en IUS-paneel, themaknop.
- [ ] **Step 1:** herstructureer de bestaande markup met de nieuwe klassen; behoud alle teksten letterlijk.
- [ ] **Step 2:** `node tools/check-site.mjs` OK; Playwright screenshots (mobiel/desktop, donker/licht); Ilias beoordeelt op gsm en meet Lighthouse mobiel (budget: >= 90).

### Task 7: Overige zes pagina's
**Files:** Modify `opleiding.html`, `stage.html`, `ervaring.html`, `ius.html`, `vaardigheden.html`, `contact.html`
**Interfaces:** Consumes: Task 2 tot 5 (geen nieuwe API).
- [ ] **Step 1 per pagina:** pas de markup aan naar de nieuwe klassen, teksten ongewijzigd, `h1` behouden, sectiekoppen met `[data-split]` waar het past, `mailto:` en `tel:` links ongewijzigd.
- [ ] **Step 2 per pagina:** `node tools/check-site.mjs` OK en Playwright-screenshot op 375 en 1280 px.

### Task 8: Pagina-overgangen en (optioneel) vloeiend scrollen
**Files:** Modify `styles/style.css` · Create `scripts/smooth-scroll.js` en `vendor/lenis.min.js` enkel als Ilias de download goedkeurt
**Interfaces:** Produces: CSS `@view-transition { navigation: auto; }` met korte, eenvoudige overgang; `export function initSmoothScroll(): void` (alleen desktop, niet bij reduced-motion).
- [ ] **Step 1:** voeg de overgang toe. Verwacht: Chrome/Edge animeren, browsers zonder ondersteuning navigeren normaal.
- [ ] **Step 2 (poort):** vraag Ilias toestemming om Lenis te downloaden. Voeg het enkel toe als Lighthouse mobiel en fps niet verslechteren en het `check-site`-JS-budget gehaald blijft. Anders: weglaten en dat in het ontwerp noteren.

### Task 9: Kwaliteitscontrole
**Files:** Create `docs/superpowers/notes/qa.md`
- [ ] **Step 1:** Playwright-matrix op alle 7 pagina's: 320, 375, 768, 1280 px; donker en licht; reduced-motion aan; WebGL uit; JS geblokkeerd. Verwacht: geen console-fouten, geen horizontale scroll (`document.documentElement.scrollWidth <= innerWidth`), ankerlinks tonen de kop onder de vaste header.
- [ ] **Step 2:** toetsenbordtest: Tab bereikt alle links, themaknop en knoppen met zichtbare focus.
- [ ] **Step 3:** Ilias meet Lighthouse mobiel op `index.html` en een andere pagina; noteer in `qa.md` naast de nulmeting.
- [ ] **Step 4:** Ilias draait `/code-review` op de branch (Claude start dit niet zelf). `/security-review` is hier niet nodig (statische site, geen invoer of geheimen).

### Task 10: Opruimen en overdracht
**Files:** Delete `spike/` (met toestemming) · Review `docs/`, `tools/`
- [ ] **Step 1:** verwijder `spike/hero.html` na akkoord van Ilias.
- [ ] **Step 2:** Netlify publiceert mogelijk de hele map. Bespreek met Ilias of `docs/` en `tools/` publiek mogen staan (inhoud is niet gevoelig). Wijzig geen Netlify-instellingen.
- [ ] **Step 3:** Ilias commit, pusht en controleert de deploy zelf. Daarna start de aparte tekstronde.
