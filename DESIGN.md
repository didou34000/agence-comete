---
name: L'Agence du Sud
description: Sites vitrines à 599 € pour les commerces et artisans autour de Montpellier, montrés dans de vrais écrans dessinés en CSS.
colors:
  action-blue: "#b4441c"  # terre cuite depuis le 13/12 (touche du Sud)
  action-blue-hover: "#963817"
  action-blue-night: "#f0885a"
  ink: "#1d1d1f"
  ink-soft: "#3a3a3c"
  grey: "#6e6e73"
  grey-light: "#a1a1a6"
  hairline: "#d2d2d7"
  control-grey: "#e8e8ed"
  canvas-white: "#ffffff"
  canvas-grey: "#f6f3ee"  # sable
  stage-black: "#000000"
  error-red: "#c4001a"
  success-green: "#1a7f37"
  space-black: "#050505"
  cosmic-orange: "#c8642b"
typography:
  display:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2.6rem, 6.2vw, 5.4rem)"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  price:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(4.5rem, 12vw, 9rem)"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(2rem, 4.4vw, 3.4rem)"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.1rem, 1.6vw, 1.4rem)"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.47
    letterSpacing: "-0.011em"
  label:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "13px"
    fontWeight: 550
    lineHeight: 1.47
    letterSpacing: "0em"
rounded:
  stamp: "6px"
  field-sm: "12px"
  field: "14px"
  card: "22px"
  tile: "28px"
  pill: "980px"
spacing:
  gutter: "22px"
  grid-gap: "20px"
  block-sm: "84px"
  block: "110px"
  tile: "120px"
  container: "1080px"
components:
  button-primary:
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.canvas-white}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "11px 22px"
  button-primary-hover:
    backgroundColor: "{colors.action-blue-hover}"
  button-small:
    backgroundColor: "{colors.action-blue}"
    textColor: "{colors.canvas-white}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
  button-light:
    backgroundColor: "{colors.canvas-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "11px 22px"
  button-light-hover:
    backgroundColor: "{colors.control-grey}"
  segment:
    backgroundColor: "{colors.control-grey}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "4px"
  segment-active:
    backgroundColor: "{colors.canvas-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 18px"
  input:
    backgroundColor: "{colors.canvas-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "14px 16px"
  card:
    backgroundColor: "{colors.canvas-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "30px 28px"
  card-formule:
    backgroundColor: "{colors.canvas-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tile}"
    padding: "44px 40px"
  stamp-demo:
    textColor: "{colors.grey}"
    rounded: "{rounded.stamp}"
    padding: "2px 7px"
  nav:
    backgroundColor: "{colors.canvas-grey}"
    textColor: "{colors.ink}"
    height: "52px"
  price-band:
    backgroundColor: "{colors.stage-black}"
    textColor: "{colors.canvas-grey}"
    typography: "{typography.price}"
    padding: "96px 0"
---

# Design System: L'Agence du Sud

## Overview

**Creative North Star: "La Vitrine"**

Le site est une vitrine de magasin calme et bien éclairée : le produit, c'est le site du client, et on le montre allumé dans de vrais écrans, un MacBook Pro noir sidéral et un iPhone 17 Pro orange cosmique, entièrement dessinés en CSS. Tout le reste s'efface. Fonds blanc et gris très clair, texte presque noir, un seul bleu pour agir, et des bandes noires pour les moments forts (le prix, les étapes, certaines réalisations).

Le style s'inspire du DESIGN.md « Apple » de awesome-design-md : grands titres serrés, alternance de tuiles claires et sombres, beaucoup d'air, boutons en pilule. On en reprend l'esprit, jamais l'identité : aucun logo, aucun nom, aucune image ni police officielle Apple. La police est Geist, pas SF Pro ; les appareils sont des dessins CSS, pas des photos ni des maquettes Apple.

La densité est faible : une idée par tuile, des sections de 84 à 120 px de haut en bas, des titres courts équilibrés (`text-wrap: balance`). Le ton visuel suit le fond : une seule personne, Dorian, qui parle à la première personne, sans décor d'agence.

