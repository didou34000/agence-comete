// L'Agence du Sud : génère les fragments des pages de location (hub + une fiche par appareil)
// dans pages-src/location/, à partir du catalogue data/location.js et des textes data/location-editorial.js.
// scripts/assembler.mjs les insère ensuite dans le gabarit commun (en-tête, souche, schema, sitemap).
// Ne modifiez pas les fichiers de pages-src/location/ à la main : ils sont réécrits à chaque construction.
// Lancer : node scripts/construire-location.mjs && node scripts/assembler.mjs

import { writeFile, mkdir } from 'node:fs/promises';
import { products, packs, faqs, durations } from '../data/location.js';
import { productEditorial } from '../data/location-editorial.js';
import { SITE, esc } from './gabarit.mjs';

const racine = new URL('../', import.meta.url);
const dossier = new URL('pages-src/location/', racine);
const HUB = 'location-materiel-montpellier';
const MAJ = '2026-12-07';
const DGAC = 'https://www.ecologie.gouv.fr/politiques-publiques/exploitation-drones-categorie-ouverte';

const euro = (n) => `${n}&nbsp;€`;
const minDemi = Math.min(...products.map((p) => p.halfDayPrice));
const depots = products.map((p) => p.deposit);
const court = { 'insta360-x5': 'Insta360 X5', 'ray-ban-meta': 'Ray-Ban Meta', 'dji-mini-2-se': 'DJI Mini 2 SE' };
const nom = (p) => esc(p.name).replace(' Gen 2', '&nbsp;Gen&nbsp;2');
const demande = (p) => `/${HUB}?materiel=${p.id}#reservation`;
const zone = [{ '@type': 'City', name: 'Montpellier' }, { '@type': 'AdministrativeArea', name: 'Hérault' }];
const entreprise = { '@id': `${SITE}/#entreprise` };

// Visuels du fabricant : fond transparent, posés sur le tirage blanc.
function visuel(p, { prio = false, sizes = '(max-width: 960px) 45vw, 280px' } = {}) {
  const lunettes = p.id === 'ray-ban-meta';
  const dims = lunettes ? 'width="460" height="264"' : 'width="1200" height="1200"';
  const srcset = lunettes ? '' : ` srcset="${p.image.replace('.webp', '-600.webp')} 600w, ${p.image} 1200w" sizes="${sizes}"`;
  return `<img src="${p.image}"${srcset} alt="${esc(p.imageAlt)}" ${dims} ${prio ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

const produitSchema = (p) => ({
  '@type': 'Product',
  '@id': `${SITE}/${p.slug}#produit`,
  name: p.name,
  description: p.description,
  image: SITE + p.image,
  url: `${SITE}/${p.slug}`,
  brand: { '@type': 'Brand', name: p.brand },
  offers: [['demi-journée', p.halfDayPrice], ['journée', p.dayPrice]].map(([duree, prix]) => ({
    '@type': 'Offer',
    name: `Location à la ${duree} : ${p.name}`,
    price: String(prix),
    priceCurrency: 'EUR',
    url: `${SITE}/${p.slug}`,
    businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
    seller: entreprise,
  })),
});

const enTete = (fm) => `<!--page ${JSON.stringify(fm, null, 2)} -->
<!-- Fichier généré par scripts/construire-location.mjs : modifiez data/location.js ou data/location-editorial.js. -->
`;
const scriptPage = '<script type="module" src="/location.js?v=20261207"></script>\n';

// ---------- Formulaire de demande (hub) ----------
const puce = (name, value, texte, type = 'checkbox', extra = '') =>
  `<label class="puce"><input type="${type}" name="${name}" value="${value}"${extra}><span>${texte}</span></label>`;

