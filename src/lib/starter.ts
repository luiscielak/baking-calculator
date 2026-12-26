export type OvernightFeed = {
  target: number;
  starter: number;
  flour: number;
  water: number;
  total: number;
  reserve: number;
};

export const OG_STARTER_PER_LOAF = 128;

/** Whole-gram 1:5:5 feed. Matches the 1- and 2-loaf cheat sheet. */
export function overnightFeed(target: number): OvernightFeed | null {
  if (!Number.isFinite(target) || target <= 0) return null;
  const starter = Math.ceil((target + 36) / 11 - 1e-9);
  const flour = starter * 5;
  const water = starter * 5;
  const total = starter + flour + water;
  if (!Number.isFinite(total)) return null;
  return { target, starter, flour, water, total, reserve: total - target };
}

/**
 * When each no-discard 1:1:1 step happens. A dehydrated starter takes about a
 * week, so the first three feeds are paced over two days each.
 */
export function rampWhen(step: number): string {
  if (step === 1) return "Days 1–2";
  if (step === 2) return "Days 3–4";
  if (step === 3) return "Days 5–6";
  return "Day 7+";
}

/** The starter guide's cheat sheet rounds one loaf up to 129 g. */
export function guideTarget(loaves: number): number {
  return loaves === 1 ? 129 : OG_STARTER_PER_LOAF * loaves;
}

export type RampDay = {
  day: number;
  starter: number;
  water: number;
  flour: number;
  total: number;
};

export function rampDay(day: number): RampDay {
  const starter = 5 * Math.pow(3, day - 1);
  return { day, starter, water: starter, flour: starter, total: starter * 3 };
}

export function dehydratedRamp(target: number): RampDay[] | null {
  if (!Number.isFinite(target) || target <= 0) return null;
  const days: RampDay[] = [];
  for (let day = 1; day <= 20; day++) {
    const entry = rampDay(day);
    days.push(entry);
    if (entry.total + 1e-9 >= target) return days;
  }
  return null;
}

export function g(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = Math.round(value * 10) / 10;
  return `${rounded.toLocaleString("en-US", { maximumFractionDigits: 1 })}\u00a0g`;
}

export function loafText(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const label = rounded.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${label} ${value === 1 ? "loaf" : "loaves"}`;
}
