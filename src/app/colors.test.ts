// Every colour pairing the screens use passes WCAG 2.2 in Paper and Night (docs/milestones/M14-14a-1-shell.md,
// criterion 7): text at 4.5:1 (1.4.3) and control outlines at 3:1 (1.4.11); the calendar's shades at 3:1 on the card,
// with their numbers at 4.5:1, and the danger colour (docs/milestones/M14-14a-3b-settings.md, criteria 6 and 9). The
// slots are read from globals.css and schemes.css, so a changed colour is checked where it's defined.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FRAMES } from "@/dabloons/frames";
import { SCHEMES } from "@/lib/schemes";

const css = readFileSync(new URL("./globals.css", import.meta.url), "utf8") + readFileSync(new URL("./schemes.css", import.meta.url), "utf8");

const frames = readFileSync(new URL("./frame.module.css", import.meta.url), "utf8");

// The custom properties declared in the first block after `marker`, a slot named as another (`var(--text)`) read as
// that slot's colour in the same block.
function slots(marker: string): Record<string, string> {
  const start = css.indexOf("{", css.indexOf(marker));
  const block = css.slice(start, css.indexOf("}", start));
  const declared = Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]+|var\(--[a-z0-9-]+\));/g)].map((m) => [m[1], m[2]]));
  return Object.fromEntries(Object.entries(declared).map(([name, value]) => [name, value.startsWith("var(") ? declared[value.slice(6, -1)] : value]));
}

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

const hex = (c: Rgb) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

// A colour with alpha (#rrggbbaa) laid over an opaque one.
function over(hex: string, under: string): Rgb {
  const a = hex.length === 9 ? parseInt(hex.slice(7, 9), 16) / 255 : 1;
  const [top, bottom] = [rgb(hex), rgb(under)];
  return top.map((c, i) => Math.round(c * a + bottom[i] * (1 - a))) as Rgb;
}

// The filled kit's tint `name` of a theme's text colour, as #rrggbbaa.
function tint(text: string, name: "fill" | "fill-danger"): string {
  const percent = Number(css.match(new RegExp(`--${name}: color-mix\\(in srgb, var\\(--text\\) (\\d+)%, (?:transparent|var\\(--surface\\))\\);`))![1]);
  return `${text}${Math.round(percent * 2.55).toString(16).padStart(2, "0")}`;
}

