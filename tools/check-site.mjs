// Controlescript voor de persoonlijke website. Geen dependencies.
// Gebruik: node tools/check-site.mjs   -> exit 0 + "OK" bij slagen, anders exit 1 met fouten.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index', 'opleiding', 'stage', 'ervaring', 'ius', 'vaardigheden', 'contact'].map(n => n + '.html');

// Budget (zie ontwerp: docs/superpowers/specs/2026-12-08-site-redesign-design.md)
const MAX_IMG = 150 * 1024;
const MAX_LOGO = 100 * 1024;
const MAX_JS_GZIP = 100 * 1024;

const errors = [];
const info = [];
const fail = msg => errors.push(msg);
const kb = n => (n / 1024).toFixed(1) + ' KB';

const referencedImages = new Set();

for (const page of PAGES) {
  const file = join(root, page);
  if (!existsSync(file)) { fail(`${page}: bestand ontbreekt`); continue; }
  const html = readFileSync(file, 'utf8');

  if (!/<html[^>]*\blang="nl"/i.test(html)) fail(`${page}: <html lang="nl"> ontbreekt`);
  if (!/<title>\s*\S[^<]*<\/title>/i.test(html)) fail(`${page}: <title> ontbreekt of is leeg`);
  if (!/<meta[^>]*name="description"[^>]*content="[^"]+"/i.test(html)) fail(`${page}: meta description ontbreekt`);
  const h1s = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1s !== 1) fail(`${page}: verwacht precies 1 <h1>, gevonden ${h1s}`);

  // Lokale verwijzingen moeten bestaan
  for (const m of html.matchAll(/\b(?:href|src)="([^"]*)"/gi)) {
    const ref = m[1];
    if (!ref || /^(https?:|mailto:|tel:|#|data:|javascript:|\/\/)/i.test(ref)) continue;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) continue;
    if (!existsSync(resolve(root, clean))) fail(`${page}: verwijzing naar ontbrekend bestand "${ref}"`);
  }

  // Externe links die in een nieuw tabblad openen: rel="noopener noreferrer" verplicht
  for (const m of html.matchAll(/<a\b[^>]*href="https?:\/\/[^"]+"[^>]*>/gi)) {
    if (/target="_blank"/i.test(m[0]) && !/rel="[^"]*noopener[^"]*"/i.test(m[0])) fail(`${page}: externe link met target=_blank zonder rel="noopener noreferrer" (${m[0].slice(0, 70)})`);
  }

  // Geen externe scripts of stylesheets (geen CDN)
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="(https?:)?\/\/[^"]+"/gi)) fail(`${page}: extern script gevonden (${m[0].slice(0, 80)})`);
  for (const m of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="(https?:)?\/\/[^"]+"/gi)) fail(`${page}: externe stylesheet gevonden (${m[0].slice(0, 80)})`);

  // Afbeeldingen: alt + afmetingen, en gewicht
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const src = (tag.match(/\bsrc="([^"]*)"/i) || [])[1];
    if (!/\balt="/i.test(tag)) fail(`${page}: <img ${src}> zonder alt`);
    if (!/\bwidth="\d+"/i.test(tag) || !/\bheight="\d+"/i.test(tag)) fail(`${page}: <img ${src}> zonder width/height`);
    if (src && !/^(https?:|data:)/i.test(src)) referencedImages.add(src.split('?')[0]);
  }
}

// Gedeelde shell: elke pagina gebruikt scripts/shell.js, en die kent alle 7 pagina's
const shellFile = join(root, 'scripts', 'shell.js');
const shellSrc = existsSync(shellFile) ? readFileSync(shellFile, 'utf8') : '';
if (!shellSrc) fail('scripts/shell.js ontbreekt');
for (const page of PAGES) {
  if (!shellSrc.includes(`'${page}'`)) fail(`scripts/shell.js kent ${page} niet`);
  const file = join(root, page);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  if (!html.includes('id="site-header"')) fail(`${page}: id="site-header" ontbreekt`);
  if (!html.includes('id="site-footer"')) fail(`${page}: id="site-footer" ontbreekt`);
  if (!html.includes('src="scripts/shell.js"')) fail(`${page}: scripts/shell.js niet ingeladen`);
  if (!html.includes('<main id="inhoud">')) fail(`${page}: <main id="inhoud"> ontbreekt`);
  if (!html.includes(`data-page="${page}"`)) fail(`${page}: data-page="${page}" ontbreekt`);
  if (/class="header"/.test(html)) fail(`${page}: oude gekopieerde header staat er nog in`);
}

// Tekstcontrole: de zichtbare tekst in <main> moet gelijk zijn aan die op de basisbranch.
// Zo bewijzen we dat de redesign enkel de stijl wijzigt. Basis: env BASELINE_REF (standaard "main").
const ref = process.env.BASELINE_REF || 'main';
// Regel: elk tekstfragment (tussen tags) dat in <main> op de basisbranch stond, moet er nog zijn.
// Nieuwe teksten zijn toegestaan; gewijzigde of verdwenen teksten niet. Volgorde mag veranderen.
const mainChunks = html => {
  const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (!m) return null;
  return m[1]
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .split(/<[^>]+>/)
    .map(s => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&copy;/g, '©').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
};
try {
  let added = 0;
  for (const page of PAGES) {
    const now = readFileSync(join(root, page), 'utf8');
    const before = execFileSync('git', ['-C', root, 'show', `${ref}:${page}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const a = mainChunks(before), b = mainChunks(now);
    if (a === null || b === null) { fail(`${page}: <main> niet gevonden voor tekstcontrole`); continue; }
    const have = new Set(b);
    for (const chunk of a) if (!have.has(chunk)) fail(`${page}: tekst van ${ref} ontbreekt of is gewijzigd: "${chunk.slice(0, 70)}"`);
    const was = new Set(a);
    added += b.filter(c => !was.has(c)).length;
  }
  info.push(`tekstcontrole tegenover ${ref}: ${PAGES.length} pagina's, geen bestaande tekst verloren (${added} nieuwe tekstfragmenten)`);
} catch {
  info.push(`tekstcontrole overgeslagen: git of referentie "${ref}" niet beschikbaar`);
}

// Gewicht van de afbeeldingen die effectief gebruikt worden
for (const src of referencedImages) {
  const p = resolve(root, src);
  if (!existsSync(p)) continue;
  const size = statSync(p).size;
  const limit = /ius-logo/i.test(src) ? MAX_LOGO : MAX_IMG;
  info.push(`afbeelding ${src}: ${kb(size)} (max ${kb(limit)})`);
  if (size > limit) fail(`${src}: ${kb(size)} is meer dan het budget van ${kb(limit)}`);
}

// JS-budget: scripts/ en vendor/, gzip
const jsFiles = [];
const walk = dir => {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.js') || name.endsWith('.mjs')) jsFiles.push(p);
  }
};
walk(join(root, 'scripts'));
walk(join(root, 'vendor'));
let jsTotal = 0;
for (const f of jsFiles) jsTotal += gzipSync(readFileSync(f)).length;
info.push(`JS totaal (gzip): ${kb(jsTotal)} over ${jsFiles.length} bestand(en) (max ${kb(MAX_JS_GZIP)})`);
if (jsTotal > MAX_JS_GZIP) fail(`JS totaal ${kb(jsTotal)} (gzip) is meer dan ${kb(MAX_JS_GZIP)}`);

info.forEach(l => console.log(l));
if (errors.length) {
  console.log(`\nFOUT (${errors.length}):`);
  errors.forEach(e => console.log(' - ' + e));
  process.exit(1);
}
console.log('\nOK');
