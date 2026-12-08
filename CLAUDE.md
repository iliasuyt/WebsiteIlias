# Persoonlijke website Ilias Uyttenbroeck

Statische portfolio-/cv-site (HTML, CSS, vanilla JS), live op https://iliasuyttenbroeck.com
NIET verwarren met de IUS-bedrijfssite (iusoftware.com): ander project, andere repo.
Geen build, geen npm, geen CDN: alles wat de site nodig heeft staat in deze map.

## Structuur
- Pagina's in de root: index, opleiding, stage, ervaring, ius, vaardigheden, contact (.html)
- styles/style.css: één gedeeld stylesheet. Donker thema is de basis; licht thema via
  [data-theme="light"] en @media (prefers-color-scheme: light). Alle beweging staat onder
  @media (prefers-reduced-motion: no-preference).
- scripts/shell.js: klassiek script dat de gedeelde header, voortgangsbalk en footer in
  <header id="site-header"> en <footer id="site-footer"> zet. Bevat de lijst van alle pagina's.
- scripts/app.js (module) laadt theme.js (thema-schakelaar) en motion.js (reveal, voortgangsbalk,
  tilt, magnetische knoppen). scripts/hero-gl.js (WebGL-gloed) wordt enkel op de homepage geladen.
- scripts/main.js: vult data-age en data-year in.
- img/: geoptimaliseerde afbeeldingen (selfie-800.jpg, ius-logo-420.png, ius-logo-800.png, favicon.svg).
- tools/check-site.mjs: controlescript. docs/superpowers/: ontwerp en plan van de redesign.

## Conventies
- Taal: Nederlands (Vlaams), lang="nl". Alt-teksten ook in het Nederlands.
- Nieuwe pagina toevoegen: voeg ze toe aan PAGES in scripts/shell.js, geef <html> een
  data-page="naam.html", gebruik <main id="inhoud"> en kopieer de head/scripts van een bestaande pagina.
- De navigatie wordt NIET per pagina gekopieerd: wijzig ze enkel in scripts/shell.js.
- Content-blokken (.card, .timeline-item, .feature-panel, ...) en koppen (h1/h2 in main) krijgen
  hun animatie automatisch via motion.js. Voeg dus geen eigen reveal-klassen toe.
- Verberg nooit inhoud zonder vangnet: zonder JS, zonder WebGL en bij verminderde beweging moet
  alles zichtbaar en leesbaar blijven.
- Animeer enkel transform/opacity (translate, rotate, scale). Houd het JS-budget onder 100 KB gzip.
- Afbeeldingen: altijd width en height instellen; logo's <= 100 KB, andere <= 150 KB.
- Externe links: target="_blank" rel="noopener noreferrer".
- Kleuren via CSS-variabelen in :root, nooit hard-coded.
- Inhoudelijke teksten niet stilzwijgend wijzigen: eerst voorstellen en laten goedkeuren.

## Controle vóór oplevering
- `node tools/check-site.mjs` moet "OK" geven (links, afbeeldingsgewicht, JS-budget, geen CDN,
  shell op alle pagina's, tekst tegenover de basisbranch). Met `BASELINE_REF=<branch>` een andere basis kiezen.
- `node --check scripts/<bestand>.js` voor gewijzigde scripts.
- Lokaal bekijken via Live Server (poort 5501): desktop, gsm (smal venster), donker én licht,
  en met verminderde beweging. Prestatie: Lighthouse (Mobiel) in Chrome DevTools, doel >= 90.

## Veiligheid (website staat publiek online)
- Nooit zelf git add/commit/push, deployen of DNS/Netlify/Cloudflare aanpassen.
- Geen geheimen of persoonlijke gegevens (adres) in de repo. Telefoon en e-mail staan bewust op contact.html.
- Persoonlijke site is geen IUS-site: IUS-teksten blijven professioneel en zakelijk.