// WCAG 2.2's relative luminance and contrast ratio (Understanding 1.4.3).
function luminance(c: Rgb): number {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// The games' own colours sit in :root with Paper's and stay the same in every theme (M14 14a-2a). Each theme is a
// [data-theme] block, Paper's shared with :root, and Night's repeated for the device's dark mode
// (docs/milestones/M14-14b-1-themes.md, criterion 1).
const GAME_SLOTS = ["offbeat", "on-offbeat", "fragments", "on-fragments", "tilt", "on-tilt"];
const root = slots(":root,");
const themes = {
  Paper: Object.fromEntries(Object.entries(root).filter(([name]) => !GAME_SLOTS.includes(name))),
  Night: slots('[data-theme="night"]'),
  Sky: slots('[data-theme="sky"]'),
  Moonlit: slots('[data-theme="moonlit"]'),
  Ink: slots('[data-theme="ink"]'),
  // The borrowed schemes, written by `npm run schemes` (docs/milestones/M31-more-colour-schemes.md).
  ...Object.fromEntries(SCHEMES.map((s) => [s.name, slots(`[data-theme="${s.id}"]`)])),
};

describe("Night", () => {
  it("is the same for the device's dark mode as when it's chosen", () => {
    expect(slots("prefers-color-scheme: dark")).toEqual(themes.Night);
  });
});

describe("Offbeat's colour", () => {
  it("is declared once, for every theme", () => {
    expect(GAME_SLOTS.every((name) => name in root)).toBe(true);
    for (const t of Object.values(themes).slice(1)) expect(GAME_SLOTS.some((name) => name in t)).toBe(false);
  });

  // The banner's text and Play's label (docs/milestones/M14-14a-2a-today.md, criterion 7).
  it("white on it is at least 4.5:1", () => {
    expect(ratio(rgb(root["on-offbeat"]), rgb(root.offbeat))).toBeGreaterThanOrEqual(4.5);
  });
});

// Fragments' card and its block on Me (docs/milestones/M16-16f-the-shared-pieces.md, 16f-2; answer 31, "A. Plum"). White
// text and white focus rings sit on it, as on Offbeat's banner (src/app/today-fragments.module.css).
describe("Fragments' colour", () => {
  it("is plum, with white text", () => {
    expect(root.fragments).toBe("#5a2f5e");
    expect(root["on-fragments"]).toBe("#ffffff");
  });

  it("white on it is at least 4.5:1", () => {
    expect(ratio(rgb(root["on-fragments"]), rgb(root.fragments))).toBeGreaterThanOrEqual(4.5);
  });

  it("the white focus ring on it is at least 3:1", () => {
    expect(ratio(rgb(root["on-fragments"]), rgb(root.fragments))).toBeGreaterThanOrEqual(3);
  });
});

// Tilt's card and its block on Me (docs/milestones/M28-letter-values.md, 28d).
describe("Tilt's colour", () => {
  it("white on it is at least 4.5:1", () => {
    expect(ratio(rgb(root["on-tilt"]), rgb(root.tilt))).toBeGreaterThanOrEqual(4.5);
  });
});

describe.each(Object.entries(themes))("%s", (_, t) => {
  it("declares every slot", () => {
    expect(Object.keys(t).sort()).toEqual(["accent", "bg", "danger", "edge", "line", "muted", "on-accent", "safe", "safe-bg", "shade-1", "shade-2", "shade-3", "shade-4", "soft", "soft-strong", "surface", "text"]);
  });

  it.each([
    ["text", "bg"],
    ["text", "surface"],
    ["muted", "bg"],
    ["muted", "surface"],
    ["accent", "bg"],
    ["accent", "surface"],
    ["on-accent", "accent"],
    // The Safe chip (docs/milestones/M14-14a-2b-game-screen.md).
    ["safe", "safe-bg"],
    // Delete account in the settings sheet, which sits on the background, its button on a card.
    ["danger", "bg"],
    ["danger", "surface"],
  ])("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(ratio(rgb(t[fg]), rgb(t[bg]))).toBeGreaterThanOrEqual(4.5);
  });

  // The filled kit's button, a clear tint of the text, on a card and on the page (docs/milestones/M30-filled-kit.md): its
  // words, the muted words of a part not chosen, and a warning's on its lighter fill. The percentages are read from
  // globals.css, so a changed one is checked.
  it.each(["surface", "bg"])("a button's text on its fill over the %s is at least 4.5:1", (base) => {
    expect(ratio(rgb(t.text), over(tint(t.text, "fill"), t[base]))).toBeGreaterThanOrEqual(4.5);
  });

  it("a switch's muted text on the fill over the surface is at least 4.5:1", () => {
    expect(ratio(rgb(t.muted), over(tint(t.text, "fill"), t.surface))).toBeGreaterThanOrEqual(4.5);
  });

  // The soft card (--soft-card: the accent at 14% over the surface); a chip on it has the surface's own fill.
  it("text on the soft card is at least 4.5:1", () => {
    const percent = Number(css.match(/--soft-card: color-mix\(in srgb, var\(--accent\) (\d+)%, var\(--surface\)\);/)![1]);
    const card = over(`${t.accent}${Math.round(percent * 2.55).toString(16).padStart(2, "0")}`, t.surface);
    expect(ratio(rgb(t.text), card)).toBeGreaterThanOrEqual(4.5);
  });

  it("danger on its fill over the surface is at least 4.5:1", () => {
    expect(ratio(rgb(t.danger), over(tint(t.text, "fill-danger"), t.surface))).toBeGreaterThanOrEqual(4.5);
  });

  // The current tab: text and the accent icon on the soft pill, over the tab bar and sidebar's surface.
  it.each(["text", "accent"])("%s on the soft pill is at least 4.5:1", (fg) => {
    expect(ratio(rgb(t[fg]), over(t.soft, t.surface))).toBeGreaterThanOrEqual(4.5);
  });

  // The quiet text of a row under the pointer, which the soft tint fills (src/app/kit.module.css, .row:hover), on a card
  // and on the background (docs/milestones/M31-more-colour-schemes.md, Review).
  it.each(["surface", "bg"])("muted on the soft tint over the %s is at least 4.5:1", (base) => {
    expect(ratio(rgb(t.muted), over(t.soft, t[base]))).toBeGreaterThanOrEqual(4.5);
  });

  // A chip on a tinted thing: the stronger tint over the soft one, over the card for your own row and a row under the
  // pointer, and over the background for the soft card, whose tint replaces the card's own fill
  // (docs/milestones/M20-design-rules-and-clean-up.md, 20n-9, answer 108 and the review).
  it.each(["surface", "bg"])("text on the stronger tint over the soft tint over the %s is at least 4.5:1", (base) => {
    const tinted = hex(over(t.soft, t[base]));
    expect(ratio(rgb(t.text), over(t["soft-strong"], tinted))).toBeGreaterThanOrEqual(4.5);
  });

  // A shop frame's fill (docs/milestones/M34-dabloons.md, 34d): a row's words on it, and a chip's and an avatar's on their
  // fill over it. The fills are read from frame.module.css; circuit's own colour is checked as both of its two. What
  // is drawn over a fill is e2e/shop.e2e.ts's.
  it.each(FRAMES.map((f) => f.id))("text on the %s frame, and on a chip there, is at least 4.5:1", (frame) => {
    const block = frames.slice(frames.indexOf(`:root .framed[data-frame="${frame}"]`)).split("}")[0];
    const fill = block.match(/--frame-fill: (.+);/)![1];
    const text = block.match(/--text: (#[0-9a-f]+);/)?.[1].replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3") ?? t.text;
    const mix = fill.match(/color-mix\(in srgb, (.+) (\d+)%, var\(--surface\)\)/);
    const colours = mix?.[1] === "var(--circ)" ? block.match(/light-dark\((#\w+), (#\w+)\)/)!.slice(1) : [mix?.[1] ?? fill];
    const chip = block.match(/--chip-fill: (#[0-9a-f]+);/)?.[1] ?? t.surface;
    for (const colour of colours) {
      const under = mix ? hex(over(`${colour}${Math.round(Number(mix[2]) * 2.55).toString(16).padStart(2, "0")}`, t.surface)) : colour;
      expect(ratio(rgb(text), rgb(under))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(rgb(text), over(chip, under))).toBeGreaterThanOrEqual(4.5);
    }
  });

  // The streak's number on its soft pill, which sits on the phone's top bar (the background) as well as the sidebar
  // (the surface, above) (docs/milestones/M14-14b-2a-streak-ranks.md, criterion 5).
  it("text on the soft pill over the background is at least 4.5:1", () => {
    expect(ratio(rgb(t.text), over(t.soft, t.bg))).toBeGreaterThanOrEqual(4.5);
  });

  // Me's calendar sits on a card: each played day's shade is a graphic the calendar needs (1.4.11).
  it.each([1, 2, 3, 4])("shade %i is at least 3:1 on the surface", (k) => {
    const shade = over(t[`shade-${k}`], t.surface);
    expect(ratio(shade, rgb(t.surface))).toBeGreaterThanOrEqual(3);
  });

  // The admin pages (docs/milestones/M14-14b-2b-2-admin-build.md, criterion 7): Delete's confirm button, text on the
  // danger colour; the points chart's bars (accent) as graphics on the card (1.4.11).
  it("on-accent on the danger colour is at least 4.5:1", () => {
    expect(ratio(rgb(t["on-accent"]), rgb(t.danger))).toBeGreaterThanOrEqual(4.5);
  });

  it("the points chart's accent on the surface is at least 3:1", () => {
    expect(ratio(rgb(t.accent), rgb(t.surface))).toBeGreaterThanOrEqual(3);
  });

  // Also the other players' lines on the leaderboard graph, on its card (docs/milestones/M14-14b-14-leaderboard-graph.md).
  it.each(["bg", "surface"])("the control outline on %s is at least 3:1", (bg) => {
    expect(ratio(rgb(t.edge), rgb(t[bg]))).toBeGreaterThanOrEqual(3);
  });
});
