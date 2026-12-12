// L'Agence du Sud : génère les pages du blog.
// Source : blog-sources/articles.json (métadonnées, FAQ, liens) + blog-sources/<slug>.html (corps de l'article).
// Sortie : fragments pages-src/blog/*.html (assemblés ensuite par scripts/assembler.mjs, qui ajoute
// gabarit, FAQPage et sitemap) et blog/rss.xml.
// Ne modifiez pas pages-src/blog/ à la main : le dossier est réécrit à chaque construction.
// Lancer : npm run blog (puis committer pages-src/blog/, blog/ et les pages assemblées).
// Le build Vercel ne relance que assembler.mjs : blog-sources/ est exclu du déploiement (.vercelignore).

import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { SITE, NOM, esc } from './gabarit.mjs';

const racine = new URL('../', import.meta.url);
const sources = new URL('blog-sources/', racine);
const sortie = new URL('pages-src/blog/', racine);

const articles = JSON.parse(await readFile(new URL('articles.json', sources), 'utf8'));
const erreurs = [];
const vus = new Set();
for (const a of articles) {
  for (const k of ['slug', 'title', 'h1', 'description', 'date', 'keyword', 'chapeau', 'faq']) if (!a[k]) erreurs.push(`${a.slug || '?'} : champ « ${k} » manquant`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug || '')) erreurs.push(`${a.slug} : slug invalide`);
  if (vus.has(a.slug)) erreurs.push(`${a.slug} : slug en double`);
  vus.add(a.slug);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date || '')) erreurs.push(`${a.slug} : date au format AAAA-MM-JJ attendue`);
  if (!Array.isArray(a.faq) || a.faq.length < 3 || a.faq.length > 8) erreurs.push(`${a.slug} : 3 à 8 questions de FAQ attendues`);
  try {
    a.corps = await readFile(new URL(`${a.slug}.html`, sources), 'utf8');
    const lettres = a.corps.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().length;
    if (lettres < 1000) erreurs.push(`${a.slug} : corps trop court (${lettres} caractères, 1 000 minimum)`);
  } catch { erreurs.push(`${a.slug} : fichier blog-sources/${a.slug}.html introuvable`); }
  if ((a.title || '').length > 70) console.warn(`Attention ${a.slug} : title de ${a.title.length} caractères (70 conseillés)`);
  if ((a.description || '').length < 110 || (a.description || '').length > 170) console.warn(`Attention ${a.slug} : description de ${(a.description || '').length} caractères (110 à 170 conseillés)`);
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }

articles.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
const dateFr = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
const tete = (o) => `<!--page ${JSON.stringify(o, null, 2)} -->\n`;

await rm(sortie, { recursive: true, force: true });
await mkdir(sortie, { recursive: true });

