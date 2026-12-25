// A match's chance (docs/milestones/M33-33c-match.md, "How it runs", 1): the nth number drawn is HMAC-SHA256 of n under the
// match's 256-bit seed, so a match replays exactly from its seed, and nobody can work the seed back from the cards they see.
import { createHmac } from "node:crypto";

const BYTES = 6; // https://nodejs.org/api/buffer.html#bufreaduintbeoffset-bytelength: the most a whole number is read from

export class Chance {
  // drawn: how many numbers the match has drawn so far, kept in its state.
  constructor(
    private readonly seed: string,
    public drawn: number,
  ) {}

  private next(): Buffer {
    return createHmac("sha256", Buffer.from(this.seed, "hex")).update(String(this.drawn++)).digest().subarray(0, BYTES);
  }

  // A whole number from 0 up to, not including, n. 2^48 over n this small leaves no bias worth the name.
  below(n: number): number {
    return this.next().readUIntBE(0, BYTES) % n;
  }

  id(): string {
    return this.next().toString("hex");
  }

  shuffle<T>(list: readonly T[]): T[] {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const k = this.below(i + 1);
      [out[i], out[k]] = [out[k], out[i]];
    }
    return out;
  }
}
