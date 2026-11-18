# Plans de progression personnalisés : Cataleya et Margot

D'après leurs résultats dans « Qui a fait quoi » et tes commentaires dans « Exercices oraux ».

## Cataleya (Mission 1, jours 1 à 4 faits, jour 5 pas encore fait)

Scores : 8/8, 5/7, 7/8, 4/7. Elle baisse quand les phrases s'allongent.

Points à travailler en priorité :
1. **Les dates et les nombres ordinaux** : elle a écrit « Monday the twenty-three July » au lieu de « the twenty-third of July ». Elle a aussi confondu March et August deux fois.
2. **L'ordre des mots dans les questions** : elle a écrit « Could repeat, you please? » au lieu de « Could you repeat, please? ».
3. **La compréhension orale de phrases proches** : elle a confondu « Can I have a tissue? » avec « Can I open the window? » et « There is a teacher » avec « The teacher is talking ».
4. **Prononciation** (tes commentaires) : les lettres muettes (le « l » de *could* ne se prononce pas, et pas de « l » ajouté dans *nurse*), et le son « i » de *scene*.

Sa mission de révision sur 5 jours :
- Jour 1 : les mois (bien distinguer March et August) et les ordinaux (first, second, third, twenty-third).
- Jour 2 : dire une date complète : « Monday the twenty-third of July ».
- Jour 3 : construire une question (Can I… ? / Could you… ?) en remettant les mots dans l'ordre.
- Jour 4 : écouter et choisir entre des phrases qui se ressemblent.
- Jour 5 : enregistrements à l'oral avec *could*, *nurse*, *scene*, *please* et des dates.

## Margot (Mission 1 complète, Mission 2 complète, entre 80 et 100 %)

C'est une élève solide. Ses erreurs sont précises et reviennent souvent :
1. **He/she + doesn't** : elle a écrit « She don't set the table ».
2. **To be ou « it's »** : elle a écrit « Boudica it's a queen » au lieu de « Boudica is a queen ».
3. **La place de l'adverbe et de l'article** : elle a écrit « I always the feed pets » et « five days in week » au lieu de « a week ».
4. **Prononciation** (tes commentaires) : le « h » qui se prononce (*homework*), le « l » muet (*walk*), le « r » plus doux (*horse*), la voyelle de *set*, et le « -ing » sans liaison (*washing up*).

Sa mission de révision sur 5 jours (avec un peu plus de défi) :
- Jour 1 : she doesn't / he doesn't / they don't.
- Jour 2 : is / it's / he's : présenter un personnage (Boudica, un ami).
- Jour 3 : adverbe + verbe + article (always feed the pets, once a week).
- Jour 4 : écoute et répétition : h, l muet, r anglais, -ing.
- Jour 5 : mini-portrait à l'oral qui reprend tout.

## Ce qui sera créé dans l'app

- Deux missions **en brouillon** dans la Bibliothèque : « Révision : Cataleya » et « Révision : Margot ». Chacune suit les 3 étapes habituelles (explication en français, mots avec audio et image, puis entraînement en anglais) et comporte une activité de vocabulaire chaque jour.
- Tu pourras les relire avec « Aperçu élève » avant de les publier.
- Limite : pour l'instant, une mission publiée est visible par tous les élèves de 5ème T1. Il n'y a pas encore de mission réservée à un seul élève.

## Détails techniques

- Deux lignes dans `themes` (status draft, Day[] validé par mission-schema), insérées par SQL comme les missions 2 et 3.
- Les audios utilisent le chemin habituel avec la voix Kore et des phrases complètes.
- Aucun changement de code. Si tu veux plus tard qu'une mission ne soit visible que par un élève, ce sera une évolution à part.
