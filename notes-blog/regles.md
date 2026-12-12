# Blog de L'Agence du Sud : règles pour écrire un article

Ce dossier n'est jamais servi sur le site (voir `.vercelignore`).

## Où et comment
- Un article = un fichier `pages-src/blog/<slug>.html`. Copier l'en-tête de `fiche-google-ou-site-internet.html` : `sortie`, `chemin`, `titre` (balise title, 60 caractères environ), `description` (150 caractères environ), `fil`, `ogType: "article"`, `style: "vitrine"`, et le bloc `article` (`titre`, `date` AAAA-MM-JJ, `chapeau`, `minutes`).
- Le corps ne contient que le texte : paragraphes, `h2`, listes, un `div.encart` final facultatif. Le build ajoute le titre, la date, « À lire aussi », le formulaire de rappel et le schema BlogPosting.
- La liste de la page `/blog` et le sitemap se mettent à jour seuls au build.
- Espaces insécables (`&nbsp;`) avant `: ; ? !` et à l'intérieur des guillemets « ».

## Ton
- Dorian parle à la première personne (« je »), il travaille seul. Jamais « nous », « notre équipe ».
- Lecteur : gérant d'un commerce ou artisan de Montpellier et du nord de Montpellier, souvent sur téléphone, pas technicien. Phrases courtes, pas de jargon, ou alors expliqué.
- Un article répond à une vraie question de ce lecteur. 700 à 1 100 mots.
- Une seule recherche visée par article (mot-clé dans le `titre`, le `h1` et la `description`), sans répétition forcée.
- Un lien interne utile vers une page du site (création de site, tarifs, réalisations, zone, un métier) et, si pertinent, vers un autre article.

## Que la vérité
- Aucun chiffre inventé : pas de statistique, pourcentage, étude ou nombre de clients sans source vérifiable. En cas de doute, pas de chiffre.
- Pas de faux client, faux avis, faux témoignage, faux exemple présenté comme vrai. Un exemple inventé est dit inventé.
- Jamais de promesse de première page Google ni de résultat garanti.
- South Conciergerie et Iksee sont les entreprises de Dorian, pas des clients.
- Pas d'adresse précise : Dorian travaille de chez lui à Montferrier-sur-Lez, fiche Google en zone de service.
- Les faits techniques (règles Google, lois) doivent être exacts et à jour ; vérifier sur la source officielle avant d'écrire.
