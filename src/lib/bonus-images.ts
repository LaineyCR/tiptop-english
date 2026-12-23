import { vocabImage } from "./vocab-images";
import alwaysFeedPetsClean from "../assets/bonus/always-feed-pets-clean.webp.asset.json";
import finallyFeedPetsClean from "../assets/bonus/finally-feed-pets-clean.webp.asset.json";
import sheWalkSchoolClean from "../assets/bonus/she-walk-school-clean.webp.asset.json";

// Only these coach-reviewed drafts use this artwork. Class missions retain their pictures.
const BONUS_IDS = new Set(["a80e5201-e937-4510-9021-213820f186a1", "a80e5201-e937-4510-9021-213820f186a2"]);
const IMAGES: Record<string, string> = {
  "i always feed the pets.": alwaysFeedPetsClean.url,
  "i usually set the table.": "/__l5e/assets-v1/ea27e6a3-ac98-4a74-8dfe-28d01c33aaa9/usually-set-table.webp",
  "i sometimes tidy my room.": "/__l5e/assets-v1/573f1a34-7963-45cf-9b8a-8cdf5ebf7c47/sometimes-tidy-room.webp",
  "i often make my bed.": "/__l5e/assets-v1/a8397365-98c6-4751-9391-ae68afec8fe2/often-make-bed.webp",
  "i never wash the car.": "/__l5e/assets-v1/f8e33b20-2f1f-4a0b-99ac-2e0f199ce57b/never-wash-car.webp",
  "she doesn't set the table.": "/__l5e/assets-v1/bc826077-4967-47c1-9487-e270ec721fb8/she-not-set-table.webp",
  "he doesn't like fish.": "/__l5e/assets-v1/1ec71ecf-c00c-4796-8965-2e474338e7c2/not-like-fish.webp",
  "i don't walk to school.": "/__l5e/assets-v1/681bc7a4-2e62-4499-987d-2216e567591e/not-walk-school.webp",
  "they don't feed the pets.": "/__l5e/assets-v1/5219f661-b5ab-4ba3-81f7-e1b1b8975bec/not-feed-pets.webp",
  "boudica is a queen.": "/__l5e/assets-v1/3762d480-0171-41a3-a656-bb3507d4d4d0/boudica.webp",
  "it's a horse.": "/__l5e/assets-v1/63102487-c21c-4944-aaf1-a2ca71ab11d6/horse.webp",
  "my teacher is nice.": "/__l5e/assets-v1/53a434d8-b784-4ecd-a1ad-b11d7bcd306d/nice-teacher.webp",
  "it's cold today.": "/__l5e/assets-v1/f2532d52-ade8-416d-9678-0b9c6751571d/cold-today.webp",
  "i tidy my room once a week.": "/__l5e/assets-v1/a85302ff-4168-4486-89fb-9f52138e286b/tidy-once-week.webp",
  "she usually makes her bed.": "/__l5e/assets-v1/569eea1d-2b7d-45f1-bb59-4436a550dd9f/she-make-bed.webp",
  "he doesn't wash the car.": "/__l5e/assets-v1/d8ea9709-fa35-4358-be7e-ac1501a86b69/he-not-wash-car.webp",
  "my mum is always on time.": "/__l5e/assets-v1/ff2bc5a0-aaa2-4d55-a624-1d1ad9292a34/mum-on-time.webp",
  "i do my homework at home.": "/__l5e/assets-v1/833ac6c4-4287-4e2d-aa5a-4f077c1e6153/homework-home.webp",
  "i hate doing my homework.": "/__l5e/assets-v1/c3ba98e0-d1ff-492b-a6b9-d8834e18e010/hate-homework.webp",
  "he has a hamster.": "/__l5e/assets-v1/13cfcb45-ea1c-4333-a1a1-99c7daddc921/hamster.webp",
  "she is happy.": "/__l5e/assets-v1/7912a5c8-4735-4664-b214-ee3ff202920f/happy.webp",
  "i walk to school.": "/__l5e/assets-v1/8751487f-abcc-4f3f-a9bf-5fcab699dc5d/walk-school.webp",
  "she usually walks to school.": sheWalkSchoolClean.url,
  "we talk in english.": "/__l5e/assets-v1/6b5bf69d-77cb-46d2-a96a-820b5f297fe1/talk-english.webp",
  "i walk the dog.": "/__l5e/assets-v1/d4ccbb73-4458-4754-8433-d5c66b9d8777/walk-dog.webp",
  "i set the table.": "/__l5e/assets-v1/fdf22d99-cef1-495f-aece-724e7f0cabdb/set-table.webp",
  "i do the washing up.": "/__l5e/assets-v1/1680560d-1b96-4005-a6a3-e39039ab8869/washing-up.webp",
  "i make my bed.": "/__l5e/assets-v1/aaa9d9de-3ede-497d-92a1-5c6fd490303e/make-bed.webp",
  "i love swimming.": "/__l5e/assets-v1/84b3d520-9613-4afe-ab29-92d4421878c6/love-swimming.webp",
  "finally, i feed the pets.": finallyFeedPetsClean.url,
  "she often rides a horse.": "/__l5e/assets-v1/f7413bd4-7873-4911-abc9-fc80a7e9d376/ride-horse.webp",
  "i get up at five.": "/__l5e/assets-v1/53582a0b-28cb-4d2c-a24d-3ff975c57224/get-up-five.webp",
  "i play sport.": "/__l5e/assets-v1/5cff40dd-aa62-4109-a37e-97b9e4fea5cf/sport.webp",
  "first, i set the table.": "/__l5e/assets-v1/fdf22d99-cef1-495f-aece-724e7f0cabdb/set-table.webp",
  "then, i do the washing up.": "/__l5e/assets-v1/1680560d-1b96-4005-a6a3-e39039ab8869/washing-up.webp",
};

export function bonusImage(missionId: string | null, en: string): string | undefined {
  if (!missionId || !BONUS_IDS.has(missionId)) return undefined;
  return IMAGES[en.trim().toLowerCase().replace(/’/g, "'")] ?? vocabImage(en);
}
