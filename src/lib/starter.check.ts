import assert from "node:assert/strict";
import { test } from "node:test";
import { dehydratedRamp, guideTarget, overnightFeed, rampWhen } from "./starter";

test("overnight feeds match the starter guide cheat sheet", () => {
  assert.deepEqual(overnightFeed(guideTarget(1)), {
    target: 129, starter: 15, flour: 75, water: 75, total: 165, reserve: 36,
  });
  assert.deepEqual(overnightFeed(guideTarget(2)), {
    target: 256, starter: 27, flour: 135, water: 135, total: 297, reserve: 41,
  });
});

test("overnight feeds cover the recipe and leave a reserve", () => {
  for (const loaves of [0.5, 1, 2, 3, 4, 6, 12, 99]) {
    const target = 128 * loaves;
    const feed = overnightFeed(target)!;
    assert.equal(feed.flour, feed.starter * 5);
    assert.equal(feed.water, feed.starter * 5);
    assert.ok(feed.reserve >= 36 - 1e-8 && feed.reserve < 47);
  }
  assert.equal(overnightFeed(0), null);
  assert.equal(overnightFeed(NaN), null);
});

test("dehydrated ramp triples daily and stops when there is enough", () => {
  assert.deepEqual(dehydratedRamp(128)!.map((day) => day.total), [15, 45, 135]);
  assert.deepEqual(dehydratedRamp(256)!.map((day) => day.total), [15, 45, 135, 405]);
  assert.deepEqual(dehydratedRamp(384)!.map((day) => day.total), [15, 45, 135, 405]);
  assert.deepEqual(dehydratedRamp(512)!.map((day) => day.total), [15, 45, 135, 405, 1215]);
  assert.equal(dehydratedRamp(0), null);
});

test("dehydrated ramp steps are paced across about a week", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(rampWhen), ["Days 1–2", "Days 3–4", "Days 5–6", "Day 7+", "Day 7+"]);
});
