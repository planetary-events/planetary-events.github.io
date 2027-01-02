# Cahier de projet — Planetary Events

Ce cahier garde **le pourquoi** du projet : les règles de travail convenues avec Xavier Meex, les conventions,
les décisions et leurs raisons, ce qui a été écarté, le travail en attente. Il complète :

- `MODE_EMPLOI.md` : **comment** publier, recalculer, vérifier, restaurer ;
- `VERSIONS.md` : **ce qui a changé**, version par version ;
- les sources (branche `sources`) : **ce qui existe**.

Il doit permettre de reprendre le projet dans une nouvelle conversation, ou sans Claude, en quelques minutes.
À mettre à jour à chaque poussée sur GitHub qui apporte une décision, une convention ou une tâche nouvelle.
Dernière mise à jour : 2 janvier 2027 (version publiée pev-v20270101i).

---

## 1. Le projet en bref

- **Page** : « Planetary Events — Jupiter, Mars et Saturne », https://planetary-events.github.io/ (organisation GitHub
  `planetary-events`, dépôt `planetary-events.github.io`, branche `main`), auteur Xavier Meex, observateur à Liers (Belgique),
  Celestron C11. 9 langues : fr, en, nl, de, es, it, pt, ja, zh. Fenêtre couverte : 2016–2035.
- **Ancienne adresse** : https://xaviermeex.github.io/Phemu-Jupiter/ — miroir complet de la page actuelle (liens déjà publiés),
  avec une mention « Nouvelle adresse » ; seule planetary-events.github.io est référencée (Google, Bing Webmaster Tools, IndexNow).
