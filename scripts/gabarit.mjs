// L'Agence du Sud : gabarit commun à toutes les pages du « carnet de devis ».
// Utilisé par scripts/assembler.mjs (pages écrites à la main dans pages-src/)
// et par scripts/construire-location.mjs (pages de location générées depuis data/).

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export const SITE = 'https://lagencedusud.com';
export const NOM = "L'Agence du Sud";
export const PRENOM = 'Dorian';
export const TEL = '07 67 37 70 14';
export const TEL_HREF = 'tel:+33767377014';
export const TEL_E164 = '+33767377014';
export const WHATSAPP = 'https://wa.me/33767377014';
export const EMAIL = 'bonjour@lagencedusud.com';
// Adresse de l'éditeur (loi pour la confiance dans l'économie numérique, art. 1-1)
// et médiateur de la consommation (Code de la consommation, L.616-1 et R.616-1).
// À remplir avant la mise en ligne : le build de production s'arrête tant qu'ils manquent.
export const ADRESSE = '';     // ex. : 'numéro et rue, 34980 Montferrier-sur-Lez'
export const MEDIATEUR = null; // ex. : { nom: '…', adresse: '…', site: 'https://…' }
// Empreinte de carnet.css et carnet.js : elle change dès que l'un des deux change,
// ce qui permet de les mettre en cache un an (voir vercel.json).
export const VERSION_CSS = createHash('sha256')
  .update(readFileSync(new URL('../assets/carnet.css', import.meta.url)))
  .update(readFileSync(new URL('../assets/carnet.js', import.meta.url)))
  .digest('hex').slice(0, 10);

// Communes de la zone (ordre du croquis, du nord au sud).
export const COMMUNES = [
  'Saint-Gély-du-Fesc',
  'Saint-Clément-de-Rivière',
  'Prades-le-Lez',
  'Montferrier-sur-Lez',
  'Clapiers',
  'Jacou',
  'Castelnau-le-Lez',
  'Montpellier',
];

