// Plor's logo (docs/milestones/M32-logo.md, answers 3 to 5): a rounded square holding three white petals, beside the
// word in Outfit, in the phone's top bar and the desktop's sidebar; the tab icon, the home-screen icon and the manifest's
// icons, made by the app from the same drawing.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

test("the shell's logo is the square with three petals and the word, the square Plor's blue in a light theme and a dark one", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "lw");
  // One of the two is on show: the top bar's on a phone, the sidebar's from 768px.
  const logo = page.locator("header svg[data-logo], nav[aria-label='Main'] svg[data-logo]").filter({ visible: true });
  await expect(logo).toHaveCount(1);
  await expect(logo).toHaveAttribute("aria-hidden", "true");
  // The icon, then the word, and no plain text beside them.
  const parts = await logo.evaluate((svg) => [...svg.querySelectorAll("[data-part]")].map((p) => [p.getAttribute("data-part"), Math.round(p.getBoundingClientRect().left)] as const));
  expect(parts.map(([name]) => name)).toEqual(["icon", "word"]);
  expect(parts[0][1]).toBeLessThan(parts[1][1]);
  expect((await logo.locator("..").innerText()).trim()).toBe("");
  // The icon is a square as tall as the logo, with three petals inside it.
  const [icon, whole] = [await logo.locator("[data-part='icon']").boundingBox(), await logo.boundingBox()];
  expect(Math.abs(icon!.width - icon!.height)).toBeLessThan(1);
  expect(Math.abs(icon!.height - whole!.height)).toBeLessThan(1);
  await expect(logo.locator("[data-petal]")).toHaveCount(3);
  const inside = await logo.evaluate((svg) => {
    const square = svg.querySelector("[data-square]")!.getBoundingClientRect();
    return [...svg.querySelectorAll("[data-petal]")].every((p) => {
      const box = p.getBoundingClientRect();
      return box.left > square.left && box.right < square.right && box.top > square.top && box.bottom < square.bottom;
    });
  });
  expect(inside).toBe(true);
  // One icon everywhere (the ticket, "Settled after the sheets"): the same blue and white in a light and a dark theme.
  const fills = () => logo.evaluate((svg) => [getComputedStyle(svg.querySelector("[data-square]")!).fill, getComputedStyle(svg.querySelector("[data-petal]")!).fill]);
  await page.evaluate(() => { document.documentElement.dataset.theme = "paper"; });
  expect(await fills()).toEqual(["rgb(36, 87, 214)", "rgb(255, 255, 255)"]);
  await page.evaluate(() => { document.documentElement.dataset.theme = "night"; });
  expect(await fills()).toEqual(["rgb(36, 87, 214)", "rgb(255, 255, 255)"]);
  // The word is the theme's text colour.
  const [ink, text] = await logo.evaluate((svg) => [getComputedStyle(svg.querySelector("[data-part='word']")!).fill, getComputedStyle(document.body).color]);
  expect(ink).toBe(text);
});

test("the page links a tab icon, a home-screen icon and a manifest, and every icon answers as a PNG", async ({ page, request }) => {
  await page.goto("/");
  const href = (rel: string) => page.locator(`head link[rel='${rel}']`).evaluateAll((links) => links.map((l) => (l as HTMLLinkElement).href));
  const [icons, apple, manifests] = [await href("icon"), await href("apple-touch-icon"), await href("manifest")];
  expect(icons.length).toBeGreaterThan(0);
  expect(apple).toHaveLength(1);
  expect(manifests).toHaveLength(1);
  // The framework's default icon is gone.
  expect(icons.filter((url) => url.includes("favicon.ico"))).toEqual([]);
  const manifest = await (await request.get(manifests[0])).json();
  expect(manifest.name).toBe("Plor");
  const named: { src: string; purpose?: string; sizes: string }[] = manifest.icons;
  expect(named.map((icon) => icon.sizes).sort()).toEqual(["192x192", "192x192", "512x512", "512x512"]);
  expect(named.filter((icon) => icon.purpose === "maskable")).toHaveLength(2);
  for (const url of [...icons, ...apple, ...named.map((icon) => new URL(icon.src, page.url()).href)]) {
    const answer = await request.get(url);
    expect([url, answer.status(), answer.headers()["content-type"]]).toEqual([url, 200, "image/png"]);
    // A PNG's first bytes.
    expect((await answer.body()).subarray(1, 4).toString()).toBe("PNG");
    // And it draws the logo: Plor's blue at the middle of its top edge's inside, and white petals over part of it.
    const seen = await page.evaluate(async (src) => {
      const picture = await createImageBitmap(await (await fetch(src)).blob());
      const canvas = new OffscreenCanvas(picture.width, picture.height);
      const pen = canvas.getContext("2d")!;
      pen.drawImage(picture, 0, 0);
      const data = pen.getImageData(0, 0, picture.width, picture.height).data;
      // docs/research/mocks/M32/4-petals-in-a-square.html, `tile`: a tenth of the way down the middle is square, above the petals.
      const top = (Math.floor(picture.height / 10) * picture.width + Math.floor(picture.width / 2)) * 4;
      let white = 0;
      // Four bytes a pixel; 250 of 255 and up in each colour is white, short of the petals' soft edges.
      for (let i = 0; i < data.length; i += 4) if (data[i] > 250 && data[i + 1] > 250 && data[i + 2] > 250 && data[i + 3] === 255) white++;
      return { top: [data[top], data[top + 1], data[top + 2]], white: white / (picture.width * picture.height) };
    }, url);
    expect([url, seen.top]).toEqual([url, [36, 87, 214]]);
    // The three petals: more than a dot, less than half of the square (docs/milestones/M32-logo.md, Review).
    expect(seen.white).toBeGreaterThan(0.05);
    expect(seen.white).toBeLessThan(0.5);
  }
});
