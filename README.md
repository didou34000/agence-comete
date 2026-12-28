# L'Agence du Sud

Code du site https://lagencedusud.com.

Dorian Vuattoux crée, seul, des sites vitrines pour les artisans et les commerçants de Montpellier et des communes du nord de la ville. Il travaille depuis Montferrier-sur-Lez, en zone de service, sans local.

- Site vitrine : 499 € TTC jusqu'à 5 pages, ou, pour un professionnel, 0 € au départ puis 59 € TTC par mois pendant 12 mois.
- Avec les photos, le drone et une visite 360° : 890 € TTC.
- Visite virtuelle 360° seule : 90 € TTC.
- Hébergement et domaine compris la première année, puis 99 € TTC par an.

Les prix à jour sont sur [la page tarifs](https://lagencedusud.com/combien-coute-un-site-internet-a-montpellier). Si ce fichier la contredit, c'est la page qui a raison.

## Organisation

| Dossier ou fichier | Rôle |
|---|---|
| `pages-src/` | Les pages, à modifier ici |
| `scripts/gabarit.mjs`, `scripts/assembler.mjs` | Le gabarit commun et l'assemblage |
| `*.html` à la racine, `blog/`, `realisations/`, `services/` | Pages construites : ne pas les modifier à la main |
| `assets/` | Styles, script, polices, images, vidéos |
| `demos/`, `visites/` | Démonstrations : commerces, avis et chiffres inventés |
| `api/` | Fonctions Vercel des formulaires |
| `notes-blog/` | Consignes et sujets du blog |

## Construire et voir en local

```bash
npm run build
python scripts/serveur-local.py
```

Puis ouvrir http://localhost:4173. Un envoi sur `main` met le site en production.
