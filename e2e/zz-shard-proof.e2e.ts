import { expect, test } from "@playwright/test";

// Temporary, reverted in the next commit: shows that one failed shard turns the required e2e check red (M21 21c).
test("fails on purpose", () => {
  expect("one shard failed").toBe("e2e is red");
});
