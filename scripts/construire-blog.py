#!/usr/bin/env python3
"""Construit le blog de L'Agence du Sud.

Sources (non publiées, exclues par .vercelignore) :
  blog-sources/articles.json   métadonnées de chaque article
  blog-sources/<slug>.html     corps de l'article (HTML de la « prose »)

Sorties (versionnées, servies telles quelles) :
  blog/<slug>.html             une page par article
  blog/index.html              la liste, du plus récent au plus ancien
  sitemap.xml                  bloc entre <!-- blog:debut --> et <!-- blog:fin -->

Lancer : python3 scripts/construire-blog.py
L'en-tête et le pied de page sont repris de la page « combien coûte un site »,
pour rester identiques au reste du site. Les liens relatifs y sont rendus
absolus, puisque les pages du blog vivent dans /blog/.
"""
import html
from datetime import datetime, timezone
from email.utils import format_datetime
import json
import re
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SOURCES = RACINE / "blog-sources"
SORTIE = RACINE / "blog"
MODELE = RACINE / "combien-coute-un-site-internet-a-montpellier.html"
SITE = "https://lagencedusud.com"

CHAMPS = ["slug", "title", "h1", "description", "date", "keyword", "chapeau", "faq", "related"]


def absolutiser(fragment: str) -> str:
    """href="services/x" -> href="/services/x" (sans toucher aux URL absolues, ancres, tel:, mailto:)."""
    return re.sub(
        r'(href|src)="(?!/|#|https?:|tel:|mailto:)([^"]+)"',
        lambda m: f'{m.group(1)}="/{m.group(2)}"',
        fragment,
    )


def morceaux_modele():
    s = MODELE.read_text(encoding="utf-8")
    debut_entete = s.index('<a class="saut-lien"')
    fin_entete = s.index("</header>") + len("</header>")
    debut_pied = s.index('<footer class="pied">')
    fin_pied = s.index("</body>")
    entete = absolutiser(s[debut_entete:fin_entete])
    pied = absolutiser(s[debut_pied:fin_pied])
    return entete, pied


def e(t: str) -> str:
    return html.escape(t, quote=True)


def date_fr(iso: str) -> str:
    mois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août",
            "septembre", "octobre", "novembre", "décembre"]
    a, m, j = iso.split("-")
    return f"{int(j)} {mois[int(m) - 1]} {a}"


def tete(title, description, url, og_type, jsonld):
    blocs = "\n".join(
        f'<script type="application/ld+json">\n{json.dumps(j, ensure_ascii=False, indent=2)}\n</script>'
        for j in jsonld
    )
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#FAF5EC">
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="{og_type}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="L'Agence du Sud">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:image" content="{SITE}/assets/img/og-agence-du-sud.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="Blog de L'Agence du Sud" href="/blog/rss.xml">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/space-grotesk-700-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/space-grotesk-400-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
{blocs}
</head>
<body>
"""


SCRIPTS = """<script src="/script.js" defer></script>
<script defer src="/_vercel/insights/script.js"></script>
<script defer src="/_vercel/speed-insights/script.js"></script>
<script src="/consentement.js" defer></script>
</body>
</html>
"""

APPEL = """<section class="section section--bleu appel sur-fond-sombre" aria-labelledby="t-appel">
  <div class="wrap">
    <p class="surtitre">Sans engagement</p>
    <h2 class="titre-section" id="t-appel">Votre site à 499&nbsp;€. <em>La maquette est gratuite.</em></h2>
    <p class="appel__sous-titre">Racontez-moi votre métier. Je dessine votre page d’accueil, vous la voyez terminée, et vous décidez ensuite. Si elle ne vous plaît pas, vous ne devez rien.</p>
    <div class="appel__actions">
      <a class="btn btn--clair btn--grand" href="/creation-site-internet#contact">Recevoir ma maquette gratuite</a>
      <a class="btn btn--contour-clair btn--grand" href="tel:+33767377014">07&nbsp;67&nbsp;37&nbsp;70&nbsp;14</a>
    </div>
  </div>