const formulaire = `<form class="form-loc" id="formLocation" action="/api/location" method="post">
            <div class="champs">
              <label><span>Nom</span><input name="nom" autocomplete="family-name" maxlength="100" required></label>
              <label><span>Prénom</span><input name="prenom" autocomplete="given-name" maxlength="100" required></label>
              <label><span>Téléphone</span><input name="tel" type="tel" autocomplete="tel" inputmode="tel" placeholder="06 12 34 56 78" maxlength="40" required></label>
              <label><span>E-mail</span><input name="email" type="email" autocomplete="email" placeholder="vous@exemple.fr" maxlength="160" required></label>
            </div>
            <fieldset><legend>Matériel <small>(un ou plusieurs)</small></legend>
              <div class="puces">${products.map((p) => puce('materiel', p.id, esc(p.name))).join('')}</div>
            </fieldset>
            <div class="champs">
              <label><span>Durée</span><select name="duree" required>${Object.entries(durations).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
              <label><span>Date souhaitée</span><input type="date" name="date" required></label>
            </div>
            <fieldset class="loc-accessory-form" hidden><legend>Accessoires <small>(facultatif)</small></legend>
              <p class="note">Options et tarifs confirmés avec vous, selon disponibilité.</p>
${products.filter((p) => p.optionalAccessories.some((a) => a.enabled)).map((p) => `              <div class="loc-acc-group" data-accessories-for="${p.id}"><p class="note">${esc(p.name)}</p><div class="puces">${p.optionalAccessories.filter((a) => a.enabled).map((a) => puce('accessoires', a.id, `${esc(a.name)}${a.price === null ? '' : ` · ${euro(a.price)}`}`)).join('')}</div></div>`).join('\n')}
            </fieldset>
            <label><span>Message <small>(facultatif)</small></span><textarea name="message" rows="3" maxlength="5000" placeholder="Votre projet, un lieu, une question"></textarea></label>
            <input name="pack" type="hidden" value=""><p class="loc-pack-note note" hidden></p>
            <div class="piege" aria-hidden="true"><label>Ne pas remplir<input name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
            <button class="btn" type="submit">Vérifier la disponibilité</button>
            <p class="loc-form-status form-err" role="status" aria-live="polite" tabindex="-1"></p>
            <div class="loc-success" hidden tabindex="-1">
              <p><b>Demande reçue.</b> Je vous confirme rapidement la disponibilité et le créneau de retrait.</p>
              <p>Un détail à ajouter&nbsp;? <a href="{{TEL_HREF}}">{{TEL}}</a></p>
            </div>
            <p class="note">Les champs sans mention «&nbsp;facultatif&nbsp;» sont nécessaires. Vos coordonnées servent uniquement à traiter votre demande. <a href="/confidentialite">Confidentialité</a></p>
          </form>`;

const carteV = (p) => `<a class="produit-carte" href="/${p.slug}">
          <figure>${visuel(p)}</figure>
          <span class="cat">${esc(p.category)}</span>
          <h3>${nom(p)}</h3>
          <p>${esc(p.tagline)}</p>
          <p class="des">dès <b class="num">${euro(p.halfDayPrice)}</b> la demi-journée</p>
        </a>`;

