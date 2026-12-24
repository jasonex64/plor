// Writes src/app/schemes.css, every colour slot of each scheme in content/colour-schemes.json: `npm run schemes`
// (docs/milestones/M31-more-colour-schemes.md, "What works well means here"). A scheme gives five colours; this fits them
// to Plor's slots, changing lightness alone and only as far as WCAG 2.2 AA asks, and throws where that can't be done.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { SCHEMES } from "../src/lib/schemes.ts";

export type Source = { page: string; card: string; text: string; quiet: string; accent: string };
type Triple = [number, number, number];

const CSS = new URL("../src/app/schemes.css", import.meta.url);
const COLOURS = new URL("../content/colour-schemes.json", import.meta.url);

const TEXT = 4.5; // WCAG 2.2, 1.4.3
const GRAPHIC = 3; // WCAG 2.2, 1.4.11
const CARD_OFF_PAGE = 1.1; // Night's own page and card: a card has no outline (M30, "Filled")
const FILL = 0.08; // M30: a button's fill, the text colour over the card
const DANGER_FILL = 0.04; // M30: a danger button's

// Plor's own values for what a scheme has no colour for: Night's in a dark one, Paper's in a light one (M14 14b-1, Numbers).
const KIND = {
  dark: { soft: 0x26, danger: "#ff5c5c", safe: "#9be3b4", safeBg: "#1f3b2a", line: 1.49 },
  light: { soft: 0x1a, danger: "#b4232f", safe: "#14532d", safeBg: "#e3f4ea", line: 1.31 },
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Triple;
const byte = (v: number) => Math.round(v).toString(16).padStart(2, "0");
const hexOf = (c: number[]) => `#${c.map(byte).join("")}`;
const over = (top: string, under: string, share: number) =>
  hexOf(rgb(top).map((v, i) => Math.round(v * share + rgb(under)[i] * (1 - share))));

const linear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const gamma = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// OKLab (Björn Ottosson, https://bottosson.github.io/posts/oklab/), where a change of lightness keeps the hue.
function oklab(hex: string): Triple {
  const [r, g, b] = rgb(hex).map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459449 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function linearRgb([L, a, b]: Triple): Triple {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

// The colour at another lightness, its strength lowered until a screen can show it; grey always can.
function atLightness(hex: string, lightness: number): string {
  const [, a, b] = oklab(hex);
  let share = 1;
  let c = linearRgb([lightness, a, b]);
  while (share > 0 && !c.every((v) => v >= -1e-4 && v <= 1.0001)) {
    share = Math.max(0, share - 0.02);
    c = linearRgb([lightness, a * share, b * share]);
  }
  return hexOf(c.map((v) => gamma(Math.min(1, Math.max(0, v)))));
}

// The nearest lightness of the colour that passes, or nothing.
function nearest(hex: string, passes: (hex: string) => boolean): string | undefined {
  if (passes(hex)) return hex;
  const from = oklab(hex)[0];
  for (let step = 0.005; step < 1; step += 0.005) {
    for (const lightness of [from + step, from - step]) {
      if (lightness < 0 || lightness > 1) continue;
      const c = atLightness(hex, lightness);
      if (passes(c)) return c;
    }
  }
}

// A card too close to its page moves on the way it already leans, or the other way when it runs out of room.
function cardOff(card: string, page: string): string | undefined {
  if (ratio(card, page) >= CARD_OFF_PAGE) return card;
  const from = oklab(card)[0];
  const lean = luminance(card) < luminance(page) ? -1 : 1;
  for (const way of [lean, -lean]) {
    for (let step = 0.002; step < 0.2; step += 0.002) {
      const lightness = from + way * step;
      if (lightness < 0 || lightness > 1) break;
      const c = atLightness(card, lightness);
      if (ratio(c, page) >= CARD_OFF_PAGE && (luminance(c) - luminance(page)) * way > 0) return c;
    }
  }
}

// The faintest strength, in 1/255ths, at which a colour laid over the card passes.
function faintest(passes: (alpha: number) => boolean): number | undefined {
  for (let alpha = 0; alpha <= 255; alpha++) if (passes(alpha)) return alpha;
}

export function slots(id: string, dark: boolean, source: Source): Record<string, string> {
  function found<T>(value: T | undefined, what: string): T {
    if (value === undefined) throw new Error(`${id}: no ${what} passes`);
    return value;
  }
  const kind = dark ? KIND.dark : KIND.light;
  const { page, text } = source;
  const card = found(cardOff(source.card, page), "card");
  const grounds = [card, page];
  const readable = (c: string) => grounds.every((g) => ratio(c, g) >= TEXT);

  // The tints give way before a colour does, down to half their strength: the soft one, then the stronger one from twice
  // it to one and a half times.
  const accentFits = (c: string, soft: number) => readable(c) && grounds.every((g) => ratio(c, over(c, g, soft / 255)) >= TEXT);
  let soft = kind.soft;
  while (soft > kind.soft / 2 && !accentFits(source.accent, soft)) soft--;
  const accent = found(nearest(source.accent, (c) => accentFits(c, soft)), "accent");
  const textFits = (s: number, strong: number) =>
    grounds.every((g) => {
      const tinted = over(accent, g, s / 255);
      return ratio(text, tinted) >= TEXT && ratio(text, over(accent, tinted, strong / 255)) >= TEXT;
    });
  let strong = 2 * soft;
  while (!textFits(soft, strong)) {
    strong--;
    if (strong < 1.5 * soft) {
      soft--;
      strong = 2 * soft;
    }
    if (soft < kind.soft / 2) throw new Error(`${id}: no tint passes`);
  }
  if (!readable(text)) throw new Error(`${id}: its text can't be read`);

  const onAccent = found([page, card, text, dark ? "#000000" : "#ffffff"].find((c) => ratio(c, accent) >= TEXT), "text on the accent");
  // On a button's fill, and on the soft tint of a row under the pointer.
  const under = [over(text, card, FILL), ...grounds.map((g) => over(accent, g, soft / 255))];
  const muted = found(nearest(source.quiet, (c) => readable(c) && under.every((g) => ratio(c, g) >= TEXT)), "quiet text");
  const danger = found(
    nearest(kind.danger, (c) => readable(c) && ratio(c, over(text, card, DANGER_FILL)) >= TEXT && ratio(onAccent, c) >= TEXT),
    "danger colour",
  );
  // Round 8's rules (M14 14b-1, Numbers): the outline is the text faded toward the card until 3:1, the divider as visible
  // on its card as Night's or Paper's, and the calendar's shades from the faintest at 3:1 in even steps to the full accent.
  const edge = found(faintest((a) => grounds.every((g) => ratio(over(text, card, a / 255), g) >= GRAPHIC)), "outline");
  const line = found(faintest((a) => ratio(over(text, card, a / 255), card) >= kind.line), "divider");
  const shade = found(faintest((a) => ratio(over(accent, card, a / 255), card) >= GRAPHIC), "shade");
  const step = (255 - shade) / 3;
  return {
    bg: page,
    surface: card,
    text,
    muted,
    line: over(text, card, line / 255),
    edge: over(text, card, edge / 255),
    accent,
    "on-accent": onAccent,
    soft: accent + byte(soft),
    "soft-strong": accent + byte(strong),
    safe: kind.safe,
    "safe-bg": kind.safeBg,
    "shade-1": accent + byte(shade),
    "shade-2": accent + byte(shade + step),
    "shade-3": accent + byte(shade + 2 * step),
    "shade-4": accent,
    danger,
  };
}

export function schemesCss(): string {
  const colours = JSON.parse(readFileSync(COLOURS, "utf8")) as Record<string, Source>;
  const blocks = SCHEMES.map(({ id, dark }) => {
    const declared = Object.entries(slots(id, dark, colours[id])).map(([name, value]) => `  --${name}: ${value};\n`);
    return `[data-theme="${id}"] {\n  color-scheme: ${dark ? "dark" : "light"};\n${declared.join("")}}\n`;
  });
  return `/* Written by \`npm run schemes\` from content/colour-schemes.json: change that, not this (scripts/schemes.ts). */\n${blocks.join("\n")}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(CSS, schemesCss());
  console.log(`${SCHEMES.length} schemes written to src/app/schemes.css`);
}
