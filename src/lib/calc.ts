import type { Flour, GeneralIngredient } from "./types";

export type Fail = { ok: false; error: string };

export type Batch = {
  water: number;
  salt: number;
  starter: number;
  flours: Flour[];
  starterHydrationPct: number;
  starterFlour: number;
  starterWater: number;
  addedFlour: number;
  totalFlourIncl: number;
  totalWaterIncl: number;
  totalDough: number;
};

export type SourdoughNumbers = {
  water: number;
  salt: number;
  starter: number;
  starterHydrationPct: number;
  flours: Flour[];
  baseLoaves: number;
  loaves: number;
};

export type IngredientLine = {
  key: string;
  name: string;
  detail?: string;
  grams: number;
  /** Share of the active flour basis. Null on the total row. */
  pct: number | null;
};

export type BlendLine = {
  key: string;
  name: string;
  grams: number;
  pct: number;
};

export type SourdoughView = {
  ok: true;
  factor: number;
  base: Batch;
  scaled: Batch;
  includeStarter: boolean;
  basisFlour: number;
  hydration: number;
  saltPct: number;
  starterPct: number;
  prefermentedPct: number | null;
  lines: IngredientLine[];
  totalDough: number;
  blend: BlendLine[];
  basisLabel: string;
  /** Base-batch water and flour that define the hydration ratio. */
  hydrationWater: number;
  hydrationFlour: number;
};

export type RatioSolveInput = {
  hydrationPct: number;
  saltPct: number;
  starterPct: number;
  starterHydrationPct: number;
  includeStarter: boolean;
  hold: "dough" | "loaves";
  /** Current scaled batch the hold choice refers to. */
  scaled: Batch;
  flourShares: Flour[];
};

export type RatioSolve = {
  ok: true;
  water: number;
  salt: number;
  starter: number;
  addedFlour: number;
  flours: Flour[];
  totalDough: number;
};

const EPS = 1e-8;

export function sumFlour(flours: Flour[]): number {
  return flours.reduce((sum, flour) => sum + flour.grams, 0);
}

export function scaleFlour(flours: Flour[], factor: number): Flour[] {
  return flours.map((flour) => ({ ...flour, grams: flour.grams * factor }));
}

export function floursMatch(a: Flour[], b: Flour[]): boolean {
  if (a.length !== b.length) return false;
  return a.every(
    (flour, index) =>
      flour.name === b[index]?.name && Math.abs(flour.grams - b[index].grams) < 1e-6,
  );
}

/** Rebuild a batch from ingredient grams. Hydration is a percent (100 = equal parts). */
export function buildBatch(
  water: number,
  salt: number,
  starter: number,
  flours: Flour[],
  starterHydrationPct: number,
): Batch {
  const h = starterHydrationPct / 100;
  const starterFlour = starter / (1 + h);
  const starterWater = starter - starterFlour;
  const addedFlour = sumFlour(flours);
  const totalFlourIncl = addedFlour + starterFlour;
  const totalWaterIncl = water + starterWater;
  const totalDough = water + salt + starter + addedFlour;
  return {
    water,
    salt,
    starter,
    flours,
    starterHydrationPct,
    starterFlour,
    starterWater,
    addedFlour,
    totalFlourIncl,
    totalWaterIncl,
    totalDough,
  };
}

export function isSourdoughEmpty(input: SourdoughNumbers): boolean {
  return (
    input.water === 0 &&
    input.salt === 0 &&
    input.starter === 0 &&
    input.flours.every((flour) => flour.grams === 0)
  );
}

function scaleBatch(batch: Batch, factor: number): Batch {
  return buildBatch(
    batch.water * factor,
    batch.salt * factor,
    batch.starter * factor,
    scaleFlour(batch.flours, factor),
    batch.starterHydrationPct,
  );
}

