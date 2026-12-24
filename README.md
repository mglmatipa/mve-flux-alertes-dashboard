# MVE – Flux des alertes (notification → prise en charge)

Tableau de bord DHIS2 pour la surveillance de la Maladie à Virus Ebola (BVD/MVE) : il suit chaque alerte de la notification à la prise en charge au CTE, à partir des données DHIS2 **en direct** de l'utilisateur connecté (aucune donnée n'est stockée dans ce dépôt).

## Fonctionnalités
- **Tableau de flux** : alertes notifiées → vérifiées / validées → investiguées → prélevées → analysées → résultats rendus → confirmés → contacts → PEC CTE, par zone de santé, aire de santé ou village.
- **Filtres DHIS2** : utilise les filtres *Période* et *Unité d'organisation* du tableau de bord (par défaut : J-1 et aujourd'hui, ZS Bunia). Toutes les provinces de la RDC sont prises en charge.
- **Actualisation douce** : toutes les 5 min, les chiffres se mettent à jour sur place (surlignés en jaune) sans que le tableau bouge ni change d’ordre.
- **Navigation** : clic sur un nom de colonne = niveau inférieur ; fil d'Ariane = niveau supérieur.
- **Filtres internes** : source (Toutes / Autres sources / Visite à domicile) et état (Tous / Vivants / Décès).
- **Problèmes détectés** : alertes non vérifiées, validées non prélevées, résultats en retard, **résultats non rendus** (lus dans le système de validation du rendu, dataStore `mve-rendus/validations`), confirmés sans contacts ou non enregistrés en PEC, etc.
- **Export Excel** : bouton « Exporter Excel » (feuilles « Flux » et « Problèmes » mises en forme) et export Excel des listes d'alertes (au clic sur un chiffre).
- **Export PowerPoint** (modèle « Flux d'Info ») : diapositives par unité et par source, plus une diapositive des problèmes détectés.

## Utilisation
Le fichier prêt à l'emploi est **`dist/index.html`**. Dans DHIS2 : application *Report Builder* → coller le HTML dans le rapport, puis l'ajouter au tableau de bord avec l'élément *Report Builder Dashboard*.

## Reconstruire
```bash
python3 build.py
```
Le script applique, dans l'ordre, `scripts/patch_ppt.py`, `scripts/patch_live.py` et `scripts/patch_dhisf.py` à `src/base.html`, en y injectant `src/live.js` (chargement DHIS2 en direct), `src/ppt2.js` (export PowerPoint), `src/xlsx.js` (export Excel), `src/soft.js` (actualisation sans mouvement de l’écran) et `vendor/pptxgen.bundle.js` (PptxGenJS 3.12, licence MIT, voir `vendor/LICENSE-pptxgenjs`).

## Données et confidentialité
Aucune donnée de patient ni aucun identifiant n'est inclus. Le tableau de bord lit les données avec la session DHIS2 de l'utilisateur et n'affiche que ce que ses droits permettent. Les listes nominatives et les exports ne doivent être partagés qu'avec les personnes autorisées.
