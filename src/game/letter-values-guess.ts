// A guess as the page sends it, for the player's route and the guest's (docs/milestones/M28-letter-values.md, 28b): the text, and the
// day it is for, so a run left open at midnight goes on.
import { isCalendarDate } from "@/content/puzzle";
import { AppError, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";

export async function readGuess(request: Request): Promise<{ date: string; text: string }> {
  const { date, text } = await readJsonObject(request);
  if (!isCalendarDate(date)) throw new AppError("bad_request", STATUS.badRequest, "date");
  if (typeof text !== "string") throw new AppError("bad_request", STATUS.badRequest, "text");
  return { date, text };
}
