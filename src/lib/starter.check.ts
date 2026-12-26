import assert from "node:assert/strict";
import { test } from "node:test";
import { calculatorRamp, dehydratedRamp, guideTarget, overnightFeed, rampWhen, STARTER_RAMP } from "./starter";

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

test("dehydrated ramp starts with water only and adds flour on Day 2", () => {
  assert.deepEqual(dehydratedRamp(128), [
    { day: 1, starter: 5, water: 5, flour: 0, total: 10 },
    { day: 2, starter: 10, water: 0, flour: 5, total: 15 },
    { day: 3, starter: 15, water: 15, flour: 15, total: 45 },
    { day: 4, starter: 45, water: 45, flour: 45, total: 135 },
  ]);
  assert.deepEqual(dehydratedRamp(256)!.map((day) => day.total), [10, 15, 45, 135, 405]);
  assert.deepEqual(dehydratedRamp(384)!.map((day) => day.total), [10, 15, 45, 135, 405]);
  assert.deepEqual(dehydratedRamp(512)!.map((day) => day.total), [10, 15, 45, 135, 405, 1215]);
  assert.equal(dehydratedRamp(0), null);
  assert.equal(calculatorRamp(0), null);
});

test("dehydrated ramp steps are paced across about a week", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(rampWhen), ["Day 1", "Day 2", "Days 3–4", "Days 5–6", "Day 7+", "Day 7+"]);
});

test("guide and calculator share five steps ending with ripening", () => {
  assert.deepEqual(STARTER_RAMP.map((step) => step.badge), ["1", "2", "3–4", "5–6", "7+"]);
  const normalize = (text: string) => text.replace(/\u00a0/g, " ");
  assert.deepEqual(STARTER_RAMP.map((step) => normalize(step.formula)), [
    "5 g dehydrated starter + 5 g water",
    "10 g rehydrated starter + 5 g rye flour",
    "15 g starter + 15 g water + 15 g rye flour",
    "45 g starter + 45 g water + 45 g rye flour",
    "Split into 2–3 smaller jars and keep feeding 1:1:1 daily",
  ]);
  assert.equal(STARTER_RAMP[4].ripening, true);
  assert.equal(STARTER_RAMP[4].title, "Ripen until strong");
  assert.deepEqual(calculatorRamp(128), STARTER_RAMP);
  const larger = calculatorRamp(512)!;
  assert.deepEqual(larger.slice(0, 5), STARTER_RAMP);
  assert.deepEqual(larger.slice(5).map((step) => step.feed.total), [405, 1215]);
  assert.ok(larger.slice(5).every((step) => !step.ripening));
});
