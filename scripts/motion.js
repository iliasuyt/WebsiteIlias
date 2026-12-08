/* Bewegingen: reveal, voortgangsbalk, tilt en magnetische knoppen.
   Alles is verbetering: zonder JS of bij verminderde beweging blijft de pagina volledig leesbaar. */
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

const BLOCKS = '.card, .timeline-item, .feature-panel, .stat, .contact-card, .growth-item, .profile-card, .callout';

function splitWords(el) {
  if (el.children.length || el.hasAttribute('data-split-done')) return;
  const text = el.textContent.trim();
  if (!text) return;
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(/\s+/).forEach((word, i) => {
    const outer = document.createElement('span');
    outer.className = 'w';
    outer.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.textContent = word;
    inner.style.setProperty('--i', i);
    outer.appendChild(inner);
    el.appendChild(outer);
    el.appendChild(document.createTextNode(' '));
  });
  el.setAttribute('data-split-done', '');
}

export function initReveal(root = document) {
  const heads = [...root.querySelectorAll('main h1, main h2')];
  const blocks = [...root.querySelectorAll(`main :is(${BLOCKS})`)];

  if (reduced()) {
    heads.forEach(h => h.setAttribute('data-split-done', ''));
    blocks.forEach(b => b.classList.add('is-in'));
    return;
  }

  heads.forEach(splitWords);
  // kleine vertraging per rij, zodat blokken na elkaar verschijnen
  blocks.forEach(b => {
    const siblings = [...b.parentElement.children].filter(c => c.matches(BLOCKS));
    b.style.setProperty('--d', Math.min(siblings.indexOf(b), 5) * 70 + 'ms');
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  // Wat bij het laden al in beeld staat: snel tonen, zodat een nieuwe pagina niet traag aanvoelt.
  const quick = [...heads, ...blocks].filter(el => {
    const r = el.getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  });
  quick.forEach(el => { el.classList.add('quick'); el.classList.add('is-in'); io.unobserve(el); });
  setTimeout(() => quick.forEach(el => el.classList.remove('quick')), 700);

  [...heads, ...blocks].filter(el => !quick.includes(el)).forEach(el => io.observe(el));
}

/* Hero schuift en vervaagt licht bij het wegscrollen: zet enkel --hp (0 tot 1); de CSS doet de rest. */
export function initHeroParallax(hero) {
  if (!hero || reduced()) return;
  let ticking = false;
  const update = () => {
    const p = Math.min(Math.max(scrollY / (hero.offsetHeight || 1), 0), 1);
    hero.style.setProperty('--hp', p.toFixed(3));
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (scrollY > innerHeight * 1.3 || ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
  update();
}

/* "Wat ik doe met IUS": het hoofdstuk in het midden van het scherm bepaalt het vaste beeld links. */
export function initChapters(root = document) {
  const stage = root.querySelector('[data-chapters]');
  if (!stage) return;
  const items = [...stage.querySelectorAll('.chapter')];
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      stage.dataset.active = e.target.dataset.chapter;
      items.forEach(i => i.classList.toggle('is-active', i === e.target));
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  items.forEach(i => io.observe(i));
}

/* Gloed in het IUS-paneel volgt de muis (enkel met muis, niet bij verminderde beweging). */
export function initSpotlight(root = document) {
  if (reduced() || !finePointer()) return;
  root.querySelectorAll('[data-spotlight]').forEach(el => {
    el.addEventListener('pointermove', ev => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', ((ev.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      el.style.setProperty('--sy', ((ev.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  });
}

export function initProgress(bar) {
  if (!bar) return;
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

export function initTilt(root = document) {
  if (reduced() || !finePointer()) return;
  root.querySelectorAll('main .card, main .stat').forEach(el => {
    el.setAttribute('data-tilt', '');
    el.addEventListener('pointermove', ev => {
      const r = el.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const y = (ev.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(800px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

export function initMagnetic(root = document) {
  if (reduced() || !finePointer()) return;
  root.querySelectorAll('main .btn').forEach(btn => {
    btn.addEventListener('pointermove', ev => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', (ev.clientX - (r.left + r.width / 2)) * 0.25 + 'px');
      btn.style.setProperty('--my', (ev.clientY - (r.top + r.height / 2)) * 0.25 + 'px');
    });
    btn.addEventListener('pointerleave', () => { btn.style.setProperty('--mx', '0px'); btn.style.setProperty('--my', '0px'); });
  });
}