- **Sources** : branche `sources` du même dépôt (non publiée). Un repère par jour dans `VERSIONS.md`.
- **Sauvegarde** : `D:\xavier\OneDrive\Documents\Backup_claude\Planetary-Events\` (ordinateur « zbookxm », via l'application
  de bureau Claude) : bundles git des trois dépôts, zip des sources, `MODE_EMPLOI.md`, `VERSIONS.md`, ce cahier.
- **Aperçu privé** dans claude.ai : artefact « Planetary Events — aperçu avec Saturne » (a6afa8a0-690d-4595-abc3-6b4bdc69e1a2).

## 2. Règles de travail avec Claude

1. **Publier seulement** quand Xavier dit « publie » (ou « fais ça et publie ») ; un mot proche venant de la dictée vocale
   (« Puni »…) vaut « publie ». Chaque « publie » vaut pour les **deux** dépôts (page et ancienne adresse).
2. **Question = réponse seulement** : « dis-moi », « qu'en penses-tu », « avant de faire quoi que ce soit », « est-ce correct » →
   répondre, sans action, calcul ni modification.
3. **Feu vert = tout d'une traite** : mettre tout en place sans interrompre, sauf vrai blocage, puis présenter le résultat.
4. **Jamais d'envoi de mail** depuis Claude.
5. **9 langues** pour tout ajout ou texte nouveau.
6. **Parité des trois planètes** : ce qui est commun à Jupiter, Mars et Saturne est répercuté partout ; Saturne a le même
   aspect et les mêmes fonctions que Jupiter, avec seulement les informations sur les anneaux en plus.
7. **Avant chaque publication** : date de version du pied de page et cache (`sw.js`) mis à jour automatiquement (prepublish),
   tests complets, `git fetch`/rebase des sources d'abord (une autre session peut avoir publié).
8. **Sauvegarde OneDrive après toute poussée sur GitHub**, publication ou pas (règle du 2 janv. 2027).
9. Dire « aperçu mis à jour » pour l'artefact, jamais « publié ».
10. Meilleurs calculs disponibles : utiliser les données de l'IMCCE dès qu'elles existent (heures, chutes d'éclat) plutôt
    qu'un calcul maison ; être réaliste, ne pas afficher d'éléments trop incertains ; ne pas chercher à remplacer Stellarium.

## 3. Conventions

**Heures**
- Heure locale suivie du TU entre parenthèses partout (TU/UT selon la langue) ; en mode TU, le TU seul.
- Phénomènes : convention du **premier contact** (IMCCE, depuis 2024), heures **tronquées à la minute** dans tous les affichages.
- Éclipses par Jupiter : dessin calé exactement sur les instants IMCCE (calage jeWarp, test permanent « 6. Éclipses », à 1 s).
- États des anneaux de Saturne (jours ou mois) : **dates sans heure** (liste, infobulle, bandeau de la semaine) ; le clic sur une
  date mène à la nuit qui commence ce jour-là (« 12 mars » → nuit du 12 au 13).

**Vocabulaire**
- Occultation : **immersion** derrière le disque / **émersion** du disque. Éclipse : **entrée** dans l'ombre / **sortie** de l'ombre.
- « Transit » pour les satellites et leurs ombres ; « passage » pour les taches (GTR, ovale BA, objets) au méridien central.
- « CM » (méridien central) dans toutes les langues, jamais traduit.
- Bouton « Fixer » (et non « Suivre »).
- Pages et liens propres à Saturne : mot anglais « saturn » (`?planet=saturn`).
- Second morceau d'un état des anneaux interrompu : « … (reprise) ».

**Affichage**
- Longitudes des taches : Système III par défaut, calculs internes en Système II (L3 − L2 = −118° le 10 déc. 2025,
  +0,26667 °/jour) ; pour Saturne, calculs en Système III, affichage I, II ou III.
- Seuil de 0,1″ pour les phénomènes des anneaux ; effet d'opposition à 0,5° de phase (1° jusqu'au 1er janv. 2027).
- Maximum d'un état des anneaux : le jour où l'effet est le plus grand **par rapport au globe** (en % du diamètre, avec les ″
  entre parenthèses) ; pour l'ombre du globe sur les anneaux, il tombe près des quadratures.
- Saisons : Jupiter et Saturne d'une conjonction à la suivante (sauf la saison intégrée de Jupiter 2026-27, plage de la campagne
  des phénomènes mutuels, 1er mai 2026 – 14 août 2027) ; Mars : opposition ± 150 jours.
- Repères des calendriers : opposition, quadratures ouest et est, conjonction (placée même au bord, étiquette vers l'intérieur).
- Ordre du sélecteur de planète et planète par défaut : celle dont l'opposition est la plus proche.

## 4. Décisions et leurs raisons

- **Nouvelle adresse** (déc. 2026) : organisation `planetary-events` plutôt que xaviermeex.github.io, jugée peu lisible ;
  l'ancienne adresse reste un miroir complet pour ne casser aucun lien.
- **Sources dans une branche du même dépôt** (15 déc. 2026) plutôt qu'un nouveau dépôt.
- **GTR** : passé = table de mesures (JUPOS, puis cartes ALPO-Japan de S. Mizumoto), futur = modèle linéaire à recaler ;
  contour aux dimensions ALPO (11,7° × 8,5°), l'image Hubble s'adapte au contour (test permanent). **Ovale BA** : non affiché
  avant sept. 2026, ensuite selon sa dérive.
- **Règle de recalage GTR/BA** (2 janv. 2027, remplace celle du 14 déc. 2026 à 2°) : recaler position et/ou dérive quand l'écart
  au modèle dépasse **2 fois l'incertitude**, une incertitude de méthode de 0,5° comprise, et, pour la position, quand il dépasse
  aussi **1°** (≈ 1,7 min sur le passage au méridien central). Recaler sur l'ensemble des mesures récentes (≈ 60 jours), jamais sur
  la seule dernière carte. Détail et mesures : `tools/taches/LISEZMOI.md` et `work/mesures_alpo/`.
  Au 2 janv. 2027 (planche Mizumoto, 29 images GTR, 11 images CH4 pour BA) : aucun recalage (écarts 0,6° pour des seuils de 1,0° et 1,3°).
- **Anneaux de Saturne** : profils de Björn Jónsson (accord par mail du 30 déc. 2026), données NASA en secours.
- **Texture de Saturne** (1er janv. 2027) : coutures verticales de la mosaïque atténuées par `saturne/tools/texture/coutures.py`,
  qui **éclaircit seulement, jamais n'assombrit** (les coutures sont des zones sombres) et laisse intactes les taches claires
  (tempête nord, petite tache ronde du sud) ; l'original est gardé (`saturne_origine.jpg`).
- **Bandeau des états des anneaux** (1er janv. 2027) : dans une zone à part au-dessus du 12 h, lignes de 18 px (16 px sur
  smartphone), pour ne plus masquer les phénomènes ; le clic propose nuit cliquée, premier jour, dernier jour, maximum.
- **Filet d'ombre des anneaux de 2026-27** (31 mai – 21 juil. 2026, au plus 0,14″, 0,8 % du globe) : laissé tel quel, l'infobulle
  donnant déjà sa faible taille ; une barre pâle pour ces cas reste une option.
- **Liste des conjonctions qui découpe les saisons** : elle a un jour de retard pour certaines dates, mais on ne la corrige pas
  (cela décalerait le début de toutes les saisons pour un effet invisible) ; les repères « Conjonction » affichés sont, eux,
  calculés à leur vraie date.
- **Météo** (1er janv. 2027) : l'offre gratuite d'Open-Meteo limite les requêtes par jour et par connexion ; la page l'annonce
  clairement, n'interroge plus pendant une heure après un refus, ne demande les nuages dans la direction de la planète que pour
  les nuits de la prévision (3 jours) et garde les nuits chargées en mémoire ; les liens externes (Zoom Earth, Meteociel AROME,
  Ventusky, SkippySky) restent affichés même sans prévision.
- **Réglages et méthodes séparés** (2 janv. 2027, retours de visiteurs qui ne trouvaient plus les réglages) : barre « ⚙ Réglages »
  repliée tout en haut de la page, au-dessus de « Cette nuit » ; le bouton « ⚙ Réglages » de la barre de navigation, le site
  d'observation et un clic sur la barre la déplient et y ramènent de n'importe où ; dépliée d'office au premier passage (aucun lieu
  enregistré) ; « 📖 Méthodes » devient une section à part (adresse #methodes ; #reglages mène à la barre).
- **Dates clés de la saison affichée** (2 janv. 2027) : cartes calculées pour les trois planètes (conjonction, quadratures,
  opposition avec le diamètre apparent quand il est connu, Terre dans le plan et équinoxe pour Jupiter 2026-27, rétrogradation
  pour Mars 2026-27, B = B′ et ouverture extrême des anneaux pour Saturne), cliquables vers la nuit ; les étiquettes des repères
  du calendrier sont cliquables aussi. Les anciennes cartes écrites en dur pour 2026-27 restaient affichées dans les autres saisons.
- **Maxima des états des anneaux** (2 janv. 2027) : instant affiné à 5 min près (le jour ne dépend plus de l'heure d'échantillonnage).
- **Éclipse puis occultation par Jupiter** (2 janv. 2027) : avec les deux filtres cochés, une seule barre continue du début
  à la fin (ombre en gris, derrière le disque en bleu gris, trait à la bascule), repères de début et de fin, et les instants
  de chaque contact (non observables signalés) dans l'infobulle et la liste ; barres décalées selon le satellite.
- **Retour d'une autre planète** (1er janv. 2027) : le calendrier s'ouvre sur la saison de la date de l'animation ; la période
  mémorisée de la liste n'est reprise que si elle tombe dans la saison affichée.
- **Phénomènes mutuels de toutes les saisons** (1er janv. 2027) : champ `mev` des fichiers de saison (`work/mutuels_saisons.py`),
  aux heures IMCCE, rigoureusement comme en 2026-27.
- **Vérification mensuelle des données IMCCE** : automatique, avec une alerte à chaque passage, même sans changement.
- **Carte des sites** : un lieu à plus de 500 km de la position approximative de la connexion n'est pas enregistré
  (IP utilisée sur le moment, jamais conservée).

## 5. Écarté (ne pas reproposer sans raison nouvelle)

- Turbulence, dispersion en couleur, luminosités relatives réelles, voile atmosphérique de Mars (principe de réalisme, pas
  d'imitation de l'image au télescope).
- Cartes Hubble OPAL telles quelles (couleurs jugées sursaturées).
- Panneaux Saturne séparés de ceux de Jupiter.
- Hypérion (retiré partout) ; Japet retiré des filtres et du cadre (flèche « Japet → » au bord).
- Tempêtes de Saturne autres que des objets personnalisés.
- Maximum des états des anneaux en taille angulaire seule (tiré vers l'opposition par la distance) : remplacé par la taille
  rapportée au globe.

## 6. Travail en attente

- **14 janv. 2027, 10 h 22 (Bruxelles)** : rappel programmé pour faire le point sur le trafic de l'ancienne adresse.
- Bandeau « À observer cette semaine » : les quadratures n'y apparaîtront qu'à sa prochaine régénération.
- Idées validées, à faire sur feu vert : bouton « Ce soir » qui suit la nuit choisie (« 🌙 Cette nuit » / « 🌙 Nuit du 1er janv. »,
  « 🌙 1/1 » sur smartphone) ; icône 📅 pour « Phénomènes » ; réglages GTR regroupés dans « Taches et objets sur Jupiter » ;
  davantage d'objets personnalisés (fait : jusqu'à 5) — vérifier dans `VERSIONS.md` ce qui a déjà été réalisé avant de reprendre.
- Option : barre pâle ou hachurée pour les états des anneaux à peine visibles.
- À chaque nouvelle planche ou carte de S. Mizumoto : mesurer (`tools/taches/mesure_planche.py`), ajouter les mesures,
  refaire l'ajustement, appliquer la règle de recalage.

## 7. Contacts et sources

- **Shinji Mizumoto** (ALPO-Japan, Tokyo), via Messenger, en anglais : cartes cylindriques et planches de la GTR et de l'ovale BA.
- **IMCCE** : phénomènes des satellites de Jupiter et de Saturne, campagnes de phénomènes mutuels.
- **Björn Jónsson** (bjj.mmedia.is) : profils des anneaux de Saturne (accord du 30 déc. 2026).
- **Gaël Cessateur** (COMEA/IASB) : accord du 10 déc. 2026 pour afficher le niveau d'alerte aurore de Mars (mars.comea.space).
- **Christophe Pellier** : testeur (partie Mars).
- **Jean-Paul Oger** : ami de Xavier, découvreur d'une structure australe de Saturne photographiée ensuite par Hubble.
- **Pierre Ponsard** (Société astronomique de Liège) : publie les présentations de la page sur le groupe de la société.
- **Open-Meteo** : prévisions (offre gratuite, quota quotidien par connexion) ; **Meteociel**, **Zoom Earth**, **Ventusky**,
  **SkippySky** : liens externes de la section météo.
- Groupe WhatsApp d'imageurs « Northern killers ».
