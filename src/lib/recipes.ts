import type {
  Flour,
  FlourOption,
  GeneralRecipe,
  GeneralSession,
  Settings,
  SourdoughRecipe,
  SourdoughSession,
} from "./types";
import { buildBatch } from "./calc";

export const SOURDOUGH_OG_ID = "sourdough-og";
export const EXAMPLE_COOKIES_ID = "example-cookies";

const optA: Flour[] = [{ id: "bread", name: "Bread flour", grams: 375 }];
const optB: Flour[] = [
  { id: "bread", name: "Bread flour", grams: 240 },
  { id: "einkorn", name: "Einkorn", grams: 135 },
];
const optC: Flour[] = [
  { id: "bread", name: "Bread flour", grams: 155 },
  { id: "ap", name: "AP flour", grams: 110 },
  { id: "einkorn", name: "Einkorn", grams: 110 },
];

export const SOURDOUGH_OG_OPTIONS: FlourOption[] = [
  { id: "A", subtitle: "Bread", flours: optA },
  { id: "B", subtitle: "Bread + einkorn", flours: optB },
  { id: "C", subtitle: "Bread + AP + einkorn", flours: optC },
];

export function cloneFlours(flours: Flour[]): Flour[] {
  return flours.map((flour) => ({ ...flour }));
}

export function sourdoughOg(): SourdoughRecipe {
  return {
    id: SOURDOUGH_OG_ID,
    kind: "sourdough",
    name: "Sourdough OG",
    builtin: true,
    water: 246,
    salt: 12,
    starter: 128,
    starterHydration: 100,
    baseLoaves: 1,
    flours: cloneFlours(optA),
    flourOptions: SOURDOUGH_OG_OPTIONS.map((option) => ({
      ...option,
      flours: cloneFlours(option.flours),
    })),
    updatedAt: null,
  };
}

export function exampleCookies(): GeneralRecipe {
  return {
    id: EXAMPLE_COOKIES_ID,
    kind: "general",
    name: "Butter cookies",
    builtin: true,
    baseYield: 12,
    yieldLabel: "cookies",
    ingredients: [
      { id: "butter", name: "Butter", grams: 100, isFlour: false },
      { id: "sugar", name: "Sugar", grams: 80, isFlour: false },
      { id: "flour", name: "Flour", grams: 150, isFlour: true },
      { id: "egg", name: "Egg", grams: 50, isFlour: false },
    ],
    updatedAt: null,
  };
}

export function sessionFromSourdough(
  recipe: SourdoughRecipe,
  settings: Pick<Settings, "includeStarterDefault">,
  loaves = recipe.baseLoaves,
): SourdoughSession {
  const batch = buildBatch(
    recipe.water,
    recipe.salt,
    recipe.starter,
    recipe.flours,
    recipe.starterHydration,
  );
  const factor = loaves / recipe.baseLoaves;
  let flourOption: SourdoughSession["flourOption"] = "custom";
  if (recipe.flourOptions) {
    const match = recipe.flourOptions.find(
      (option) =>
        option.flours.length === recipe.flours.length &&
        option.flours.every(
          (flour, index) =>
            flour.name === recipe.flours[index]?.name &&
            Math.abs(flour.grams - (recipe.flours[index]?.grams ?? 0)) < 1e-6,
        ),
    );
    if (match) flourOption = match.id;
  }
  return {
    recipeId: recipe.id,
    name: recipe.name,
    builtin: Boolean(recipe.builtin),
    water: recipe.water,
    salt: recipe.salt,
    starter: recipe.starter,
    starterHydration: recipe.starterHydration,
    baseLoaves: recipe.baseLoaves,
    flours: cloneFlours(recipe.flours),
    flourOptions: recipe.flourOptions?.map((option) => ({
      ...option,
      flours: cloneFlours(option.flours),
    })),
    flourOption,
    loaves,
    scaleLock: "loaves",
    targetDough: batch.totalDough * factor,
    includeStarter: settings.includeStarterDefault,
    changed: [],
    pending: {},
  };
}

export function sessionFromGeneral(recipe: GeneralRecipe): GeneralSession {
  const total = recipe.ingredients.reduce((sum, item) => sum + item.grams, 0);
  return {
    recipeId: recipe.id,
    name: recipe.name,
    builtin: Boolean(recipe.builtin),
    baseYield: recipe.baseYield,
    yieldLabel: recipe.yieldLabel,
    ingredients: recipe.ingredients.map((item) => ({ ...item })),
    scaleMode: "yield",
    targetYield: recipe.baseYield,
    targetWeight: total,
    limitingId: recipe.ingredients[0]?.id ?? "",
    limitingAmount: recipe.ingredients[0]?.grams ?? 0,
    pending: {},
  };
}

export function emptySourdough(settings: Pick<Settings, "includeStarterDefault">): SourdoughSession {
  return sessionFromSourdough(
    {
      id: createId(),
      kind: "sourdough",
      name: "Untitled sourdough",
      water: 0,
      salt: 0,
      starter: 0,
      starterHydration: 100,
      baseLoaves: 1,
      flours: [],
      updatedAt: Date.now(),
    },
    settings,
  );
}

export function emptyGeneral(): GeneralSession {
  return {
    recipeId: createId(),
    name: "Untitled recipe",
    builtin: false,
    baseYield: 1,
    yieldLabel: "servings",
    ingredients: [],
    scaleMode: "yield",
    targetYield: 1,
    targetWeight: 0,
    limitingId: "",
    limitingAmount: 0,
    pending: {},
  };
}

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
