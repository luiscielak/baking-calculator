import { generalPortionCount, portionUnit, portionWeight } from "./portions";
import { pizzaDough, pizzaSession } from "./pizza";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildBatch,
  floursFromShare,
  isSourdoughEmpty,
  solveRatios,
  viewGeneral,
  viewSourdough,
} from "./calc";
import { formatFactor, formatPct, formatWeight } from "./format";
import { sourdoughOg, SOURDOUGH_OG_OPTIONS } from "./recipes";
import type { Settings } from "./types";

const whole: Settings = {
  unit: "g",
  rounding: "whole",
  includeStarterDefault: true,
  theme: "system",
};

function viewOption(id: "A" | "B" | "C", loaves = 1) {
  const recipe = sourdoughOg();
  const option = SOURDOUGH_OG_OPTIONS.find((item) => item.id === id)!;
  return viewSourdough(
    {
      water: recipe.water,
      salt: recipe.salt,
      starter: recipe.starter,
      starterHydrationPct: recipe.starterHydration,
      flours: option.flours,
      baseLoaves: 1,
      loaves,
    },
    true,
  );
}

describe("sourdough baseline", () => {
  it("matches Sourdough OG option A", () => {
    const view = viewOption("A");
    assert.equal(view.ok, true);
    if (!view.ok) return;
    assert.equal(formatWeight(view.totalDough, whole, false), "761");
    assert.equal(formatPct(view.hydration), "70.6%");
    assert.equal(formatPct(view.saltPct), "2.7%");
    assert.equal(formatPct(view.starterPct), "29.2%");
    assert.equal(formatPct(view.prefermentedPct ?? NaN), "14.6%");
    assert.equal(formatPct(view.lines[0].pct ?? NaN), "56.0%");
    assert.equal(formatWeight(view.lines[0].grams, whole, false), "246");
    assert.equal(formatPct(view.lines[3].pct ?? NaN), "85.4%");
    assert.equal(view.blend.at(-1)?.name, "Starter flour (rye)");
  });

  it("matches option C flours and the same ratios", () => {
    const view = viewOption("C");
    assert.equal(view.ok, true);
    if (!view.ok) return;
    assert.deepEqual(
      view.base.flours.map((flour) => flour.grams),
      [155, 110, 110],
    );
    assert.equal(formatWeight(view.totalDough, whole, false), "761");
    assert.equal(formatPct(view.hydration), "70.6%");
    assert.equal(formatPct(view.blend[0].pct), "35.3%");
    assert.equal(formatPct(view.blend[1].pct), "25.1%");
    assert.equal(formatPct(view.blend[2].pct), "25.1%");
    assert.equal(formatPct(view.blend[3].pct), "14.6%");
  });

  it("shows 65.6% when starter is excluded", () => {
    const recipe = sourdoughOg();
    const view = viewSourdough(
      {
        water: recipe.water,
        salt: recipe.salt,
        starter: recipe.starter,
        starterHydrationPct: 100,
        flours: SOURDOUGH_OG_OPTIONS[0].flours,
        baseLoaves: 1,
        loaves: 1,
      },
      false,
    );
    assert.equal(view.ok, true);
    if (!view.ok) return;
    assert.equal(formatPct(view.hydration), "65.6%");
    assert.equal(view.basisLabel, "added flour only");
    assert.equal(formatPct(view.lines[0].pct ?? NaN), "65.6%");
    assert.equal(view.prefermentedPct, null);
    assert.equal(
      view.blend.some((line) => line.name.includes("rye")),
      false,
    );
  });

  it("scales to 4 loaves and to 1,000 g", () => {
    const four = viewOption("A", 4);
    assert.equal(four.ok, true);
    if (!four.ok) return;
    assert.equal(formatWeight(four.lines[0].grams, whole, false), "984");
    assert.equal(formatWeight(four.lines[1].grams, whole, false), "48");
    assert.equal(formatWeight(four.lines[2].grams, whole, false), "512");
    assert.equal(formatWeight(four.lines[3].grams, whole, false), "1,500");
    assert.equal(formatWeight(four.totalDough, whole, false), "3,044");
    assert.equal(formatPct(four.hydration), "70.6%");

    const base = buildBatch(246, 12, 128, SOURDOUGH_OG_OPTIONS[0].flours, 100);
    const loaves = 1000 / base.totalDough;
    const target = viewOption("A", loaves);
    assert.equal(target.ok, true);
    if (!target.ok) return;
    assert.equal(formatFactor(target.factor), "×1.314");
    assert.equal(formatWeight(target.lines[0].grams, whole, false), "323");
    assert.equal(formatWeight(target.totalDough, whole, false), "1,000");
  });

  it("holds 761 g when true hydration becomes 75%", () => {
    const current = viewOption("A");
    assert.equal(current.ok, true);
    if (!current.ok) return;
    const solved = solveRatios({
      hydrationPct: 75,
      saltPct: current.saltPct * 100,
      starterPct: current.starterPct * 100,
      starterHydrationPct: 100,
      includeStarter: true,
      hold: "dough",
      scaled: current.scaled,
      flourShares: current.scaled.flours,
    });
    assert.equal(solved.ok, true);
    if (!solved.ok) return;
    assert.equal(formatWeight(solved.water, whole, false), "259");
    assert.equal(formatWeight(solved.salt, whole, false), "12");
    assert.equal(formatWeight(solved.starter, whole, false), "125");
    assert.equal(formatWeight(solved.flours[0].grams, whole, false), "366");
    assert.equal(formatWeight(current.totalDough, whole, false), "761");
    const next = viewSourdough(
      {
        water: solved.water,
        salt: solved.salt,
        starter: solved.starter,
        starterHydrationPct: 100,
        flours: solved.flours,
        baseLoaves: 1,
        loaves: 1,
      },
      true,
    );
    assert.equal(next.ok, true);
    if (!next.ok) return;
    assert.equal(formatPct(next.hydration), "75.0%");
    assert.equal(formatWeight(next.totalDough, whole, false), "761");
  });

  it("shows an em dash path for invalid flour", () => {
    const view = viewSourdough(
      {
        water: 246,
        salt: 12,
        starter: 128,
        starterHydrationPct: 100,
        flours: [{ id: "bread", name: "Bread flour", grams: 0 }],
        baseLoaves: 1,
        loaves: 1,
      },
      false,
    );
    assert.equal(view.ok, false);
    if (view.ok) return;
    assert.match(view.error, /flour/i);
    assert.equal(isSourdoughEmpty({
      water: 0,
      salt: 0,
      starter: 0,
      starterHydrationPct: 100,
      flours: [],
      baseLoaves: 1,
      loaves: 1,
    }), true);
  });

  it("keeps added flour constant when a share changes", () => {
    const next = floursFromShare(
      [
        { id: "bread", name: "Bread flour", grams: 155 },
        { id: "ap", name: "AP flour", grams: 110 },
        { id: "einkorn", name: "Einkorn", grams: 110 },
      ],
      "bread",
      50,
    );
    const total = next.reduce((sum, flour) => sum + flour.grams, 0);
    assert.ok(Math.abs(total - 375) < 1e-6);
    assert.ok(Math.abs(next[0].grams - 187.5) < 1e-6);
  });
});

