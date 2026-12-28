// L'Agence du Sud : gabarit commun à toutes les pages (style « Vitrine », refonte de décembre 2026).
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
export const ADRESSE = '34980 Montferrier-sur-Lez'; // commune seulement (choix de Dorian, 12/12)
// Empreinte de vitrine.css et vitrine.js : elle change dès que l'un des deux change,
// ce qui permet de les mettre en cache un an (voir vercel.json).
export const VERSION_VITRINE = createHash('sha256')
  .update(readFileSync(new URL('../assets/vitrine.css', import.meta.url)))
  .update(readFileSync(new URL('../assets/vitrine.js', import.meta.url)))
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

const ICONE_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 5.9 5.9l1.5-2.3L20 14.5V18a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
const ICONE_WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/></svg>';

// Menu principal. La clé sert à marquer la page active.
export const MENU = [
  ['site', '/creation-site-internet', 'Site vitrine'],
  ['tarifs', '/combien-coute-un-site-internet-a-montpellier', 'Tarifs'],
  ['realisations', '/realisations', 'Réalisations'],
  ['zone', '/zone-intervention', 'Zone'],
  ['blog', '/blog', 'Blog'],
  ['moi', '/a-propos', 'Qui suis-je'],
  ['contact', '/contact', 'Contact'],
];
export const AUSSI = [
  ['360', '/visite-virtuelle-360', 'Visite virtuelle 360°'],
  ['drone', '/photo-video-drone', 'Photo et vidéo par drone'],
  ['location', 'https://louetacam.fr/location-materiel-video-montpellier-alentours', 'Location de matériel'],
];

