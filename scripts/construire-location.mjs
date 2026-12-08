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

const carte = (p, i) => `<a class="print loc-item" href="/${p.slug}" style="--r:${['-1deg', '0.8deg', '-0.5deg'][i % 3]}">
            <figure>${visuel(p)}</figure>
            <span class="lbl">${p.number} · ${esc(p.category)}</span>
            <h3>${nom(p)}</h3>
            <p>${esc(p.tagline)}</p>
            <p class="loc-from">dès <span class="hand num">${euro(p.halfDayPrice)}</span> la demi-journée</p>
          </a>`;

const faqBloc = (entrees) => `<div class="faq">
${entrees.map(([q, r], i) => `          <details${i === 0 ? ' open' : ''}><summary><span class="lbl">Art. ${i + 1}</span>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n')}
        </div>`;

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
  `<label class="chip"><input type="${type}" name="${name}" value="${value}"${extra}><span>${texte}</span></label>`;

const formulaire = `<form class="accord-box loc-form" id="formLocation" action="/api/location" method="post">
            <span class="ttl">Demande de location</span>
            <div class="loc-fields">
              <label class="line-in"><span class="lbl">Nom</span><input name="nom" autocomplete="family-name" maxlength="100" required></label>
              <label class="line-in"><span class="lbl">Prénom</span><input name="prenom" autocomplete="given-name" maxlength="100" required></label>
              <label class="line-in"><span class="lbl">Téléphone</span><input name="tel" type="tel" autocomplete="tel" inputmode="tel" placeholder="06 .. .. .. .." maxlength="40" required></label>
              <label class="line-in"><span class="lbl">E-mail</span><input name="email" type="email" autocomplete="email" placeholder="vous@exemple.fr" maxlength="160" required></label>
            </div>
            <fieldset class="loc-set"><legend class="lbl">Matériel <span class="opt-tag">(un ou plusieurs)</span></legend>
              <div class="loc-checks">${products.map((p) => puce('materiel', p.id, esc(p.name))).join('')}</div>
            </fieldset>
            <div class="loc-fields">
              <label class="line-in"><span class="lbl">Durée</span><select name="duree" required>${Object.entries(durations).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
              <label class="line-in"><span class="lbl">Date souhaitée</span><input type="date" name="date" required></label>
            </div>
            <fieldset class="loc-set loc-accessory-form" hidden><legend class="lbl">Accessoires <span class="opt-tag">(facultatif)</span></legend>
              <p class="small">Options et tarifs confirmés avec vous, selon disponibilité.</p>
${products.filter((p) => p.optionalAccessories.some((a) => a.enabled)).map((p) => `              <div class="loc-acc-group" data-accessories-for="${p.id}"><p class="loc-acc-title">${esc(p.name)}</p><div class="loc-checks">${p.optionalAccessories.filter((a) => a.enabled).map((a) => puce('accessoires', a.id, `${esc(a.name)}${a.price === null ? '' : ` · ${euro(a.price)}`}`)).join('')}</div></div>`).join('\n')}
            </fieldset>
            <label class="line-in"><span class="lbl">Message <span class="opt-tag">(facultatif)</span></span><textarea name="message" rows="3" maxlength="5000" placeholder="Votre idée, vos créneaux, les dates si vous partez plusieurs jours…"></textarea></label>
            <input name="pack" type="hidden" value=""><p class="loc-pack-note" hidden></p>
            <div class="trap" aria-hidden="true"><label>Ne pas remplir<input name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
            <div class="btns"><button class="btn btn--ok" type="submit"><span class="box">{{CHECK}}</span>Vérifier la disponibilité</button></div>
            <p class="loc-form-status form-err" role="status" aria-live="polite" tabindex="-1"></p>
            <div class="loc-success" hidden tabindex="-1">
              <span class="stamp">Demande reçue</span>
              <p>Je vous confirme rapidement la disponibilité et le créneau de retrait.</p>
              <p class="or"><span>Un détail à ajouter&nbsp;?</span><a class="hand num" href="{{TEL_HREF}}">{{TEL}}</a></p>
            </div>
            <p class="small">Les champs sans mention «&nbsp;facultatif&nbsp;» sont nécessaires. Vos coordonnées servent uniquement à traiter votre demande. <a href="/confidentialite">Confidentialité</a></p>
          </form>`;

// ---------- Hub ----------
const [x5, rayban, dji] = ['insta360-x5', 'ray-ban-meta', 'dji-mini-2-se'].map((id) => products.find((p) => p.id === id));

const hub = enTete({
  sortie: `${HUB}.html`,
  chemin: `/${HUB}`,
  titre: 'Location caméra 360°, Ray-Ban Meta et drone à Montpellier',
  description: `Location de matériel vidéo à Montpellier dès ${minDemi} € : Insta360 X5, Ray-Ban Meta Gen 2 et drone DJI Mini 2 SE. Tarifs, accessoires et demande de réservation.`,
  nav: 'location',
  priorite: 0.5,
  maj: MAJ,
  fil: [['Accueil', '/'], ['Location de matériel', '']],
  tete: { libelle: 'Bon de location', champs: [['Retrait', 'Montpellier'], ['Dès', `${minDemi} €`]] },
  imageAlt: 'L’Agence du Sud, location de matériel vidéo à Montpellier',
  schema: [
    { '@type': 'Service', '@id': `${SITE}/${HUB}#service`, name: 'Location de matériel vidéo à Montpellier', serviceType: 'Location de matériel photo et vidéo', provider: entreprise, areaServed: zone, url: `${SITE}/${HUB}` },
    ...products.map(produitSchema),
  ],
  fin_html: scriptPage,
}) + `
    <section class="hero row" aria-labelledby="t-objet">
      <span class="lbl">Objet</span>
      <div>
        <h1 id="t-objet">Location de matériel vidéo à Montpellier</h1>
        <p class="lede">Je loue mon propre matériel&nbsp;: une caméra 360°, des lunettes qui filment et un petit drone. À la demi-journée ou à la journée, avec retrait sur rendez-vous à Montpellier.</p>
        <div class="hero-grid">
          <div>
            <table class="dtable dtable--compare dtable--loc">
              <caption class="sr-only">Tarifs de location du matériel</caption>
              <thead><tr><th scope="col">Matériel</th><th scope="col" class="r">Demi-journée</th><th scope="col" class="r">Journée</th></tr></thead>
              <tbody>
${products.map((p, i) => `                <tr><th scope="row"><a href="/${p.slug}">${nom(p)}</a><span class="cat">${esc(p.category)}</span></th><td class="r"><span class="hand num write" style="--w:${(0.9 + i * 0.3).toFixed(2)}s;--d:.35s">${euro(p.halfDayPrice)}</span></td><td class="r"><span class="hand num write" style="--w:${(1.05 + i * 0.3).toFixed(2)}s;--d:.35s">${euro(p.dayPrice)}</span></td></tr>`).join('\n')}
              </tbody>
            </table>
            <p class="small loc-under">Plusieurs jours&nbsp;: tarif sur demande. Un dépôt de garantie est demandé au retrait, de ${euro(Math.min(...depots))} à ${euro(Math.max(...depots))} selon l'appareil&nbsp;; sauf incident, il n'est pas encaissé.</p>
          </div>
          <div class="accord-box loc-how">
            <span class="ttl">Comment ça se passe</span>
            <ol class="loc-steps">
              <li>Vous choisissez le matériel et la date.</li>
              <li>Je confirme la disponibilité et le créneau de retrait.</li>
              <li>Vous récupérez le matériel chargé et vérifié.</li>
              <li>Vous le rendez au créneau prévu.</li>
            </ol>
            <div class="btns"><a class="btn btn--ok" href="#reservation"><span class="box">{{CHECK}}</span>Vérifier une date</a></div>
            <p class="or"><span>ou appelez le</span><a class="hand num" href="{{TEL_HREF}}">{{TEL}}</a></p>
          </div>
        </div>
      </div>
    </section>

    <section class="part row" id="materiel" aria-labelledby="t-materiel">
      <span class="lbl">Matériel</span>
      <div>
        <div class="intro">
          <h2 id="t-materiel">Trois appareils, trois façons de filmer</h2>
          <p>Chaque fiche dit ce qui est fourni, ce qui est en option, la fiche technique et les questions qu'on me pose le plus.</p>
        </div>
        <div class="loc-items">
          ${products.map(carte).join('\n          ')}
        </div>
        <p class="small demos-note">Visuels du fabricant, à titre d'illustration.</p>
      </div>
    </section>

    <section class="part row" id="choisir" aria-labelledby="t-choisir">
      <span class="lbl">Choisir</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-choisir">Lequel prendre&nbsp;?</h2>
          <p>Tout dépend de ce que vous voulez rapporter. Un doute&nbsp;? Appelez, on vous dira franchement lequel convient, ou si aucun ne convient.</p>
        </div>
        <dl class="facts loc-choice">
${products.map((p) => `          <div><dt><a href="/${p.slug}">${esc(p.name)}</a></dt><dd>${esc(p.choice)}</dd></div>`).join('\n')}
        </dl>
      </div>
    </section>

    <section class="part row" id="durees" aria-labelledby="t-durees">
      <span class="lbl">Durées</span>
      <div>
        <div class="intro"><h2 id="t-durees">Demi-journée, journée ou plusieurs jours&nbsp;?</h2></div>
        <ol class="coupons coupons--3">
          <li><span class="n">½</span><h3>Une demi-journée</h3><p>Pour essayer les lunettes, tourner quelques plans ou filmer une activité courte. Ray-Ban Meta ${euro(rayban.halfDayPrice)}, Insta360 X5 ${euro(x5.halfDayPrice)}, drone ${euro(dji.halfDayPrice)}.</p></li>
          <li><span class="n">1</span><h3>Une journée</h3><p>Pour une sortie, un événement ou plusieurs lieux de tournage&nbsp;: Ray-Ban Meta ${euro(rayban.dayPrice)}, Insta360 X5 ${euro(x5.dayPrice)}, drone ${euro(dji.dayPrice)}. Gardez du temps pour la prise en main et le transfert des fichiers.</p></li>
          <li><span class="n">2+</span><h3>Plusieurs jours</h3><p>Pour un voyage ou un projet qui s'étale&nbsp;: donnez vos dates de départ et de retour, je propose un tarif selon la durée et le matériel. Aucun forfait week-end n'est appliqué d'office.</p><span class="note">sur demande</span></li>
        </ol>
      </div>
    </section>

    <section class="part row" id="packs" aria-labelledby="t-packs">
      <span class="lbl">Packs</span>
      <div>
        <div class="intro">
          <h2 id="t-packs">Plusieurs points de vue, un seul retrait</h2>
          <p>Les packs se demandent comme une location simple. Le tarif est calculé selon votre projet et vous est donné avant toute confirmation.</p>
        </div>
        <table class="dtable dtable--compare dtable--packs">
          <caption class="sr-only">Packs de location</caption>
          <thead><tr><th scope="col">Pack</th><th scope="col">Contenu</th><th scope="col" class="r">Tarif</th></tr></thead>
          <tbody>
${packs.map((k) => `            <tr><th scope="row"><a data-pack="${k.id}" href="?pack=${k.id}#reservation">${esc(k.name)}</a></th><td>${esc(k.description)}</td><td class="r"><span class="hand">${k.price === null ? 'sur demande' : euro(k.price)}</span></td></tr>`).join('\n')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="part row" id="reservation" aria-labelledby="t-reservation">
      <span class="lbl">Réservation</span>
      <div class="split loc-resa">
        <div class="stack">
          <h2 id="t-reservation">Vérifier une date</h2>
          <p>Une date, un appareil, une idée&nbsp;: envoyez la demande. Je vérifie la disponibilité et fixe avec vous le créneau de retrait.</p>
          <p class="small">Aucun paiement à cette étape. La location n'est confirmée qu'après notre échange.</p>
          <p class="or"><span>Plus simple par téléphone&nbsp;?</span><a class="hand num" href="{{TEL_HREF}}">{{TEL}}</a></p>
        </div>
        ${formulaire}
      </div>
    </section>

    <section class="part row" aria-labelledby="t-retrait">
      <span class="lbl">Retrait</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-retrait">À Montpellier, sur rendez-vous</h2>
        </div>
        <div class="stack">
          <p>Le matériel se récupère sur rendez-vous à Montpellier. L'adresse et le créneau vous sont donnés à la confirmation.</p>
          <p>Vous venez de Castelnau-le-Lez, Lattes, Pérols, Juvignac ou d'une commune voisine&nbsp;? On organise le créneau ensemble avant votre départ.</p>
          <p class="small">Également à proximité&nbsp;: Le Crès, Jacou, Clapiers, Montferrier-sur-Lez, Saint-Clément-de-Rivière, Mauguio, Baillargues, Saint-Jean-de-Védas et Grabels.</p>
        </div>
      </div>
    </section>

    <section class="part row" id="faq" aria-labelledby="t-faq">
      <span class="lbl">Conditions</span>
      <div>
        <div class="intro"><h2 id="t-faq">Avant de réserver</h2></div>
        ${faqBloc(faqs)}
        <p class="small loc-dgac">Drone&nbsp;: <a href="${DGAC}" target="_blank" rel="noopener">les règles officielles de la DGAC</a>.</p>
      </div>
    </section>

    <section class="part row" aria-labelledby="t-suite">
      <span class="lbl">Aussi</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-suite">Vous préférez confier la prise de vue&nbsp;?</h2>
        </div>
        <div class="stack">
          <p>L'agence réalise aussi les images elle-même&nbsp;: <a class="more" href="/photo-video-drone">la photo et la vidéo par drone</a> et <a class="more" href="/visite-virtuelle-360">la visite virtuelle 360°</a>.</p>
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
    <section class="part row" aria-labelledby="t-voiture">
      <span class="lbl">Pack voiture</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-voiture">La route, sous tous les angles</h2>
          <p>Fixée sur votre véhicule, la X5 donne des plans qu'une caméra classique ne peut pas faire&nbsp;: la voiture vue de dessus, la route devant et le paysage autour, dans la même prise.</p>
          <p class="small">Support et tarif sur demande. Fixation sécurisée et consignes du fabricant à respecter.</p>
          <p><a class="more" href="/${HUB}?pack=road-trip#reservation">Demander le pack road trip</a></p>
        </div>
        <figure class="media" style="--r:0.8deg"><img src="/assets/img/mini-360-poster.webp" alt="Mini Cooper filmée de dessus en roulant, avec une caméra 360°" width="1600" height="900" loading="lazy" decoding="async"><figcaption>Un exemple tourné par L'Agence du Sud.</figcaption></figure>
      </div>
    </section>
`;
  if (p.id === 'ray-ban-meta') return `
    <section class="part row" aria-labelledby="t-prise">
      <span class="lbl">Prise en main</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-prise">Les premières minutes</h2>
          <ol class="loc-setup">
            <li>Téléchargez l'application Meta AI.</li>
            <li>Connectez-vous à votre compte Meta.</li>
            <li>Associez les lunettes à votre téléphone.</li>
            <li>Filmez, photographiez, récupérez vos contenus.</li>
            <li>Au retour, les lunettes sont réinitialisées avant la location suivante.</li>
          </ol>
          <p class="small">Smartphone compatible, application Meta AI et compte Meta nécessaires. Transférez vos photos et vidéos avant de rendre les lunettes.</p>
        </div>
        <aside class="accord-box loc-notice">
          <span class="ttl">Le bon réflexe</span>
          <p>Quand vous filmez, respectez la vie privée et le droit à l'image des personnes présentes. Une diode sur la monture indique qu'un enregistrement est en cours.</p>
        </aside>
      </div>
    </section>
`;
  return `
    <section class="part row" aria-labelledby="t-regles">
      <span class="lbl">Avant de voler</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-regles">Un petit drone, de vraies règles</h2>
        </div>
        <div class="stack">
          <p>Le vol reste sous la responsabilité du télépilote. Avant chaque vol, vérifiez la réglementation et les restrictions de la zone. Peser moins de 250&nbsp;g ne veut pas dire pouvoir voler partout&nbsp;: autour de Montpellier, l'aéroport et le centre-ville sont des zones contrôlées.</p>
          <p><a class="more" href="${DGAC}" target="_blank" rel="noopener">Les règles officielles de la DGAC</a></p>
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
    priorite: 0.4,
    maj: MAJ,
    fil: [['Accueil', '/'], ['Location de matériel', `/${HUB}`], [p.name, '']],
    tete: { libelle: 'Fiche matériel', champs: [['Matériel', court[p.id]], ['Dès', `${p.halfDayPrice} €`]] },
    schema: [
      { '@type': 'Service', '@id': `${SITE}/${p.slug}#service`, name: `Location ${p.name} à Montpellier`, serviceType: `Location ${p.category}`, provider: entreprise, areaServed: zone, url: `${SITE}/${p.slug}` },
      produitSchema(p),
    ],
    fin_html: scriptPage,
  }) + `
    <section class="hero row" aria-labelledby="t-objet" data-product="${p.id}">
      <span class="lbl">Objet</span>
      <div>
        <h1 id="t-objet">${esc(h1)}</h1>
        <p class="lede">${esc(p.tagline)} ${esc(p.description)}</p>
        <div class="hero-grid loc-hero">
          <figure class="print print--solo loc-shot" style="--r:-1.2deg">
            ${visuel(p, { prio: true, sizes: '(max-width: 960px) 80vw, 460px' })}
            <figcaption class="small">${p.number} · ${esc(p.category)}. Visuel du fabricant.</figcaption>
          </figure>
          <div class="accord-box loc-book">
            <span class="ttl">Bon de location</span>
            <table class="dtable">
              <caption class="sr-only">Tarifs de location : ${esc(p.name)}</caption>
              <tbody>
                <tr><td>Demi-journée</td><td class="r"><span class="hand num write" style="--w:.9s;--d:.35s">${euro(p.halfDayPrice)}</span></td></tr>
                <tr><td>Journée</td><td class="r"><span class="hand num write" style="--w:1.1s;--d:.35s">${euro(p.dayPrice)}</span></td></tr>
                <tr><td>Plusieurs jours</td><td class="r"><span class="hand">sur demande</span></td></tr>
                <tr><td>Dépôt de garantie</td><td class="r"><span class="hand num">${euro(p.deposit)}</span></td></tr>
              </tbody>
            </table>
            <p class="small">${p.id === 'insta360-x5' ? 'Tarifs de lancement. ' : ''}Le dépôt est demandé au retrait et n'est pas encaissé sauf incident.</p>
            <fieldset class="loc-set"><legend class="lbl">Votre durée</legend>
              <div class="loc-checks">${Object.entries(durations).map(([v, t], i) => puce('product-duration', v, t, 'radio', i === 0 ? ' checked' : '')).join('')}</div>
            </fieldset>
${acc.length ? `            <details class="loc-acc"><summary>Ajouter des accessoires</summary>
              <p class="small">En option, selon disponibilité. Le tarif vous est confirmé avant votre accord.</p>
              <div class="loc-checks">${acc.map((a) => puce('product-accessory', a.id, `${esc(a.name)}${a.price === null ? '' : ` · ${euro(a.price)}`}`)).join('')}</div>
            </details>
