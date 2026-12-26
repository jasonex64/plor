// node build.mjs <theme> <out.html>: the mock on the app's real CSS (globals, kit, the leaderboard's switch), one file. <theme> is
// the scheme shown beside Paper and Night (src/app/schemes.css).
import { readFileSync as R, writeFileSync as W } from "node:fs";
const [theme, out] = process.argv.slice(2), here = (f) => R(new URL(f, import.meta.url), "utf8"), app = (f) => here(`../../../../src/app/${f}`);
const plain = (c) => c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/:global\(([^)]*)\)/g, "$1");
const font = (name, f) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${R(new URL(`../../../../src/app/fonts/${f}`, import.meta.url)).toString("base64")}) format("woff2");font-weight:400 800}`;
const scheme = plain(app("schemes.css")).match(new RegExp(`[^{}]*\\[data-theme="${theme}"\\][^{}]*\\{[^}]*\\}`))[0];
const css = [font("Baloo", "Baloo2-latin.woff2"), font("Hand", "PatrickHand-latin.woff2"), plain(app("globals.css")), scheme, plain(app("kit.module.css")), plain(app("leaderboard.module.css")).replace(/\.board(?= select|\s*\{)/g, ".lb-board"), here("mock.css")].join("\n");
W(out, here("page.html").replace("/*CSS*/", () => css).replace("/*JS*/", () => here("mock.js").replace("THEME", theme)));