// Composants des pages « Vitrine », appelés dans pages-src par {{NOM attr="valeur"}}.
const BOUTONS_IPHONE = '<i class="b-action"></i><i class="b-plus"></i><i class="b-moins"></i><i class="b-veille"></i><i class="b-camera"></i>';
export function mac(src, { alt = '', defile = false, prio = false, w = 900, h = 675, jeu = '' } = {}) {
  return `<div class="mac"><div class="mac-ecran"><span class="mac-encoche"></span><div class="vue"><img class="${defile ? 'defile' : 'fixe'}" src="${src}"${jeu} alt="${attr(alt)}" width="${w}" height="${h}" ${prio ? (jeu ? '' : 'fetchpriority="high" ') : 'loading="lazy" '}decoding="async"></div></div><div class="mac-socle"></div></div>`;
}
export function iphone(src, { alt = '', defile = false, prio = false, w = 500, h = 1082, jeu = '' } = {}) {
  return `<div class="iphone"><div class="corps">${BOUTONS_IPHONE}<div class="iphone-ecran"><span class="iphone-ilot"></span><div class="vue"><img class="${defile ? 'defile' : 'fixe'}" src="${src}"${jeu} alt="${attr(alt)}" width="${w}" height="${h}" ${prio ? (jeu ? '' : 'fetchpriority="high" ') : 'loading="lazy" '}decoding="async"></div></div></div></div>`;
}
export const composants = {
  // Un site dans un MacBook et un iPhone. demo="barbier" prend les longues captures qui défilent.
  APPAREILS({ d, m, demo, alt = '', prio }) {
    const opts = { alt, prio: prio === 'oui' };
    if (demo) {
      // Petites versions pour téléphone. Pas de priorité haute : le titre doit s'afficher avant ces images.
      const jeu = (l, petit, grand, sizes) => ` srcset="/assets/img/vitrine/long-${demo}-${l}-${petit}.webp ${petit}w, /assets/img/vitrine/long-${demo}-${l}.webp ${grand}w" sizes="${sizes}"`;
      return `<div class="duo"${alt ? '' : ' aria-hidden="true"'}>${mac(`/assets/img/vitrine/long-${demo}-d.webp`, { ...opts, defile: true, w: 960, h: 3600, jeu: jeu('d', 720, 960, '(max-width: 700px) 92vw, 756px') })}${iphone(`/assets/img/vitrine/long-${demo}-m.webp`, { ...opts, alt: '', defile: true, w: 520, h: 4200, jeu: jeu('m', 320, 520, '(max-width: 700px) 26vw, 176px') })}</div>`;
    }
    return `<div class="duo"${alt ? '' : ' aria-hidden="true"'}>${mac(d, opts)}${iphone(m, { ...opts, alt: '' })}</div>`;
  },
  IPHONE({ src, alt = '' }) { return iphone(src, { alt }); },
  PAUSE() {
    return `<button class="pause" type="button" data-pause aria-pressed="false" aria-label="Mettre les animations en pause"><svg class="p1" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" rx="1"/><rect x="8.5" y="1" width="3.5" height="12" rx="1"/></svg><svg class="p2" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9.5-5.5z"/></svg></button>`;
  },
  // Bande noire du prix.
  TARIF() {
    return `<section class="bande-prix" aria-label="Le prix">
  <div class="wrap">
    <p class="gros num">499&nbsp;€<small class="ttc">TTC</small></p>
    <p><strong>Maquette gratuite</strong> avant tout paiement. Puis payé une fois, à la mise en ligne. Ou, pour un professionnel, <strong>0&nbsp;€ au départ puis 59&nbsp;€ TTC par mois</strong> pendant 12 mois.</p>
    <a class="lien" href="/combien-coute-un-site-internet-a-montpellier">Le détail des tarifs</a>
    <small>TVA non applicable, art. 293&nbsp;B du CGI.</small>
  </div>
</section>`;
  },
  // Offre « site + images » à 890 € : accueil, tarifs, création, institut, Castelnau.
  OFFRE({ texte = "Je viens chez vous une fois, avec le drone et la caméra 360°. Votre site montre votre vrai lieu et votre vrai travail, pas des photos de banque d'images.", classe = '' }) {
    return `<section class="tuile offre ${classe}" id="site-et-images" aria-labelledby="t-offre">
  <div class="wrap">
    <div class="offre-tete">
      <div><h2 id="t-offre">Le site, les photos, le drone et la <em>visite 360°</em>.</h2><p>${texte}</p></div>
      <p class="offre-prix num">890&nbsp;€<small class="ttc">TTC</small></p>
    </div>
    <div class="aussi">
      <a href="/creation-site-internet"><img src="/assets/img/vitrine/haut-paysagiste-d.webp" alt="" width="960" height="624" loading="lazy" decoding="async"><span>Le site vitrine</span></a>
      <a href="/photo-video-drone"><video data-loop muted playsinline loop preload="none" poster="/assets/img/drone-littoral-poster.webp" aria-hidden="true"><source src="/assets/video/drone-littoral.mp4" type="video/mp4"></video><span>Les vues du ciel</span></a>
      <a href="/visite-virtuelle-360"><img src="/assets/img/visite-piscine.webp" alt="" width="900" height="506" loading="lazy" decoding="async"><span>La visite 360°</span></a>
    </div>
    <p class="aussi-pause">${composants.PAUSE()}</p>
    <div class="offre-bas">
      <ul class="coches">
        <li>Le site vitrine à 499&nbsp;€&nbsp;TTC, avec tout ce qu'il comprend</li>
        <li>Les photos de votre lieu et de votre travail, triées et retouchées</li>
        <li>Des photos et une vidéo prises du ciel, là où le vol est autorisé</li>
        <li>Une visite 360° sur votre site, jusqu'à 15 positions, sans abonnement</li>
      </ul>
      <div>
        <p>Pour un lieu de moins de 100&nbsp;m², à 30&nbsp;km au plus de Montpellier. Le devis dit combien de photos et quelle durée de vidéo vous recevez. Si le drone n'a pas le droit de voler chez vous, je vous le dis avant, et le prix est revu. Payé une fois, à la mise en ligne. TVA non applicable, art.&nbsp;293&nbsp;B du CGI.</p>
        <a class="btn" href="#contact">Demander un devis</a>
      </div>
    </div>
  </div>
</section>`;
  },
  ETAPES({ titre = 'Quatre étapes. Une seule personne.', texte = "Pas d'agence à visiter&nbsp;: je travaille par téléphone, visio et messages. Autour de Montferrier, je peux passer vous voir." }) {
    return `<section class="tuile centre" aria-labelledby="t-etapes">
  <div class="wrap">
    <h2 id="t-etapes">${titre}</h2>
    <p class="chapeau">${texte}</p>
    <ol class="etapes">
      <li><span class="n">1</span><b>Vous m'appelez</b><span>On parle de votre métier et de ce que vous voulez montrer. Sans engagement.</span></li>
      <li><span class="n">2</span><b>J'écris, je construis</b><span>Les textes, les photos choisies avec vous, le site.</span></li>
      <li><span class="n">3</span><b>Vous relisez</b><span>Sur votre téléphone. Je corrige ce qui ne va pas.</span></li>
      <li><span class="n">4</span><b>C'est en ligne</b><span>Sur un domaine à votre nom, relié à votre fiche Google.</span></li>
    </ol>
  </div>
</section>`;
  },
  // Bloc « On en parle ? » avec le formulaire de rappel.
  RAPPEL({ titre = 'On en parle&nbsp;?', texte = 'Laissez votre numéro, je vous rappelle moi-même.', besoin = '', metier = 'Fleuriste à Clapiers', classe = '', bouton = 'Rappelez-moi' }) {
    return `<section class="tuile centre contact rappel ${classe}" id="contact" aria-labelledby="t-contact" data-boite>
  <div class="wrap">
    <h2 id="t-contact">${titre}</h2>
    <p class="chapeau">${texte}</p>
    <form class="form" action="/api/contact" method="post" data-rappel>
      <label><span>Prénom</span><input name="prenom" autocomplete="given-name" placeholder="Julie" maxlength="120"></label>
      <label><span>Téléphone</span><input name="tel" type="tel" autocomplete="tel" inputmode="tel" placeholder="06 12 34 56 78" required maxlength="40"></label>
      <label><span>Métier et commune</span><input name="metier" placeholder="${attr(metier)}" maxlength="120"></label>
      ${besoin ? `<input type="hidden" name="besoin" value="${attr(besoin)}">` : ''}
      <div class="piege" aria-hidden="true"><label>Ne pas remplir<input name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
      <button class="btn" type="submit">${bouton}</button>
      <p class="form-err" role="alert"></p>
    </form>
    <p class="done-msg" role="status">C'est noté. Je vous rappelle moi-même. Dorian</p>
    <p class="rgpd">Votre numéro sert uniquement à vous rappeler. <a href="/confidentialite">Confidentialité</a></p>
    <a class="tel-geant num" href="${TEL_HREF}">${TEL}</a>
    <p class="ou">ou <a href="${WHATSAPP}">écrivez-moi sur WhatsApp</a></p>
  </div>
</section>`;
  },
};

