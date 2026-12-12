// L'Agence du Sud : assemble les pages du site.
// Chaque fichier de pages-src/ est un fragment de contenu précédé d'un en-tête :
//   <!--page { "sortie": "contact.html", "chemin": "/contact", "titre": "...", ... } -->
// Le script l'insère dans le gabarit commun (scripts/gabarit.mjs), écrit la page à la racine,
// ajoute le schema FAQPage quand la page montre une FAQ, puis réécrit sitemap.xml.
// Lancer : node scripts/assembler.mjs

import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, composants, SITE, TEL, TEL_HREF, WHATSAPP, EMAIL, ADRESSE, MEDIATEUR, esc } from './gabarit.mjs';

const racine = new URL('../', import.meta.url);
const sources = new URL('pages-src/', racine);
const MAJ_DEFAUT = '2026-12-07';

// Adresse et médiateur : obligatoires en ligne. Tant qu'ils manquent, l'aperçu montre
// un repère visible et le build de production refuse de partir.
const aCompleter = (quoi) => `<mark>[${quoi} à compléter avant la mise en ligne]</mark>`;
if (process.env.VERCEL_ENV === 'production' && (!ADRESSE || !MEDIATEUR)) {
  throw new Error("Adresse de l'éditeur ou médiateur de la consommation manquant dans scripts/gabarit.mjs : mise en ligne refusée.");
}
const mediateur = MEDIATEUR
  ? `${esc(MEDIATEUR.nom)}, ${esc(MEDIATEUR.adresse)}, <a href="${esc(MEDIATEUR.site)}" rel="noopener">${esc(MEDIATEUR.site.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>`
  : aCompleter('médiateur');

const jetons = {
  '{{ADRESSE}}': ADRESSE ? esc(ADRESSE) : aCompleter('adresse'),
  '{{MEDIATEUR}}': mediateur,
  '{{TEL}}': TEL,
  '{{TEL_HREF}}': TEL_HREF,
  '{{WHATSAPP}}': WHATSAPP,
  '{{EMAIL}}': EMAIL,
};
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
  const brut = await readFile(fichier, 'utf8');
  const m = brut.match(/^\s*<!--page\s*([\s\S]*?)\s*-->\s*/);
  if (!m) throw new Error(`En-tête <!--page {...} --> manquant : ${fileURLToPath(fichier)}`);
  let fm;
  try { fm = JSON.parse(m[1]); } catch (e) { throw new Error(`En-tête JSON invalide dans ${fileURLToPath(fichier)} : ${e.message}`); }
  const contenu = remplacerJetons(brut.slice(m[0].length));
  const url = fm.chemin === '/' ? `${SITE}/` : `${SITE}${fm.chemin}`;
  const schema = [...(fm.schema || [])];
  if (fm.faq !== false) {
    const faq = faqDepuis(contenu, url);
    if (faq) schema.push(faq);
  }
  const html = page({ ...fm, majIso: fm.maj || MAJ_DEFAUT, contenu, schema });
  const sortie = new URL(fm.sortie, racine);
  await mkdir(dirname(fileURLToPath(sortie)), { recursive: true });
  await writeFile(sortie, html);
  if (fm.robots !== 'noindex' && fm.sitemap !== false) {
    pagesIndex.push({ loc: url, lastmod: fm.maj || MAJ_DEFAUT, priorite: fm.priorite ?? (fm.chemin === '/' ? 1 : 0.7) });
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
