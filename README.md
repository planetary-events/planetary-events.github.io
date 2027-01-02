# Planetary Events — sources

**Mode d'emploi complet (publication, données, recalculs, vérifications, restauration) : `MODE_EMPLOI.md`.**
**Règles de travail, conventions, décisions et travail en attente : `CAHIER_PROJET.md`.**

Branche `sources` du dépôt planetary-events.github.io. Elle contient les fichiers qui servent à fabriquer la page publiée sur https://planetary-events.github.io/ (branche `main`) et sur l'ancienne adresse https://xaviermeex.github.io/Phemu-Jupiter/. Cette branche n'est pas publiée sur le site.

Auteur de la page : Xavier Meex.

## Organisation

- `i18n/` — **toutes les traductions** dans une table unique, `textes.txt` (une entrée « @ clé » puis une ligne par langue), assemblée par `build_i18n.py`, qui signale les clés en double, les traductions manquantes et les textes de la page sans traduction.
- `work/src/` — **code de la page**, en modules : `entete.html`, `style.css`, `corps.html` (HTML de la page), `js/01-base.js` … `js/12-cette-nuit-demarrage.js` (un module par thème : base et langues, liste, carte de la saison, taches, fiche détaillée, export vidéo, météo et « Ce soir », application hors ligne, lecteur — zoom, plein écran, temps réel, plage 24 h —, rendu des globes, site et observateurs, « … cette nuit »), `fin.html` ; ordre dans `ORDRE.txt`. `work/assemble.py` les réunit en `work/template.html` (fichier produit, ne pas le modifier).
- `work/` — données calculées (`data2.json`, éphémérides et phénomènes IMCCE), cartes haute définition (`tex/`), scripts de calcul des données.
- `mars/` — partie Mars et assemblage final : `proto_build.py` (insère la partie Mars aux quatre repères du modèle et construit la page), `mars_layer.js` (calculs et dessin de Mars), `src/` (panneau « Mars cette nuit », campagne, légende, méthodes, fin du script Mars), données Mars, cartes, `prepublish.py` (vérifications et préparation de la publication), `pubsite/` (fichiers fixes du site : icônes, manifeste, `sw.js`).
- `long/` — tables longues (Grande Tache Rouge, etc.) et leurs générateurs.

## Construire

```
cd mars && python3 prepublish.py
```

Le script met à jour la date du pied de page (9 langues), incrémente la version de `sw.js`, reconstruit les traductions et la page, vérifie la syntaxe et la parité Jupiter/Mars, produit `pubsite/` (prêt à publier), la proposition autonome et l'archive zip, puis lance la suite de tests : en cas d'échec, il s'arrête avec « TESTS EN ÉCHEC — ne pas publier ».

## Tests

`tests/run_tests.py` (environ 4 minutes) vérifie dans un vrai navigateur :
1. Jupiter et Mars dans les 9 langues : aucune erreur JavaScript, aucun texte français oublié, pas de débordement sur téléphone (360 px) ;
2. les calculs (événements de six nuits de 2020 à 2027, positions des satellites, géométrie de Mars, hauteurs) comparés à `tests/ref/calculs.json` ;
3. le rendu des globes à des instants fixés, comparé aux images de `tests/ref/` ;
4. les scénarios du lecteur : temps réel, heure à la seconde, plage 24 h et passage de midi, plein écran, zoom et déplacement, clic lecture/pause, date propre à chaque planète, saisie de date au clavier, orientation du téléphone.

Options : `--rapide` (3 langues au lieu de 9 sur téléphone), `--nouvelle-ref` (réenregistre les références après un changement voulu des calculs ou du rendu). `prepublish.py --sans-tests` saute les tests.

## Publier

Copier `mars/pubsite/index.html`, `mars/pubsite/sw.js` et `mars/pubsite/tex/*.jpg` dans la branche `main` de planetary-events.github.io et dans xaviermeex/Phemu-Jupiter, puis vérifier `sw.js` sur GitHub.

## Historique

Chaque modification est enregistrée ici avec un message ; le fichier `VERSIONS.md` donne un repère par journée de travail (dernière version des sources ce jour-là). Les premières versions (30 novembre – 15 décembre 2026) ont été reconstituées à partir des copies de sauvegarde ; leur arbre est partiel.