export function viewSourdough(
  input: SourdoughNumbers,
  includeStarter: boolean,
): SourdoughView | Fail {
  if (input.baseLoaves <= 0) return { ok: false, error: "Base loaves must be above 0." };
  if (input.loaves <= 0) return { ok: false, error: "Loaves must be above 0." };
  if (
    input.water < 0 ||
    input.salt < 0 ||
    input.starter < 0 ||
    input.flours.some((flour) => flour.grams < 0)
  ) {
    return { ok: false, error: "Amounts can't be negative." };
  }
  if (input.starterHydrationPct < 0) {
    return { ok: false, error: "Starter hydration can't be negative." };
  }

  const base = buildBatch(
    input.water,
    input.salt,
    input.starter,
    input.flours,
    input.starterHydrationPct,
  );
  const basisFlour = includeStarter ? base.totalFlourIncl : base.addedFlour;
  if (!(basisFlour > EPS)) {
    return { ok: false, error: "Add at least one flour above 0 g." };
  }

  const factor = input.loaves / input.baseLoaves;
  const scaled = scaleBatch(base, factor);
  const scaledBasis = includeStarter ? scaled.totalFlourIncl : scaled.addedFlour;
  const hydration = includeStarter
    ? base.totalWaterIncl / base.totalFlourIncl
    : base.water / base.addedFlour;
  const saltPct = (includeStarter ? base.salt : base.salt) / basisFlour;
  const starterPct = base.starter / basisFlour;
  const prefermentedPct = includeStarter ? base.starterFlour / base.totalFlourIncl : null;

  const hydrationLabel =
    input.starterHydrationPct % 1 === 0
      ? `${input.starterHydrationPct.toFixed(0)}% hydration`
      : `${input.starterHydrationPct.toFixed(1)}% hydration`;

  const lines: IngredientLine[] = [
    {
      key: "water",
      name: "Water",
      grams: scaled.water,
      pct: scaled.water / scaledBasis,
    },
    {
      key: "salt",
      name: "Sea salt",
      grams: scaled.salt,
      pct: scaled.salt / scaledBasis,
    },
    {
      key: "starter",
      name: "Starter",
      detail: hydrationLabel,
      grams: scaled.starter,
      pct: scaled.starter / scaledBasis,
    },
    ...scaled.flours.map((flour) => ({
      key: `flour:${flour.id}`,
      name: flour.name || "Flour",
      grams: flour.grams,
      pct: flour.grams / scaledBasis,
    })),
  ];

  const blend: BlendLine[] = scaled.flours.map((flour) => ({
    key: flour.id,
    name: flour.name || "Flour",
    grams: flour.grams,
    pct: flour.grams / scaledBasis,
  }));
  if (includeStarter && scaled.starterFlour > EPS) {
    blend.push({
      key: "starter-flour",
      name: "Starter flour (rye)",
      grams: scaled.starterFlour,
      pct: scaled.starterFlour / scaled.totalFlourIncl,
    });
  }

  return {
    ok: true,
    factor,
    base,
    scaled,
    includeStarter,
    basisFlour: scaledBasis,
    hydration,
    saltPct,
    starterPct,
    prefermentedPct,
    lines,
    totalDough: scaled.totalDough,
    blend,
    basisLabel: includeStarter ? "of total flour incl. starter" : "added flour only",
    hydrationWater: includeStarter ? base.totalWaterIncl : base.water,
    hydrationFlour: includeStarter ? base.totalFlourIncl : base.addedFlour,
  };
}

function distributeFlour(total: number, shares: Flour[]): Flour[] {
  const current = sumFlour(shares);
  if (shares.length === 0) {
    return [{ id: "flour", name: "Flour", grams: Math.max(0, total) }];
  }
  if (current <= EPS) {
    const each = total / shares.length;
    return shares.map((flour) => ({ ...flour, grams: each }));
  }
  return shares.map((flour) => ({
    ...flour,
    grams: (flour.grams / current) * total,
  }));
}

/**
 * Recompute ingredient grams from baker's percentages.
 * Hold "dough" keeps the scaled total dough weight.
 * Hold "loaves" keeps the scaled flour basis (total flour, or added flour).
 * Returns the scaled batch, which the caller divides back to the base recipe.
 */
export function solveRatios(input: RatioSolveInput): RatioSolve | Fail {
  const H = input.hydrationPct / 100;
  const P = input.saltPct / 100;
  const I = input.starterPct / 100;
  const h = input.starterHydrationPct / 100;

  if (!(H > 0)) return { ok: false, error: "Hydration must be above 0%." };
  if (P < 0) return { ok: false, error: "Salt can't be negative." };
  if (I < 0) return { ok: false, error: "Starter % can't be negative." };
  if (h < 0) return { ok: false, error: "Starter hydration can't be negative." };

  let water: number;
  let salt: number;
  let starter: number;
  let addedFlour: number;

  if (input.includeStarter) {
    const totalFlour =
      input.hold === "dough"
        ? input.scaled.totalDough / (1 + H + P)
        : input.scaled.totalFlourIncl;
    if (!(totalFlour > EPS)) {
      return { ok: false, error: "Total dough must be above 0 g." };
    }
    starter = I * totalFlour;
    const starterFlour = starter / (1 + h);
    const starterWater = starter - starterFlour;
    addedFlour = totalFlour - starterFlour;
    salt = P * totalFlour;
    water = H * totalFlour - starterWater;
  } else {
    const added =
      input.hold === "dough"
        ? input.scaled.totalDough / (1 + H + P + I)
        : input.scaled.addedFlour;
    if (!(added > EPS)) {
      return { ok: false, error: "Total dough must be above 0 g." };
    }
    addedFlour = added;
    water = H * added;
    salt = P * added;
    starter = I * added;
  }

  if (water < -1e-6 || salt < -1e-6 || starter < -1e-6 || addedFlour < -1e-6) {
    return {
      ok: false,
      error: "These ratios can't make a dough. Lower the starter or raise hydration.",
    };
  }

  water = Math.max(0, water);
  salt = Math.max(0, salt);
  starter = Math.max(0, starter);
  addedFlour = Math.max(0, addedFlour);
  const flours = distributeFlour(addedFlour, input.flourShares);
  const batch = buildBatch(water, salt, starter, flours, input.starterHydrationPct);

  return {
    ok: true,
    water,
    salt,
    starter,
    addedFlour,
    flours,
    totalDough: batch.totalDough,
  };
}

