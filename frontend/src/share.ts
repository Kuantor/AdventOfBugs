import type { Progress } from "./progress";

/** One digit per window: 0 is dark, 1 is lit, 2 is missed. */
export function toHash(progress: Progress): string {
  const digit = (n: number) => (progress[n] === undefined ? "0" : progress[n] ? "1" : "2");
  return "#house=" + Array.from({ length: 24 }, (_, i) => digit(i + 1)).join("");
}

/** Anybody can edit a link, so anything but exactly 24 known digits is ignored. */
export function fromHash(hash: string): Progress | undefined {
  const digits = /^#house=([012]{24})$/.exec(hash)?.[1];
  if (!digits) return undefined;
  return Object.fromEntries([...digits].flatMap((d, i) => (d === "0" ? [] : [[i + 1, d === "1"]])));
}
