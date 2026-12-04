# Shark · Ninja — mise à jour de la page

Page : `Shark_Ninja/shark_ninja.html` (pas de vignette dans `index.html`).

La page lit deux fichiers de ce dossier à chaque ouverture :

| Fichier | Contenu | Comment le mettre à jour |
|---|---|---|
| `shark_ninja.xlsx` | Liste des documents du SharePoint | SharePoint > dossier « Shark - Ninja » > exporter vers Excel, enregistrer sous ce nom |
| `FNAC Parts.xlsx` | Nomenclature des pièces | `outils/maj_fnac_parts.bat` (dossier SharePoint synchronisé, ou glisser-déposer du fichier téléchargé) |

Ensuite : `publier.bat` à la racine du hub.

Une page web statique ne peut pas lire SharePoint directement (connexion Microsoft requise) :
c'est la copie placée ici qui est affichée.

Nouveaux manuels : ranger dans `Shark - Ninja/<famille>/<MODÈLE> Translations/`,
avec un nom de la forme `... v1-0_fr-FR.pdf`.

Photos des pièces : affichées depuis sharkninja.fr d'après la référence (rien n'est copié ici).
Désignations en français : `designations_fr.js` (ajouter une ligne pour une nouvelle désignation ; sinon l'anglais s'affiche).
