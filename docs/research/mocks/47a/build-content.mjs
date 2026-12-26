// Writes content.js from Plor's own researched lists: node docs/research/mocks/47a/build-content.mjs
import { readFileSync, writeFileSync } from "node:fs";
const ASK = {
  candy: "Name a candy", breakfast_food: "Name a breakfast food", sport: "Name a sport", job: "Name a job", dog_breed: "Name a dog breed",
  cartoon_character: "Name a cartoon character", pizza_topping: "Name a pizza topping", sea_creature: "Name a sea creature",
  halloween_costume: "Name a Halloween costume", kitchen_utensil: "Name a kitchen utensil", sandwich: "Name a sandwich",
  ice_cream_flavor: "Name an ice cream flavor"
};
const TIER = { common: 0, uncommon: 1, rare: 2 };
const lists = {};
for (const id of Object.keys(ASK)) {
  const { answers } = JSON.parse(readFileSync(new URL(`../../../../content/lists/${id}.json`, import.meta.url)));
  lists[id] = answers.map((a) => [a.name, TIER[a.tier], ...a.aliases]).sort((a, b) => a[1] - b[1]);   // stable: best known first
}
writeFileSync(new URL("content.js", import.meta.url), `// Written by build-content.mjs from content/lists. Don't edit.\nglobalThis.OverthrownContent = ${JSON.stringify({ ask: ASK, lists }).replaceAll('"],["', '"],\n["')};\n`);
