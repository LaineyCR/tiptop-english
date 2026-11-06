# Importer les ressources de cours et créer des missions de révision

## Le but
Tu déposes les fiches de cours d'un trimestre (Word, PDF, photos). L'IA en tire une **mission de révision** : on renforce ce qui a été vu en classe, on ne refait pas le cours. Tu relis, tu corriges, puis tu publies. Les élèves ont leur propre compte : tu peux suivre leurs progrès et leur humeur, et plus tard personnaliser.

## Ce que tu verras

**Espace coach (toi seule, avec connexion)**
1. **Ma bibliothèque** : Classe → Trimestre → Thèmes (ex. 5ème · T1 · « School Life », « Dates »).
2. **Importer** : tu choisis la classe, le trimestre et le thème, puis tu déposes un ou plusieurs fichiers.
3. **Brouillon par l'IA** : une mission de 5 jours qui suit la spirale en 3 étapes (pont en français → briques audio + emoji → pratique et mission orale). Le contenu vient seulement de tes fiches. Les consignes demandent de faire réviser et réactiver ce qui a été vu, sans réexpliquer toute la leçon.
4. **Relire et corriger** : chaque jour s'affiche en aperçu, comme le voit l'élève. Tu peux modifier chaque phrase, traduction, emoji ou question, en supprimer, ou relancer l'IA sur un seul jour.
5. **Publier** : la mission devient visible pour toutes les élèves de cette classe. Tu peux aussi la retirer.
6. **Mes élèves** : la liste de tes élèves avec les jours terminés, leur humeur avant et après, et la date de leur dernière activité.

**Côté élève**
- Elle se connecte avec son compte, que tu crées et dont tu lui donnes l'identifiant.
- Elle voit les thèmes publiés pour sa classe et son trimestre. La Semaine 1 actuelle (« Mission survie ») est déjà incluse.
- La progression est enregistrée sur son compte, plus seulement sur son téléphone. Ses enregistrements de voix ne quittent toujours pas son appareil.

## Étapes
1. Activer Lovable Cloud (données, connexion, fichiers).
2. Mettre en place les comptes : un rôle coach (toi), des comptes élèves rattachés à une classe, et une page de connexion.
3. Ranger les missions dans la base, et y ajouter la Semaine 1 actuelle comme premier thème (5ème · T1).
4. Créer la page d'import et le brouillon généré par l'IA à partir des fichiers.
5. Créer l'éditeur avec aperçu, puis le bouton publier/retirer.
6. Créer le tableau « Mes élèves ».
7. Adapter l'accueil élève : thèmes publiés et progression enregistrée sur le compte.
8. Mettre à jour la spécification (règle « réviser, pas réenseigner », import, comptes) et vérifier tout le parcours : importer une vraie fiche, publier, puis la voir côté élève.

## Points à confirmer pendant la construction
- **Comptes élèves** : c'est toi qui les crées (aucune inscription libre). Ces élèves sont mineures : ne leur demander que leur prénom et un identifiant, sans adresse e-mail personnelle obligatoire.
- **Fichiers .doc anciens** : les .docx, PDF et photos sont acceptés. Les vieux .doc devront peut-être être réenregistrés en .docx.

## Détails techniques
- Cloud : tables `classes`, `themes` (classe, trimestre, titre, statut brouillon/publié), contenu de mission en JSON conforme aux types `Day`/`Activity` existants, `student_profiles` (prénom, classe), `user_roles` (coach/student) avec `has_role`, `progress` (user, theme, day, mood). Stockage privé pour les fichiers importés.
- Extraction de texte côté serveur (docx/pdf), puis Lovable AI Gateway avec une sortie structurée validée par un schéma Zod reprenant l'union `Activity`. Chaque jour doit contenir une activité `vocab`.
- Les comptes élèves sont créés par une fonction serveur réservée au coach (vérification du rôle, puis client admin). Les identifiants utilisent un e-mail synthétique avec confirmation automatique.
- `src/lib/mission.ts` reste le type de référence et sert de contenu de départ pour la Semaine 1. Le stockage local de la progression est remplacé par la base pour les élèves connectées.
- Mettre à jour AGENTS.md (le contenu vit maintenant dans la base, avec les types dans mission.ts) et SPEC.md.
