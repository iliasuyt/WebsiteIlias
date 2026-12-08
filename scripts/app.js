import { initTheme } from './theme.js';
import { initReveal, initProgress, initTilt, initMagnetic, initHeroParallax, initChapters, initSpotlight } from './motion.js';

initTheme(document.getElementById('theme-toggle'));
initReveal();
initProgress(document.getElementById('progress'));
initTilt();
initMagnetic();
initHeroParallax(document.querySelector('.hero'));
initChapters();
initSpotlight();

// De WebGL-hero bestaat enkel op de homepage: elders wordt die code niet eens geladen.
const glCanvas = document.getElementById('gl');
if (glCanvas) import('./hero-gl.js').then(m => m.initHeroGlow(glCanvas));
