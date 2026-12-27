// Week 1 mission content — built from the 5ème Term 1 class documents.
export type Phrase = { en: string; fr: string; tip?: string };
export type Activity =
  | { kind: "bridge"; title: string; fr: string[]; rule?: { label: string; text: string }[] }
  | { kind: "vocab"; title: string; frIntro: string; practiceOnly?: boolean; chunks: { en: string; emoji: string; time?: string }[] }
  | { kind: "listen"; title: string; frIntro: string; phrases: Phrase[] }
  | { kind: "choice"; title: string; frIntro: string; instructionEn?: string; questions: { prompt: string; promptFr?: string; time?: string; options: string[]; answer: number; why: string }[] }
  | { kind: "build"; title: string; frIntro: string; items: { fr: string; words: string[]; answer: string }[] }
  | { kind: "speak"; title: string; frIntro: string; prompts: { fr: string; model: string }[] };

export type Day = { day: number; emoji: string; title: string; titleFr: string; goalFr: string; source: string; activities: Activity[] };

export const MISSION = {
  week: 1,
  name: "Survival Week",
  nameFr: "Mission survie au collège",
  pitchFr: "Objectif : réviser BE/HAVE, les demandes polies, la description d'image, les dates et la présentation. 5 jours, 5 à 7 minutes par jour. Tout est expliqué en français d'abord — puis tu écoutes, tu essaies, tu parles. Zéro stress !",
};