for (const a of articles) {
  const url = `${SITE}/blog/${a.slug}`;
  const liens = (a.related || []).map((r) => `      <a class="carte" href="${esc(r.href)}"><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></a>`).join('\n');
  const autres = articles.filter((x) => x.slug !== a.slug).slice(0, 3)
    .map((x) => `      <a class="carte" href="/blog/${x.slug}"><h3>${esc(x.h1)}</h3><p>${dateFr(x.date)}</p></a>`).join('\n');
  const html = tete({
    sortie: `blog/${a.slug}.html`,
    chemin: `/blog/${a.slug}`,
    titre: a.title,
    description: a.description,
    nav: 'blog',
    style: 'vitrine',
    ogType: 'article',
    maj: a.updated || a.date,
    priorite: 0.6,
    fil: [['Accueil', '/'], ['Blog', '/blog'], [a.h1, '']],
    schema: [{
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: a.h1,
      description: a.description,
      datePublished: a.date,
      dateModified: a.updated || a.date,
      inLanguage: 'fr-FR',
      keywords: a.keyword,
      mainEntityOfPage: { '@id': `${url}#page` },
      author: { '@type': 'Person', name: 'Dorian Vuattoux', url: `${SITE}/a-propos` },
      publisher: { '@id': `${SITE}/#entreprise` },
      image: `${SITE}/assets/img/og-vitrine.jpg`,
    }],
  }) + `<section class="tete simple court" aria-labelledby="t-h1">
  <p class="sous"><time datetime="${a.date}">${dateFr(a.date)}</time> · Dorian, L'Agence du Sud</p>
  <h1 id="t-h1">${esc(a.h1)}</h1>
  <p class="sous">${esc(a.chapeau)}</p>
</section>
<article class="bloc" aria-label="Article">
  <div class="wrap prose">
${a.corps.trim()}
  </div>
</article>

<section class="bloc" aria-labelledby="t-faq">
  <div class="wrap">
    <h2 class="centre" id="t-faq">Questions fréquentes.</h2>
    <div class="faq">
${a.faq.map((f) => `      <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n')}
    </div>
  </div>
</section>

{{TARIF}}
${liens || autres ? `
<section class="bloc" aria-labelledby="t-suite">
  <div class="wrap">
    <h2 class="centre" id="t-suite">À lire ensuite.</h2>
    <div class="cartes">
${[liens, autres].filter(Boolean).join('\n')}
    </div>
  </div>
</section>` : ''}
`;
  await writeFile(new URL(`${a.slug}.html`, sortie), html);
}

const index = tete({
  sortie: 'blog/index.html',
  chemin: '/blog',
  titre: "Blog : sites internet pour artisans à Montpellier | L'Agence du Sud",
  description: "Conseils simples pour les artisans et commerçants de Montpellier : prix d'un site, maquette gratuite, référencement local, fiche Google.",
  nav: 'blog',
  style: 'vitrine',
  priorite: 0.6,
  maj: articles[0]?.updated || articles[0]?.date,
  fil: [['Accueil', '/'], ['Blog', '']],
  schema: [{ '@type': 'Blog', '@id': `${SITE}/blog#blog`, name: `Le blog de ${NOM}`, url: `${SITE}/blog`, inLanguage: 'fr-FR', publisher: { '@id': `${SITE}/#entreprise` },
    blogPost: articles.map((a) => ({ '@type': 'BlogPosting', headline: a.h1, url: `${SITE}/blog/${a.slug}`, datePublished: a.date })) }],
}) + `<section class="tete simple court" aria-labelledby="t-h1">
  <h1 id="t-h1">Le blog.</h1>
  <p class="sous">Des réponses courtes aux questions des artisans et commerçants sur leur site internet. Un nouvel article tous les deux jours.</p>
</section>
<section class="bloc" aria-label="Articles">
  <div class="wrap">
    <div class="cartes">
${articles.map((a) => `      <a class="carte" href="/blog/${a.slug}"><h3>${esc(a.h1)}</h3><p>${dateFr(a.date)}. ${esc(a.description)}</p></a>`).join('\n')}
    </div>
    <p class="centre"><a class="lien" href="/blog/rss.xml">Suivre le blog (RSS)</a></p>
  </div>
</section>
`;
await writeFile(new URL('index.html', sortie), index);

const rfc822 = (d) => new Date(`${d}T09:00:00+01:00`).toUTCString();
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${xml(`Le blog de ${NOM}`)}</title>
  <link>${SITE}/blog</link>
  <atom:link href="${SITE}/blog/rss.xml" rel="self" type="application/rss+xml"/>
  <description>Sites internet pour artisans et commerçants à Montpellier.</description>
  <language>fr-fr</language>
${articles.map((a) => `  <item>
    <title>${xml(a.h1)}</title>
    <link>${SITE}/blog/${a.slug}</link>
    <guid>${SITE}/blog/${a.slug}</guid>
    <pubDate>${rfc822(a.date)}</pubDate>
    <description>${xml(a.description)}</description>
  </item>`).join('\n')}
</channel>
</rss>
`;
await mkdir(new URL('blog/', racine), { recursive: true });
await writeFile(new URL('blog/rss.xml', racine), rss);
console.log(`Blog : ${articles.length} article(s) généré(s).`);
