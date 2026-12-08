# Redesign persoonlijke website: ontwerp

Datum: 2026-12-08 · Branch: `feature/site-redesign` · Status: goedgekeurd door Ilias (2026-12-08)

## Resultaat proefstuk (spike)
`spike/hero.html` (wegwerp, 15 KB, geen bibliotheken) bevat de WebGL-hero, grote typografie,
woord-reveal, kaart-tilt, magnetische knoppen, lopende band en voortgangsbalk.
- Door Ilias bekeken op laptop en gsm: fps goed op beide (exacte getallen niet genoteerd).
- Stijl bevestigd als de gewenste richting.
- Teksten in het proefstuk zijn voorbeeldtekst; in de echte site blijft de bestaande inhoud.
- Door Claude gecontroleerd: JS-syntax, geen consolefouten, WebGL actief. Niet gecontroleerd door
  Claude: prestatie op gsm, muiseffecten, gedrag bij verminderde beweging.
- Besluit: eerst de stijl bouwen met de huidige teksten; daarna een aparte tekstronde,
  met akkoord van Ilias op elke wijziging en zonder onbewezen beweringen.

## Intentie
De site moet zelf bewijzen wat Ilias kan bouwen. Gewenste reactie van een bezoeker
(recruiter, werkgever, IUS-klant) na 30 seconden: "amai, wat een coole, mooie, nette
website; de eigenaar heeft kennis nodig om dit te bouwen."
Kernprincipe: weinig effecten, perfect uitgevoerd, wint van veel effecten die half werken.

## Doelen
- Alle 7 pagina's (index, opleiding, stage, ervaring, ius, vaardigheden, contact) in één stijl.
- Stijl: donker, cinematisch en premium (inspiratie Lusion) met grote typografie,
  vloeiend scrollen en pagina-overgangen (inspiratie Dennis Snellenberg).
- Vlot en snel op gsm en laptop.
- Uitsluitend gratis tools en bibliotheken.

## Geen doelen
- Geen framework, geen buildstap, geen npm-pipeline.
- Geen wijziging aan hosting, DNS, Netlify of Cloudflare.
- Geen herschreven inhoud: teksten blijven, we restylen.
- Geen templates of betalende assets.

## Anti-doelen (mislukt, ook als het technisch werkt)
- Trage of haperende site, vooral op mobiel.
- Kapot licht thema of onbruikbaar met toetsenbord/verminderde beweging.
- Een uitstraling die op een standaardtemplate lijkt.

## Aanpak (gekozen: A)
Zuiver statisch HTML/CSS/JS, zoals nu. Overwogen en afgewezen:
B (Vite-bouwstap: wijzigt Netlify-deploy, extra risico) en C (framework: bijna herbouw,
zwaarder). A raakt productie niet aan, is het lichtst en toont de basisvaardigheden.

Onderdelen:
- GSAP + ScrollTrigger (gratis sinds 2025; licentie later nog eens nalezen).
- Lenis voor vloeiend scrollen (MIT). Alleen desktop en enkel als de meting dat toelaat.
- Eigen WebGL fragment shader voor de hero (geen OGL: licentie onduidelijk).
- Native cross-document view transitions als verbetering. Firefox-ondersteuning onzeker,
  zonder ondersteuning navigeert de site gewoon normaal.
- Bibliotheken lokaal opgeslagen (geen CDN). Downloaden vraagt aparte toestemming.

## Features (gekozen door Ilias)
1. Levende gloed als hero-achtergrond (WebGL, met CSS-fallback)
2. Tekst die per woord verschijnt bij scrollen
3. Pagina-overgangen
4. Kaarten die licht meebewegen met de muis (desktop)
5. Magnetische knoppen
6. Lopende band met vaardigheden
7. Voortgangsbalk bovenaan
8. Handmatige licht/donker-schakelaar (naast de systeeminstelling)

Geschrapt door Ilias: oplopende tellers, eigen cursor.

## Prestatiebudget (vaste regel)
- Mobiel laden < 2,5 s op gemiddelde verbinding; vloeiend zonder haperen.
- Enkel `transform` en `opacity` animeren.
- JS totaal < ~100 KB gzip. Logo's van ~1,4 MB samen naar elk ~100 KB.
- Mobiel Lighthouse-prestatie >= 90, gemeten met DevTools of PageSpeed Insights (gratis).
- WebGL pauzeert buiten beeld, begrensde pixeldichtheid. Geen WebGL, trage gsm of
  `prefers-reduced-motion`: statische CSS-gloed zonder animatie.

## Beslissingen van de bouwer (Claude), te corrigeren door Ilias
- Teksten blijven inhoudelijk ongewijzigd.
- Licht en donker thema blijven bestaan.
- Gedeelde navigatie via één klein script, met vaste plaats in de HTML tegen verspringen.
- Tekst en contrast voldoen aan WCAG AA; zichtbare focus; werkt met toetsenbord.

## Aan de bouwer overgelaten
Exacte kleuren, lettertypes, animatietiming en lay-out per pagina, binnen het budget.

## Fasen
0. Nulmeting prestatie op de huidige site · 1. Afbeeldingen optimaliseren ·
2. Ontwerpbasis (kleuren, typografie, lay-out) · 3. Homepage · 4. Overige pagina's ·
5. Interacties en overgangen · 6. Testen (Playwright) en reviews (/code-review, /security-review) ·
7. Ilias commit, pusht en deployt zelf.

## Nog te verifiëren
Actuele GSAP-licentievoorwaarden, gzip-grootte van Lenis en GSAP, Firefox-ondersteuning
van view transitions, en of Netlify automatisch deployt vanaf `main`.
