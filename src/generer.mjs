// Génère le site complet dans docs/ à partir de src/contenus et src/statique.
// Lancement : node src/generer.mjs   (aucune dépendance à installer)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gabarits } from './gabarits.mjs';

const ici = path.dirname(fileURLToPath(import.meta.url));
const sortie = path.join(ici, '..', 'docs');
const lire = (n) => JSON.parse(fs.readFileSync(path.join(ici, 'contenus', n + '.json'), 'utf8'));
const c = {};
for (const n of ['site', 'icones', 'situations', 'parcours', 'intervention', 'exemples', 'faq', 'equipe', 'pages-situation', 'missions', 'presse', 'pages-a-venir', 'expertises', 'publications']) c[n] = lire(n);
const partage = path.join(ici, 'statique', 'images', 'partage');
c.partage = new Set(fs.existsSync(partage) ? fs.readdirSync(partage).map((f) => f.replace(/\.jpg$/, '')) : []);
const html = (n) => fs.readFileSync(path.join(ici, 'contenus', n + '.html'), 'utf8');

fs.mkdirSync(sortie, { recursive: true });
fs.cpSync(path.join(ici, 'statique'), sortie, { recursive: true });

if (!c.site.preprod) fs.copyFileSync(path.join(ici, 'serveur', 'contact.php'), path.join(sortie, 'contact.php'));

const pages = gabarits(c, html);
for (const [fichier, contenu] of Object.entries(pages)) fs.writeFileSync(path.join(sortie, fichier), contenu);

fs.writeFileSync(path.join(sortie, '.nojekyll'), '');
fs.writeFileSync(path.join(sortie, 'robots.txt'), c.site.preprod
  ? '# Préproduction : chaque page porte une balise noindex.\nUser-agent: *\nAllow: /\n'
  : `User-agent: *\nAllow: /\n\nSitemap: ${c.site.url}sitemap.xml\n`);

// Contrôles : un seul H1 par page, liens internes et ancres valides
let erreurs = 0;
const ids = Object.fromEntries(Object.entries(pages).map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
for (const [f, h] of Object.entries(pages)) {
  const n = (h.match(/<h1[\s>]/g) || []).length;
  if (n !== 1 && !/http-equiv="refresh"/.test(h)) { console.error(`${f} : ${n} H1`); erreurs++; }
  for (const [, l] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:)/.test(l)) continue;
    const [p0, a] = l.split('#'); const p = p0 === '' ? f : p0 === './' ? 'index.html' : p0.split('?')[0];
    if (!fs.existsSync(path.join(sortie, p))) { console.error(`${f} : lien cassé ${l}`); erreurs++; }
    else if (a && ids[p] && !ids[p].has(a)) { console.error(`${f} : ancre absente ${l}`); erreurs++; }
  }
}
console.log(`${Object.keys(pages).length} pages générées dans docs/, ${erreurs} erreur(s)`);
process.exit(erreurs ? 1 : 0);