// ---------- Style « Vitrine » ----------
const ICONE_MENU_V = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 9h16M4 15h16"/></svg>';

export function navVitrine(actif, accueil) {
  const liens = MENU.filter(([cle]) => cle !== 'contact');
  const a = ([cle, href, texte]) => `<a href="${href}"${cle === actif ? ' aria-current="page"' : ''}>${texte}</a>`;
  return `<header class="nav">
  <div class="wrap nav-in">
    <a class="logo" href="/"><img class="logo-mark" src="/assets/img/logo-mark.png" alt="" width="202" height="240">${NOM}</a>
    <nav class="nav-liens" aria-label="Principal">${liens.map(a).join('')}</nav>
    <a class="nav-tel num" href="${TEL_HREF}">${TEL}</a>
    <a class="btn petit" href="${accueil ? '#contact' : '/contact'}">Me rappeler</a>
    <button class="nav-menu" type="button" aria-expanded="false" aria-controls="nav-panneau" aria-label="Menu">${ICONE_MENU_V}</button>
  </div>
  <nav class="nav-panneau" id="nav-panneau" aria-label="Menu">
    ${MENU.map(a).join('')}
    <div class="petits">${AUSSI.map(a).join('')}<a class="num" href="${TEL_HREF}">Appeler le ${TEL}</a></div>
  </nav>
</header>`;
}

