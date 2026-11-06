# Importer les ressources de cours et créer des missions de révision

## Le but
Tu déposes les fiches de cours d'un trimestre (Word, PDF, photos). L'IA en tire une **mission de révision** : elle renforce ce qui a été vu en classe, sans refaire le cours. Tu relis, tu corriges, puis tu publies. Pas de comptes élèves pour l'instant.

## Ce que tu verras

**Espace coach (toi seule, avec connexion)**
1. **Ma bibliothèque** : Classe → Trimestre → Thèmes (ex. 5ème · T1 · « School Life », « Dates »).
2. **Importer** : tu choisis la classe, le trimestre et le thème, puis tu déposes un ou plusieurs fichiers.
3. **Brouillon par l'IA** : une mission de 5 jours qui suit la spirale en 3 étapes (pont en français, puis briques audio + emoji, puis pratique et mission orale). Le contenu vient uniquement de tes fiches et sert à réviser ce qui a été vu en classe, pas à réexpliquer toute la leçon.
4. **Relire et corriger** : tu vois chaque jour comme l'élève le verra. Tu peux modifier, supprimer, ou relancer l'IA sur un seul jour.
5. **Publier / retirer** : une fois publiée, la mission est visible par toutes les élèves.

**Côté élève (accès libre, sans mot de passe)**
- Au premier lancement, l'appli demande son **prénom (obligatoire)**. Elle le retient sur le téléphone.
- Elle choisit sa classe et son trimestre, puis un thème publié. La Semaine 1 actuelle (« Mission survie ») est déjà incluse.
- Chaque jour terminé est envoyé avec son prénom : jour, thème, humeur avant et après, date. Les enregistrements de voix ne quittent jamais son appareil.

**Suivi dans ton espace coach**
- Un tableau « Qui a fait quoi » : prénom, thèmes, jours terminés, humeurs, dernière activité.
- Comme il n'y a pas de mot de passe, deux élèves avec le même prénom se mélangeraient. Ajoute alors une initiale (« Léa M. »).

## Étapes
1. Activer Lovable Cloud pour enregistrer les missions, gérer ta connexion de coach et stocker les fichiers.
2. Créer ta connexion coach : une page de connexion, avec un accès réservé à toi.
3. Ranger les missions dans Lovable Cloud et y ajouter la Semaine 1 actuelle comme premier thème (5ème · T1).
4. Créer la page d'import et le brouillon par l'IA.
5. Créer l'éditeur avec aperçu, et le bouton publier / retirer.
6. Adapter l'accueil élève : demande du prénom, puis choix de la classe, du trimestre et du thème parmi les missions publiées. Chaque jour terminé est enregistré avec son prénom.
6b. Créer le tableau « Qui a fait quoi » dans ton espace coach.
7. Mettre à jour la spécification (règle « réviser, pas réenseigner », import) et tester tout le parcours : importer une vraie fiche, publier, puis la voir côté élève.

Les comptes élèves et le suivi par élève viendront plus tard, quand tu le décideras.

## Point à savoir
Les .docx, les PDF et les photos sont acceptés. Les vieux fichiers .doc devront peut-être être réenregistrés en .docx.

## Détails techniques
- Tables : `themes` (classe, trimestre, titre, statut brouillon/publié, contenu JSON au format des types `Day`/`Activity`), `user_roles` + `has_role` (rôle coach). Lecture publique (anon) limitée aux thèmes publiés ; écriture réservée au coach. Fichiers importés dans un espace de stockage privé.
- Inscription libre désactivée ; ton compte coach est créé une seule fois.
- Extraction de texte côté serveur (docx/pdf), puis Lovable AI Gateway avec une sortie structurée validée par Zod. Chaque jour doit contenir une activité `vocab`.
- `src/lib/mission.ts` reste la référence des types et le contenu de départ. Le prénom et la progression locale restent dans localStorage.
- Table `completions` (prénom, id d'appareil aléatoire, thème, jour, humeurs, date) : insertion anonyme via une fonction serveur validée (longueur du prénom limitée), sans lecture publique ; lecture réservée au coach.
- Mise à jour d'AGENTS.md et de SPEC.md.