` : ''}            <div class="btns"><a class="btn btn--ok" data-product-cta href="${demande(p)}"><span class="box">{{CHECK}}</span>Vérifier la disponibilité</a></div>
            <p class="small">Une demande, sans paiement. La disponibilité vous est confirmée avant tout engagement.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="part row" aria-labelledby="t-usages">
      <span class="lbl">Usages</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-usages">${titresUsages[p.id]}</h2>
          <p>${esc(g.intro)}</p>
        </div>
        <ul class="ticks ticks--one">
${p.uses.map((u) => `          <li>${esc(u)}</li>`).join('\n')}
        </ul>
      </div>
    </section>
${special(p)}
    <section class="part row" id="equipement" aria-labelledby="t-sac">
      <span class="lbl">Fourni</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-sac">Dans le sac</h2>
          <ul class="ticks ticks--one">
${p.includedAccessories.map((x) => `            <li>${esc(x)}</li>`).join('\n')}
          </ul>
          <p class="small">${esc(p.inclusionNote)}</p>
        </div>
        <div class="stack">
          <h3>La fiche technique</h3>
          <dl class="facts loc-specs">
${p.specifications.map(([k, v]) => `            <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
          </dl>
          <p class="small"><a href="${p.source}" target="_blank" rel="noopener">Informations du fabricant</a>. Les performances varient selon les conditions d'utilisation.</p>
        </div>
      </div>
    </section>

    <section class="part row" id="usages" aria-labelledby="t-guide">
      <span class="lbl">Conseils</span>
      <div>
        <div class="intro"><h2 id="t-guide">${esc(g.heading)}</h2></div>
        <ol class="coupons coupons--3">