const faqV = (entrees) => `<div class="faq">
${entrees.map(([q, r]) => `      <details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n')}
    </div>`;

// ---------- Hub ----------
const [x5, rayban, dji] = ['insta360-x5', 'ray-ban-meta', 'dji-mini-2-se'].map((id) => products.find((p) => p.id === id));

const hub = enTete({
  sortie: `${HUB}.html`,
  chemin: `/${HUB}`,
  titre: 'Location caméra 360°, Ray-Ban Meta et drone à Montpellier',
  description: `Location de matériel vidéo à Montpellier dès ${minDemi} € : Insta360 X5, Ray-Ban Meta Gen 2 et drone DJI Mini 2 SE. Tarifs, accessoires et demande de réservation.`,
  nav: 'location',
  style: 'vitrine',
  priorite: 0.5,
  maj: MAJ,
  fil: [['Accueil', '/'], ['Location de matériel', '']],
  imageAlt: 'L’Agence du Sud, location de matériel vidéo à Montpellier',
  schema: [
    { '@type': 'Service', '@id': `${SITE}/${HUB}#service`, name: 'Location de matériel vidéo à Montpellier', serviceType: 'Location de matériel photo et vidéo', provider: entreprise, areaServed: zone, url: `${SITE}/${HUB}` },
    ...products.map(produitSchema),
  ],
  fin_html: scriptPage,
}) + `
<section class="tete" aria-labelledby="t-h1">
  <h1 id="t-h1">Location de matériel vidéo à Montpellier.</h1>
  <p class="sous">Je loue mon propre matériel&nbsp;: une caméra 360°, des lunettes qui filment et un petit drone. À la demi-journée ou à la journée, avec retrait sur rendez-vous à Montpellier.</p>
  <div class="actions"><a class="btn" href="#reservation">Vérifier une date</a><a class="lien" href="{{TEL_HREF}}">{{TEL}}</a></div>
  <div class="trio-produits">
${products.map((p, i) => `    <a href="/${p.slug}"><figure>${visuel(p, { prio: i === 0, sizes: '(max-width: 600px) 30vw, 280px' })}</figure><b>${nom(p)}</b><span>dès ${euro(p.halfDayPrice)}</span></a>`).join('\n')}
  </div>
  <p class="legende-cas" style="margin-top:8px">Visuels du fabricant, à titre d'illustration.</p>
</section>

<section class="bloc" id="tarifs" aria-labelledby="t-tarifs">
  <div class="wrap">
    <div class="entete"><h2 id="t-tarifs">Les tarifs.</h2><p>Plusieurs jours&nbsp;: tarif sur demande. Un dépôt de garantie est demandé au retrait, de ${euro(Math.min(...depots))} à ${euro(Math.max(...depots))} selon l'appareil&nbsp;; sauf incident, il n'est pas encaissé.</p></div>
    <div class="table-defile">
    <table class="tableau">
      <caption class="sr-only">Tarifs de location du matériel</caption>
      <thead><tr><th scope="col">Matériel</th><th scope="col" class="r">Demi-journée</th><th scope="col" class="r">Journée</th></tr></thead>
      <tbody>
${products.map((p) => `        <tr><th scope="row"><a href="/${p.slug}">${nom(p)}</a><br><small class="cat">${esc(p.category)}</small></th><td class="r num">${euro(p.halfDayPrice)}</td><td class="r num">${euro(p.dayPrice)}</td></tr>`).join('\n')}
      </tbody>
    </table>
    </div>
  </div>
</section>

<section class="tuile centre" aria-labelledby="t-etapes">
  <div class="wrap">
    <h2 id="t-etapes">Comment ça se passe.</h2>
    <ol class="etapes">
      <li><span class="n">1</span><b>Vous choisissez</b><span>Le matériel et la date.</span></li>
      <li><span class="n">2</span><b>Je confirme</b><span>La disponibilité et le créneau de retrait.</span></li>
      <li><span class="n">3</span><b>Vous récupérez</b><span>Le matériel chargé et vérifié.</span></li>
      <li><span class="n">4</span><b>Vous rendez</b><span>Au créneau prévu.</span></li>
    </ol>
  </div>
</section>

<section class="bloc gris" id="materiel" aria-labelledby="t-materiel">
  <div class="wrap">
    <div class="entete"><h2 id="t-materiel">Trois appareils, trois façons de filmer.</h2><p>Chaque fiche dit ce qui est fourni, ce qui est en option, la fiche technique et les questions qu'on me pose le plus.</p></div>
    <div class="cartes produits">
      ${products.map(carteV).join('\n      ')}
    </div>
  </div>
</section>

<section class="bloc" id="choisir" aria-labelledby="t-choisir">
  <div class="wrap">
    <div class="entete"><h2 id="t-choisir">Lequel prendre&nbsp;?</h2><p>Tout dépend de ce que vous voulez rapporter. Un doute&nbsp;? Appelez, je vous dirai franchement lequel convient, ou si aucun ne convient.</p></div>
    <dl class="lignes">
${products.map((p) => `      <div><dt><a href="/${p.slug}">${esc(p.name)}</a></dt><dd>${esc(p.choice)}</dd></div>`).join('\n')}
    </dl>
  </div>
</section>

<section class="bloc gris" id="durees" aria-labelledby="t-durees">
  <div class="wrap">
    <div class="entete"><h2 id="t-durees">Demi-journée, journée ou plusieurs jours&nbsp;?</h2></div>
    <div class="cartes">
      <div class="carte"><h3>Une demi-journée</h3><p>Pour essayer les lunettes, tourner quelques plans ou filmer une activité courte. Ray-Ban Meta ${euro(rayban.halfDayPrice)}, Insta360 X5 ${euro(x5.halfDayPrice)}, drone ${euro(dji.halfDayPrice)}.</p></div>
      <div class="carte"><h3>Une journée</h3><p>Pour une sortie, un événement ou plusieurs lieux de tournage&nbsp;: Ray-Ban Meta ${euro(rayban.dayPrice)}, Insta360 X5 ${euro(x5.dayPrice)}, drone ${euro(dji.dayPrice)}. Gardez du temps pour la prise en main et le transfert des fichiers.</p></div>
      <div class="carte"><h3>Plusieurs jours</h3><p>Pour un voyage ou un projet qui s'étale&nbsp;: donnez vos dates de départ et de retour, je propose un tarif selon la durée et le matériel. Aucun forfait week-end n'est appliqué d'office.</p></div>
    </div>
  </div>
</section>

<section class="bloc" id="packs" aria-labelledby="t-packs">
  <div class="wrap">
    <div class="entete"><h2 id="t-packs">Plusieurs points de vue, un seul retrait.</h2><p>Les packs se demandent comme une location simple. Le tarif est calculé selon votre projet et vous est donné avant toute confirmation.</p></div>
    <dl class="lignes">
${packs.map((k) => `      <div><dt><a data-pack="${k.id}" href="?pack=${k.id}#reservation">${esc(k.name)}</a></dt><dd>${esc(k.description)}</dd><dd class="val${k.price === null ? ' attente' : ' num'}">${k.price === null ? 'sur demande' : euro(k.price)}</dd></div>`).join('\n')}
    </dl>
  </div>
</section>

<section class="tuile gris" id="reservation" aria-labelledby="t-reservation">
  <div class="wrap resa">
    <div>
      <h2 id="t-reservation">Vérifier une date.</h2>
      <p>Une date, un appareil, une idée&nbsp;: envoyez la demande. Je vérifie la disponibilité et fixe avec vous le créneau de retrait.</p>
      <p class="note">Aucun paiement à cette étape. La location n'est confirmée qu'après notre échange.</p>
      <p>Plus simple par téléphone&nbsp;?</p>
      <a class="tel-geant num" href="{{TEL_HREF}}">{{TEL}}</a>
    </div>
    ${formulaire}
  </div>
</section>

<section class="bloc" aria-labelledby="t-retrait">
  <div class="wrap cote">
    <div><h2 id="t-retrait">À Montpellier, sur rendez-vous.</h2></div>
    <div>
      <p>Le matériel se récupère sur rendez-vous à Montpellier. L'adresse et le créneau vous sont donnés à la confirmation.</p>
      <p>Vous venez de Castelnau-le-Lez, Lattes, Pérols, Juvignac ou d'une commune voisine&nbsp;? On organise le créneau ensemble avant votre départ.</p>
      <p class="note">Également à proximité&nbsp;: Le Crès, Jacou, Clapiers, Montferrier-sur-Lez, Saint-Clément-de-Rivière, Mauguio, Baillargues, Saint-Jean-de-Védas et Grabels.</p>
    </div>
  </div>
</section>

<section class="bloc gris" id="faq" aria-labelledby="t-faq">
  <div class="wrap">
    <h2 class="centre" id="t-faq">Avant de réserver.</h2>
    ${faqV(faqs)}
    <p class="centre note" style="margin-top:24px">Drone&nbsp;: <a href="${DGAC}" target="_blank" rel="noopener">les règles officielles de la DGAC</a>.</p>
  </div>
</section>

<section class="bloc" aria-labelledby="t-suite">
  <div class="wrap">
    <div class="entete"><h2 id="t-suite">Vous préférez me confier la prise de vue&nbsp;?</h2></div>
    <div class="cartes">
      <a class="carte" href="/photo-video-drone"><h3>Photo et vidéo par drone</h3><p>Je viens filmer votre lieu.</p></a>
      <a class="carte" href="/visite-virtuelle-360"><h3>Visite virtuelle 360°</h3><p>90&nbsp;€, sans abonnement.</p></a>
    </div>
  </div>
</section>
`;

