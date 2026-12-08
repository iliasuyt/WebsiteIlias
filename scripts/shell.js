/* Gedeelde header, voortgangsbalk en footer voor alle pagina's.
   Klassiek script (geen module): het draait synchroon tijdens het parsen, dus vóór de eerste
   weergave. Zo verspringt er niets en is er geen "lege header"-flits.
   Gebruik: <header id="site-header"></header><script src="scripts/shell.js"></script>
   en nogmaals na <footer id="site-footer"></footer>. De huidige pagina staat in <html data-page="...">. */
(function () {
  var PAGES = [
    ['index.html', 'Home'],
    ['opleiding.html', 'Opleiding'],
    ['stage.html', 'Stage OHL'],
    ['ervaring.html', 'Ervaring'],
    ['ius.html', 'Mijn onderneming'],
    ['vaardigheden.html', 'Vaardigheden'],
    ['contact.html', 'Contact']
  ];
  var root = document.documentElement;
  var current = root.getAttribute('data-page') || 'index.html';

  var header = document.getElementById('site-header');
  if (header && !header.querySelector('.header-inner')) { // een <noscript>-reservenavigatie wordt hier vervangen
    var theme = root.getAttribute('data-theme') ||
      (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    theme = theme === 'light' ? 'light' : 'dark'; // nooit iets anders in de HTML laten belanden
    var items = PAGES.map(function (p) {
      return '<li><a href="' + p[0] + '"' + (p[0] === current ? ' aria-current="page"' : '') + '>' + p[1] + '</a></li>';
    }).join('');
    header.innerHTML =
      '<div class="container header-inner">' +
        '<a class="logo" href="index.html" aria-label="Ilias Uyttenbroeck, naar de homepage">Ilias<span>.</span></a>' +
        '<nav class="navbar" aria-label="Hoofdnavigatie"><ul>' + items +
          '<li><a class="nav-cta" href="https://iusoftware.com" target="_blank" rel="noopener noreferrer">IUSoftware <span aria-hidden="true">&#8599;</span><span class="sr-only"> (opent in een nieuw tabblad)</span></a></li>' +
          '<li><button class="theme-toggle" id="theme-toggle" type="button" data-state="' + theme + '" aria-label="Wissel tussen donker en licht thema">' +
            '<span class="i-moon" aria-hidden="true">&#9790;</span><span class="i-sun" aria-hidden="true">&#9728;</span></button></li>' +
        '</ul></nav>' +
      '</div>';

    var skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#inhoud';
    skip.textContent = 'Ga naar de inhoud';
    document.body.insertBefore(skip, document.body.firstChild);

    var bar = document.createElement('div');
    bar.className = 'progress';
    bar.id = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(bar, document.body.firstChild);
  }

  var footer = document.getElementById('site-footer');
  if (footer && !footer.firstChild) {
    footer.innerHTML = '<div class="footer"><div class="container">' +
      '<p class="footer-ius"><a href="https://iusoftware.com" target="_blank" rel="noopener noreferrer">IUS &ndash; Ilias Uyttenbroeck Software &middot; iusoftware.com &#8599;<span class="sr-only"> (opent in een nieuw tabblad)</span></a></p>' +
      '&copy; <span data-year></span> Ilias Uyttenbroeck</div></div>';
  }
})();
