/* Handmatige licht/donker-schakelaar. Zonder keuze volgt de site het systeem. */
const KEY = 'theme';

export function initTheme(button) {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: light)');
  const current = () => root.dataset.theme || (system.matches ? 'light' : 'dark');

  const sync = () => { if (button) button.dataset.state = current(); };
  const announce = () => window.dispatchEvent(new Event('themechange'));

  if (button) {
    button.addEventListener('click', () => {
      const next = current() === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch { /* opslag geblokkeerd: keuze geldt voor deze pagina */ }
      sync();
      announce();
    });
  }
  system.addEventListener('change', () => { if (!root.dataset.theme) { sync(); announce(); } });
  sync();
}
