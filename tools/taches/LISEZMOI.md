# Suivi de la GTR et de l'ovale BA

`mesures_taches.csv` rassemble les longitudes mesurées (L3 et L2) qui servent à vérifier les modèles de la page
(`GRS_DEF` et `BA_DEF` dans `work/src/js/04-taches.js`). On y ajoute les mesures de chaque nouvelle planche ou carte.
Les mesures faites auparavant sur les cartes cylindriques ALPO-Japan (GTR et BA, avec latitude et dimensions) sont dans
`work/mesures_alpo/` (`journal.csv`, `mesures_gtr_alpo.csv`, `mesures_ba_alpo.csv`) : un ajustement doit tenir compte des deux séries.
`mesure_planche.py` mesure automatiquement une planche de S. Mizumoto (méthode dans l'en-tête du script).

## Mesures déjà enregistrées

- Planche S. Mizumoto du 2 janv. 2027 (2 déc. 2026 – 1er janv. 2027) : 29 images couleur pour la GTR, 11 images méthane pour BA.

  | | GTR | BA |
  |---|---|---|
  | Ajustement, position au 26/12/2026 0 h TU | 84,41° ± 0,14 (stat.) L3 | 135,16° ± 0,41 (stat.) L3 |
  | Ajustement, dérive | +0,361 ± 0,011 °/j (L3) | −0,158 ± 0,041 °/j (L3) |
  | Écart-type d'une mesure | 0,53° | 1,08° |
  | Modèle de la page | 83,8° L3, +0,350 °/j | 135,8° L3, −0,143 °/j |
  | Écart position / seuil (2σ avec 0,5° de méthode, et ≥ 1°) | +0,61° / 1,04° | −0,64° / 1,29° |
  | Écart dérive / seuil (2σ) | +0,011 / 0,022 °/j | −0,015 / 0,082 °/j |
  | Décision | pas de recalage | pas de recalage |

## Règle de recalage (convenue le 2 janv. 2027)

On recale la position et/ou la dérive d'une tache quand l'écart entre les mesures et le modèle dépasse l'incertitude
de la mesure, évaluée ainsi :

1. **Ajustement :** droite L3 = a + b·(t − date de référence) sur les mesures récentes (environ 60 jours, la dérive d'une tache peut changer).
2. **Incertitude de la position :** on combine l'incertitude statistique de l'ajustement (écart-type ÷ √n environ)
   et une incertitude de méthode d'environ **0,5°** (écart possible entre le centre mesuré et le centre de l'ovale,
   calage de l'échelle de la planche). Celle-ci domine dès qu'on a une dizaine de mesures.
3. **Incertitude de la dérive :** l'erreur type de la pente de l'ajustement.
4. **Recalage** quand l'écart dépasse **2 fois** l'incertitude (niveau de confiance d'environ 95 %),
   et, pour la position, quand il dépasse aussi **1°** (1° de longitude ≈ 1,7 min sur l'heure de passage au méridien central).
   Position et dérive se décident séparément. Un recalage se note ici avec sa date et dans `VERSIONS.md`.
