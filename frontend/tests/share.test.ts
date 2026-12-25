import assert from "node:assert/strict";
import { test } from "node:test";
import { fromHash, toHash } from "../src/share.ts";

test("a house survives the trip through a link", () => {
  const house = { 1: true, 2: false, 24: true };
  assert.equal(toHash(house), "#house=120000000000000000000001");
  assert.deepEqual(fromHash(toHash(house)), house);
});

test("a dark house and a full house survive too", () => {
  const full = Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i + 1, true]));
  assert.deepEqual(fromHash(toHash({})), {});
  assert.deepEqual(fromHash(toHash(full)), full);
});

for (const [name, hash] of [
  ["no hash", ""],
  ["another hash", "#kitten"],
  ["too short", "#house=" + "1".repeat(23)],
  ["too long", "#house=" + "1".repeat(25)],
  ["an unknown digit", "#house=3" + "1".repeat(23)],
  ["markup", "#house=<script>alert(1)</script>"],
] as const) {
  test(`a broken link is ignored: ${name}`, () => assert.equal(fromHash(hash), undefined));
}