</section>
"""


def verifier(a):
    manque = [c for c in CHAMPS if c not in a]
    if manque:
        sys.exit(f"Article {a.get('slug')}: champs manquants {manque}")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", a["slug"]):
        sys.exit(f"Slug invalide : {a['slug']}")
    if not (3 <= len(a["faq"]) <= 8):
        sys.exit(f"Article {a['slug']}: 3 à 8 questions de FAQ attendues")
    if len(a["title"]) > 70:
        print(f"Attention : title de {a['slug']} long ({len(a['title'])} car.)")
    if not (110 <= len(a["description"]) <= 170):
        print(f"Attention : description de {a['slug']} hors 110-170 car. ({len(a['description'])})")


def page_article(a, entete, pied, tous):
    url = f"{SITE}/blog/{a['slug']}"
    corps = (SOURCES / f"{a['slug']}.html").read_text(encoding="utf-8")
    texte = re.sub(r"<[^>]+>", " ", corps)
    nb_car = len(re.sub(r"\s+", " ", texte).strip())
    if nb_car < 1000:
        sys.exit(f"Article {a['slug']}: {nb_car} caractères, il en faut au moins 1 000")
    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": a["h1"],
            "description": a["description"],
            "datePublished": a["date"],
            "dateModified": a.get("updated", a["date"]),
            "inLanguage": "fr-FR",
            "mainEntityOfPage": url,
            "image": f"{SITE}/assets/img/og-agence-du-sud.jpg",
            "author": {"@type": "Person", "name": "Dorian Vuattoux", "url": f"{SITE}/#agence"},
            "publisher": {"@type": "Organization", "name": "L'Agence du Sud", "url": SITE + "/",
                          "logo": {"@type": "ImageObject", "url": f"{SITE}/favicon-512.png"}},
            "keywords": a["keyword"],
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": f"{SITE}/blog"},
                {"@type": "ListItem", "position": 3, "name": a["h1"], "item": url},
            ],
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": q["q"], "acceptedAnswer": {"@type": "Answer", "text": q["a"]}}
                for q in a["faq"]
            ],
        },
    ]
    faq = "\n".join(
        f"""      <details open>
        <summary>{e(q['q'])}<span class="faq__signe" aria-hidden="true"></span></summary>
        <div><p>{e(q['a'])}</p></div>
      </details>"""
        for q in a["faq"]
    )
    liens = list(a["related"])
    for autre in tous:
        if len(liens) >= 3:
            break
        if autre["slug"] != a["slug"]:
            liens.append({"href": f"/blog/{autre['slug']}", "title": autre["h1"], "text": autre["description"][:90] + "…"})
    suite = "".join(
        f'<a href="{e(l["href"])}"><h3>{e(l["title"])}</h3><p>{e(l["text"])}</p></a>' for l in liens[:3]
    )
    return (
        tete(a["title"], a["description"], url, "article", jsonld)
        + entete
        + f"""
<nav class="wrap ariane" aria-label="Fil d’Ariane"><ol><li><a href="/">Accueil</a></li><li><a href="/blog">Blog</a></li><li aria-current="page">{e(a['h1'])}</li></ol></nav><main id="contenu">
  <div class="wrap page-tete">
    <h1>{e(a['h1'])}</h1>
    <p class="page-tete__chapeau">{e(a['chapeau'])}</p>
    <p class="surtitre">Publié le <time datetime="{a['date']}">{date_fr(a['date'])}</time> · par Dorian, L'Agence du Sud</p>
  </div>

<section class="section"><div class="wrap"><div class="prose">
{corps.strip()}
</div></div></section>

<section class="section section--sable" aria-labelledby="t-questions">
  <div class="wrap">
    <header class="entete-section"><p class="surtitre">Questions fréquentes</p>
      <h2 class="titre-section" id="t-questions" style="font-size:var(--fs-titre-bloc)">Les réponses courtes</h2></header>
    <div class="faq">
{faq}
    </div>
  </div>
</section>
{APPEL}<section class="section section--serree" aria-labelledby="t-suite">
  <div class="wrap">
    <header class="entete-section"><p class="surtitre">Pour aller plus loin</p>
      <h2 class="titre-section" id="t-suite" style="font-size:var(--fs-titre-bloc)">À lire ensuite</h2></header>
    <div class="suite">{suite}</div>
  </div>
</section>