/** Edit one flour's share of added flour and keep the added-flour total constant. */
export function floursFromShare(flours: Flour[], id: string, sharePct: number): Flour[] {
  const total = sumFlour(flours);
  if (flours.length <= 1 || total <= EPS) return flours.map((flour) => ({ ...flour }));
  const share = Math.min(100, Math.max(0, sharePct));
  const next = (share / 100) * total;
  const others = flours.filter((flour) => flour.id !== id);
  const othersSum = sumFlour(others);
  const remaining = total - next;
  return flours.map((flour) => {
    if (flour.id === id) return { ...flour, grams: next };
    if (othersSum <= EPS) return { ...flour, grams: remaining / others.length };
    return { ...flour, grams: (flour.grams / othersSum) * remaining };
  });
}

export type GeneralNumbers = {
  ingredients: GeneralIngredient[];
  baseYield: number;
  mode: "yield" | "weight" | "limiting";
  ballSize?: number;
  targetYield: number;
  targetWeight: number;
  limitingId: string;
  limitingAmount: number;
};

export type GeneralLine = {
  id: string;
  name: string;
  baseGrams: number;
  grams: number;
  pct: number | null;
  isFlour: boolean;
};

export type GeneralView = {
  ok: true;
  factor: number;
  lines: GeneralLine[];
  baseTotal: number;
  total: number;
  flourBase: number;
  hasFlour: boolean;
};

export function isGeneralEmpty(ingredients: GeneralIngredient[]): boolean {
  return ingredients.length === 0 || ingredients.every((item) => item.grams === 0);
}

export function viewGeneral(input: GeneralNumbers): GeneralView | Fail {
  if (input.baseYield <= 0) return { ok: false, error: "Base yield must be above 0." };
  if (input.ingredients.some((item) => item.grams < 0)) {
    return { ok: false, error: "Amounts can't be negative." };
  }

  const baseTotal = input.ingredients.reduce((sum, item) => sum + item.grams, 0);
  let factor = 1;

  if (input.mode === "yield") {
    if (input.targetYield <= 0) return { ok: false, error: "Yield must be above 0." };
    factor = (input.targetYield / input.baseYield) * ((input.ballSize ?? 480) / 480);
  } else if (input.mode === "weight") {
    if (input.targetWeight <= 0) return { ok: false, error: "Target weight must be above 0." };
    if (!(baseTotal > EPS)) return { ok: false, error: "Add at least one ingredient above 0 g." };
    factor = input.targetWeight / baseTotal;
  } else {
    const limiting = input.ingredients.find((item) => item.id === input.limitingId);
    if (!limiting) return { ok: false, error: "Choose a limiting ingredient." };
    if (!(limiting.grams > EPS)) {
      return { ok: false, error: "The limiting ingredient needs a base amount above 0." };
    }
    if (input.limitingAmount <= 0) return { ok: false, error: "Amount must be above 0." };
    factor = input.limitingAmount / limiting.grams;
  }

  const flourBase =
    input.ingredients.filter((item) => item.isFlour).reduce((sum, item) => sum + item.grams, 0) *
    factor;
  const hasFlour = flourBase > EPS;

  const lines: GeneralLine[] = input.ingredients.map((item) => {
    const grams = item.grams * factor;
    return {
      id: item.id,
      name: item.name || "Ingredient",
      baseGrams: item.grams,
      grams,
      pct: hasFlour ? grams / flourBase : null,
      isFlour: item.isFlour,
    };
  });

  return {
    ok: true,
    factor,
    lines,
    baseTotal,
    total: baseTotal * factor,
    flourBase,
    hasFlour,
  };
}
