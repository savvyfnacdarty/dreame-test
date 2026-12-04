## Onglet FAQ

Source : centre d'aide https://support.sharkninja.fr/fr/ (744 articles en français au 04/12/2026, Shark et Ninja).
La page affiche les titres, les modèles concernés et un lien « Ouvrir » vers l'article officiel :
le texte des articles n'est pas copié dans le hub. Données : `data/shark_faq.js`.

Mise à jour (environ 2 minutes, par exemple une fois par mois) :
1. Ouvrir https://support.sharkninja.fr/fr/ dans Chrome ou Edge.
2. F12 > Console, coller le contenu de `outils/collecteur_navigateur.js`, Entrée
   (`shark_snapshot.json` arrive dans les Téléchargements).
3. Lancer `outils/sync_shark.bat` (il faut Python ; il prend le dernier relevé des Téléchargements).
4. `publier_beta.bat` à la racine du hub.

Les écarts sont notés dans `data/journal_synchro.csv`. Un titre non français est signalé
`TITRE_A_TRADUIRE` : ajouter sa traduction dans `data/_traductions.json` (clé = adresse de l'article),
puis relancer la synchro avec le même relevé.
Au premier passage, les dates de publication sont enregistrées ; les republications sont détectées ensuite.