export function piedVitrine() {
  const li = (href, t) => `<li><a href="${href}">${t}</a></li>`;
  return `<footer class="pied">
  <div class="wrap">
    <p class="zone">Basé à Montferrier-sur-Lez. Je travaille avec les commerces et les artisans de ${COMMUNES.slice(0, -1).join(', ')}, ${COMMUNES.at(-1)} et alentours.</p>
    <div class="pied-cols">
      <div><b>Le site vitrine</b><ul>${li('/creation-site-internet', 'Création de site internet')}${li('/combien-coute-un-site-internet-a-montpellier', 'Tarifs')}${li('/refonte-site-internet-montpellier', 'Refonte de site')}${li('/realisations', 'Réalisations')}${li('/zone-intervention', "Zone d'intervention")}${li('/blog', 'Le blog')}</ul></div>
      <div><b>Aussi</b><ul>${li('/visite-virtuelle-360', 'Visite virtuelle 360°')}${li('/photo-video-drone', 'Photo et vidéo par drone')}${li('https://louetacam.fr/location-materiel-video-montpellier-alentours', 'Location de matériel')}${li('/services/identite-visuelle', 'Identité visuelle')}${li('/services/reseaux-sociaux', 'Réseaux sociaux')}</ul></div>
      <div><b>Moi</b><ul>${li('/a-propos', 'Qui suis-je')}${li('/contact', 'Être rappelé')}</ul></div>
      <div><b>Contact</b><ul><li><a class="num" href="${TEL_HREF}">${TEL}</a></li>${li(WHATSAPP, 'WhatsApp')}${li(`mailto:${EMAIL}`, EMAIL)}</ul></div>
    </div>
    <div class="bas"><span>${NOM} · ${PRENOM}, entrepreneur individuel · prix TTC, TVA non applicable, art. 293 B du CGI</span><span><a href="/mentions-legales">Mentions légales</a> · <a href="/confidentialite">Confidentialité</a> · <a href="/cgv">CGV</a></span></div>
  </div>
</footer>`;
}

export function barreAppel() {
  return `<div class="barre-appel">
  <a class="btn" href="${TEL_HREF}">${ICONE_TEL}Appeler</a>
  <a class="btn clair" href="${WHATSAPP}">${ICONE_WA}WhatsApp</a>
</div>`;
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
      image: `${SITE}/assets/img/og-499.jpg`,
      logo: `${SITE}/assets/img/logo.png`,
      description: 'Création de sites vitrines pour les artisans et les commerçants de Montpellier et alentours.',
      priceRange: '499 € - 890 €',
      founder: { '@id': `${SITE}/#dorian` },
      address: { '@type': 'PostalAddress', addressLocality: 'Montferrier-sur-Lez', postalCode: '34980', addressCountry: 'FR' },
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
 * @param {string} o.contenu HTML de la page
 * @param {string} [o.nav]   clé du menu actif
 * @param {Array}  [o.fil]   fil d'Ariane [[texte, href], ...] (le dernier est la page)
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
  const image = `${SITE}${o.image || '/assets/img/og-499.jpg'}`;
  const imageAlt = o.imageAlt || "L'Agence du Sud : le site internet de votre commerce pour 499 € TTC, montré sur un MacBook et un iPhone (site de démo)";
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
<meta name="theme-color" content="#f6f3ee">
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
<link rel="preload" href="/assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/vitrine.css?v=${VERSION_VITRINE}">
${o.tete_html || ''}<script type="application/ld+json">${jsonld(graph)}</script>
</head>
<body${o.classe ? ` class="${o.classe}"` : ''}>
<a class="skip" href="#contenu">Aller au contenu</a>
${navVitrine(o.nav, o.chemin === '/')}
<main id="contenu">
${o.contenu}
</main>
${o.fil && o.fil.length > 1 ? `<nav class="fil-v" aria-label="Fil d'Ariane"><ol class="wrap">${o.fil.map(([t, h], i) => i === o.fil.length - 1 ? `<li><span aria-current="page">${t}</span></li>` : `<li><a href="${h}">${t}</a></li>`).join('')}</ol></nav>` : ''}
${piedVitrine()}
${barreAppel()}
<script src="/assets/vitrine.js?v=${VERSION_VITRINE}" defer></script>
<script defer src="/_vercel/insights/script.js"></script>
<script defer src="/_vercel/speed-insights/script.js"></script>
${o.fin_html || ''}</body>
</html>
`;
}