export const esc = (s) => String(s ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Texte déjà en HTML (entités, insécables) : on n'échappe que les guillemets pour un attribut.
const attr = (s) => String(s ?? '').replaceAll('"', '&quot;');

export const TICK = '<svg class="tick" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5l4 4.2L16.8 4.6"/></svg>';
export const CHECK = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5l4 4.2L16.8 4.6"/></svg>';
export const CLIP = '<svg class="clip" viewBox="0 0 24 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 14v34a6 6 0 0 0 12 0V9a8 8 0 0 0-16 0v41a10 10 0 0 0 20 0V18"/></svg>';
const ICONE_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 5.9 5.9l1.5-2.3L20 14.5V18a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
const ICONE_WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/></svg>';
const ICONE_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';

// Menu de la souche. La clé sert à cocher la page active.
export const MENU = [
  ['site', '/creation-site-internet', 'Site vitrine'],
  ['tarifs', '/combien-coute-un-site-internet-a-montpellier', 'Tarifs'],
  ['realisations', '/realisations', 'Réalisations'],
  ['zone', '/zone-intervention', 'Zone'],
  ['moi', '/a-propos', 'Qui suis-je'],
  ['contact', '/contact', 'Contact'],
];
export const AUSSI = [
  ['360', '/visite-virtuelle-360', 'Visite virtuelle 360°'],
  ['drone', '/photo-video-drone', 'Photo et vidéo par drone'],
  ['location', '/location-materiel-montpellier', 'Location de matériel'],
];

const lien = ([cle, href, texte], actif) =>
  `<a href="${href}"${cle === actif ? ' aria-current="page"' : ''}>${texte}${TICK}</a>`;

export function souche(actif) {
  return `<aside class="stub">
    <div class="stub-in">
      <a class="brand" href="/">L'Agence<br>du Sud</a>
      <div class="stub-no"><span class="lbl">Souche</span><span class="hand">votre site</span></div>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-principal">${ICONE_MENU}<span class="menu-txt">Menu</span></button>
      <nav id="menu-principal" aria-label="Principal">
        ${MENU.map((m) => lien(m, actif)).join('\n        ')}
        <div class="aussi"><span class="lbl">Aussi</span>${AUSSI.map(([cle, href, texte]) => `<a href="${href}"${cle === actif ? ' aria-current="page"' : ''}>${texte}</a>`).join('')}</div>
      </nav>
      <a class="stub-tel" href="${TEL_HREF}"><span class="lbl">Tél.</span><span class="hand num">${TEL}</span></a>
      <a class="stub-wa" href="${WHATSAPP}">Écrire sur WhatsApp</a>
    </div>
  </aside>`;
}

export function dos() {
  return `<footer class="back">
  <div><a class="brand" href="/">L'Agence du Sud</a><p>Sites vitrines pour les artisans et les commerçants de Montpellier et alentours. Écrits et montés par ${PRENOM}, seul, depuis Montferrier-sur-Lez.</p></div>
  <div><span class="lbl">Le site vitrine</span><ul><li><a href="/creation-site-internet">Création de site internet</a></li><li><a href="/combien-coute-un-site-internet-a-montpellier">Tarifs</a></li><li><a href="/realisations">Réalisations</a></li><li><a href="/zone-intervention">Zone d'intervention</a></li><li><a href="/a-propos">Qui suis-je</a></li></ul></div>
  <div><span class="lbl">Aussi</span><ul><li><a href="/visite-virtuelle-360">Visite virtuelle 360°</a></li><li><a href="/photo-video-drone">Photo et vidéo par drone</a></li><li><a href="/location-materiel-montpellier">Location de matériel</a></li><li><a href="/services/identite-visuelle">Identité visuelle</a></li><li><a href="/services/reseaux-sociaux">Réseaux sociaux</a></li></ul></div>
  <div><span class="lbl">Contact</span><ul><li><a class="num" href="${TEL_HREF}">${TEL}</a></li><li><a href="${WHATSAPP}">WhatsApp</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li><li><a href="/contact">Demander à être rappelé</a></li></ul>
  <ul class="legal"><li>TVA non applicable, art. 293 B du CGI</li><li><a href="/mentions-legales">Mentions légales</a> · <a href="/confidentialite">Confidentialité</a> · <a href="/cgv">CGV</a></li></ul></div>
</footer>`;
}

export function callbar() {
  return `<div class="callbar">
  <a class="btn btn--ok" href="${TEL_HREF}">${ICONE_TEL}Appeler</a>
  <a class="btn btn--line" href="${WHATSAPP}">${ICONE_WA}WhatsApp</a>
</div>`;
}

// En-tête de la feuille : grand libellé imprimé, champs remplis à la main.
export function enTete({ libelle = 'Devis', champs = [['Client', 'votre commerce'], ['Date', "aujourd'hui"]], anime = true } = {}) {
  const fld = champs.map(([l, v], i) =>
    `<div class="fld"><span class="lbl">${l}</span><span class="hand${anime ? ' write' : ''}"${anime ? ` style="--w:${(0.2 + i * 0.4).toFixed(1)}s${i ? ';--d:.4s' : ''}"` : ''}>${v}</span></div>`).join('');
  return `<div class="sheet-head">
      <span class="devis">${libelle}</span>
      ${champs.length ? `<div class="fields">${fld}</div>` : ''}
    </div>`;
}

export function filAriane(fil) {
  if (!fil || !fil.length) return '';
  const items = fil.map(([texte, href], i) => i === fil.length - 1
    ? `<li><span aria-current="page">${texte}</span></li>`
    : `<li><a href="${href}">${texte}</a></li>`).join('');
  return `<nav aria-label="Fil d'Ariane"><ol class="fil">${items}</ol></nav>`;
}

// Entités de base du graphe schema.org, partagées par toutes les pages.
export function schemaBase() {
  return [
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE}/#entreprise`,
      name: NOM,
      url: `${SITE}/`,
      telephone: TEL_E164,
      email: EMAIL,
      image: `${SITE}/assets/img/og-carnet.jpg`,
      logo: `${SITE}/assets/img/logo.png`,
      description: 'Création de sites vitrines pour les artisans et les commerçants de Montpellier et alentours.',
      priceRange: '599 €',
      founder: { '@id': `${SITE}/#dorian` },
      areaServed: COMMUNES.map((name) => ({ '@type': 'City', name })),
      knowsLanguage: 'fr',
    },
    {
      '@type': 'Person',
      '@id': `${SITE}/#dorian`,
      name: PRENOM,
      jobTitle: 'Créateur de sites internet',
      worksFor: { '@id': `${SITE}/#entreprise` },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#site`,
      url: `${SITE}/`,
      name: NOM,
      inLanguage: 'fr-FR',
      publisher: { '@id': `${SITE}/#entreprise` },
    },
  ];
}