</main>
"""
        + pied
        + SCRIPTS
    )


def page_index(articles, entete, pied):
    url = f"{SITE}/blog"
    cartes = "".join(
        f'<a href="/blog/{a["slug"]}"><h3>{e(a["h1"])}</h3><p>{e(a["description"])}</p>'
        f'<p class="surtitre"><time datetime="{a["date"]}">{date_fr(a["date"])}</time></p></a>'
        for a in articles
    )
    jsonld = [
        {
            "@context": "https://schema.org",
            "@type": "Blog",
            "name": "Le blog de L'Agence du Sud",
            "url": url,
            "inLanguage": "fr-FR",
            "blogPost": [
                {"@type": "BlogPosting", "headline": a["h1"], "url": f"{SITE}/blog/{a['slug']}",
                 "datePublished": a["date"]}
                for a in articles
            ],
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": url},
            ],
        },
    ]
    title = "Blog création de site internet à Montpellier · L'Agence du Sud"
    description = ("Conseils simples pour artisans, commerçants et indépendants : prix d'un site, "
                   "maquette gratuite, référencement local, Google et visite 360 à Montpellier.")
    return (
        tete(title, description, url, "website", jsonld)
        + entete
        + f"""
<nav class="wrap ariane" aria-label="Fil d’Ariane"><ol><li><a href="/">Accueil</a></li><li aria-current="page">Blog</li></ol></nav><main id="contenu">
  <div class="wrap page-tete">
    <h1>Le blog <em>de L'Agence du Sud</em></h1>
    <p class="page-tete__chapeau">Des réponses claires pour les artisans, commerçants et indépendants qui veulent un site qui leur ramène des clients. Prix, maquette, Google, référencement local : un nouvel article tous les deux jours.</p>
  </div>
<section class="section"><div class="wrap">
  <div class="suite">{cartes}</div>
</div></section>
{APPEL}
</main>
"""
        + pied
        + SCRIPTS
    )


def rss(articles):
    items = "".join(
        f"""  <item>
    <title>{e(a['h1'])}</title>
    <link>{SITE}/blog/{a['slug']}</link>
    <guid>{SITE}/blog/{a['slug']}</guid>
    <pubDate>{format_datetime(datetime.fromisoformat(a['date']).replace(hour=9, tzinfo=timezone.utc))}</pubDate>
    <description>{e(a['description'])}</description>
  </item>
"""
        for a in articles
    )
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>Le blog de L'Agence du Sud</title>
  <link>{SITE}/blog</link>
  <description>Création de site internet, référencement local et visite 360 à Montpellier.</description>
  <language>fr-fr</language>
{items}</channel>
</rss>
"""


def maj_sitemap(articles):
    chemin = RACINE / "sitemap.xml"
    s = chemin.read_text(encoding="utf-8")
    dernier = articles[0]["date"] if articles else "2026-12-12"
    bloc = "  <!-- blog:debut -->\n"
    bloc += f"  <url>\n    <loc>{SITE}/blog</loc>\n    <lastmod>{dernier}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n"
    for a in articles:
        bloc += (f"  <url>\n    <loc>{SITE}/blog/{a['slug']}</loc>\n    <lastmod>{a.get('updated', a['date'])}</lastmod>\n"
                 f"    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n")
    bloc += "  <!-- blog:fin -->"
    if "<!-- blog:debut -->" in s:
        s = re.sub(r"  <!-- blog:debut -->.*?<!-- blog:fin -->", lambda _: bloc, s, flags=re.S)
    else:
        s = s.replace("</urlset>", bloc + "\n</urlset>")
    chemin.write_text(s, encoding="utf-8")


def main():
    articles = json.loads((SOURCES / "articles.json").read_text(encoding="utf-8"))
    slugs = [a["slug"] for a in articles]
    if len(slugs) != len(set(slugs)):
        sys.exit("Deux articles ont le même slug")
    for a in articles:
        verifier(a)
    articles.sort(key=lambda a: a["date"], reverse=True)
    entete, pied = morceaux_modele()
    SORTIE.mkdir(exist_ok=True)
    for a in articles:
        (SORTIE / f"{a['slug']}.html").write_text(page_article(a, entete, pied, articles), encoding="utf-8")
    (SORTIE / "index.html").write_text(page_index(articles, entete, pied), encoding="utf-8")
    (SORTIE / "rss.xml").write_text(rss(articles), encoding="utf-8")
    maj_sitemap(articles)
    print(f"{len(articles)} article(s) construit(s) dans blog/")


if __name__ == "__main__":
    main()
