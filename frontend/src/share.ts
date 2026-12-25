import type { Progress } from "./progress";

// A link is 15 hex digits: 39 bits of house, hidden by a mask, then a 21-bit checksum.
// This hides the answers and rejects edited links. It is not security: the code is public.
const HOUSES = 3n ** 24n;
const CHECK_BITS = 21n;

/** The splitmix64 mixer: a small change of the input changes about half of the output bits. */
function mix(x: bigint): bigint {
  x = BigInt.asUintN(64, (x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n);
  x = BigInt.asUintN(64, (x ^ (x >> 27n)) * 0x94d049bb133111ebn);
  return x ^ (x >> 31n);
}
const checksum = (house: bigint) => mix(house + 0x5a17an) >> (64n - CHECK_BITS);
const mask = (check: bigint) => mix(check + 0xe1fn) >> 25n;

export function toHash(progress: Progress): string {
  let house = 0n; // a number in base 3: 0 is dark, 1 is lit, 2 is missed
  for (let n = 1; n <= 24; n++) house = house * 3n + (progress[n] === undefined ? 0n : progress[n] ? 1n : 2n);
  const check = checksum(house);
  return "#house=" + (((house ^ mask(check)) << CHECK_BITS) | check).toString(16).padStart(15, "0");
}

/** Anybody can edit a link, so a code with a wrong checksum is ignored. */
export function fromHash(hash: string): Progress | undefined {
  const digits = /^#house=([0-9a-f]{15})$/.exec(hash)?.[1];
  if (!digits) return undefined;
  const code = BigInt("0x" + digits);
  const check = BigInt.asUintN(Number(CHECK_BITS), code);
  let house = (code >> CHECK_BITS) ^ mask(check);
  if (house >= HOUSES || checksum(house) !== check) return undefined;

  const progress: Progress = {};
  for (let n = 24; n >= 1; n--) {
    if (house % 3n !== 0n) progress[n] = house % 3n === 1n;
    house /= 3n;
  }
  return progress;
}