export const DAYS: Day[] = [
  {
    day: 1, emoji: "🥶", title: "I'm cold! I have a headache!", titleFr: "Mes sensations : BE ou HAVE ? (froid, soif, mal à…)",
    goalFr: "Savoir dire que tu as froid, chaud, soif ou mal quelque part.", source: "School Life · BE / HAVE",
    activities: [
      { kind: "bridge", title: "Le piège n°1 des Français", fr: [
        "En français on dit « J'ai froid », « J'ai chaud », « J'ai 12 ans ». Avec le verbe AVOIR.",
        "En anglais, c'est différent : pour une sensation, on utilise BE (être). Littéralement : « Je suis froid ».",
        "Mais pour une douleur, on garde HAVE (avoir) : « J'ai un mal de tête » = I have a headache.",
      ], rule: [
        { label: "BE", text: "I'm cold · I'm hot · I'm thirsty · I'm 12" },
        { label: "HAVE", text: "I have a headache · I have a stomachache" },
      ] },
      { kind: "vocab", title: "Les briques du jour", frIntro: "D'abord, écoute chaque brique et regarde l'image. Ensuite, on joue : tu entends une brique, tu touches la bonne image. Pas de français, promis !", chunks: [
        { en: "I'm cold.", emoji: "🥶" },
        { en: "I'm hot.", emoji: "🥵" },
        { en: "I'm thirsty.", emoji: "🥤" },
        { en: "I have a headache.", emoji: "🤕" },
        { en: "I have a stomachache.", emoji: "🤢" },
      ] },
      { kind: "listen", title: "Écoute et répète", frIntro: "Appuie sur chaque phrase pour l'entendre. Répète-la à voix haute, même tout bas !", phrases: [
        { en: "I'm cold.", fr: "J'ai froid." },
        { en: "I'm hot.", fr: "J'ai chaud." },
        { en: "I'm thirsty.", fr: "J'ai soif.", tip: "« th » : langue entre les dents" },
        { en: "I have a headache.", fr: "J'ai mal à la tête.", tip: "head-ake : le « ch » se dit [k]" },
        { en: "I have a stomachache.", fr: "J'ai mal au ventre.", tip: "stoma-k-ake" },
        { en: "I don't understand.", fr: "Je ne comprends pas." },
        { en: "Atishoo!", fr: "Atchoum !" },
      ] },
      { kind: "choice", title: "BE ou HAVE ?", frIntro: "Choisis la bonne phrase. Pas de panique si tu te trompes : on t'explique.", questions: [
        { prompt: "J'ai froid.", options: ["I have cold.", "I'm cold."], answer: 1, why: "Sensation → BE. I'm cold." },
        { prompt: "J'ai mal à la tête.", options: ["I have a headache.", "I'm headache."], answer: 0, why: "Douleur → HAVE. I have a headache." },
        { prompt: "J'ai 12 ans.", options: ["I have 12.", "I'm 12."], answer: 1, why: "L'âge → BE. I'm 12 (years old)." },
        { prompt: "J'ai soif.", options: ["I'm thirsty.", "I have thirsty."], answer: 0, why: "Sensation → BE. I'm thirsty." },
      ] },
    ],
  },
  {
    day: 2, emoji: "🙋", title: "Could you open the window, please?", titleFr: "Demander poliment en classe : Can I… ? / Could you… ?",
    goalFr: "Exprimer un problème ET demander une solution, comme dans les sketches.", source: "School-life sketches",
    activities: [
      { kind: "bridge", title: "Demander sans stresser", fr: [
        "En classe, tu as trop chaud ou tu ne vois pas le tableau ? Il existe 2 formules magiques.",
        "« Can I… ? » = « Est-ce que je peux… ? » → pour demander une permission POUR TOI.",
        "« Could you… ? » = « Pourriez-vous… ? » → pour demander à QUELQU'UN d'autre de faire quelque chose.",
        "Et on termine toujours par please, avec une voix qui monte à la fin ↗.",
      ], rule: [
        { label: "Can I", text: "+ verbe + please? → Can I drink, please?" },
        { label: "Could you", text: "+ verbe + please? → Could you repeat, please?" },
      ] },
      { kind: "vocab", title: "Les briques du jour", frIntro: "Écoute chaque brique, regarde l'image. Puis on joue : tu entends, tu touches la bonne image.", chunks: [
        { en: "Can I go to the toilet?", emoji: "🙋" },
        { en: "Could you help me, please?", emoji: "🙏" },
        { en: "Can I open the window?", emoji: "🪟" },
        { en: "Could you repeat, please?", emoji: "🔁" },
        { en: "Can I have a tissue?", emoji: "🤧" },
      ] },
      { kind: "listen", title: "Problème → solution", frIntro: "Chaque sketch : un problème, puis la question pour y remédier.", phrases: [
        { en: "I'm hot. Could you open the window, please?", fr: "J'ai chaud. Pourriez-vous ouvrir la fenêtre ?" },
        { en: "I'm cold. Can I put on my coat, please?", fr: "J'ai froid. Je peux mettre mon manteau ?" },
        { en: "I'm thirsty. Can I drink, please?", fr: "J'ai soif. Je peux boire ?" },
        { en: "I have a headache. Can I go to the nurse, please?", fr: "J'ai mal à la tête. Je peux aller à l'infirmerie ?" },
        { en: "I can't see the board. Could you step aside, please?", fr: "Je ne vois pas le tableau. Tu peux te pousser ?" },
        { en: "It's too dark. Could you switch on the lights, please?", fr: "Il fait trop sombre. Vous pouvez allumer ?" },
        { en: "I don't understand. Could you repeat, please?", fr: "Je ne comprends pas. Pouvez-vous répéter ?" },
        { en: "Atishoo! Can someone give me a tissue, please?", fr: "Atchoum ! Quelqu'un peut me donner un mouchoir ?" },
      ] },
      { kind: "build", title: "Construis la question", frIntro: "Touche les mots dans le bon ordre.", items: [
        { fr: "Je peux boire, s'il vous plaît ?", words: ["drink,", "Can", "please?", "I"], answer: "Can I drink, please?" },
        { fr: "Pourriez-vous répéter, s'il vous plaît ?", words: ["repeat,", "you", "please?", "Could"], answer: "Could you repeat, please?" },
        { fr: "Pourriez-vous ouvrir la fenêtre ?", words: ["the", "Could", "open", "you", "window, please?"], answer: "Could you open the window, please?" },
      ] },
      { kind: "speak", title: "À toi de jouer !", frIntro: "Enregistre-toi, réécoute-toi, compare avec le modèle. Personne d'autre n'entend.", prompts: [
        { fr: "Tu as mal au ventre. Demande à aller à l'infirmerie.", model: "I have a stomachache. Can I go to the nurse, please?" },
        { fr: "Tu ne vois pas le tableau. Demande à ton camarade de se pousser.", model: "I can't see the board. Could you step aside, please?" },
      ] },
    ],
  },
  {
    day: 3, emoji: "🖼️", title: "I can see a teacher…", titleFr: "Décrire une image : I can see / There is / There are",
    goalFr: "Décrire la photo de la classe : ce que tu vois, ce qu'il y a, ce que font les gens.", source: "Description image Classroom",
    activities: [
      { kind: "bridge", title: "La recette de la description", fr: [
        "Pour dire ce que tu vois : I can see… (Je vois…)",
        "Pour dire « il y a » : there is + singulier, there are + pluriel.",
        "Pour dire ce que les personnes FONT sur l'image : BE + verbe-ING (He is talking).",
        "Pour donner ton avis : Maybe / Perhaps / I think / I guess / I imagine…",
      ], rule: [
        { label: "there is", text: "a poster · a map of the world" },
        { label: "there are", text: "fourteen pupils · English words" },
        { label: "BE + ING", text: "The teacher is talking. They are listening." },
      ] },
      { kind: "vocab", title: "Les briques du jour", frIntro: "Écoute chaque brique, regarde l'image. Puis on joue : tu entends, tu touches la bonne image.", chunks: [
        { en: "I can see a classroom.", emoji: "👀" },
        { en: "There is a teacher.", emoji: "☝️" },
        { en: "There are five pupils.", emoji: "✌️" },
        { en: "There is a poster.", emoji: "🖼️" },
        { en: "The teacher is talking.", emoji: "🗣️" },
        { en: "The pupils are listening.", emoji: "👂" },
      ] },
      { kind: "listen", title: "Écoute la description modèle", frIntro: "C'est la description de ta leçon. Écoute chaque morceau.", phrases: [
        { en: "The scene takes place at school, in class.", fr: "La scène se déroule à l'école, en classe.", tip: "t-[eɪ]-ks pl-[eɪ]-ce" },
        { en: "I can see some pupils and a teacher.", fr: "Je vois des élèves et un professeur." },
        { en: "I think it is an English class.", fr: "Je pense que c'est un cours d'anglais." },
        { en: "On the wall, there is a poster with the English flag.", fr: "Au mur, il y a un poster avec le drapeau anglais." },
        { en: "There is a poster with a map of the world.", fr: "Il y a un poster avec une carte du monde.", tip: "world [wɜːld] ≠ word [wɜːd]" },
        { en: "One teacher is talking.", fr: "Un professeur parle." },
        { en: "There are fourteen pupils. They are listening.", fr: "Il y a quatorze élèves. Ils écoutent." },
      ] },
      { kind: "choice", title: "There is OR there are", frIntro: "Regarde bien : un seul ou plusieurs ? Choisis la bonne réponse.", instructionEn: "Look carefully: one or more? Choose the correct answer.", questions: [
        { prompt: "___ a poster with Big Ben.", options: ["There is", "There are"], answer: 0, why: "Un poster → singulier → there is." },
        { prompt: "___ fourteen pupils.", options: ["There is", "There are"], answer: 1, why: "Quatorze → pluriel → there are." },
        { prompt: "The teacher ___.", options: ["talk", "is talking"], answer: 1, why: "Description d'image → BE + ING." },
        { prompt: "Lequel veut dire « le monde » ?", options: ["the word", "the world"], answer: 1, why: "World avec un L = le monde. Word = un mot." },
      ] },
      { kind: "speak", title: "Décris à voix haute", frIntro: "Imagine la photo de ta classe et dis 3 phrases.", prompts: [
        { fr: "Dis où se passe la scène et qui tu vois.", model: "The scene takes place at school. I can see some pupils and a teacher." },
        { fr: "Donne ton avis : quel cours, et pourquoi ?", model: "I think it is an English class because there is a poster with the English flag." },
      ] },
    ],
  },
  {
    day: 4, emoji: "📅", title: "The twenty-first of August", titleFr: "Dire une date et son anniversaire : the 21st of August",
    goalFr: "Lire et dire une date à l'anglaise, et dire quand tu es né(e).", source: "Dates",
    activities: [
      { kind: "bridge", title: "On n'écrit pas comme on dit !", fr: [
        "En français : « lundi 21 août ». En anglais, le jour et le mois prennent une MAJUSCULE.",
        "À l'écrit : Monday 21st August.",
        "À l'oral, on ajoute « the » et « of » : Monday THE twenty-first OF August.",
        "On utilise les nombres ordinaux : 1st (first), 2nd (second), 3rd (third), puis -th : 4th, 15th…",
      ], rule: [
        { label: "J'écris", text: "Wednesday 15th March" },
        { label: "Je dis", text: "Wednesday the fifteenth of March" },
      ] },
      { kind: "vocab", title: "Les briques du jour", frIntro: "Écoute chaque brique, regarde l'image. Puis on joue : tu entends, tu touches la bonne image.", chunks: [
        { en: "It's the twenty-first.", emoji: "2️⃣1️⃣" },
        { en: "My birthday is in August.", emoji: "☀️" },
        { en: "My birthday is in March.", emoji: "🌷" },
        { en: "I was born on the 5th of May.", emoji: "🎂" },
      ] },
      { kind: "listen", title: "Écoute les dates", frIntro: "Remarque bien le « the » et le « of ».", phrases: [
        { en: "Monday the twenty-first of August", fr: "Lundi 21 août" },
        { en: "Wednesday the fifteenth of March", fr: "Mercredi 15 mars" },
        { en: "Saturday the second of July", fr: "Samedi 2 juillet" },
        { en: "Tuesday the first of August", fr: "Mardi 1er août" },
        { en: "I was born on the twelfth of May.", fr: "Je suis né(e) le 12 mai." },
      ] },
      { kind: "choice", title: "Comment dirais-tu… ?", frIntro: "L'exercice de ta fiche, en version quiz.", questions: [
        { prompt: "Lundi 23 juillet", options: ["Monday the twenty-three July", "Monday the twenty-third of July"], answer: 1, why: "Ordinal (third) + the + of." },
        { prompt: "Dimanche 12 mai", options: ["Sunday the twelfth of May", "Sunday twelve of may"], answer: 0, why: "twelfth, et May prend une majuscule." },
        { prompt: "Mercredi 5 avril (à l'écrit)", options: ["wednesday 5 april", "Wednesday 5th April"], answer: 1, why: "Majuscules + 5th." },
      ] },
      { kind: "speak", title: "Ton anniversaire", frIntro: "Dis ta date de naissance avec la phrase de la leçon.", prompts: [
        { fr: "Complète : I was born on the … of …", model: "I was born on the twenty-first of August." },
      ] },
    ],
  },
  {
    day: 5, emoji: "👋", title: "Hi! My name is…", titleFr: "Se présenter (nom, âge, ville, anniversaire) + Boss final",
    goalFr: "Comprendre les questions, y répondre par des phrases complètes, et battre le Boss des pièges.", source: "Introduce yourself + CO",
    activities: [
      { kind: "bridge", title: "Les mots interrogatifs", fr: [
        "Pour faire connaissance, il faut reconnaître les questions. Tout commence par un mot interrogatif :",
        "What = Quoi / Quel · Where = Où · When = Quand · Who = Qui · How old = Quel âge · Why = Pourquoi",
        "Réponds toujours par une phrase complète : pas juste « 12 », mais « I'm 12 ».",
      ] },
      { kind: "vocab", title: "Les briques du jour", frIntro: "Écoute chaque brique, regarde l'image. Puis on joue : tu entends, tu touches la bonne image.", chunks: [
        { en: "What's your name?", emoji: "👋" },
        { en: "How old are you?", emoji: "🎂" },
        { en: "Where do you live?", emoji: "🏠" },
        { en: "When is your birthday?", emoji: "🎈" },
      ] },
      { kind: "listen", title: "Questions & réponses", frIntro: "Écoute la question, puis la réponse complète.", phrases: [
        { en: "What's your name? — My name is Léa.", fr: "Comment tu t'appelles ? — Je m'appelle Léa." },
        { en: "How old are you? — I'm twelve.", fr: "Quel âge as-tu ? — J'ai 12 ans." },
        { en: "Where do you live? — I live in Lyon.", fr: "Où habites-tu ? — J'habite à Lyon." },
        { en: "When is your birthday? — It's on the third of June.", fr: "C'est quand ton anniversaire ? — Le 3 juin." },
      ] },
      { kind: "choice", title: "🔥 Boss des pièges français", frIntro: "Le boss final ! Repère la bonne phrase le plus vite possible.", questions: [
        { prompt: "« Quel âge as-tu ? » commence par…", options: ["How old", "What age"], answer: 0, why: "How old are you?" },
        { prompt: "J'ai chaud.", options: ["I have hot.", "I'm hot."], answer: 1, why: "Sensation → BE." },
        { prompt: "J'ai mal au ventre.", options: ["I have a stomachache.", "I'm stomachache."], answer: 0, why: "Douleur → HAVE." },
        { prompt: "« Where » veut dire…", options: ["Quand", "Où"], answer: 1, why: "Where = où. When = quand." },
        { prompt: "J'ai 11 ans.", options: ["I'm 11.", "I have 11 years."], answer: 0, why: "L'âge → BE." },
      ] },
      { kind: "speak", title: "Présente-toi", frIntro: "Ton nom, ton âge, ta date d'anniversaire. 3 phrases, c'est gagné.", prompts: [
        { fr: "Présente-toi en 3 phrases complètes.", model: "Hello! My name is Tom. I'm twelve. I was born on the fifth of April." },
      ] },
    ],
  },
];
