# Réparer « Me réécouter »

## Problème
L'enregistrement est créé sans indiquer son format audio. Beaucoup de téléphones (surtout iPhone/Safari) refusent alors de le lire, donc le bouton ne produit aucun son.

## Correction (dans l'enregistreur des activités)
- Choisir un format que le téléphone sait lire (mp4/aac sur iPhone, webm/opus ailleurs) et l'attacher à l'enregistrement.
- Lire l'enregistrement avec un lecteur audio unique, préparé pour mobile (lecture en ligne, volume normal), et couper la voix de lecture automatique avant de jouer.
- Libérer l'ancien enregistrement quand on en refait un.
- Si la lecture échoue malgré tout, afficher un petit message en français (« Impossible de rejouer, réessaie ») au lieu de rien.

## Vérification
- Test dans le navigateur de l'aperçu avec un micro simulé : enregistrer, puis vérifier que la lecture démarre sans erreur.
- À confirmer par toi sur ton téléphone (le vrai micro ne peut pas être testé ici).