${g.uses.map(([t, x], i) => `          <li><span class="n">${i + 1}</span><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`).join('\n')}
        </ol>
        <div class="split loc-prep" id="retrait">
          <div class="stack"><h3>Préparer le retrait</h3></div>
          <div class="stack">
            <p>${esc(g.preparation)}</p>
            <p>Le retrait et le retour se font sur rendez-vous à Montpellier, aux créneaux convenus à la confirmation.</p>
            <ul class="ticks ticks--one">
${g.related.map(([href, label]) => `              <li><a href="${href}">${esc(label)}</a></li>`).join('\n')}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="part row" id="faq" aria-labelledby="t-faq">
      <span class="lbl">Conditions</span>
      <div>
        <div class="intro"><h2 id="t-faq">Location ${esc(p.name)}&nbsp;: vos questions</h2></div>
        ${faqBloc(g.faqs)}
${p.id === 'dji-mini-2-se' ? `        <p class="small loc-dgac">Drone&nbsp;: <a href="${DGAC}" target="_blank" rel="noopener">les règles officielles de la DGAC</a>.</p>\n` : ''}      </div>
    </section>

    <section class="part row" aria-labelledby="t-date">
      <span class="lbl">Réservation</span>
      <div class="split">
        <div class="stack">
          <h2 id="t-date">Une date en tête&nbsp;?</h2>
          <p>Je vérifie que le matériel est libre et fixe avec vous le créneau de retrait. Aucun paiement à cette étape.</p>
        </div>
        <div class="stack">
          <div class="btns"><a class="btn btn--ok" data-product-cta href="${demande(p)}"><span class="box">{{CHECK}}</span>Vérifier la disponibilité</a></div>
          <p class="or"><span>ou appelez le</span><a class="hand num" href="{{TEL_HREF}}">{{TEL}}</a></p>
        </div>
      </div>
    </section>

    <section class="part row" aria-labelledby="t-autres">
      <span class="lbl">Aussi</span>
      <div>
        <div class="intro"><h2 id="t-autres">Un autre point de vue&nbsp;?</h2><p><a class="more" href="/${HUB}">Tout le matériel, les packs et les questions sur la caution</a></p></div>
        <div class="loc-items loc-items--2">
          ${autres.map(carte).join('\n          ')}
        </div>
      </div>
    </section>
`;
}

await mkdir(dossier, { recursive: true });
await writeFile(new URL(`${HUB}.html`, dossier), hub);
for (const p of products) await writeFile(new URL(`${p.slug}.html`, dossier), fiche(p));
console.log(`Location : ${1 + products.length} fragments écrits dans pages-src/location/.`);
