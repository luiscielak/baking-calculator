import type { GeneralRecipe, GeneralSession } from "./types";

export const PIZZA_DOUGH_ID = "pizza-dough-doughguy";

export const DEFAULT_PIZZA_BATCH = { balls: 4, ballWeight: 480 };

export type PizzaBatch = { balls: number; ballWeight: number };

export const PIZZA_SIZES = [
  { weight: 280, size: '12"' },
  { weight: 380, size: '14"' },
  { weight: 480, size: '16"' },
] as const;

export const PIZZA_INGREDIENTS = [
  { id: "flour", name: "Bread flour", note: "12–14% protein", grams: 1137, pct: 100 },
  { id: "water", name: "Water", note: "Cold, under 60°F", grams: 705, pct: 62 },
  { id: "yeast", name: "Yeast", note: "Active dry", grams: 4.5, pct: 0.4 },
  { id: "salt", name: "Salt", note: "", grams: 28, pct: 2.5 },
  { id: "sugar", name: "Sugar", note: "", grams: 23, pct: 2 },
  { id: "oil", name: "Olive oil", note: "", grams: 38, pct: 3.3 },
] as const;

export const PIZZA_STEPS = [
  "Cool water to under 60°F",
  "Mix water + active dry yeast",
  "Add flour + olive oil, mix 2 min",
  "Add sugar and salt on low",
  "Mix 10 more minutes",
  "Cover, rest 1–3 hours",
  "Shape into balls, seal seam",
  "Refrigerate 2–4 days (3 ideal)",
  "Bring to room temp before using",
];

export const PIZZA_BASE_TOTAL = PIZZA_INGREDIENTS.reduce((sum, item) => sum + item.grams, 0);

export function pizzaDough(): GeneralRecipe {
  return {
    id: PIZZA_DOUGH_ID,
    kind: "general",
    name: "Pizza Dough (Dough Guy)",
    builtin: true,
    baseYield: 4,
    yieldLabel: "dough balls",
    ingredients: PIZZA_INGREDIENTS.map((item) => ({
      id: item.id,
      name: item.name,
      grams: item.grams,
      isFlour: item.id === "flour",
    })),
    updatedAt: null,
  };
}

/** Scale the original printed batch so the default keeps its exact weights. */
export function scalePizza(balls: number, ballWeight: number) {
  if (
    !Number.isInteger(balls) || balls < 1 || balls > 8 ||
    !Number.isFinite(ballWeight) || ballWeight <= 0
  ) {
    throw new Error("Choose 1–8 dough balls and a ball weight above 0 g.");
  }
  const factor = (balls * ballWeight) / (DEFAULT_PIZZA_BATCH.balls * DEFAULT_PIZZA_BATCH.ballWeight);
  const ingredients = PIZZA_INGREDIENTS.map((item) => ({ ...item, grams: item.grams * factor }));
  return {
    factor,
    ingredients,
    total: ingredients.reduce((sum, item) => sum + item.grams, 0),
    nominalTotal: balls * ballWeight,
  };
}

export function pizzaSession(batch: PizzaBatch = DEFAULT_PIZZA_BATCH): GeneralSession {
  const recipe = pizzaDough();
  const scaled = scalePizza(batch.balls, batch.ballWeight);
  const custom = batch.ballWeight !== DEFAULT_PIZZA_BATCH.ballWeight;
  return {
    recipeId: recipe.id,
    name: recipe.name,
    builtin: true,
    baseYield: recipe.baseYield,
    yieldLabel: recipe.yieldLabel,
    ingredients: recipe.ingredients.map((item) => ({ ...item })),
    scaleMode: custom ? "weight" : "yield",
    targetYield: batch.balls,
    targetWeight: scaled.total,
    limitingId: "flour",
    limitingAmount: scaled.ingredients[0].grams,
    pending: {},
  };
}

export function pizzaNumber(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  const factor = 10 ** digits;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return rounded.toLocaleString("en-US", { maximumFractionDigits: digits });
}

export function pizzaGrams(value: number, id?: string): string {
  return `${pizzaNumber(value, id === "yeast" ? 2 : 1)} g`;
}

export function isPizzaRecipeSession(session: GeneralSession): boolean {
  return session.recipeId === PIZZA_DOUGH_ID ||
    (session.yieldLabel === "dough balls" && PIZZA_INGREDIENTS.every((base) => session.ingredients.some((item) => item.id === base.id)));
}

/** Nominal size of a selected pizza preset, including batches transferred from Recipes. */
export function selectedPizzaSize(session: GeneralSession): number | null {
  if (session.scaleMode === "yield") return session.ballSize ?? DEFAULT_PIZZA_BATCH.ballWeight;
  if (session.scaleMode === "weight" && session.targetYield > 0) {
    const nominal = session.targetWeight / session.targetYield / (PIZZA_BASE_TOTAL / DEFAULT_PIZZA_BATCH.balls) * DEFAULT_PIZZA_BATCH.ballWeight;
    const match = PIZZA_SIZES.find((item) => Math.abs(item.weight - nominal) < 0.01);
    return match ? match.weight : null;
  }
  return null;
}
