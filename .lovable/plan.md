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

**Côté élève (rien ne change pour elles)**
- Pas de compte : elles ouvrent l'appli comme aujourd'hui.
- Elles choisissent leur classe et leur trimestre, puis un thème publié. La Semaine 1 actuelle (« Mission survie ») est déjà incluse.
- Leur progression reste enregistrée sur leur téléphone, et leurs enregistrements de voix ne quittent pas leur appareil.

## Étapes
1. Activer Lovable Cloud pour enregistrer les missions, gérer ta connexion de coach et stocker les fichiers.
2. Créer ta connexion coach : une page de connexion, avec un accès réservé à toi.
3. Ranger les missions dans Lovable Cloud et y ajouter la Semaine 1 actuelle comme premier thème (5ème · T1).
4. Créer la page d'import et le brouillon par l'IA.
5. Créer l'éditeur avec aperçu, et le bouton publier / retirer.
6. Adapter l'accueil élève pour choisir la classe, le trimestre et le thème parmi les missions publiées.
7. Mettre à jour la spécification (règle « réviser, pas réenseigner », import) et tester tout le parcours : importer une vraie fiche, publier, puis la voir côté élève.

Les comptes élèves et le suivi par élève viendront plus tard, quand tu le décideras.

## Point à savoir
Les .docx, les PDF et les photos sont acceptés. Les vieux fichiers .doc devront peut-être être réenregistrés en .docx.

## Détails techniques
- Tables : `themes` (classe, trimestre, titre, statut brouillon/publié, contenu JSON au format des types `Day`/`Activity`), `user_roles` + `has_role` (rôle coach). Lecture publique (anon) limitée aux thèmes publiés ; écriture réservée au coach. Fichiers importés dans un espace de stockage privé.
- Inscription libre désactivée ; ton compte coach est créé une seule fois.
- Extraction de texte côté serveur (docx/pdf), puis Lovable AI Gateway avec une sortie structurée validée par Zod. Chaque jour doit contenir une activité `vocab`.
- `src/lib/mission.ts` reste la référence des types et le contenu de départ ; la progression reste dans localStorage, avec une clé par thème.
- Mise à jour d'AGENTS.md et de SPEC.md.
