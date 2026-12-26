// The live rooms are pages outside the shell, which load globals.css and not the kit's sheet. The drop-down's arrow is a
// mask, so without its slot it was a solid black square there (docs/milestones/M33-33g-look-review.md, "The settings'
// arrows"). The other kit slots it reads are text sizes, which without the kit are the page's own.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = (name: string) => readFileSync(new URL(name, import.meta.url), "utf8");

it("the drop-down's arrow is in the sheet every page loads", () => {
  const mask = /mask: var\((--[\w-]+)\)/.exec(css("./dropdown.module.css"))![1];
  expect(css("./globals.css")).toContain(`${mask}: url(`);
});
