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

const IMAGES: Record<string, string> = {
  "i'm cold": cold, "i'm hot": hot, "i'm thirsty": thirsty, "a headache": headache, "a stomachache": stomachache,
  "can i…?": canI, "could you…?": couldYou, "open the window": windowImg, "repeat, please": repeat, "a tissue": tissue,
  "i can see": see, "there is": thereIs, "there are": thereAre, "a poster": poster, "is talking": talking, "are listening": listening,
  "the twenty-first": twentyFirst, "of august": august, "of march": march, "i was born on": born,
  "what's your name?": name, "how old are you?": age, "where do you live?": live, "when is your birthday?": birthday,
};

/** Illustration for a vocab chunk (matched on its English text); undefined → fall back to the emoji. */
export const vocabImage = (en: string) => IMAGES[en.trim().toLowerCase().replace(/’/g, "'")];