// ---------- Fiches produit ----------
const titresUsages = {
  'insta360-x5': 'Un seul tournage, tous les cadrages',
  'ray-ban-meta': 'Votre regard, les mains libres',
  'dji-mini-2-se': 'Un peu de hauteur, un autre regard',
};

function special(p) {
  if (p.id === 'insta360-x5') return `
<section class="bloc gris" aria-labelledby="t-voiture">
  <div class="wrap cote">
    <div>
      <h2 id="t-voiture">La route, sous tous les angles.</h2>
      <p>Fixée sur votre véhicule, la X5 donne des plans qu'une caméra classique ne peut pas faire&nbsp;: la voiture vue de dessus, la route devant et le paysage autour, dans la même prise.</p>
      <p class="note">Support et tarif sur demande. Fixation sécurisée et consignes du fabricant à respecter.</p>
      <a class="lien" href="/${HUB}?pack=road-trip#reservation">Demander le pack road trip</a>
    </div>
    <figure><div class="media"><img src="/assets/img/mini-360-poster.webp" alt="Mini Cooper filmée de dessus en roulant, avec une caméra 360°" width="1600" height="900" loading="lazy" decoding="async"></div><figcaption>Un exemple tourné par L'Agence du Sud.</figcaption></figure>
  </div>
</section>
`;
  if (p.id === 'ray-ban-meta') return `
<section class="bloc gris" aria-labelledby="t-prise">
  <div class="wrap cote">
    <div>
      <h2 id="t-prise">Les premières minutes.</h2>
      <ol class="liste-num">
        <li>Téléchargez l'application Meta AI.</li>
        <li>Connectez-vous à votre compte Meta.</li>
        <li>Associez les lunettes à votre téléphone.</li>
        <li>Filmez, photographiez, récupérez vos contenus.</li>
        <li>Au retour, les lunettes sont réinitialisées avant la location suivante.</li>
      </ol>
      <p class="note">Smartphone compatible, application Meta AI et compte Meta nécessaires. Transférez vos photos et vidéos avant de rendre les lunettes.</p>
    </div>
    <aside class="carte"><h3>Le bon réflexe</h3><p>Quand vous filmez, respectez la vie privée et le droit à l'image des personnes présentes. Une diode sur la monture indique qu'un enregistrement est en cours.</p></aside>
  </div>
</section>
`;
  return `
<section class="tuile noir" aria-labelledby="t-regles">
  <div class="wrap">
    <div class="entete"><h2 id="t-regles">Un petit drone, de vraies règles.</h2>
      <p>Le vol reste sous la responsabilité du télépilote. Avant chaque vol, vérifiez la réglementation et les restrictions de la zone. Peser moins de 250&nbsp;g ne veut pas dire pouvoir voler partout&nbsp;: autour de Montpellier, l'aéroport et le centre-ville sont des zones contrôlées.</p>
      <a class="lien" href="${DGAC}" target="_blank" rel="noopener">Les règles officielles de la DGAC</a>
    </div>
  </div>
</section>
`;
}

