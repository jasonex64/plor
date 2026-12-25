import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api-client";
import { liveErrorText, messageFor } from "./messages";

// The bot check's two refusals read plain and short (human, 2026-11-11: "Plain and short (Recommended)"; docs/milestones/M18-guest-play.md).
describe("messageFor, the guest bot check", () => {
  it("tells a failed check to try again", () => {
    expect(messageFor("captcha_failed")).toBe("The check didn't pass. Try again.");
  });

  it("says an unreachable check is on our side", () => {
    expect(messageFor("captcha_unavailable")).toBe("The check isn't working on our side right now. Try again in a few minutes.");
  });
});

// The live pages share too_many_attempts with sign-in, whose words are about sign-in codes (docs/milestones/M33-33b-rooms.md).
describe("liveErrorText", () => {
  it("has the rooms' own words for the shared limit code", () => {
    expect(liveErrorText(new ApiError("too_many_attempts", 429))).toBe("Too many tries. Wait a few minutes and try again.");
    expect(messageFor("too_many_attempts")).toContain("sign-in");
  });

  it("uses the shared message for every other code", () => {
    expect(liveErrorText(new ApiError("room_not_found", 404))).toBe(messageFor("room_not_found"));
  });
});