**Key Characteristics:**
- Les sites sont toujours montrés dans leurs écrans : MacBook et iPhone dessinés en CSS, mis à l'échelle en unités `cqw`.
- Une seule couleur d'action, le bleu (#0066cc), sur fond clair ; sa variante nuit (#2997ff) sur fond noir.
- Alternance blanc, gris clair (#f5f5f7) et noir pur pour rythmer la page.
- Cartes plates, sans ombre ; la seule ombre forte est sous les appareils.
- Geist seule, en 400 à 650, titres à interlettrage négatif.
- Le mouvement est lent et interruptible : captures qui défilent, bouton pause unique, `prefers-reduced-motion` respecté.

## Colors

Une palette de neutres froids façon vitrine, un bleu d'action, et deux couleurs d'appareil qui n'appartiennent qu'aux dessins.

### Primary
- **Bleu d'action** (#0066cc) : boutons pleins, liens, coches des listes, curseur de saisie, contour du champ actif, points de la carte de zone. C'est la seule couleur qui veut dire « cliquez ici ».
- **Bleu d'action appuyé** (#0058b0) : survol des boutons pleins, rien d'autre.
- **Bleu nuit** (#2997ff) : liens posés sur fond noir (bande du prix, tuiles noires, réalisation General Robotics) et anneau de focus clavier (3 px, décalé de 3 px) sur tout le site.

### Neutral
- **Encre** (#1d1d1f) : texte principal, titres, pastille cochée des puces de choix ; aussi le fond de l'encart « au mois » posé dans la tuile noire.
- **Encre douce** (#3a3a3c) : texte courant des pages légales (`.prose`).
- **Gris** (#6e6e73) : sous-titres, chapeaux, descriptions des cartes, légendes, pied de page, tampon DÉMO.
- **Gris clair** (#a1a1a6) : texte secondaire sur fond noir.
- **Trait** (#d2d2d7) : filets entre les lignes, bordure des champs, bordure du portrait.
- **Gris commande** (#e8e8ed) : fond du sélecteur de démos et du bouton pause ; survol du bouton clair.
- **Blanc** (#ffffff) : fond de page par défaut, fond des cartes posées sur gris.
- **Gris vitrine** (#f5f5f7) : héros, en-têtes de page, tuiles grises, barre du haut translucide, pied de page, fond des cartes posées sur blanc.
- **Noir scène** (#000000) : tuiles noires et bande du prix.

### Couleurs d'état
- **Rouge** (#c4001a) : erreurs de formulaire, champ invalide, croix de la liste « ce que je ne fais pas ».
- **Vert** (#1a7f37) : message « C'est noté » après l'envoi d'une demande.

### Couleurs d'appareil
- **Noir sidéral** (#050505) : écran et encoche du MacBook, avec un socle en dégradé de gris métal (#7a7a7f vers #0d0d0e).
- **Orange cosmique** (#c8642b) : cœur du dégradé de la coque de l'iPhone (de #f0a06a à #a94d19). Ces teintes ne sortent jamais des appareils.

### Named Rules
**The One Blue Rule.** Tout ce qui se clique est bleu (#0066cc), ou bleu nuit (#2997ff) sur noir. Aucune autre teinte ne porte une action ; le rouge et le vert ne servent qu'à dire si un envoi a marché.

**The Device-Only Orange Rule.** L'orange n'existe que sur la coque de l'iPhone. Il ne colore ni texte, ni bouton, ni fond de section.

**The Client Tile Exception.** Une tuile de vraie réalisation peut prendre la couleur du monde du client (General Robotics sur #0b0b0c, Iksee sur vert forêt #1f3a2c avec liens #a9dcba). C'est la seule entorse aux neutres, réservée aux réalisations.

## Typography

**Display Font:** Geist (avec system-ui, -apple-system, sans-serif)
**Body Font:** Geist
**Label/Mono Font:** Geist, chiffres tabulaires (`.num`) pour les prix, téléphones et tableaux

**Character:** Une seule famille variable (100 à 900, servie en local, découpée latin et latin étendu). Les titres sont en 600, très serrés (-0,035 em) et compacts (1,06) ; le corps garde un léger resserrement (-0,011 em) qui donne le côté net et calme.

### Hierarchy
- **Display** (600, clamp(2.6rem, 6.2vw, 5.4rem), 1,06) : titre du héros de l'accueil, 13 caractères de large au plus. Les en-têtes de pages intérieures utilisent clamp(2.4rem, 5.4vw, 4.6rem), 17 caractères au plus.
- **Prix** (600, clamp(4.5rem, 12vw, 9rem), 0,92, -0,04 em, chiffres tabulaires) : « 599 € » dans la bande noire. Le grand prix de l'accueil monte à clamp(5.5rem, 16vw, 12.5rem).
- **Headline** (600, clamp(2rem, 4.4vw, 3.4rem), 1,06) : titres de blocs. Les tuiles de l'accueil vont jusqu'à clamp(2.2rem, 5vw, 4rem), le bloc contact jusqu'à 6rem.
- **Title** (600, 21px, -0,02 em) : titres de cartes, questions de la FAQ, nom de la démo, éléments inclus.
- **Lead** (400, clamp(1.1rem, 1.6vw, 1.4rem), 1,4, gris) : sous-titres et chapeaux, 36 à 40 caractères de large.
- **Body** (400, 17px, 1,47) : texte courant, 16px sous 600 px. Les articles de réalisation passent à 19px, interligne 1,6, 700px de large ; les paragraphes de FAQ s'arrêtent à 62 caractères.
- **Label** (550, 13px) : liens de la barre du haut, en-têtes de tableau, libellés de champs, notes de TVA. Les libellés des fiches de réalisation sont en 12px capitales espacées (0,04 em).

### Named Rules
**The Tight Headline Rule.** Tout titre est en 600 avec un interlettrage négatif (-0,035 em pour h1 à h3, -0,02 em pour les titres de 19 à 24px, -0,04 em pour les prix). Jamais de titre en graisse fine ni en capitales.

**The Chevron Link Rule.** Un lien d'action isolé (`.lien`) s'écrit en texte bleu suivi d'un chevron « › » insécable, sans bouton autour. Le bouton plein est réservé à l'action principale du moment.

## Layout

Conteneur centré de 1080px avec 22px de marge de chaque côté (`min(1080px, 100% - 44px)`). Les textes lus restent plus étroits : 700 à 900px pour les articles, tableaux, listes et FAQ.

Le rythme vertical vient des sections pleine largeur : tuiles de l'accueil à 120px haut et bas (88px sous 600px), blocs des pages intérieures à 110px (84px), bande du prix à 96px. Deux blocs blancs qui se suivent partagent leur espace (le second perd son padding du haut). Les grilles de cartes ont 20px d'écart ; les grilles d'éléments inclus et d'étapes respirent davantage (36 à 56px).

Compositions récurrentes : héros centré sur gris avec la scène d'appareils dessous ; tuiles centrées alternant blanc, gris et noir ; « côte à côte » texte et visuel en deux colonnes (64px d'écart) ; grilles de cartes `auto-fit` à 270px minimum ; lignes de définition (titre, description, valeur à droite) séparées par des filets.

Deux points de rupture :
- **980px** : la barre du haut passe au bouton menu ; les grilles à 3 ou 4 colonnes passent à 2, les compositions à deux colonnes passent à une ; le trait des étapes disparaît.
- **600px** : corps à 16px, paddings réduits, tout en une colonne ; la scène d'appareils s'élargit à 96 % avec un iPhone à 27 % ; la barre d'appel fixe apparaît en bas et le corps prend 76px de marge basse pour elle.

## Elevation & Depth

Le système est plat. Les surfaces se distinguent par le ton (blanc sur gris, gris sur blanc, noir) et par des filets de 1px, pas par des ombres. La profondeur est réservée aux objets physiques : les appareils et les éléments qui flottent au-dessus de la page.

### Shadow Vocabulary
- **Ombre d'appareil** (`box-shadow: 0 30px 60px -24px rgba(0,0,0,.35), 0 12px 24px -12px rgba(0,0,0,.18)`) : sous la coque de l'iPhone, qui se pose devant le MacBook.
- **Ombre du socle** (`box-shadow: 0 2.6cqw 3cqw -1.6cqw rgba(0,0,0,.45)`) : sous le MacBook du héros ; retirée quand le MacBook est dans une tuile de réalisation.
- **Pastille active** (`box-shadow: 0 2px 8px rgba(0,0,0,.12)`) : la démo choisie dans le sélecteur.
- **Barre flottante** (`box-shadow: 0 10px 30px -10px rgba(0,0,0,.3)`) : barre d'appel sur téléphone.

Les surfaces collées en haut (barre de navigation, panneau du menu, barre d'appel) utilisent un verre dépoli : gris vitrine à 80-97 % d'opacité, `backdrop-filter: saturate(180%) blur(20px)`.

### Named Rules
**The Flat Card Rule.** Cartes, formules, tuiles de réalisation, cartes produit et encarts n'ont jamais d'ombre. Au survol, elles bougent (montée de 4 à 6px ou agrandissement de 0,8 %), elles ne s'élèvent pas.

**The Physical Object Rule.** Seuls les appareils et ce qui flotte au-dessus du contenu (pastille active, barre d'appel) portent une ombre.

## Shapes

Des coins doux et généreux, toujours arrondis, jamais de coin vif sur une surface. L'échelle : 28px pour les grandes surfaces (tuiles de réalisation, formules, médias, visuels produit, formulaire de location), 22px pour les cartes et encarts, 14px pour les champs du formulaire de rappel, 12px pour ceux de la location, 6px pour le tampon DÉMO et l'anneau de focus, pilule complète (980px) pour les boutons, le sélecteur de démos et les puces. Le bouton pause et le bouton menu sont des cercles.

Les appareils ont leur propre géométrie, entièrement en `cqw` pour garder les proportions à toutes les tailles : écran du MacBook arrondi en haut (3,1cqw) et presque droit en bas, encoche avec caméra, socle plus large que l'écran (112 %) ; iPhone à coins de 15,8cqw, îlot dynamique, cinq boutons latéraux. Un reflet diagonal léger (blanc à 9 %) passe sur chaque écran.

Les icônes sont des traits fins (1,5 à 2,4px), bouts arrondis, dessinés en SVG ou en masque CSS ; jamais de pictogramme en caractère.

## Components

### Buttons
Pilules nettes et sobres, une seule action principale par zone.
- **Shape:** pilule complète (980px).
- **Primary:** fond bleu d'action, texte blanc en 500, 17px, padding 11px 22px.
- **Hover / Focus:** fond bleu appuyé en 0,2 s ; enfoncé à 98 % au clic ; anneau bleu nuit de 3px au clavier. Désactivé à 55 % d'opacité pendant l'envoi.
- **Petit:** 13px, padding 6px 14px, dans la barre du haut (« Me rappeler »).
- **Clair:** fond blanc, texte encre, survol gris commande ; utilisé pour WhatsApp à côté du bouton Appeler.
- **Lien chevron:** texte bleu en 17 à 19px suivi de « › », pour les actions secondaires à côté d'un bouton.

### Chips
- **Puces de choix (location):** pilules de 44px de haut, fond blanc, filet trait, texte 15px en 550. Cochée : fond encre, texte blanc. Focus : contour bleu de 2px.
- **Tampon DÉMO:** petit cadre de 1,5px en couleur courante (gris), coins de 6px, 11px en 650, interlettrage 0,08 em. Il accompagne chaque démo.

### Cards / Containers
- **Corner Style:** 22px pour les cartes, 28px pour les formules et les tuiles de réalisation.
- **Background:** blanc sur une section grise, gris vitrine sur une section blanche ; toujours l'inverse du fond.
- **Shadow Strategy:** aucune (voir The Flat Card Rule).
- **Border:** aucune ; les filets de 1px sont réservés aux lignes, tableaux et FAQ.
- **Internal Padding:** 30px 28px (carte), 44px 40px (formule, 32px 26px sur téléphone).
- **Carte lien:** titre suivi d'un chevron bleu, monte de 4px au survol en 0,5 s.

### Inputs / Fields
- **Style:** fond blanc, filet trait de 1px, coins de 14px, 17px, padding 14px 16px, libellé de 12px gris au-dessus.
- **Focus:** bordure bleue et halo bleu à 15 % de 4px (`0 0 0 4px rgba(0,102,204,.15)`).
- **Error:** bordure rouge, message rouge en 15px sous le formulaire, focus remis sur le téléphone.
- **Variante location:** champs sur fond gris vitrine sans bordure, coins de 12px, qui passent au blanc avec un contour bleu de 2px au focus.

### Navigation
- **Barre du haut:** collante, 52px, verre dépoli gris vitrine, filet bas noir à 7 %. Nom du site en texte (650, 17px) à gauche, jamais de logo image. Liens en 13px à 80 % d'opacité, 100 % et 550 sur la page active. Téléphone en clair, puis le petit bouton « Me rappeler ».
- **Téléphone et tablette (≤ 980px):** les liens et le téléphone disparaissent au profit d'un bouton menu rond (deux traits). Le panneau s'ouvre sous la barre, en verre dépoli, avec les liens en 21px 600 séparés par des filets, puis les services secondaires et le téléphone en 15px gris.
- **Pied de page:** gris vitrine, 12px gris, zone desservie en tête, quatre colonnes (deux sous 980px), ligne légale en bas. Le fil d'Ariane est en bas de page, au-dessus du pied, en 12px séparé par des chevrons.

### Appareils (signature)
Le cœur du système. Un MacBook Pro 14 pouces noir sidéral et un iPhone 17 Pro orange cosmique, dessinés en CSS, chacun conteneur de requête (`container-type: inline-size`) et dimensionné en `cqw`. En duo, l'iPhone se pose en bas à droite devant le MacBook (environ 19,5 % de la largeur, 27 % sur téléphone).
- **Démos:** captures longues (960 × 3600 pour l'ordinateur, 520 × 4200 pour le téléphone) qui défilent lentement de haut en bas puis remontent (26 s sur MacBook, 30 s sur iPhone, pause de 12 % à chaque bout).
- **Vraies réalisations:** captures fixes, cadrées sur le haut de la page (`object-fit: cover; object-position: top`). Elles ne défilent jamais.

### Sélecteur de démos et pause
Une commande segmentée en pilule (fond gris commande, pastille blanche ombrée pour la démo active, 14px en 500, défilement horizontal sur téléphone) change les deux écrans, le nom, la phrase et le lien de la démo. Le changement passe par une View Transition (fondu de sortie 0,35 s, entrée 0,55 s avec léger zoom). Les démos tournent seules toutes les 7 s ; la rotation s'arrête au survol, au clic, ou quand on met en pause. À côté, un bouton rond de 40px met en pause tout ce qui bouge seul sur la page (défilement des captures, rotation, vidéos), conformément au critère WCAG 2.2.2. Avec `prefers-reduced-motion`, tout démarre en pause.

### Bande du prix et étapes
- **Bande du prix:** section noire centrée, « 599 € » en très grand chiffre tabulaire, phrase en gris clair avec l'offre au mois en blanc, lien chevron bleu nuit, mention de TVA en 13px.
- **Étapes:** quatre colonnes numérotées (chiffres de 64px en 600) reliées par un trait gris qu'un trait encre recouvre au fil du défilement (`animation-timeline: view()`), désactivé en mouvement réduit et sous 980px.

### Bloc de rappel et barre d'appel
- **Bloc « On en parle ? »:** titre géant, formulaire en une ligne (prénom, téléphone, métier et commune, bouton « Rappelez-moi »), puis le numéro en très grand et le lien WhatsApp. Envoi sans rechargement, message vert signé Dorian.
- **Barre d'appel (≤ 600px):** fixée à 12px du bas, verre dépoli, coins de 22px, deux boutons pleine largeur « Appeler » (bleu) et « WhatsApp » (clair) avec icônes. Elle se cache tant que les boutons du haut de page sont visibles et glisse vers le bas en 0,4 s.

## Do's and Don'ts

### Do:
- **Do** montrer chaque site dans les appareils CSS (MacBook Pro noir sidéral, iPhone 17 Pro orange cosmique), dimensionnés en `cqw`.
- **Do** utiliser des captures longues qui défilent pour les démos et des captures fixes, cadrées en haut, pour les vraies réalisations.
- **Do** poser le tampon DÉMO à côté de chaque démo, partout où elle apparaît.
- **Do** garder le bleu d'action (#0066cc) pour tout ce qui se clique, survol #0058b0, et passer au bleu nuit (#2997ff) sur fond noir.
- **Do** alterner blanc, gris vitrine (#f5f5f7) et noir pur pour rythmer une page, et inverser le fond des cartes par rapport à celui de la section.
- **Do** écrire les titres en Geist 600 avec interlettrage négatif, et les prix et téléphones en chiffres tabulaires.
- **Do** brancher tout nouveau mouvement automatique sur la classe `is-paused` et sur `prefers-reduced-motion`.
- **Do** écrire à la première personne : Dorian travaille seul, le design ne suggère ni équipe ni locaux.

### Don't:
- **Don't** utiliser le logo, le nom, une police (SF Pro) ou une image officielle Apple ; on s'inspire du style seulement.
- **Don't** introduire une deuxième couleur d'action ou un accent décoratif (orange, violet, dégradé de fond) en dehors des appareils.
- **Don't** mettre d'ombre sur une carte, une formule ou une tuile ; l'ombre est réservée aux appareils et à ce qui flotte.
- **Don't** faire défiler une capture de vraie réalisation, ni présenter une démo sans sa mention DÉMO.
- **Don't** afficher de faux avis, de fausses notes ou de faux chiffres (clients, visites, années) ; les démos le disent quand leurs contenus sont inventés.
- **Don't** mettre de coin vif sur une surface ni de bordure autour d'une carte.
- **Don't** utiliser un pictogramme en caractère ; les icônes sont des SVG à trait fin.
