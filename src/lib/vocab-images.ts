import cold from "@/assets/vocab/cold.jpg";
import hot from "@/assets/vocab/hot.jpg";
import thirsty from "@/assets/vocab/thirsty.jpg";
import headache from "@/assets/vocab/headache.jpg";
import stomachache from "@/assets/vocab/stomachache.jpg";
import canI from "@/assets/vocab/can-i.jpg";
import couldYou from "@/assets/vocab/could-you.jpg";
import windowImg from "@/assets/vocab/window.jpg";
import repeat from "@/assets/vocab/repeat.jpg";
import tissue from "@/assets/vocab/tissue.jpg";
import see from "@/assets/vocab/see.jpg";
import thereIs from "@/assets/vocab/there-is.jpg";
import thereAre from "@/assets/vocab/there-are.jpg";
import poster from "@/assets/vocab/poster.jpg";
import talking from "@/assets/vocab/talking.jpg";
import listening from "@/assets/vocab/listening.jpg";
import twentyFirst from "@/assets/vocab/twenty-first.jpg";
import august from "@/assets/vocab/august.jpg";
import march from "@/assets/vocab/march.jpg";
import born from "@/assets/vocab/born.jpg";
import name from "@/assets/vocab/name.jpg";
import age from "@/assets/vocab/age.jpg";
import live from "@/assets/vocab/live.jpg";
import birthday from "@/assets/vocab/birthday.jpg";
import tidyRoom from "@/assets/vocab/tidy-room.jpg";
import pencilCase from "@/assets/vocab/pencil-case.jpg";
import ruler from "@/assets/vocab/ruler.jpg";
import highlighter from "@/assets/vocab/highlighter.jpg";
import glueStick from "@/assets/vocab/glue-stick.jpg";
import notebook from "@/assets/vocab/notebook.jpg";
import scissors from "@/assets/vocab/scissors.jpg";
import schoolbag from "@/assets/vocab/schoolbag.jpg";
import maths from "@/assets/vocab/maths.jpg";
import goToSchool from "@/assets/vocab/go-to-school.jpg";
import brushTeeth from "@/assets/vocab/brush-teeth.jpg";
import playFootball from "@/assets/vocab/play-football.jpg";
import goSwimming from "@/assets/vocab/go-swimming.jpg";

const IMAGES: Record<string, string> = {
  "i'm cold.": cold, "i'm hot.": hot, "i'm thirsty.": thirsty, "i have a headache.": headache, "i have a stomachache.": stomachache,
  "can i go to the toilet?": canI, "could you help me, please?": couldYou, "can i open the window?": windowImg, "could you repeat, please?": repeat, "can i have a tissue?": tissue,
  "i can see a classroom.": see, "there is a teacher.": thereIs, "there are five pupils.": thereAre, "there is a poster.": poster, "the teacher is talking.": talking, "the pupils are listening.": listening,
  "it's the twenty-first.": twentyFirst, "my birthday is in august.": august, "my birthday is in march.": march, "i was born on the 5th of may.": born,
  "what's your name?": name, "how old are you?": age, "where do you live?": live, "when is your birthday?": birthday, "i tidy my room.": tidyRoom,
  "a pencil case": pencilCase, "a ruler": ruler, "a highlighter": highlighter, "a glue stick": glueStick, "a notebook": notebook, "scissors": scissors, "a schoolbag": schoolbag, "maths": maths,
  "is there a ruler in my bag? yes, there is": ruler,
  "i go to school five days a week.": goToSchool, "i brush my teeth twice a day.": brushTeeth, "i play football twice a week.": playFootball, "i go swimming once a week.": goSwimming,
};

/** Illustration for a vocab chunk (matched on its English text); undefined → fall back to the emoji. */
export const vocabImage = (en: string) => IMAGES[en.trim().toLowerCase().replace(/’/g, "'")] ?? IMAGES[en.trim().toLowerCase().replace(/’/g, "'").replace(/[.!]$/, "")];
