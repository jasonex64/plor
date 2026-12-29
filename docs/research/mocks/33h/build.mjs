// node docs/research/mocks/33h/build.mjs <folder>: page.html with the title drawings put in, and Planted's pictures beside it.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const here = new URL(".", import.meta.url);
const out = process.argv[2];
const seats = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="4"/><circle cx="17" cy="9" r="3"/><path d="M1 20c0-9 14-9 14 0zM16 20c0-3-.6-4.6-1.7-6 4-1.500 8.7.6 8.7 6z"/></svg>';
const read = (name) => (name === "seats" ? seats : readFileSync(new URL(name === "biggest-fan.svg" ? "../../../../public/live/biggest-fan.svg" : name, here), "utf8").trim());
mkdirSync(`${out}/planted`, { recursive: true });
writeFileSync(`${out}/index.html`, readFileSync(new URL("page.html", here), "utf8").replace(/\{\{(.+?)\}\}/g, (_, name) => read(name)));
for (const art of ["ink", "notepad", "prop-stamp", "prop-scissors", "prop-pencil", "prop-lens"]) cpSync(new URL(`../../../../public/planted/${art}.webp`, here), `${out}/planted/${art}.webp`);
cpSync(new URL("arena.webp", here), `${out}/arena.webp`);