function fiche(p) {
  const g = productEditorial(p);
  const acc = p.optionalAccessories.filter((a) => a.enabled);
  const autres = products.filter((x) => x.id !== p.id);
  const h1 = `Location ${p.id === 'dji-mini-2-se' ? 'drone ' : ''}${p.name} à Montpellier`;
  return enTete({
    sortie: `${p.slug}.html`,
    chemin: `/${p.slug}`,
    titre: p.seoTitle,
    description: p.seoDescription,
    nav: 'location',
    style: 'vitrine',
    priorite: 0.4,
    maj: MAJ,
    fil: [['Accueil', '/'], ['Location de matériel', `/${HUB}`], [p.name, '']],
    schema: [
      { '@type': 'Service', '@id': `${SITE}/${p.slug}#service`, name: `Location ${p.name} à Montpellier`, serviceType: `Location ${p.category}`, provider: entreprise, areaServed: zone, url: `${SITE}/${p.slug}` },
      produitSchema(p),
    ],
    fin_html: scriptPage,
  }) + `
<section class="bloc fiche-produit" aria-labelledby="t-h1" data-product="${p.id}">
  <div class="wrap cote">
    <figure class="produit-visuel">
      ${visuel(p, { prio: true, sizes: '(max-width: 980px) 90vw, 520px' })}
      <figcaption>${esc(p.category)}. Visuel du fabricant.</figcaption>
    </figure>
    <div>
      <h1 id="t-h1">${esc(h1)}.</h1>
      <p class="sous-g">${esc(p.tagline)} ${esc(p.description)}</p>
      <dl class="prix-loc">
        <div><dt>Demi-journée</dt><dd class="num">${euro(p.halfDayPrice)}</dd></div>
        <div><dt>Journée</dt><dd class="num">${euro(p.dayPrice)}</dd></div>
        <div><dt>Plusieurs jours</dt><dd>sur demande</dd></div>
        <div><dt>Dépôt de garantie</dt><dd class="num">${euro(p.deposit)}</dd></div>
      </dl>
      <p class="note">${p.id === 'insta360-x5' ? 'Tarifs de lancement. ' : ''}Le dépôt est demandé au retrait et n'est pas encaissé sauf incident.</p>
      <fieldset class="choix-duree"><legend>Votre durée</legend>
        <div class="puces">${Object.entries(durations).map(([v, t], i) => puce('product-duration', v, t, 'radio', i === 0 ? ' checked' : '')).join('')}</div>
      </fieldset>
${acc.length ? `      <details class="loc-acc"><summary>Ajouter des accessoires</summary>
        <p class="note">En option, selon disponibilité. Le tarif vous est confirmé avant votre accord.</p>
        <div class="puces">${acc.map((a) => puce('product-accessory', a.id, `${esc(a.name)}${a.price === null ? '' : ` · ${euro(a.price)}`}`)).join('')}</div>
      </details>
` : ''}      <a class="btn" data-product-cta href="${demande(p)}">Vérifier la disponibilité</a>
      <p class="note">Une demande, sans paiement. La disponibilité vous est confirmée avant tout engagement.</p>
    </div>
  </div>
</section>

<section class="bloc gris" aria-labelledby="t-usages">
  <div class="wrap cote">
    <div>
      <h2 id="t-usages">${titresUsages[p.id]}.</h2>
      <p>${esc(g.intro)}</p>
    </div>
    <ul class="coches">
${p.uses.map((u) => `      <li>${esc(u)}</li>`).join('\n')}
    </ul>
  </div>
</section>
${special(p)}
<section class="bloc" id="equipement" aria-labelledby="t-sac">
  <div class="wrap cote" style="align-items:start">
    <div>
      <h2 id="t-sac">Dans le sac.</h2>
      <ul class="coches" style="margin-top:20px">
${p.includedAccessories.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ul>
      <p class="note">${esc(p.inclusionNote)}</p>
    </div>
    <div>
      <h3 class="h3-bloc">La fiche technique</h3>
      <dl class="lignes compacte">
${p.specifications.map(([k, v]) => `        <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
      </dl>
      <p class="note"><a href="${p.source}" target="_blank" rel="noopener">Informations du fabricant</a>. Les performances varient selon les conditions d'utilisation.</p>
    </div>
  </div>
</section>

<section class="bloc gris" id="usages" aria-labelledby="t-guide">
  <div class="wrap">
    <div class="entete"><h2 id="t-guide">${esc(g.heading)}.</h2></div>
    <div class="cartes">
${g.uses.map(([t, x]) => `      <div class="carte"><h3>${esc(t)}</h3><p>${esc(x)}</p></div>`).join('\n')}
    </div>
  </div>
</section>

<section class="bloc" id="retrait" aria-labelledby="t-prep">
  <div class="wrap cote">
    <div><h2 id="t-prep">Préparer le retrait.</h2></div>
    <div>
      <p>${esc(g.preparation)}</p>
      <p>Le retrait et le retour se font sur rendez-vous à Montpellier, aux créneaux convenus à la confirmation.</p>
      <ul class="coches" style="margin-top:16px">
${g.related.map(([href, label]) => `        <li><a href="${href}">${esc(label)}</a></li>`).join('\n')}
      </ul>
    </div>
  </div>
</section>

<section class="bloc gris" id="faq" aria-labelledby="t-faq">
  <div class="wrap">
    <h2 class="centre" id="t-faq">Location ${esc(p.name)}&nbsp;: vos questions.</h2>
    ${faqV(g.faqs)}
${p.id === 'dji-mini-2-se' ? `    <p class="centre note" style="margin-top:24px">Drone&nbsp;: <a href="${DGAC}" target="_blank" rel="noopener">les règles officielles de la DGAC</a>.</p>\n` : ''}  </div>
</section>

<section class="tuile centre" aria-labelledby="t-date">
  <div class="wrap">
    <h2 id="t-date">Une date en tête&nbsp;?</h2>
    <p class="chapeau">Je vérifie que le matériel est libre et fixe avec vous le créneau de retrait. Aucun paiement à cette étape.</p>
    <div class="actions" style="display:flex;gap:24px;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:28px"><a class="btn" data-product-cta href="${demande(p)}">Vérifier la disponibilité</a><a class="lien" href="{{TEL_HREF}}">{{TEL}}</a></div>
  </div>
</section>

<section class="bloc gris" aria-labelledby="t-autres">
  <div class="wrap">
    <div class="entete"><h2 id="t-autres">Un autre point de vue&nbsp;?</h2><a class="lien" href="/${HUB}">Tout le matériel, les packs et la caution</a></div>
    <div class="cartes produits deux">
      ${autres.map(carteV).join('\n      ')}
    </div>
  </div>
</section>
`;
}

await mkdir(dossier, { recursive: true });
await writeFile(new URL(`${HUB}.html`, dossier), hub);
for (const p of products) await writeFile(new URL(`${p.slug}.html`, dossier), fiche(p));
console.log(`Location : ${1 + products.length} fragments écrits dans pages-src/location/.`);
