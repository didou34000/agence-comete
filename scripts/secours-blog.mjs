// Secours du blog : si aucun article n'est sorti depuis plus de 3 jours, Gemini (offre gratuite) prépare un brouillon.
// Ne publie jamais : le workflow GitHub pousse le brouillon sur une branche à part et ouvre un ticket à relire.
import { readFile, readdir, writeFile, appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Tous gratuits ; le suivant prend le relais si le premier est surchargé ou à sa limite.
const MODELES = ['gemini-helium', 'gemini-3.8-flash'];
const JOURS_MAX = 3;

const sansBalises = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');

// Le texte vient d'une IA : tout ce qui n'est pas du texte simple est refusé.
export function verifier({ titre, titreSeo, description, chapeau, corps }, chemins) {
  const erreurs = [];
  for (const [nom, v] of Object.entries({ titre, titreSeo, description, chapeau, corps })) {
    if (typeof v !== 'string' || !v.trim()) return [`${nom} vide`];
    if (/\{\{|--/.test(v)) erreurs.push(`${nom} : caractères interdits`);
    if (nom !== 'corps' && /[<>]/.test(v)) erreurs.push(`${nom} : balise interdite`);
  }
  const reste = corps
    .replace(/<\/?(p|h2|ul|ol|li|strong|em)>|<div class="encart">|<\/div>|<\/a>/g, '')
    .replace(/<a href="([^"]*)">/g, (_, lien) => { if (!chemins.includes(lien)) erreurs.push(`lien inconnu : ${lien}`); return ''; });
  if (/[<>]/.test(reste)) erreurs.push('balise ou attribut interdit dans le corps');
  const mots = sansBalises(corps).split(/\s+/).filter(Boolean).length;
  if (mots < 600 || mots > 1400) erreurs.push(`${mots} mots (attendu : 600 à 1400)`);
  const interdit = `${titre} ${description} ${chapeau} ${sansBalises(corps)}`.match(/(?<!\p{L}|-)(nous|notre équipe|nos clients|première page|garanti(?:e|s|es)?)(?!\p{L})/iu);
  if (interdit) erreurs.push(`expression interdite : « ${interdit[0]} »`);
  return erreurs;
}

async function demander(consigne, [modele, ...relais] = MODELES) {
  const champs = ['titre', 'titreSeo', 'description', 'chapeau', 'corps', 'aVerifier'];
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'Content-Type': 'application/json', 'Api-Revision': '2026-05-20' },
    body: JSON.stringify({
      model: modele,
      input: consigne,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: { type: 'object', properties: Object.fromEntries(champs.map((c) => [c, { type: 'string' }])), required: champs },
      },
    }),
    signal: AbortSignal.timeout(300_000),
  });
  if (relais.length && (r.status === 429 || r.status >= 500)) {
    console.log(`${modele} a répondu ${r.status} : relais par ${relais[0]}.`);
    return demander(consigne, relais);
  }
  if (!r.ok) throw new Error(`Gemini a répondu ${r.status} : ${(await r.text()).slice(0, 500)}`);
  const { steps = [] } = await r.json();
  const texte = steps.filter((s) => s.type === 'model_output').flatMap((s) => s.content).map((c) => c.text || '').join('');
  return JSON.parse(texte);
}

