import assert from "node:assert/strict";
import { test } from "node:test";
import { viewGeneral } from "./calc";
import { PIZZA_DOUGH_ID, pizzaDough, pizzaGrams, pizzaSession, scalePizza } from "./pizza";

test("default pizza batch matches the Dough Guy printout", () => {
  const batch = scalePizza(4, 480);
  assert.equal(batch.factor, 1);
  assert.deepEqual(batch.ingredients.map((item) => item.grams), [1137, 705, 4.5, 28, 23, 38]);
  assert.deepEqual(batch.ingredients.map((item) => item.pct), [100, 62, 0.4, 2.5, 2, 3.3]);
  assert.equal(batch.total, 1935.5);
  assert.equal(batch.nominalTotal, 1920);
});

test("two 480 g pizza balls use half of every ingredient", () => {
  const half = scalePizza(2, 480);
  assert.deepEqual(half.ingredients.map((item) => item.grams), [568.5, 352.5, 2.25, 14, 11.5, 19]);
  assert.equal(pizzaGrams(half.ingredients[2].grams, "yeast"), "2.25\u00a0g");
});

test("pizza scales linearly for 1–8 balls and custom ball weights", () => {
  for (let balls = 1; balls <= 8; balls++) {
    for (const weight of [250, 280, 350, 380, 480, 600]) {
      const batch = scalePizza(balls, weight);
      const factor = balls * weight / 1920;
      assert.ok(Math.abs(batch.factor - factor) < 1e-10);
      batch.ingredients.forEach((item, index) => {
        assert.ok(Math.abs(item.grams - pizzaDough().ingredients[index].grams * factor) < 1e-9);
      });
    }
  }
  for (const [balls, weight] of [[0, 480], [9, 480], [1.5, 480], [4, 0], [4, NaN]]) {
    assert.throws(() => scalePizza(balls, weight));
  }
});

test("calculator pizza preset uses yeast and preserves the transferred batch", () => {
  const recipe = pizzaDough();
  assert.equal(recipe.id, PIZZA_DOUGH_ID);
  assert.equal(recipe.kind, "general");
  assert.equal(recipe.builtin, true);
  assert.equal(recipe.ingredients.some((item) => /starter/i.test(item.name)), false);
  for (const batch of [{ balls: 4, ballWeight: 480 }, { balls: 2, ballWeight: 480 }, { balls: 3, ballWeight: 250 }]) {
    const session = pizzaSession(batch);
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
    if (view.ok) {
      view.lines.forEach((line, index) => {
        assert.ok(Math.abs(line.grams - scalePizza(batch.balls, batch.ballWeight).ingredients[index].grams) < 1e-9);
      });
    }
  }
});

test("existing calculator storage gains the pizza preset and keeps custom recipes", async () => {
  const custom = { ...pizzaDough(), id: "custom-recipe", name: "Custom focaccia", builtin: false };
  const data = new Map<string, string>();
  data.set("bc-v1", JSON.stringify({ saved: [custom] }));
  const globals = globalThis as unknown as Record<string, unknown>;
  globals.localStorage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  globals.window = {
    setTimeout,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
  };
  globals.document = {
    documentElement: { classList: { toggle() {} }, style: {} },
  };
  const { baker, generalLibrary, getState, sourdoughLibrary } = await import("./store");
  baker.hydrate();
  await new Promise((resolve) => setTimeout(resolve, 450));
  assert.equal(getState().ready, true);
  assert.deepEqual(generalLibrary(getState()).map((recipe) => recipe.id), [PIZZA_DOUGH_ID, "custom-recipe"]);
  assert.equal(sourdoughLibrary(getState())[0].id, "sourdough-og");
  baker.loadPizza();
  baker.setGeneralPercent("water", "65");
  assert.equal(getState().general.ingredients.find((item) => item.id === "water")?.grams, 739.05);
  baker.setGeneralPercent("salt", "-1");
  assert.ok(getState().general.pending["pct:salt"]);
  baker.resetGeneral();
  assert.deepEqual(getState().general.ingredients, pizzaDough().ingredients);
  assert.equal(getState().saved[0].name, "Custom focaccia");
  baker.duplicateRecipe(PIZZA_DOUGH_ID);
  assert.equal(getState().saved.length, 2);
  assert.equal(getState().saved[0].builtin, false);
});

test("pizza calculator ball sizes preserve edits and scale with the ball count", async () => {
  const { baker, getState } = await import("./store");
  baker.loadPizza();
  baker.setPizzaSize(280);
  assert.equal(getState().general.ballSize, 280);
  assert.equal(getState().general.scaleMode, "yield");
  baker.stepGeneralPortions(1);
  assert.equal(getState().general.targetYield, 5);
  assert.equal(getState().general.ballSize, 280);
  baker.setGeneralPercent("water", "65");
  baker.setPizzaSize(480);
  assert.equal(getState().general.ballSize, undefined);
  assert.equal(getState().general.targetYield, 5);
  assert.equal(getState().general.ingredients.find((item) => item.id === "water")?.grams, 739.05);
  baker.resetGeneralIngredients();
  assert.deepEqual(getState().general.ingredients, pizzaDough().ingredients);
  assert.equal(getState().general.targetYield, 5);

  baker.setTargetWeight("2000");
  baker.setGeneralPortions("10");
  assert.equal(getState().general.scaleMode, "weight");
  assert.ok(Math.abs(getState().general.targetWeight - 4000) < 1e-8);
  baker.loadPizza({ balls: 3, ballWeight: 380 });
  assert.equal(getState().general.ballSize, 380);
  assert.equal(getState().general.targetYield, 3);
  baker.resetGeneral();
});
