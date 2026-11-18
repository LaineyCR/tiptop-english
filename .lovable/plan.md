# Missions bonus personnalisées (une par élève)

## Ce que verra l'élève

- Cataleya se connecte avec son prénom et son code secret. Elle retrouve les missions de sa classe, puis en haut de la liste une carte à part : **« ⭐ Ta mission bonus »**, avec le titre de sa mission de révision.
- Margot voit la sienne, qui est différente. Les autres élèves ne voient aucune carte bonus.
- La mission bonus se joue comme les autres : même déroulé sur 5 jours, mêmes jours verrouillés, résultats et enregistrements envoyés dans « Qui a fait quoi » et « Exercices oraux », avec une étiquette « Bonus ».

## Le prénom suffit-il ? Non, mais le code secret, oui

- Si seul le prénom servait de clé, n'importe qui pourrait taper « Cataleya » et voir sa mission.
- C'est le **code secret à 4 chiffres** qui protège : la mission bonus n'est envoyée qu'après une vérification par le serveur. Il contrôle que ce prénom a bien été débloqué avec le bon code sur cet appareil, comme pour l'envoi des enregistrements.
- Les missions bonus ne sont jamais dans la liste publique des missions. Personne ne peut les voir en contournant l'écran.
- Limite honnête : un code à 4 chiffres reste simple. Il suffit pour des exercices d'anglais, pas pour des données sensibles. Le contenu d'une mission bonus ne doit pas contenir d'informations privées.

## Et si elle change d'appareil (téléphone → tablette) ?

- Sur la tablette, elle tape son prénom et son code. Le serveur lui renvoie son identifiant habituel, et elle retrouve sa progression **et** sa mission bonus.
- Sans le code, rien ne s'affiche. Si elle l'a oublié, « Réinitialiser le code » dans « Qui a fait quoi » lui permet d'en choisir un nouveau.

## Côté coach (Bibliothèque)

- Chaque mission a un nouveau choix **« Pour : toute la classe / un élève précis »**. Tu choisis le prénom parmi les élèves qui ont un code.
- Le badge « Bonus · Cataleya » s'affiche dans la Bibliothèque. Brouillon, Aperçu élève et Publier fonctionnent comme aujourd'hui.
- Ensuite, je crée les deux missions de révision (Cataleya : dates et ordre des mots dans les questions ; Margot : doesn't, is/it's, prononciation) **en brouillon**, assignées à chacune, pour que tu les relises.

## Détails techniques

- Migration : ajout de `themes.assigned_to text null` (le name_key de l'élève). La règle d'accès « anon peut lire les missions publiées » est limitée à `assigned_to is null`.
- Nouvelle fonction serveur `listBonusMissions({ name, deviceId })` dans src/lib/student.functions.ts : elle vérifie qu'une ligne de student_codes existe avec ce name_key, ce device_id et un pin_hash, puis renvoie les missions publiées où assigned_to = name_key (lecture côté serveur avec supabaseAdmin).
- `getTheme(id)` : pour une mission bonus, le chargement passe aussi par le serveur avec la même vérification.
- src/routes/index.tsx : affiche la carte bonus. coach.tsx : sélecteur d'élève et badge.
- Test : un élève qui n'est pas le bon, ou un appareil qui ne correspond pas, ne reçoit aucune mission bonus.
- SPEC.md et AGENTS.md seront mis à jour avec la règle des missions personnalisées.
