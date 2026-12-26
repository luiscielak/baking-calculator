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

/** A dehydrated starter takes about a week: water only on Day 1, then flour. */
export function rampWhen(step: number): string {
  return ["Day 1", "Day 2", "Days 3–4", "Days 5–6"][step - 1] ?? "Day 7+";
}

/** Every tab uses the same amount of active starter per loaf. */
export function guideTarget(loaves: number): number {
  return OG_STARTER_PER_LOAF * loaves;
}

export type RampDay = {
  day: number;
  starter: number;
  water: number;
  flour: number;
  total: number;
};

export function rampDay(day: number): RampDay {
  if (day === 1) return { day, starter: 5, water: 5, flour: 0, total: 10 };
  if (day === 2) return { day, starter: 10, water: 0, flour: 5, total: 15 };
  const starter = 15 * Math.pow(3, day - 3);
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

export type RampStep = {
  step: number;
  when: string;
  badge: string;
  title: string;
  note: string;
  feed: RampDay;
  ripening: boolean;
  formula: string;
};

export const RATIO_111 = "1:1:1 means equal weights of starter, water, and flour.";
export const RATIO_155 = "1:5:5 means 1 part starter to 5 parts flour and 5 parts water, by weight.";
export const SPLIT_JARS = "Split 135\u00a0g into three jars of 45\u00a0g each. Feed each jar with 45\u00a0g water + 45\u00a0g rye flour (1:1:1).";
export const SPLIT_JARS_KEEP = "Keep one jar on the counter to track, and repeat this split and feed daily until it's ripe; refrigerate or share the extra jars.";
export const SAME_DAY_BUILD = "For 3 loaves, make a same-day 1:1:1 build: 135\u00a0g starter + 135\u00a0g water + 135\u00a0g rye flour = 405\u00a0g. Use 384\u00a0g in the dough (128\u00a0g per loaf) and leave 21\u00a0g in the jar. This is separate from the Overnight 1:5:5 build for active starter, which peaks in 10–12 hrs.";

const RAMP_TEXT = [
  {
    badge: "1",
    title: "Rehydrate",
    note: "Stir to dissolve the flakes, cover loosely, and rest 12–24 hrs. Don't expect bubbles yet — it's just waking up.",
  },
  {
    badge: "2",
    title: "First flour feed",
    note: "Stir in the rye flour and rest 24 hrs. Still quiet at first, maybe a light tangy smell.",
  },
  {
    badge: "3–4",
    title: "Build volume",
    note: "Day 3: Feed once with the amounts above.\nDay 4: Rest; don't feed. Wait 24–48 hrs after feeding, until you see small bubbles, before stepping up on Day 5.",
  },
  {
    badge: "5–6",
    title: "Reach 1-loaf size",
    note: "Day 5: Feed once with the amounts above.\nDay 6: Rest; don't feed. Wait 24–48 hrs after feeding, until visibly bubbling and rising. This is enough volume for 1 loaf.",
  },
  {
    badge: "7+",
    title: "Ripen until strong",
    note: `${SPLIT_JARS_KEEP} Wait until it reliably doubles in 4–6 hrs with a domed, bubbly top before baking. Once active, use ${g(OG_STARTER_PER_LOAF)} for 1 loaf.\n\n${SAME_DAY_BUILD}`,
  },
];

/** Shared by the Starter Guide and the Calculator's dehydrated ramp. */
export function rampStep(step: number): RampStep {
  const feed = rampDay(step);
  const text = RAMP_TEXT[step - 1];
  const ripening = step === 5;
  const starterName = step === 1 ? "dehydrated starter" : step === 2 ? "rehydrated starter" : "starter";
  const parts = [`${g(feed.starter)} ${starterName}`];
  if (feed.water > 0) parts.push(`${g(feed.water)} water`);
  if (feed.flour > 0) parts.push(`${g(feed.flour)} rye flour`);
  return {
    step,
    when: rampWhen(step),
    badge: text?.badge ?? "7+",
    title: text?.title ?? "Scale up once active",
    note: text?.note ?? "Only scale up once the starter reliably doubles in 4–6 hrs with a domed, bubbly top.",
    feed,
    ripening,
    formula: ripening ? SPLIT_JARS : parts.join(" + "),
  };
}

export const STARTER_RAMP: RampStep[] = RAMP_TEXT.map((_, index) => rampStep(index + 1));

/** Always show the full five-step week, plus any larger feeds the batch needs. */
export function calculatorRamp(target: number): RampStep[] | null {
  const ramp = dehydratedRamp(target);
  if (!ramp) return null;
  const extra = ramp.filter((day) => day.day >= 5).map((feed): RampStep => ({
    step: feed.day + 1,
    when: "Day 7+",
    badge: "7+",
    title: "Scale up once active",
    note: feed.total === 405
      ? `Same-day 1:1:1 build, only once the starter reliably doubles in 4–6 hrs with a domed, bubbly top. For 3 loaves, use 384\u00a0g in the dough (128\u00a0g per loaf) and leave 21\u00a0g in the jar. This is separate from the Overnight 1:5:5 build, which peaks in 10–12 hrs.`
      : "Same-day 1:1:1 build, only once the starter reliably doubles in 4–6 hrs with a domed, bubbly top.",
    feed,
    ripening: false,
    formula: `${g(feed.starter)} starter + ${g(feed.water)} water + ${g(feed.flour)} rye flour`,
  }));
  return [...STARTER_RAMP, ...extra];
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
