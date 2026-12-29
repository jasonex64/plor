// Writes content.js from Plor's own researched lists: node docs/research/mocks/47a/build-content.mjs
import { readFileSync, writeFileSync } from "node:fs";
const ASK = {
  candy: "Name a candy", breakfast_food: "Name a breakfast food", sport: "Name a sport", job: "Name a job", dog_breed: "Name a dog breed",
  cartoon_character: "Name a cartoon character", pizza_topping: "Name a pizza topping", sea_creature: "Name a sea creature",
  halloween_costume: "Name a Halloween costume", kitchen_utensil: "Name a kitchen utensil", sandwich: "Name a sandwich",
  ice_cream_flavor: "Name an ice cream flavor"
};
// The strict questions: short lists anyone can finish. Facts, written here; every answer counts as common.
const STRICT = {
  weekday: ["Name a day of the week", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  month: ["Name a month", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  planet: ["Name a planet in our solar system", "Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"],
  continent: ["Name a continent", "Africa", "Antarctica", "Asia", "Europe", "North America", "South America", "Australia"],
  chess_piece: ["Name a chess piece", "pawn", "knight", "bishop", "rook", "queen", "king"],
  rainbow: ["Name a color of the rainbow", "red", "orange", "yellow", "green", "blue", "indigo", "violet"],
  zodiac: ["Name a zodiac sign", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
};
const TIER = { common: 0, uncommon: 1, rare: 2 };
const lists = {};
for (const id of Object.keys(ASK)) {
  const { answers } = JSON.parse(readFileSync(new URL(`../../../../content/lists/${id}.json`, import.meta.url)));
  lists[id] = answers.map((a) => [a.name, TIER[a.tier], ...a.aliases]).sort((a, b) => a[1] - b[1]);   // stable: best known first
}
for (const [id, [ask, ...names]] of Object.entries(STRICT)) { ASK[id] = ask; lists[id] = names.map((n) => [n, 0]); }
writeFileSync(new URL("content.js", import.meta.url), `// Written by build-content.mjs from content/lists. Don't edit.\nglobalThis.OverthrownContent = ${JSON.stringify({ ask: ASK, strict: Object.keys(STRICT), lists }).replaceAll('"],["', '"],\n["')};\n`);
