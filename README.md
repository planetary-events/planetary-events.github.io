# Planetary Events — sources

Branche `sources` du dépôt planetary-events.github.io. Elle contient les fichiers qui servent à fabriquer la page publiée sur https://planetary-events.github.io/ (branche `main`) et sur l'ancienne adresse https://xaviermeex.github.io/Phemu-Jupiter/. Cette branche n'est pas publiée sur le site.

Auteur de la page : Xavier Meex.

## Organisation

- `work/` — page Jupiter : modèle `template.html` (HTML, CSS et JavaScript), traductions (`i18n_ui.txt`, `i18n_ui2.txt`, `tr_*.txt`, `i18n_html_*.py`, `i18n_m30.py`, assemblées par `make_i18n.py`), données calculées (`data2.json`, éphémérides et phénomènes IMCCE), cartes haute définition (`tex/`), scripts de calcul des données.
- `mars/` — partie Mars et assemblage final : `proto_build.py` (greffe Mars sur le modèle et construit la page), `mars_layer.js`, traductions Mars (`mars_tr1/2/3.py`, assemblées par `mk_mi18n.py`), données Mars, cartes, `prepublish.py` (vérifications et préparation de la publication), `pubsite/` (fichiers fixes du site : icônes, manifeste, `sw.js`).
- `long/` — tables longues (Grande Tache Rouge, etc.) et leurs générateurs.

## Construire

```
cd mars && python3 prepublish.py
```

Le script met à jour la date du pied de page (9 langues), incrémente la version de `sw.js`, reconstruit les traductions et la page, vérifie la syntaxe et la parité Jupiter/Mars, puis produit `pubsite/` (prêt à publier), la proposition autonome et l'archive zip.

## Publier

Copier `mars/pubsite/index.html`, `mars/pubsite/sw.js` et `mars/pubsite/tex/*.jpg` dans la branche `main` de planetary-events.github.io et dans xaviermeex/Phemu-Jupiter, puis vérifier `sw.js` sur GitHub.

## Historique

Chaque modification est enregistrée ici avec un message ; le fichier `VERSIONS.md` donne un repère par journée de travail (dernière version des sources ce jour-là). Les premières versions (30 novembre – 15 décembre 2026) ont été reconstituées à partir des copies de sauvegarde ; leur arbre est partiel.