describe("general recipes", () => {
  const ingredients = [
    { id: "butter", name: "Butter", grams: 100, isFlour: false },
    { id: "sugar", name: "Sugar", grams: 80, isFlour: false },
    { id: "flour", name: "Flour", grams: 150, isFlour: true },
    { id: "egg", name: "Egg", grams: 50, isFlour: false },
  ];

  it("scales yield 12 to 18", () => {
    const view = viewGeneral({
      ingredients,
      baseYield: 12,
      mode: "yield",
      targetYield: 18,
      targetWeight: 380,
      limitingId: "butter",
      limitingAmount: 90,
    });
    assert.equal(view.ok, true);
    if (!view.ok) return;
    assert.equal(formatFactor(view.factor), "×1.50");
    assert.equal(formatWeight(view.lines[0].grams, whole, false), "150");
    assert.equal(formatWeight(view.lines[2].grams, whole, false), "225");
    assert.equal(formatWeight(view.lines[3].grams, whole, false), "75");
    assert.equal(formatWeight(view.total, whole, false), "570");
    assert.equal(formatPct(view.lines[0].pct ?? NaN), "66.7%");
    assert.equal(formatPct(view.lines[1].pct ?? NaN), "53.3%");
    assert.equal(formatPct(view.lines[2].pct ?? NaN), "100.0%");
    assert.equal(formatPct(view.lines[3].pct ?? NaN), "33.3%");
  });

  it("scales by a limiting ingredient", () => {
    const view = viewGeneral({
      ingredients,
      baseYield: 12,
      mode: "limiting",
      targetYield: 12,
      targetWeight: 380,
      limitingId: "butter",
      limitingAmount: 90,
    });
    assert.equal(view.ok, true);
    if (!view.ok) return;
    assert.equal(view.factor, 0.9);
    assert.equal(formatWeight(view.lines[0].grams, whole, false), "90");
    assert.equal(formatWeight(view.lines[2].grams, whole, false), "135");
  });

  it("rejects a zero limiting amount", () => {
    const view = viewGeneral({
      ingredients,
      baseYield: 12,
      mode: "limiting",
      targetYield: 12,
      targetWeight: 380,
      limitingId: "butter",
      limitingAmount: 0,
    });
    assert.equal(view.ok, false);
    if (view.ok) return;
    assert.match(view.error, /above 0/);
  });
});