async function principal() {
  const racine = new URL('../', import.meta.url);
  const blog = new URL('pages-src/blog/', racine);
  const entetes = [];
  for (const nom of await readdir(new URL('pages-src/', racine), { recursive: true })) {
    if (!nom.endsWith('.html')) continue;
    const brut = await readFile(new URL(`pages-src/${nom.replaceAll('\\', '/')}`, racine), 'utf8');
    entetes.push(JSON.parse(brut.match(/^\s*<!--page\s*([\s\S]*?)\s*-->/)[1]));
  }
  const dernier = entetes.map((e) => e.article?.date).filter(Boolean).sort().at(-1);
  const jour = new Date().toISOString().slice(0, 10);
  const age = (Date.parse(jour) - Date.parse(dernier)) / 86_400_000;
  if (age <= JOURS_MAX && !process.env.FORCER) return console.log(`Dernier article le ${dernier} : rien à faire.`);
  if (!process.env.GEMINI_API_KEY) throw new Error('Le secret GEMINI_API_KEY manque dans les réglages GitHub du dépôt.');

  const fichierSujets = new URL('notes-blog/sujets.md', racine);
  const sujets = await readFile(fichierSujets, 'utf8');
  const sujet = sujets.match(/^- \[ \] (.+)$/m)?.[1].trim();
  if (!sujet) throw new Error('Plus aucun sujet non coché dans notes-blog/sujets.md.');

  const chemins = entetes.filter((e) => e.robots !== 'noindex').map((e) => e.chemin);
  const consigne = `Écris en français un article de blog pour lagencedusud.com.
Sujet : ${sujet}

Règles à suivre à la lettre :
${await readFile(new URL('notes-blog/regles.md', racine), 'utf8')}

En plus :
- Tu ne peux rien vérifier en ligne : n'écris aucun chiffre, prix, loi, délai légal ni statistique. Reste sur des conseils pratiques.
- N'invente aucun client, aucune expérience ni anecdote de Dorian.
- corps : seulement <p>, <h2>, <ul>, <ol>, <li>, <strong>, <em>, <a href="..."> et un <div class="encart"> final facultatif. Aucun autre attribut. Pas de titre h1.
- Un ou deux liens internes, choisis uniquement dans cette liste : ${chemins.join(' ')}
- titreSeo : 60 caractères environ. description : 150 caractères environ. chapeau : une ou deux phrases.
- Expressions refusées par le contrôle automatique : « nous », « notre équipe », « nos clients », « première page », « garanti », « garantie », « garantis ». Pas de double tiret.
- aVerifier : les phrases que Dorian doit contrôler avant de publier.`;

  let a = await demander(consigne);
  let erreurs = verifier(a, chemins);
  if (erreurs.length) {
    console.log(`Premier brouillon refusé : ${erreurs.join(' ; ')}. Une seule correction est demandée.`);
    a = await demander(`${consigne}\n\nTon brouillon précédent a été refusé : ${erreurs.join(' ; ')}. Corrige-le et renvoie-le en entier :\n${JSON.stringify(a)}`);
    erreurs = verifier(a, chemins);
  }
  if (erreurs.length) throw new Error(`Brouillon refusé : ${erreurs.join(' ; ')}`);

  const slug = a.titreSeo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-|-$/g, '');
  const insecables = (t) => t.replace(/ ([:;?!»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');
  const entete = {
    sortie: `blog/${slug}.html`, chemin: `/blog/${slug}`, titre: a.titreSeo, description: a.description, priorite: 0.6,
    fil: [['Accueil', '/'], ['Blog', '/blog'], [a.titreSeo, '']], ogType: 'article', style: 'vitrine',
    article: { titre: insecables(a.titre), date: jour, chapeau: insecables(a.chapeau), minutes: Math.max(1, Math.round(sansBalises(a.corps).split(/\s+/).length / 200)) },
  };
  // flag wx : ne jamais écraser un article existant
  await writeFile(new URL(`${slug}.html`, blog), `<!--page ${JSON.stringify(entete, null, 2)} -->\n${insecables(a.corps)}\n`, { flag: 'wx' });
  await writeFile(fichierSujets, sujets.replace(`- [ ] ${sujet}`, () => `- [x] ${sujet} (${jour.split('-').reverse().join('/')})`));
  await writeFile(new URL('ticket-secours.md', racine), `Aucun article depuis le ${dernier}. Gemini a préparé un brouillon, **rien n'est en ligne**.

- Sujet : ${sujet}
- Fichier : \`pages-src/blog/${slug}.html\`, sans photo

**À contrôler avant de publier :**

${a.aVerifier.replace(/[@<>]/g, '')}

Ferme ce ticket une fois le brouillon publié ou jeté : tant qu'il est ouvert, le robot ne prépare rien d'autre.
`);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, 'brouillon=oui\n');
  console.log(`Brouillon prêt : pages-src/blog/${slug}.html`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
