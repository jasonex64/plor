// What a game's own look is held to, read from the page as drawn (docs/milestones/M20-20o-game-looks.md, criteria 5 and
// 6): every text at 4.5 to 1 against what is behind it (WCAG 2.2 1.4.3), and no decoration over what the player reads or
// presses. A look marks itself with data-look and each free-standing decoration with an attribute of its own: Fragments' doodle
// with data-doodle and, in play, its cut paper with data-cutpaper, Speed Dial's album with data-album and, in play, its radio with data-radio, Tilt's toy with data-toy.
import { expect, type Locator } from "@playwright/test";

// The texts inside `look` whose contrast is under 4.5 to 1, each with its colours. A text is every text node that
// shows, and a field's own text. What is behind it: the background colours of the element and everything around it,
// laid over one another, and each solid colour of a gradient drawn behind it (a highlighter's swipe, the paper's
// lines) up to the nearest solid fill. Text for screen readers only and a disabled control's (1.4.3's "inactive user
// interface component") are left out. The ratio is WCAG 2.2's (Understanding 1.4.3), as src/app/colors.test.ts works it.
export const lowContrast = (look: Locator) =>
  look.evaluate((root) => {
    type Rgba = [number, number, number, number];
    const colours = (css: string): Rgba[] =>
      [...css.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => {
        const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
        return [r, g, b, a];
      });
    const over = (top: Rgba, under: Rgba): Rgba => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1) as Rgba;
    const luminance = (c: Rgba) => {
      const [r, g, b] = c.slice(0, 3).map((v) => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a: Rgba, b: Rgba) => {
      const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05);
    };
    const WHITE: Rgba = [255, 255, 255, 1];
    // The fill behind an element: its own and its ancestors' background colours, from the page down.
    const fill = (el: Element): Rgba => {
      const chain: Element[] = [];
      for (let at: Element | null = el; at; at = at.parentElement) chain.unshift(at);
      return chain.reduce((under, at) => colours(getComputedStyle(at).backgroundColor).reduce((u, c) => over(c, u), under), WHITE);
    };
    // Every colour that can be behind an element's text: the fill, and each gradient's solid colours on the way up to
    // the nearest solid fill.
    const behind = (el: Element): Rgba[] => {
      const found = [fill(el)];
      for (let at: Element | null = el; at; at = at.parentElement) {
        const style = getComputedStyle(at);
        const under = fill(at);
        for (const c of colours(style.backgroundImage)) if (c[3] > 0) found.push(over(c, under));
        if (colours(style.backgroundColor).some((c) => c[3] === 1)) break;
      }
      return found;
    };
    const shows = (el: Element) => {
      const box = el.getBoundingClientRect();
      return el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && box.width > 1 && box.height > 1 && !el.closest(":disabled");
    };
    const texts: [Element, string][] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent!.trim();
      if (text && node.parentElement && shows(node.parentElement)) texts.push([node.parentElement, text]);
    }
    for (const field of root.querySelectorAll("input, textarea")) if (shows(field)) texts.push([field, `field: ${(field as HTMLInputElement).value}`]);
    const hex = (c: Rgba) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
    // A drawing's text is painted in its fill, over the shapes drawn before it beside it: the last of those rects under its
    // middle, or the page.
    const drawnOn = (el: Element): Rgba | null => {
      const { left, width, top, height } = el.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      const under = [...el.parentElement!.children].slice(0, [...el.parentElement!.children].indexOf(el)).filter((s) => {
        const box = s.getBoundingClientRect();
        return s.tagName === "rect" && box.left < x && box.right > x && box.top < y && box.bottom > y;
      });
      return under.length > 0 ? colours(getComputedStyle(under.at(-1)!).fill)[0] : null;
    };
    return texts.flatMap(([el, text]) => {
      const drawn = el instanceof SVGTextElement;
      const shape = drawn ? drawnOn(el) : null;
      const backs = shape ? [shape] : behind(el);
      const ink = colours(drawn ? getComputedStyle(el).fill : getComputedStyle(el).color)[0];
      return backs
        .map((back) => ({ text, colour: hex(over(ink, back)), on: hex(back), ratio: Math.round(ratio(over(ink, back), back) * 100) / 100 }))
        .filter((pair) => pair.ratio < 4.5);
    });
  });

// A look keeps the app's rule that only what can be pressed is raised (docs/DESIGN.md, Rules; e2e/calm.e2e.ts,
// `shadowed`, which reads only the pages it visits): nothing in it but an enabled button or a link casts a shadow, as
// a box-shadow that isn't inset or as a drop-shadow filter.
export async function expectFlat(look: Locator): Promise<void> {
  const raised = await look.evaluate((root) =>
    [root, ...root.querySelectorAll("*")]
      .filter((el) => el.getClientRects().length > 0 && !((el.tagName === "BUTTON" && !(el as HTMLButtonElement).disabled) || el.tagName === "A"))
      .filter((el) => {
        const style = getComputedStyle(el);
        return style.filter.includes("drop-shadow") || (style.boxShadow !== "none" && style.boxShadow.split(/,(?![^(]*\))/).some((layer) => !layer.includes("inset")));
      })
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute("class")).slice(0, 40)}`),
  );
  expect(raised).toEqual([]);
}

// No decoration's box crosses a protected thing's (criterion 5): the look has at least one decoration on the screen,
// so the check isn't of nothing, and each protected thing is on show. mark: the attribute the look's decorations carry.
// And nothing is raised but what can be pressed (expectFlat).
export async function expectUncovered(look: Locator, kept: Locator[], mark: "data-doodle" | "data-cutpaper" | "data-album" | "data-radio" | "data-toy" = "data-doodle"): Promise<void> {
  const decorations = look.locator(`[${mark}]`).filter({ visible: true });
  expect(await decorations.count()).toBeGreaterThan(0);
  await expectFlat(look);
  const boxes = await decorations.evaluateAll((els, mark) => els.map((el) => ({ name: el.getAttribute(mark), ...el.getBoundingClientRect().toJSON() })), mark);
  for (const thing of kept) {
    await expect(thing).toBeVisible();
    const box = (await thing.boundingBox())!;
    // Half a pixel's grace, as the browser rounds boxes.
    const crossing = boxes.filter((d) => d.left < box.x + box.width - 0.5 && d.right > box.x + 0.5 && d.top < box.y + box.height - 0.5 && d.bottom > box.y + 0.5);
    expect({ thing: await thing.evaluate((el) => el.textContent || el.tagName), crossing: crossing.map((d) => d.name) }).toEqual({ thing: expect.any(String), crossing: [] });
  }
}