const jsonld = (graph) => JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');

/**
 * Page complète.
 * @param {object} o
 * @param {string} o.chemin  chemin public sans extension ('/', '/contact', '/realisations/iksee')
 * @param {string} o.titre   balise <title> (texte brut)
 * @param {string} o.description meta description (texte brut)
 * @param {string} o.contenu HTML de la feuille (après l'en-tête)
 * @param {string} [o.nav]   clé du menu actif
 * @param {Array}  [o.fil]   fil d'Ariane [[texte, href], ...] (le dernier est la page)
 * @param {object} [o.tete]  options de enTete ; false pour ne pas en mettre
 * @param {string} [o.robots] 'noindex' pour les pages hors index
 * @param {Array}  [o.schema] entités schema.org propres à la page
 * @param {string} [o.image] image Open Graph (chemin absolu sur le site)
 * @param {string} [o.imageAlt]
 * @param {string} [o.ogType]
 * @param {string} [o.tete_html] HTML ajouté dans <head> (préchargement d'une image, CSS de page)
 * @param {string} [o.fin_html]  HTML ajouté avant </body> (scripts de page)
 * @param {string} [o.classe] classe ajoutée à <body>
 */
export function page(o) {
  const url = o.chemin === '/' ? `${SITE}/` : `${SITE}${o.chemin}`;
  const image = `${SITE}${o.image || '/assets/img/og-carnet.jpg'}`;
  const imageAlt = o.imageAlt || "Le site de L'Agence du Sud : un carnet de devis jaune, avec le prix de 599 € entouré au stylo";
  const index = o.robots !== 'noindex';
  const graph = [...schemaBase(), {
    '@type': 'WebPage',
    '@id': `${url}#page`,
    url,
    name: o.titre,
    description: o.description,
    inLanguage: 'fr-FR',
    isPartOf: { '@id': `${SITE}/#site` },
    about: { '@id': `${SITE}/#entreprise` },
    ...(o.majIso ? { dateModified: o.majIso } : {}),
  }];
  if (o.fil && o.fil.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#fil`,
      itemListElement: o.fil.map(([texte, href], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: texte.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'),
        item: href ? (href === '/' ? `${SITE}/` : `${SITE}${href}`) : url,
      })),
    });
  }
  if (o.schema) graph.push(...o.schema);

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.titre)}</title>
<meta name="description" content="${esc(o.description)}">
${index ? `<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">` : '<meta name="robots" content="noindex, follow">'}
<meta name="theme-color" content="#173f2b">
<meta property="og:type" content="${o.ogType || 'website'}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${attr(NOM)}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(o.titre)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<script>(function(d){var h=d.documentElement;h.classList.add('js');try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&!sessionStorage.getItem('carnet-vu')){h.classList.add('anime');sessionStorage.setItem('carnet-vu','1')}}catch(e){}})(document)</script>
<link rel="preload" href="/assets/fonts/archivo-var-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/kalam-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/carnet.css?v=${VERSION_CSS}">
${o.tete_html || ''}<script type="application/ld+json">${jsonld(graph)}</script>
</head>
<body${o.classe ? ` class="${o.classe}"` : ''}>
<a class="skip" href="#contenu">Aller au contenu</a>
<div class="carnet">
  <div class="binding" aria-hidden="true"></div>

  ${souche(o.nav)}

  <main class="sheet" id="contenu">
    ${o.tete === false ? '' : enTete(o.tete)}
    ${filAriane(o.fil)}
${o.contenu}
    <div class="tear" aria-hidden="true"></div>
  </main>
</div>

${dos()}

${callbar()}
<script src="/assets/carnet.js?v=${VERSION_CSS}" defer></script>
<script defer src="/_vercel/insights/script.js"></script>
<script defer src="/_vercel/speed-insights/script.js"></script>
${o.fin_html || ''}</body>
</html>
`;
}
