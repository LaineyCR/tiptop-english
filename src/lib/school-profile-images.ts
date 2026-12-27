import cheerful from "../assets/school-profile/cheerful.asset.json";
import grumpy from "../assets/school-profile/grumpy.asset.json";
import notTouchy from "../assets/school-profile/not-touchy.asset.json";
import chatty from "../assets/school-profile/chatty.asset.json";
import heWears from "../assets/school-profile/he-wears.asset.json";
import theyWear from "../assets/school-profile/they-wear.asset.json";
import sheDoes from "../assets/school-profile/she-does.asset.json";
import theyDo from "../assets/school-profile/they-do.asset.json";

export const SCHOOL_PROFILE_ID = "0aa1a520-1b92-4182-ac65-de4d722146f3";
const images: Record<string, string> = {
  "i am sometimes cheerful.": cheerful.url,
  "i am often grumpy.": grumpy.url,
  "i am not very touchy.": notTouchy.url,
  "she is quite chatty.": chatty.url,
  "he mostly wears bright colours.": heWears.url,
  "they mostly wear bright colours.": theyWear.url,
  "he usually does his best.": sheDoes.url,
  "they usually do their best.": theyDo.url,
};

export function schoolProfileImage(missionId: string | null, en: string): string | undefined {
  return missionId === SCHOOL_PROFILE_ID ? images[en.trim().toLowerCase()] : undefined;
}