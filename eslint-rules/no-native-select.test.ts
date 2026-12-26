// The no-native-select rule catches the mistake it exists for (docs/milestones/M42-menus-and-group-page.md). RuleTester runs
// under Vitest through its describe and it hooks (ESLint's Node.js API, "Customizing describe and it").
import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import noNativeSelect from "./no-native-select.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } }).run("no-native-select", noNativeSelect, {
  valid: ["const a = <Dropdown label='Board' />;", "const a = <input />;", "const select = 1;"],
  invalid: [{ code: "const a = <select value='x'><option>x</option></select>;", errors: [{ messageId: "native" }] }],
});
