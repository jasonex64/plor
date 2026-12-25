// The site has one drop-down, src/app/dropdown.tsx (docs/milestones/M42-menus-and-group-page.md; the human, 2026-12-25: "I
// think we should have our own drop-down menus. Have that be a thing everywhere"): a <select> opens the device's own list.
// Built from ESLint's custom rules page, "Rule Structure" and "Report Problems" (docs/SOURCES.md).

/** @type {import("eslint").Rule.RuleModule} */
const noNativeSelect = {
  meta: {
    type: "problem",
    docs: { description: "No <select>: the site has its own drop-down" },
    messages: { native: "<select> opens the device's own list. Use Dropdown (src/app/dropdown.tsx)." },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type === "JSXIdentifier" && node.name.name === "select") context.report({ node, messageId: "native" });
      },
    };
  },
};

export default noNativeSelect;
