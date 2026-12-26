// What a page's controls and width are held to, shared by calm.e2e.ts and the admin's tests.
import { expect, type Page } from "@playwright/test";

// Buttons, links drawn as buttons (button-link.tsx, or the main action's), text fields and selects under 44px tall,
// counting a raised button's edge below its face: a 40px face on a 4px edge is 44px in all (M20 answer 11).
export const short = (page: Page) =>
  page.evaluate(() => {
    const controls = [...document.querySelectorAll("button, a, input, select")].filter((el) => {
      if (el.getClientRects().length === 0) return false;
      if (el.tagName === "A") return /button|primary/.test(String(el.className));
      if (el.tagName === "INPUT") return !["checkbox", "radio", "hidden"].includes((el as HTMLInputElement).type);
      return true;
    });
    const drop = (el: Element) => {
      const shadow = getComputedStyle(el).boxShadow;
      return shadow === "none" ? 0 : parseFloat(shadow.replace(/^\w+\([^)]*\)\s*/, "").split(/\s+/)[1]);
    };
    // A field drawn by its label, its input borderless inside it, is pressed anywhere in the label (the admin's .field).
    const box = (el: Element) => (el.tagName === "INPUT" && getComputedStyle(el).borderTopWidth === "0px" ? (el.closest("label") ?? el) : el);
    const low = controls
      .map((el) => ({ el, height: box(el).getBoundingClientRect().height + drop(el) }))
      .filter(({ height }) => height < 43.5)
      .map(({ el, height }) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${height}px`);
    return { measured: controls.length, low };
  });

// An admin page on the smallest phone: no sideways scroll at 360px and no short control (docs/milestones/M43-faster-admin.md, criterion
// 6). The page gets its own size back.
export async function expectFits(page: Page) {
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 360, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  // A button just enabled is still growing its edge; an endless animation is left out.
  await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished)));
  const heights = await short(page);
  expect(heights.low).toEqual([]);
  expect(heights.measured).toBeGreaterThan(0);
  await page.setViewportSize(size);
}
