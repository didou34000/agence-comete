// L'Agence du Sud : assemble les pages du site.
// Chaque fichier de pages-src/ est un fragment de contenu précédé d'un en-tête :
//   <!--page { "sortie": "contact.html", "chemin": "/contact", "titre": "...", ... } -->
// Le script l'insère dans le gabarit commun (scripts/gabarit.mjs), écrit la page à la racine,
// ajoute le schema FAQPage quand la page montre une FAQ, puis réécrit sitemap.xml.
// Lancer : node scripts/assembler.mjs

import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { page, composants, SITE, TEL, TEL_HREF, WHATSAPP, EMAIL, ADRESSE, esc } from './gabarit.mjs';

const racine = new URL('../', import.meta.url);
const sources = new URL('pages-src/', racine);
const MAJ_DEFAUT = '2026-12-07';

// Date de mise à jour d'une page (sitemap, dateModified) : date du dernier commit de sa source,
// ou aujourd'hui si elle est modifiée et pas encore commitée. Sans historique git complet
// (build Vercel), on reprend la date déjà écrite dans le sitemap.xml commité.
const git = (...args) => { try { return execFileSync('git', args, { cwd: fileURLToPath(racine), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const gitComplet = git('rev-parse', '--is-shallow-repository') === 'false';
const aujourdhui = new Date().toISOString().slice(0, 10);
const anciennesDates = {};
if (existsSync(new URL('sitemap.xml', racine))) {
  for (const [, loc, d] of readFileSync(new URL('sitemap.xml', racine), 'utf8').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)) anciennesDates[loc] = d;
}
const dateMaj = (fichier, url) => {
  if (gitComplet) {
    const chemin = fileURLToPath(fichier);
    if (git('status', '--porcelain', '--', chemin)) return aujourdhui;
    const d = git('log', '-1', '--format=%cs', '--', chemin);
    if (d) return d;
  }
  return anciennesDates[url] || MAJ_DEFAUT;
};


const jetons = {
  '{{ADRESSE}}': esc(ADRESSE),
  '{{TEL}}': TEL,
  '{{TEL_HREF}}': TEL_HREF,
  '{{WHATSAPP}}': WHATSAPP,
  '{{EMAIL}}': EMAIL,
};
// Articles du blog : pages-src/blog/*.html avec "article": { "titre", "date", "chapeau", "minutes" }.
// La liste alimente {{ARTICLES}} (page /blog) et le bloc « À lire aussi » de chaque article.
const lireEntete = (brut, fichier) => {
  const m = brut.match(/^\s*<!--page\s*([\s\S]*?)\s*-->\s*/);
  if (!m) throw new Error(`En-tête <!--page {...} --> manquant : ${fileURLToPath(fichier)}`);
  try { return { fm: JSON.parse(m[1]), corps: brut.slice(m[0].length) }; }
  catch (e) { throw new Error(`En-tête JSON invalide dans ${fileURLToPath(fichier)} : ${e.message}`); }
};
const dateFr = (iso) => new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
const articles = [];
try {
  for (const nom of await readdir(new URL('blog/', sources))) {
    if (!nom.endsWith('.html')) continue;
    const f = new URL(`blog/${nom}`, sources);
    const { fm } = lireEntete(await readFile(f, 'utf8'), f);
    if (fm.article && fm.robots !== 'noindex') articles.push({ chemin: fm.chemin, ...fm.article });
  }
} catch (e) { if (e.code !== 'ENOENT') throw e; }
articles.sort((a, b) => b.date.localeCompare(a.date) || a.titre.localeCompare(b.titre));
// Image d'un article : article.image (ex. /assets/img/blog/slug.webp), sa vignette slug-480.webp à côté
const vignette = (src) => src.replace(/\.webp$/, '-480.webp');
const listeArticles = (liste) => `<ol class="articles">${liste.map((a) => `
  <li><a href="${a.chemin}"${a.image ? ' class="avec-image"' : ''}>${a.image ? `<img src="${vignette(a.image)}" alt="" width="480" height="320" loading="lazy" decoding="async">` : ''}<div><time datetime="${a.date}">${dateFr(a.date)}</time><h2>${a.titre}</h2><p>${a.chapeau}</p><span class="lien">Lire l'article</span></div></a></li>`).join('')}
</ol>`;
composants.ARTICLES = () => articles.length ? listeArticles(articles) : '<p class="vide">Le premier article arrive bientôt.</p>';

function habillerArticle(fm, contenu, url) {
  const a = fm.article;
  const autres = articles.filter((x) => x.chemin !== fm.chemin).slice(0, 3);
  const html = `<section class="tete simple article-tete" aria-labelledby="t-h1">
  <h1 id="t-h1">${a.titre}</h1>
  <p class="sous">${a.chapeau}</p>
  <p class="meta">Par Dorian · <time datetime="${a.date}">${dateFr(a.date)}</time> · ${a.minutes}&nbsp;min de lecture</p>
${a.image ? `  <figure class="article-image"><img src="${a.image}" alt="${a.imageAlt || ''}" width="1200" height="800" fetchpriority="high" decoding="async">${a.credit ? `<figcaption>Photo&nbsp;: ${a.creditUrl ? `<a href="${a.creditUrl}" rel="nofollow noopener" target="_blank">${a.credit}</a>` : a.credit}</figcaption>` : ''}</figure>\n` : ''}</section>
<article class="bloc" aria-labelledby="t-h1">
  <div class="wrap prose texte-article">
${contenu}
  </div>
</article>
${autres.length ? `<section class="bloc gris" aria-labelledby="t-autres"><div class="wrap"><h2 class="centre" id="t-autres">À lire aussi.</h2>${listeArticles(autres).replaceAll('<h2>', '<h3>').replaceAll('</h2>', '</h3>')}</div></section>` : ''}
${composants.RAPPEL({ titre: 'Une question sur votre site&nbsp;?', texte: 'Laissez votre numéro, je vous rappelle moi-même.' })}`;
  const schema = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: a.titre.replace(/&nbsp;/g, ' '),
    description: fm.description,
    datePublished: a.date,
    dateModified: fm.maj || a.date,
    inLanguage: 'fr-FR',
    author: { '@id': `${SITE}/#dorian` },
    publisher: { '@id': `${SITE}/#entreprise` },
    mainEntityOfPage: { '@id': `${url}#page` },
    image: `${SITE}${a.image || fm.image || '/assets/img/og-vitrine.jpg'}`,
  };
  return { html, schema };
}

// Composants à paramètres : {{APPAREILS demo="barbier"}}, {{RAPPEL titre="..."}}…
const appelerComposants = (html) => html.replace(/\{\{([A-Z]+)((?:\s+[a-z]+="[^"]*")*)\s*\}\}/g, (tout, nom, brut) => {
  if (!composants[nom]) return tout;
  const args = Object.fromEntries([...brut.matchAll(/([a-z]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]));
  return composants[nom](args);
});
const remplacerJetons = (html) => Object.entries(jetons).reduce((s, [k, v]) => s.replaceAll(k, v), appelerComposants(html));

const texte = (html) => html
  .replace(/<span class="lbl">[\s\S]*?<\/span>/, '')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&#39;|&rsquo;/g, "'")
  .replace(/\s+/g, ' ')
  .trim();

// FAQ visible sur la page → FAQPage (seulement les questions réellement affichées).
function faqDepuis(html, url) {
  const bloc = html.match(/<div class="faq">((?:\s*<details[\s\S]*?<\/details>)+)\s*<\/div>/);
  if (!bloc) return null;
  const questions = [...bloc[1].matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(([, q, r]) => ({ '@type': 'Question', name: texte(q), acceptedAnswer: { '@type': 'Answer', text: texte(r) } }));
  if (!questions.length) return null;
  return { '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: questions };
}

async function* parcourir(dossier) {
  for (const e of await readdir(dossier, { withFileTypes: true })) {
    const u = new URL(e.name + (e.isDirectory() ? '/' : ''), dossier);
    if (e.isDirectory()) yield* parcourir(u);
    else if (e.name.endsWith('.html')) yield u;
  }
}

const pagesIndex = [];
let n = 0;
for await (const fichier of parcourir(sources)) {
  const { fm, corps } = lireEntete(await readFile(fichier, 'utf8'), fichier);
  let contenu = remplacerJetons(corps);
  const url = fm.chemin === '/' ? `${SITE}/` : `${SITE}${fm.chemin}`;
  const schema = [...(fm.schema || [])];
  if (fm.article) {
    fm.maj ||= fm.article.date;
    const { html, schema: s } = habillerArticle(fm, contenu, url);
    contenu = html;
    schema.push(s);
  }
  if (fm.faq !== false) {
    const faq = faqDepuis(contenu, url);
    if (faq) schema.push(faq);
  }
  const maj = fm.maj || dateMaj(fichier, url);
  const html = page({ ...fm, majIso: maj, contenu, schema });
  const sortie = new URL(fm.sortie, racine);
  await mkdir(dirname(fileURLToPath(sortie)), { recursive: true });
  await writeFile(sortie, html);
  if (fm.robots !== 'noindex' && fm.sitemap !== false) {
    pagesIndex.push({ loc: url, lastmod: maj, priorite: fm.priorite ?? (fm.chemin === '/' ? 1 : 0.7) });
  }
  n++;
}

pagesIndex.sort((a, b) => b.priorite - a.priorite || a.loc.localeCompare(b.loc));
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pagesIndex.map((p) => `  <url><loc>${p.loc}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
await writeFile(new URL('sitemap.xml', racine), sitemap);
console.log(`${n} pages assemblées ; sitemap.xml : ${pagesIndex.length} adresses.`);
