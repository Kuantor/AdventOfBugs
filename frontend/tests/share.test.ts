import assert from "node:assert/strict";
import { test } from "node:test";
import { fromHash, toHash } from "../src/share.ts";

const house = { 1: true, 2: false, 24: true };
const link = "#house=0fdb69eba45e9ad";

test("the format is stable, so old links keep working", () => {
  assert.equal(toHash(house), link);
  assert.deepEqual(fromHash(link), house);
});

test("any house survives the trip through a link", () => {
  const all = (value: boolean) => Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i + 1, value]));
  const single = Array.from({ length: 24 }, (_, i) => [{ [i + 1]: true }, { [i + 1]: false }]).flat();
  for (const h of [{}, all(true), all(false), ...single]) assert.deepEqual(fromHash(toHash(h)), h);
});

test("a link with one changed character is rejected", () => {
  const start = "#house=".length;
  for (let i = start; i < link.length; i++) {
    for (const c of "0123456789abcdef") {
      if (c === link[i]) continue;
      const edited = link.slice(0, i) + c + link.slice(i + 1);
      assert.equal(fromHash(edited), undefined, edited);
    }
  }
});

for (const [name, hash] of [
  ["no hash", ""],
  ["another hash", "#kitten"],
  ["too short", link.slice(0, -1)],
  ["too long", link + "0"],
  ["the first format, which anybody could edit", "#house=" + "1".repeat(24)],
  ["markup", "#house=<script>alert(1)</script>"],
] as const) {
  test(`a broken link is ignored: ${name}`, () => assert.equal(fromHash(hash), undefined));
}
