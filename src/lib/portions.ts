import type { GeneralSession } from "./types";

/** Equal weight for each loaf or portion when dividing a batch on the scale. */
export function portionWeight(total: number, portions: number): number | null {
  if (!Number.isFinite(total) || total < 0 || !Number.isFinite(portions) || portions <= 0) return null;
  const result = total / portions;
  return Number.isFinite(result) ? result : null;
}

export function generalPortionCount(
  session: Pick<GeneralSession, "scaleMode" | "targetYield" | "baseYield">,
  factor: number,
  pizza: boolean,
): number {
  if (session.scaleMode === "yield") return session.targetYield;
  // A custom pizza ball size transfers as a target weight for the chosen ball count.
  if (pizza && session.scaleMode === "weight" && session.targetYield > 0) return session.targetYield;
  return session.baseYield * factor;
}

const SINGULAR: Record<string, string> = {
  "dough balls": "dough ball",
  "dough ball": "dough ball",
  loaves: "loaf",
  loaf: "loaf",
  cookies: "cookie",
  cookie: "cookie",
  servings: "serving",
  serving: "serving",
  pies: "pie",
  pie: "pie",
  rolls: "roll",
  roll: "roll",
  batches: "batch",
  batch: "batch",
  pieces: "piece",
  piece: "piece",
};

export function portionUnit(label: string): string {
  const key = label.trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(SINGULAR, key) ? SINGULAR[key] : "portion";
}
