# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Client principal** : gérant d'un commerce ou artisan de Montpellier et des communes du nord (Montferrier-sur-Lez, Saint-Gély-du-Fesc, Prades-le-Lez, Saint-Clément-de-Rivière, Castelnau-le-Lez, Clapiers, Jacou…). Souvent sans site, ou avec un site daté. Métiers fréquents dans la prospection : institut de beauté, garage et carrosserie, paysagiste, peintre, plombier et électricien, toiletteur, restauration, coiffure.
- **Sa situation** : il arrive depuis Google (souvent sur mobile), depuis la fiche Google ou après un passage en boutique. Il veut savoir vite ce que ça coûte, ce qui est inclus, à qui il parle, et s'il peut appeler tout de suite.
- **Clients secondaires** : personnes et entreprises qui cherchent une visite virtuelle 360°, des photos et vidéos par drone, ou la location de matériel (drone, Insta360 X5, Ray-Ban Meta) autour de Montpellier.

## Product Purpose

lagencedusud.com est le site de L'Agence du Sud, un studio web d'une seule personne. Il doit faire appeler, écrire sur WhatsApp ou remplir le formulaire des commerçants et artisans qui veulent un site vitrine. Succès : des demandes de devis qualifiées depuis Montpellier et le nord de Montpellier, et une présence locale sur Google (fiche Google et pages du site), sans jamais promettre de position.

## Positioning

- Un vrai interlocuteur unique, basé à Montferrier-sur-Lez, au nord de Montpellier, qui fait le site lui-même du début à la fin.
- Un site vitrine à prix fixe et affiché : **499 €, TVA non applicable** (franchise de TVA). Une formule mensuelle sans frais de départ est en préparation (montant de base 59 €/mois sur 12 mois, conditions à valider à l'étape 3).
- Le domaine au nom du client.
- Une culture de l'image (photo, drone, 360°) que les studios web voisins n'ont pas, au service des sites des clients.

## Operating Context

- Premier contact par téléphone ou en visio, partout ; rendez-vous en personne possible autour de Montferrier, pas comme appel à l'action principal.
- Prospection en direct auprès des commerces du nord de Montpellier (fichier de prospection, démos montrées sur téléphone).
- Fiche Google en zone de service, sans adresse affichée, catégorie « Concepteur de sites Web », téléphone 07 67 37 70 14. Validation en cours (la première vidéo a été refusée).
- Zone mise en avant : « Montpellier et alentours » dans les titres, « basé à Montferrier-sur-Lez, au nord de Montpellier » une fois dans le texte, avec la liste des communes.

## Capabilities and Constraints

- Site statique (HTML, CSS, JavaScript) hébergé sur Vercel ; fonctions Vercel dans `api/` pour les formulaires ; pages de location générées depuis `data/location.js` par `npm run build`. Un push sur `main` met en production : rien n'est poussé sans accord.
- Objectifs Lighthouse : 95 ou plus en SEO, accessibilité et bonnes pratiques ; 90 ou plus en performance mobile.
- Mesure d'audience de préférence sans cookies (Vercel Web Analytics est déjà en place). Un bandeau cookies seulement si un outil l'exige (la balise Google Ads actuelle est à trancher).
- Services secondaires (visite 360°, drone, location de matériel) : ils gardent leurs pages et leurs adresses, mais passent au second plan derrière le web.
- La location est faite par L'Agence du Sud, qui possède le matériel ; le rôle de la marque Louetacam reste à préciser.
- Paris est retiré du site.
- Ouvert : l'adresse mail dédiée à la location ; le sort des pages Nîmes, Béziers, Sète et Lunel (hors zone réelle) ; la formule d'abonnement finale.

## Brand Commitments

- Nom : L'Agence du Sud. Le mot « agence » est dans le nom, mais le site dit clairement qu'une seule personne fait le travail.
- Voix : « je », simple et direct, concret (métier, prix, délai, commune). Prénom et vraie photo du fondateur affichés (prénom noté Dorian dans les notes du projet, à confirmer ; la photo est à fournir par lui).
- Que la vérité : jamais « notre équipe » ni de faux collaborateurs ; aucune adresse de local ; aucun faux avis, faux témoignage, faux client ni chiffre inventé ; aucune promesse de « première page Google ».
- Les sites de démonstration restent marqués DÉMO, partout.

## Evidence on Hand

- **Client réel** : general-robotics.com.
- **Réalisations (entreprises du fondateur, à présenter comme réalisations, pas comme clients)** : southconciergerie.fr, iksee.fr.
- **Démos (marquées DÉMO)** : barbier, bistrot, hôtel, jetski, paysagiste (`demos/`). À créer en priorité : garage, institut de beauté, artisan du bâtiment.
- **Visites 360°** (appartement, hôtel, maison, piscine, terrasse) : à traiter comme des démos, « livré à nos clients » est à retirer. Photos des démos dont la provenance est inconnue : droits à vérifier, à remplacer si la licence n'est pas claire.
- **Matériel possédé** : drone, Insta360 X5, Ray-Ban Meta.
- **Absences à ne pas combler par de l'invention** : aucun avis Google vérifié à afficher pour l'instant, aucun témoignage, aucun chiffre de clients ou de résultats.

## Product Principles

1. **La vérité vend** : chaque phrase doit être vérifiable ; « seul », « depuis chez moi » et « DÉMO » sont dits franchement et deviennent des preuves de sérieux.
2. **Tout savoir en cinq secondes** : prix, ce qui est inclus, à qui on parle, comment appeler.
3. **Le contact en un geste** : téléphone, WhatsApp et formulaire toujours à portée, surtout sur mobile.
4. **Local réel plutôt que local fabriqué** : pas de pages clonées par commune ; des communes nommées là où il y a un vrai client.
5. **Le web d'abord** : les services image (360°, drone, location) restent au second plan et ne brouillent pas l'offre principale.

## Accessibility & Inclusion

Visiteurs souvent sur mobile, peu à l'aise avec le numérique : textes lisibles, contrastes AA au minimum, boutons faciles à toucher, pages légères.