describe("portion weights", () => {
  it("divides sourdough into equal loaves", () => {
    for (const loaves of [1, 2, 3, 4]) {
      const view = viewOption("A", loaves);
      assert.ok(view.ok);
      if (!view.ok) return;
      assert.equal(view.totalDough, 761 * loaves);
      assert.equal(portionWeight(view.totalDough, loaves), 761);
    }
    assert.equal(portionWeight(1500, 2), 750);
    assert.equal(portionWeight(1512, 2), 756);
    assert.equal(portionWeight(380.5, 0.5), 761);
  });

  it("divides pizza and general recipes by the scaled yield", () => {
    const recipe = pizzaDough();
    for (const balls of [1, 4, 6]) {
      const session = pizzaSession({ balls, ballWeight: 480 });
      const view = viewGeneral({
        ingredients: session.ingredients,
        baseYield: session.baseYield,
        mode: session.scaleMode,
        targetYield: session.targetYield,
        targetWeight: session.targetWeight,
        limitingId: session.limitingId,
        limitingAmount: session.limitingAmount,
      });
      assert.ok(view.ok);
      if (!view.ok) return;
      const count = generalPortionCount(session, view.factor, true);
      assert.equal(count, balls);
      assert.ok(Math.abs(portionWeight(view.total, count)! - 1935.5 / 4) < 1e-9);
    }
    assert.equal(portionUnit(recipe.yieldLabel), "dough ball");
    assert.equal(portionUnit("cookies"), "cookie");
    assert.equal(portionUnit(""), "portion");
    assert.equal(portionUnit("custom amount"), "portion");

    const custom = pizzaSession({ balls: 3, ballWeight: 250 });
    const customView = viewGeneral({
      ingredients: custom.ingredients,
      baseYield: custom.baseYield,
      mode: custom.scaleMode,
      targetYield: custom.targetYield,
      targetWeight: custom.targetWeight,
      limitingId: custom.limitingId,
      limitingAmount: custom.limitingAmount,
    });
    assert.ok(customView.ok);
    if (!customView.ok) return;
    const customCount = generalPortionCount(custom, customView.factor, true);
    assert.equal(customCount, 3);
    assert.ok(Math.abs(portionWeight(customView.total, 3)! * 3 - customView.total) < 1e-9);

    assert.equal(generalPortionCount({ scaleMode: "weight", targetYield: 4, baseYield: 12 }, 2, false), 24);
    assert.equal(generalPortionCount({ scaleMode: "limiting", targetYield: 4, baseYield: 12 }, 0.5, false), 6);
  });

  it("does not show a portion for invalid totals or counts", () => {
    for (const count of [0, -1, NaN, Infinity]) assert.equal(portionWeight(100, count), null);
    for (const total of [-1, NaN, Infinity]) assert.equal(portionWeight(total, 2), null);
    assert.equal(portionWeight(0, 2), 0);
  });
});
