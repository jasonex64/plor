// A drafted day built again after its list changed (docs/milestones/M43-faster-admin.md): the drafts may have changed meanwhile.
import { describe, expect, it } from "vitest";
import { GAME_ID, LETTER_VALUES } from "@/platform/game";
import { NO_DRAFTS, withDraft, withoutDraft, withRebuilt, type ClockDraftDay, type Draft } from "./drafts";

const DATE = "2027-01-02";
const picks = [{ category: "bed", reroll: 0 }];
const draft = { date: DATE, picks, questions: [], unseen: ["bed"], shown: ["bed", "soup"] } as unknown as ClockDraftDay;
const built = { ...draft, picks: [...picks], unseen: [] };
const tilt = { day: {} } as unknown as Draft["letter-values"];

describe("withRebuilt", () => {
  it("takes the new day, and keeps the other drafts as they are now", () => {
    const now = withDraft(withDraft(NO_DRAFTS, GAME_ID, DATE, draft), LETTER_VALUES.id, DATE, tilt);
    const after = withRebuilt(now, draft, built);
    expect(after[GAME_ID][DATE]).toMatchObject({ unseen: [], shown: ["bed", "soup"] });
    expect(after[LETTER_VALUES.id][DATE]).toBe(tilt);
  });

  it("doesn't bring back a day discarded or approved meanwhile, nor undo a change to it", () => {
    const gone = withoutDraft(withDraft(NO_DRAFTS, GAME_ID, DATE, draft), GAME_ID, DATE);
    expect(withRebuilt(gone, draft, built)).toBe(gone);
    const swapped = withDraft(NO_DRAFTS, GAME_ID, DATE, { ...draft, picks: [{ category: "hat", reroll: 0 }] });
    expect(withRebuilt(swapped, draft, built)).toBe(swapped);
  });
});
