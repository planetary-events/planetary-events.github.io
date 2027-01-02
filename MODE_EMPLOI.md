# Planetary Events — mode d'emploi

Ce document permet de reprendre le travail sur la page sans dépendre d'une conversation : comment l'environnement
est organisé, comment publier, comment régénérer les données, ce qu'il faut vérifier à chaque fois et pourquoi.
Il vit dans la branche `sources` (à côté du code qu'il décrit) et une copie est déposée dans le dossier OneDrive
`D:\xavier\OneDrive\Documents\Backup_claude\Planetary-Events\`. **Le mettre à jour à chaque changement d'outil ou de procédure.**

Auteur de la page : Xavier Meex. Page publiée : https://planetary-events.github.io/ (Jupiter, Mars, Saturne ; 2016-2035 ;
9 langues : fr, en, nl, de, es, it, pt, ja, zh). Ancienne adresse, tenue à jour en miroir : https://xaviermeex.github.io/Phemu-Jupiter/.

---

## 1. Vue d'ensemble

### Dépôts

| Dépôt | Branche | Rôle |
|---|---|---|
| `planetary-events/planetary-events.github.io` | `main` | la page publiée (GitHub Pages) |
| `planetary-events/planetary-events.github.io` | `sources` | **tout le reste** : code, outils, données, tests, ce document, `VERSIONS.md` |
| `xaviermeex/Phemu-Jupiter` | `main` | ancienne adresse : mêmes fichiers que la page (sauf `sitemap.xml`) |

### Environnement de travail (session Claude)

```
/home/claude/srcgit                      clone de la branche sources (branche locale « saturne », poussée vers origin/sources)
/home/claude/planetary-events.github.io  clone de main (page publiée)
/home/claude/phemu-jupiter               clone de l'ancienne adresse
liens : /home/claude/{work,mars,i18n,tests,long} -> srcgit/…   (les scripts utilisent ces chemins)
```

Pour recréer l'environnement dans une nouvelle session :

```
cd /home/claude
git clone -b sources https://github.com/planetary-events/planetary-events.github.io srcgit
cd srcgit && git checkout -b saturne && cd ..
git clone https://github.com/planetary-events/planetary-events.github.io planetary-events.github.io
git clone https://github.com/xaviermeex/Phemu-Jupiter phemu-jupiter
for d in work mars i18n tests long; do ln -s srcgit/$d $d; done
pip install --break-system-packages playwright pymeeus skyfield skyfield-data numpy   # + navigateur Playwright (Chromium)
(cd srcgit/tools/rappr && npm install)
```

### Organisation des sources

- `work/src/` — **code de la page** : `corps.html`, `style.css`, `js/01-base.js` … `js/15-titres.js` (ordre dans `ORDRE.txt`).
  `work/assemble.py` les réunit en `work/template.html` (fichier produit).
- `mars/` — partie Mars, assemblage final (`proto_build.py`), découpage (`split_build.py`), `prepublish.py`, `pubsite/` (site prêt à publier).
- `saturne/` — partie Saturne : `integ/fin-saturne.js` (calculs et dessin), `ring_events.js` (dates remarquables des anneaux), données.
- `i18n/` — **toutes les traductions** : `textes.txt` (sections `[page]` et `[mars]`), `build_i18n.py`, `tools/addkeys.py`.
- `work/saisons/` — un fichier par saison et par planète (données IMCCE + calculs), chargé à la demande par la page.
- `work/data.json`, `data2.json` — saison intégrée de Jupiter (2026-2027, campagne PHEMU détaillée).
- `tools/` — `rappr/` (rapprochements et occultations par la Lune/étoiles), `semaine/` (bandeau « À observer cette semaine »),
  `sauvegarde_onedrive.sh`.
- `tests/run_tests.py` + `tests/ref/` — suite de tests (163) et références.
- `VERSIONS.md` — une ligne par jour de publication (dernière version du jour, commit, description cumulée).

### Chaîne de construction

`mars/qb.sh` (construction rapide, sans tests) : `assemble.py` → `build_i18n.py` → `proto_build.py` → `split_build.py`
→ `mars/pubsite/index.html` + `mars/pubsite/d/*.js` (données et traductions chargées seulement pour la langue et la planète affichées).

Serveur local pour les essais : `cd mars/pubsite && python3 -m http.server 8765` (il s'arrête souvent : le relancer).

### Traductions

- Ajouter des clés : fichier Python `K=[(fr,{en:…,nl:…,de:…,ja:…,es:…,it:…,zh:…,pt:…}), …]` puis `python3 i18n/tools/addkeys.py fichier.py`.
- Sur les pages Mars et Saturne, `t()` remplace « Jupiter » par le nom de la planète : **mettre les noms de planète en paramètre ({0}), jamais dans la clé.**
- Clés propres à Mars (section `[mars]`) : utiliser `M_()`.
- Les noms de satellites en français portent l'article (« d'Europe ») : dans les autres langues, la traduction doit contenir « of / van / von / de / di ».

---

## 2. Publier

**Seulement quand Xavier dit « publie » (ou « fais ça et publie »).** Sinon : tester, mettre à jour l'aperçu, ne pas publier.

1. **Récupérer d'abord les publications d'une autre session** : `cd srcgit && git fetch origin sources && git rebase origin/sources`
   (si des fichiers produits `mars/pubsite/d/*` sont en conflit : les supprimer, ils seront refabriqués ; fusionner `VERSIONS.md` à la main).
2. `cd mars && timeout 1500 python3 prepublish.py` — construit, incrémente la version de `sw.js`, découpe, écrit le plan du site,
   vérifie, lance les tests. **« TESTS EN ÉCHEC — ne pas publier »** : corriger d'abord.
   (environ 13 minutes : le lancer en arrière-plan et attendre la fin.)
3. Copier vers les deux dépôts de la page : `index.html`, `sw.js`, `og.png`, `saisons/*.json` et `*.bin`, `tex/*.jpg`,
   `d/*.js` (après `rm -f d/*.js`) ; `sitemap.xml` **seulement** vers planetary-events.github.io.
4. Commit (`git -c user.name=Claude -c user.email=noreply@anthropic.com commit`) et push des deux dépôts.
5. Vérifier la version en ligne sur les deux : `gh api repos/<dépôt>/contents/sw.js --jq .content | base64 -d | grep -o "pev-v[0-9a-z]*"`.
6. `VERSIONS.md` : **une ligne par jour** ; remplacer la ligne du jour (commit, version) et ajouter la description à la suite.
7. Pousser les sources : `git push origin saturne:sources`.
8. Prévenir les moteurs de recherche : `timeout 60 python3 mars/indexnow_ping.py`.
9. Attendre le déploiement : `gh api "repos/planetary-events/planetary-events.github.io/actions/runs?per_page=1"` (completed success).
10. Mettre à jour l'aperçu (artefact « Planetary Events — aperçu avec Saturne ») avec `index.html` et les nouveaux `d/*.js`.
    Le dire « aperçu mis à jour », jamais « publié ».
11. Sauvegarde OneDrive : `bash tools/sauvegarde_onedrive.sh`, puis déposer `/mnt/user-data/outputs/pev-backup/…` dans
    `D:\xavier\OneDrive\Documents\Backup_claude\Planetary-Events\` (ordinateur « zbookxm », via l'application de bureau).
    Si l'ordinateur est injoignable : programmer un rappel qui attend le retour de l'ordinateur ; prévenir après un jour.

**Cahier de projet : `CAHIER_PROJET.md`** (règles de travail, conventions, décisions et raisons, écarté, travail en attente, contacts).
À mettre à jour à chaque poussée qui apporte une décision, une convention ou une tâche nouvelle ; il est copié dans la sauvegarde OneDrive.

**Règle générale (2 janv. 2027) : toute poussée sur GitHub est suivie de la sauvegarde OneDrive**, publication ou pas
(branche `sources`, dépôt de la page ou ancienne adresse Phemu-Jupiter : mesures, scripts, notes, documentation…).
Même procédure qu'à l'étape 11 ; si un fichier du OneDrive a été modifié entre-temps (autre session), reprendre son
`mtimeMs` avec `device_list_dir` et le passer en `expectedMtimeMs`.

---

## 3. Données IMCCE

- **Phénomènes des satellites de Jupiter** (transits, ombres, éclipses et occultations par Jupiter, phénomènes mutuels) :
  service Opale de l'IMCCE (`work/imcce_fetch.py`, tranches de 250 jours, 2015-2036), puis `work/saisons_build.py`
  → fichiers `work/saisons/jupiter-*.json` (champs `tr`, `je`, `mu` ; heures en dixièmes de seconde depuis `T0`).
- **Saison intégrée 2026-2027** : campagne PHEMU détaillée (MULTI-SAT + éphémérides 2026) → `work/process_imcce.py` → `work/data.json`.
- **Phénomènes mutuels des autres saisons de Jupiter** : `cd work && python3 mutuels_saisons.py`
  → champ `mev` des fichiers de saison, **même format que la campagne** (heures IMCCE, type, impact, baisse d'éclat,
  images de l'animation recalées sur les heures IMCCE, vérification E5). La page les montre dans le calendrier, la liste et
  « Jupiter cette nuit » exactement comme ceux de 2026-2027 ; un clic mène à « Jupiter cette nuit » au moment du phénomène.
  `python3 mutuels_saisons.py --verif` compare avec la campagne 2026-2027 (heures à ±2 s, type et impact identiques ;
  baisse d'éclat des éclipses calculée par la page, un peu plus faible que celle de l'IMCCE pour les éclipses par la pénombre).
  **Quand l'IMCCE publie une campagne détaillée (ex. PHEMU 2032)** : remplacer les `mu` de la saison par ses heures
  (ou traiter la saison comme 2026-2027 avec `process_imcce.py`), relancer le script, publier.
- **Saturne** : phénomènes IMCCE 2016-2035 dans `work/saisons/saturne-*.json` ; dates remarquables des anneaux :
  `cd saturne && node ring_events.js` (environ 25 minutes ; champs `dr`, `dr0` et `drm` : jour le plus marqué de chaque morceau d’état, affiché « Maximum » dans le bandeau des anneaux).
- L'environnement Claude n'accède pas aux serveurs de l'IMCCE : autoriser l'hôte dans les réglages de Claude
  (Paramètres > Capacités) ou fournir les fichiers téléchargés.

---

## 4. Recalculs

| Quoi | Commande | Résultat |
|---|---|---|
| Rapprochements et occultations (Lune, étoiles < 30′) | `cd tools/rappr && node rappr.js` | `work/rappr.json` |
| Bandeau « À observer cette semaine » | `python3 tools/semaine/harvest.py` (serveur local lancé) | `work/rares.json` |
| Dates des anneaux de Saturne | `cd saturne && node ring_events.js` | `work/saisons/saturne-*.json` |
| Texture de Saturne (coutures) | `cd saturne/tools/texture && python3 coutures.py saturne_origine.jpg ../../../work/tex/saturne.jpg 90` | `work/tex/saturne.jpg` (original gardé : `saturne_origine.jpg`) |
| Phénomènes mutuels hors campagne | `cd work && python3 mutuels_saisons.py` | `work/saisons/jupiter-*.json` |
| Occultations par Jupiter | calculées par la page (pas de fichier) | — |

---

## 5. Statistiques de fréquentation

Service Cloudflare « snowy-limit-3c3cphemu-obs » (source : `mars/phemu-obs-worker.js`), base D1 `ba1a6524-9e0f-4fff-b8e6-48e5cd33efc2`
(tables `sites`, `visits`, `site_days`, `meta` ; préfixes de visites D, S, M, ALL, HN/HO = nouvelle/ancienne adresse).
Déploiement par l'outil Cloudflare : lire le module (multipart), modifier, renvoyer avec les liaisons DB (d1) et SITES (kv).

---

## 6. Restaurer

Dans le dossier OneDrive `Planetary-Events\git\` : recoller les morceaux (`copy /b x.part00+x.part01 x.bundle`) ou lancer
`restaurer.bat`, puis `git clone planetary-events_sources.bundle` (sources), `git clone planetary-events_page.bundle` (page).
`sources_actuelles.zip` : les sources du jour sans historique.

---

## 7. Vérifications systématiques

### Automatiques (prepublish.py et les tests)

- date de version du pied de page et version `pev-vAAAAMMJJx` de `sw.js` (sinon les navigateurs gardent l'ancienne page) ;
- découpage et traductions : textes sans traduction, clés en double ;
- plan du site, syntaxe, parité Jupiter/Mars ;
- 163 tests : calculs de référence, images, navigation, plein écran, zoom, langues, téléphone.

### À faire à la main à chaque modification

| Vérification | Pourquoi (ce qui s'est passé) |
|---|---|
| Traduire chaque nouveau texte dans les 9 langues, noms de planète en paramètre | textes restés en français ; « Jupiter » affiché sur la page Saturne |
| Parité Jupiter / Mars / Saturne | fonctions ajoutées à une planète et oubliées sur les autres |
| Notes de méthodes et légendes à jour quand un calcul ou une convention change | notes contredisant l'affichage |
| Conventions : heure locale + TU entre parenthèses ; **premier contact** ; immersion/émersion (occultations), entrée/sortie de l'ombre (éclipses) | heures différentes entre barre, infobulle et dessin |
| `VERSIONS.md` : une ligne par jour | historique illisible |
| Après publication : version en ligne sur les deux adresses, déploiement terminé | incident GitHub Actions : page non déployée pendant une heure |
| Aperçu et sauvegarde OneDrive à jour, IndexNow | oublis |
| Récupérer les publications d'une autre session avant de publier | 1er janvier 2027 : une version d'une autre session écrasée pendant 20 minutes |
| Références des tests réenregistrées seulement pour un changement voulu, en vérifiant que seul ce changement a bougé | références faussées |
| Ne publier que sur « publie » ; répondre sans rien modifier à une question | demandes répétées de Xavier |

### Pièges connus

- Dépôt vers OneDrive : 25 Mo au plus par fichier → les sauvegardes sont coupées en morceaux de 20 Mo ; si un fichier a changé
  entre-temps (autre session), relire sa date (`device_list_dir`) et la donner en `expectedMtimeMs`.
- Le serveur local de test s'arrête : le relancer avant les essais.
- Pas d'accès réseau aux sites extérieurs depuis l'environnement (IMCCE, Open-Meteo, Cloudflare Workers) sauf autorisation.
- Les commandes de plus de 10 minutes doivent tourner en arrière-plan.

## Suivi de la GTR et de l’ovale BA

Les mesures de position (planches et cartes de S. Mizumoto, ALPO-Japan) sont dans `tools/taches/mesures_taches.csv`, avec le script de mesure `tools/taches/mesure_planche.py` et la règle de recalage dans `tools/taches/LISEZMOI.md` : recaler position et/ou dérive quand l’écart au modèle dépasse 2 fois l’incertitude (0,5° de méthode compris) et, pour la position, 1°. À chaque nouvelle planche : mesurer, ajouter au fichier, refaire l’ajustement, appliquer la règle.
