import { buildBatch, floursFromShare, floursMatch, viewGeneral, viewSourdough } from "./calc";
import { DEFAULT_PIZZA_BATCH, PIZZA_DOUGH_ID, isPizzaRecipeSession, pizzaDough, pizzaSession, type PizzaBatch } from "./pizza";
import { amountsDiffer, displayNumberToGrams, parseDecimal } from "./format";
import { generalPortionCount } from "./portions";
import {
  cloneFlours,
  createId,
  emptyGeneral,
  emptySourdough,
  sessionFromGeneral,
  sessionFromSourdough,
  sourdoughOg,
  SOURDOUGH_OG_ID,
} from "./recipes";
import {
  DEFAULT_SETTINGS,
  type Flour,
  type FlourOptionId,
  type GeneralIngredient,
  type GeneralRecipe,
  type GeneralSession,
  type PendingField,
  type Recipe,
  type Rounding,
  type Settings,
  type SourdoughRecipe,
  type SourdoughSession,
  type ThemeChoice,
  type ToastState,
  type Unit,
} from "./types";

export const STORAGE_KEY = "bc-v1";

export type AppState = {
  ready: boolean;
  settings: Settings;
  saved: Recipe[];
  corrupt: { name: string }[];
  sourdough: SourdoughSession;
  general: GeneralSession;
  toast: ToastState | null;
};

const listeners = new Set<() => void>();
let toastSeq = 1;
let hydrated = false;
let hydrateStarted = false;

function createInitial(): AppState {
  const settings = DEFAULT_SETTINGS;
  return {
    ready: false,
    settings,
    saved: [],
    corrupt: [],
    sourdough: sessionFromSourdough(sourdoughOg(), settings),
    general: pizzaSession(),
    toast: null,
  };
}

const serverState = createInitial();
let state: AppState = serverState;

function emit() {
  for (const listener of listeners) listener();
}

function persist() {
  if (!hydrated || typeof window === "undefined") return;
  const payload = {
    settings: state.settings,
    saved: state.saved,
    sourdough: { ...state.sourdough, pending: {} },
    general: { ...state.general, pending: {} },
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // A full private-mode quota should not block the calculator.
  }
}

function commit(next: AppState) {
  state = next;
  emit();
  persist();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState(): AppState {
  return state;
}

export function getServerState(): AppState {
  return serverState;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function parseFlour(value: unknown): Flour | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string") return null;
  const grams = num(value.grams);
  if (grams === null) return null;
  return { id: value.id, name: value.name, grams };
}

function parseSourdough(value: unknown): SourdoughRecipe | null {
  if (!isRecord(value) || value.kind !== "sourdough" || typeof value.id !== "string") return null;
  if (typeof value.name !== "string") return null;
  const water = num(value.water);
  const salt = num(value.salt);
  const starter = num(value.starter);
  const starterHydration = num(value.starterHydration);
  const baseLoaves = num(value.baseLoaves);
  if (
    water === null ||
    salt === null ||
    starter === null ||
    starterHydration === null ||
    baseLoaves === null ||
    !Array.isArray(value.flours)
  ) {
    return null;
  }
  const flours: Flour[] = [];
  for (const flour of value.flours) {
    const parsed = parseFlour(flour);
    if (!parsed) return null;
    flours.push(parsed);
  }
  let flourOptions: SourdoughRecipe["flourOptions"];
  if (Array.isArray(value.flourOptions)) {
    flourOptions = [];
    for (const option of value.flourOptions) {
      if (!isRecord(option) || (option.id !== "A" && option.id !== "B" && option.id !== "C")) return null;
      if (typeof option.subtitle !== "string" || !Array.isArray(option.flours)) return null;
      const optionFlours: Flour[] = [];
      for (const flour of option.flours) {
        const parsed = parseFlour(flour);
        if (!parsed) return null;
        optionFlours.push(parsed);
      }
      flourOptions.push({ id: option.id, subtitle: option.subtitle, flours: optionFlours });
    }
  }
  return {
    id: value.id,
    kind: "sourdough",
    name: value.name,
    builtin: false,
    water,
    salt,
    starter,
    starterHydration,
    baseLoaves,
    flours,
    flourOptions,
    updatedAt: num(value.updatedAt),
  };
}

function parseGeneral(value: unknown): GeneralRecipe | null {
  if (!isRecord(value) || value.kind !== "general" || typeof value.id !== "string") return null;
  if (typeof value.name !== "string" || typeof value.yieldLabel !== "string") return null;
  const baseYield = num(value.baseYield);
  if (baseYield === null || !Array.isArray(value.ingredients)) return null;
  const ingredients: GeneralIngredient[] = [];
  for (const item of value.ingredients) {
    if (!isRecord(item) || typeof item.id !== "string" || typeof item.name !== "string") return null;
    const grams = num(item.grams);
    if (grams === null || typeof item.isFlour !== "boolean") return null;
    ingredients.push({ id: item.id, name: item.name, grams, isFlour: item.isFlour });
  }
  return {
    id: value.id,
    kind: "general",
    name: value.name,
    builtin: false,
    baseYield,
    yieldLabel: value.yieldLabel,
    ingredients,
    updatedAt: num(value.updatedAt),
  };
}

function parseSettings(value: unknown): Settings {
  const settings = { ...DEFAULT_SETTINGS };
  if (!isRecord(value)) return settings;
  if (value.unit === "g" || value.unit === "oz") settings.unit = value.unit;
  if (value.rounding === "whole" || value.rounding === "tenth") settings.rounding = value.rounding;
  if (typeof value.includeStarterDefault === "boolean") {
    settings.includeStarterDefault = value.includeStarterDefault;
  }
  if (value.theme === "system" || value.theme === "light" || value.theme === "dark") {
    settings.theme = value.theme;
  }
  return settings;
}

function parseSessionSourdough(value: unknown, settings: Settings): SourdoughSession | null {
  if (!isRecord(value) || typeof value.recipeId !== "string" || typeof value.name !== "string") return null;
  const water = num(value.water);
  const salt = num(value.salt);
  const starter = num(value.starter);
  const starterHydration = num(value.starterHydration);
  const baseLoaves = num(value.baseLoaves);
  const loaves = num(value.loaves);
  const targetDough = num(value.targetDough);
  if (
    water === null ||
    salt === null ||
    starter === null ||
    starterHydration === null ||
    baseLoaves === null ||
    loaves === null ||
    targetDough === null ||
    !Array.isArray(value.flours)
  ) {
    return null;
  }
  const flours: Flour[] = [];
  for (const flour of value.flours) {
    const parsed = parseFlour(flour);
    if (!parsed) return null;
    flours.push(parsed);
  }
  const recipe = parseSourdough({ ...value, id: value.recipeId, kind: "sourdough", flours });
  if (!recipe) return null;
  const session = sessionFromSourdough(
    {
      ...recipe,
      builtin: value.builtin === true || value.recipeId === SOURDOUGH_OG_ID,
    },
    settings,
    loaves,
  );
  session.targetDough = targetDough;
  session.scaleLock = value.scaleLock === "dough" ? "dough" : "loaves";
  session.includeStarter =
    typeof value.includeStarter === "boolean" ? value.includeStarter : settings.includeStarterDefault;
  session.flourOption =
    value.flourOption === "A" || value.flourOption === "B" || value.flourOption === "C"
      ? value.flourOption
      : "custom";
  session.changed = Array.isArray(value.changed)
    ? value.changed.filter((item): item is string => typeof item === "string")
    : [];
  return session;
}

function parseSessionGeneral(value: unknown): GeneralSession | null {
  if (!isRecord(value) || typeof value.recipeId !== "string") return null;
  const recipe = parseGeneral({ ...value, id: value.recipeId, kind: "general" });
  if (!recipe) return null;
  const session = sessionFromGeneral({
    ...recipe,
    builtin: value.builtin === true || value.recipeId === PIZZA_DOUGH_ID,
  });
  const targetYield = num(value.targetYield);
  const targetWeight = num(value.targetWeight);
  const limitingAmount = num(value.limitingAmount);
  if (targetYield !== null) session.targetYield = targetYield;
  if (targetWeight !== null) session.targetWeight = targetWeight;
  if (limitingAmount !== null) session.limitingAmount = limitingAmount;
  if (typeof value.limitingId === "string") session.limitingId = value.limitingId;
  const ballSize = num(value.ballSize);
  if (ballSize !== null && ballSize > 0) session.ballSize = ballSize;
  if (value.scaleMode === "yield" || value.scaleMode === "weight" || value.scaleMode === "limiting") {
    session.scaleMode = value.scaleMode;
  }
  return session;
}

export function applyTheme(theme: ThemeChoice) {
  if (typeof document === "undefined") return;
  const dark =
    theme === "dark" ||
    (theme !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function hydrate() {
  if (hydrateStarted || typeof window === "undefined") return;
  hydrateStarted = true;
  let next = createInitial();
  const corrupt: { name: string }[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as unknown;
      if (isRecord(data)) {
        next.settings = parseSettings(data.settings);
        if (Array.isArray(data.saved)) {
          const saved: Recipe[] = [];
          for (const item of data.saved) {
            const recipe = isRecord(item) && item.kind === "general" ? parseGeneral(item) : parseSourdough(item);
            if (recipe) saved.push(recipe);
            else {
              const name = isRecord(item) && typeof item.name === "string" ? item.name : "a saved recipe";
              corrupt.push({ name });
            }
          }
          next.saved = saved;
        }
        const sourdough = parseSessionSourdough(data.sourdough, next.settings);
        const general = parseSessionGeneral(data.general);
        if (sourdough) next.sourdough = sourdough;
        if (general && general.recipeId !== "example-cookies") next.general = general;
      }
    }
  } catch {
    corrupt.push({ name: "saved recipes" });
  }
  next = { ...next, corrupt, ready: false };
  window.setTimeout(() => {
    state = { ...next, ready: true };
    hydrated = true;
    applyTheme(state.settings.theme);
    emit();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", () => {
      if (state.settings.theme === "system") applyTheme("system");
    });
  }, 400);
}

function patchSourdough(recipe: SourdoughSession) {
  commit({ ...state, sourdough: recipe });
}

function patchGeneral(recipe: GeneralSession) {
  commit({ ...state, general: recipe });
}

function withPending(pending: Record<string, PendingField>, key: string, field: PendingField | null) {
  const next = { ...pending };
  if (field) next[key] = field;
  else delete next[key];
  return next;
}

function baseDough(session: SourdoughSession): number {
  return buildBatch(session.water, session.salt, session.starter, session.flours, session.starterHydration)
    .totalDough;
}

function syncScale(session: SourdoughSession): SourdoughSession {
  const dough = baseDough(session);
  if (session.scaleLock === "dough" && dough > 0) {
    return {
      ...session,
      loaves: session.baseLoaves * (session.targetDough / dough),
    };
  }
  const factor = session.baseLoaves > 0 ? session.loaves / session.baseLoaves : 1;
  return { ...session, scaleLock: "loaves", targetDough: dough * factor };
}

function matchOption(session: SourdoughSession): SourdoughSession["flourOption"] {
  const found = session.flourOptions?.find((option) => floursMatch(option.flours, session.flours));
  return found?.id ?? "custom";
}

function dropChanged(session: SourdoughSession, key: string): SourdoughSession {
  return { ...session, changed: session.changed.filter((item) => item !== key) };
}

function weightError(label: string, value: number): string | null {
  if (value < 0) return `${label} can't be negative.`;
  return null;
}

function setWeight(session: SourdoughSession, key: "water" | "salt" | "starter", label: string, text: string) {
  const parsed = parseDecimal(text);
  if (!parsed.ok) {
    return { ...session, pending: withPending(session.pending, key, { text, error: parsed.error }) };
  }
  const grams = displayNumberToGrams(parsed.value, state.settings);
  const error = weightError(label, grams);
  if (error) return { ...session, pending: withPending(session.pending, key, { text, error }) };
  const next = dropChanged(
    { ...session, [key]: grams, pending: withPending(session.pending, key, null) },
    key,
  );
  return syncScale(next);
}

function toast(message: string, tone: ToastState["tone"] = "success", undoSaved?: Recipe[]) {
  return { id: ++toastSeq, tone, message, undoSaved };
}

function builtinSourdough(): SourdoughRecipe {
  return sourdoughOg();
}

function findSaved(id: string): Recipe | undefined {
  return state.saved.find((recipe) => recipe.id === id);
}

export const baker = {
  hydrate,
  dismissToast() {
    commit({ ...state, toast: null });
  },
  undoToast() {
    const undo = state.toast?.undoSaved;
    if (!undo) {
      commit({ ...state, toast: null });
      return;
    }
    commit({ ...state, saved: undo, toast: null });
  },
  dismissCorrupt() {
    commit({ ...state, corrupt: [] });
  },
  setUnit(unit: Unit) {
    commit({ ...state, settings: { ...state.settings, unit } });
  },
  setRounding(rounding: Rounding) {
    commit({ ...state, settings: { ...state.settings, rounding } });
  },
  setTheme(theme: ThemeChoice) {
    applyTheme(theme);
    commit({ ...state, settings: { ...state.settings, theme } });
  },
  setIncludeStarterDefault(includeStarterDefault: boolean) {
    commit({
      ...state,
      settings: { ...state.settings, includeStarterDefault },
      sourdough: { ...state.sourdough, includeStarter: includeStarterDefault },
    });
  },
  setIncludeStarter(includeStarter: boolean) {
    patchSourdough({ ...state.sourdough, includeStarter });
  },
  setSourdoughName(name: string) {
    patchSourdough({ ...state.sourdough, name });
  },
  setWater(text: string) {
    patchSourdough(setWeight(state.sourdough, "water", "Water", text));
  },
  setSalt(text: string) {
    patchSourdough(setWeight(state.sourdough, "salt", "Salt", text));
  },
  setStarter(text: string) {
    patchSourdough(setWeight(state.sourdough, "starter", "Starter", text));
  },
  setStarterHydration(text: string) {
    const parsed = parseDecimal(text);
    const session = state.sourdough;
    if (!parsed.ok) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "starterHydration", { text, error: parsed.error }),
      });
      return;
    }
    if (parsed.value < 0) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "starterHydration", {
          text,
          error: "Starter hydration can't be negative.",
        }),
      });
      return;
    }
    patchSourdough(
      syncScale(
        dropChanged(
          {
            ...session,
            starterHydration: parsed.value,
            pending: withPending(session.pending, "starterHydration", null),
          },
          "starter",
        ),
      ),
    );
  },
  setBaseLoaves(text: string) {
    const session = state.sourdough;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "baseLoaves", { text, error: parsed.error }),
      });
      return;
    }
    if (parsed.value <= 0) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "baseLoaves", {
          text,
          error: "Base loaves must be above 0.",
        }),
      });
      return;
    }
    patchSourdough(
      syncScale({
        ...session,
        baseLoaves: parsed.value,
        loaves: parsed.value,
        scaleLock: "loaves",
        pending: withPending(session.pending, "baseLoaves", null),
      }),
    );
  },
  setLoaves(text: string) {
    const session = state.sourdough;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "loaves", { text, error: parsed.error }),
      });
      return;
    }
    if (parsed.value <= 0) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "loaves", { text, error: "Loaves must be above 0." }),
      });
      return;
    }
    const dough = baseDough(session);
    const factor = session.baseLoaves > 0 ? parsed.value / session.baseLoaves : 1;
    patchSourdough({
      ...session,
      loaves: parsed.value,
      scaleLock: "loaves",
      targetDough: dough * factor,
      pending: withPending(withPending(session.pending, "loaves", null), "target", null),
    });
  },
  stepLoaves(delta: number) {
    const session = state.sourdough;
    const next = session.loaves + delta;
    if (next <= 0) return;
    baker.setLoaves(String(Math.round(next * 1000) / 1000));
  },
  setTargetDough(text: string) {
    const session = state.sourdough;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "target", { text, error: parsed.error }),
      });
      return;
    }
    const grams = displayNumberToGrams(parsed.value, state.settings);
    if (grams <= 0) {
      const unit = state.settings.unit;
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "target", {
          text,
          error: `Target dough must be above 0 ${unit}.`,
        }),
      });
      return;
    }
    const dough = baseDough(session);
    if (!(dough > 0)) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, "target", {
          text,
          error: "Add ingredients before setting a target weight.",
        }),
      });
      return;
    }
    patchSourdough({
      ...session,
      scaleLock: "dough",
      targetDough: grams,
      loaves: session.baseLoaves * (grams / dough),
      pending: withPending(withPending(session.pending, "target", null), "loaves", null),
    });
  },
  selectFlourOption(id: FlourOptionId) {
    const session = state.sourdough;
    const option = session.flourOptions?.find((item) => item.id === id);
    if (!option) return;
    const pending = { ...session.pending };
    for (const key of Object.keys(pending)) {
      if (key.startsWith("flour:") || key.startsWith("share:")) delete pending[key];
    }
    patchSourdough(
      syncScale({
        ...session,
        flours: cloneFlours(option.flours),
        flourOption: id,
        changed: [],
        pending,
      }),
    );
  },
  setFlourGrams(id: string, text: string) {
    const session = state.sourdough;
    const key = `flour:${id}`;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchSourdough({ ...session, pending: withPending(session.pending, key, { text, error: parsed.error }) });
      return;
    }
    const grams = displayNumberToGrams(parsed.value, state.settings);
    if (grams < 0) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, key, { text, error: "Flour can't be negative." }),
      });
      return;
    }
    const flours = session.flours.map((flour) => (flour.id === id ? { ...flour, grams } : flour));
    const next = dropChanged(
      {
        ...session,
        flours,
        pending: withPending(session.pending, key, null),
      },
      key,
    );
    patchSourdough(syncScale({ ...next, flourOption: matchOption(next) }));
  },
  setFlourName(id: string, name: string) {
    const session = state.sourdough;
    const flours = session.flours.map((flour) => (flour.id === id ? { ...flour, name } : flour));
    const next = { ...session, flours };
    patchSourdough({ ...next, flourOption: matchOption(next) });
  },
  setFlourShare(id: string, text: string) {
    const session = state.sourdough;
    const key = `share:${id}`;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchSourdough({ ...session, pending: withPending(session.pending, key, { text, error: parsed.error }) });
      return;
    }
    if (parsed.value < 0 || parsed.value > 100) {
      patchSourdough({
        ...session,
        pending: withPending(session.pending, key, { text, error: "Share must be between 0 and 100." }),
      });
      return;
    }
    const flours = floursFromShare(session.flours, id, parsed.value);
    const pending = { ...session.pending };
    delete pending[key];
    for (const flour of session.flours) delete pending[`flour:${flour.id}`];
    const next = { ...session, flours, pending, changed: [] };
    patchSourdough(syncScale({ ...next, flourOption: matchOption(next) }));
  },
  addFlour() {
    const session = state.sourdough;
    const flours = [...session.flours, { id: createId(), name: "New flour", grams: 0 }];
    const next = { ...session, flours };
    patchSourdough(syncScale({ ...next, flourOption: matchOption(next) }));
  },
  removeFlour(id: string) {
    const session = state.sourdough;
    const flours = session.flours.filter((flour) => flour.id !== id);
    const pending = { ...session.pending };
    delete pending[`flour:${id}`];
    delete pending[`share:${id}`];
    const next = { ...session, flours, pending };
    patchSourdough(syncScale({ ...next, flourOption: matchOption(next) }));
  },
  replaceFlours(flours: Flour[]) {
    const session = state.sourdough;
    const pending = { ...session.pending };
    for (const key of Object.keys(pending)) {
      if (key.startsWith("flour:") || key.startsWith("share:")) delete pending[key];
    }
    const next = { ...session, flours: cloneFlours(flours), pending, changed: [] };
    patchSourdough(syncScale({ ...next, flourOption: matchOption(next) }));
  },
  applyRatioBatch(next: { water: number; salt: number; starter: number; flours: Flour[] }, hold: "dough" | "loaves") {
    const session = state.sourdough;
    const before = viewSourdough(
      {
        water: session.water,
        salt: session.salt,
        starter: session.starter,
        starterHydrationPct: session.starterHydration,
        flours: session.flours,
        baseLoaves: session.baseLoaves,
        loaves: session.loaves,
      },
      session.includeStarter,
    );
    const factor = session.baseLoaves > 0 ? session.loaves / session.baseLoaves : 1;
    const safeFactor = Math.abs(factor) < 1e-9 ? 1 : factor;
    const baseFlours = next.flours.map((flour) => ({ ...flour, grams: flour.grams / safeFactor }));
    let updated: SourdoughSession = {
      ...session,
      water: next.water / safeFactor,
      salt: next.salt / safeFactor,
      starter: next.starter / safeFactor,
      flours: baseFlours,
      pending: {},
      changed: [],
    };
    updated = { ...updated, flourOption: matchOption(updated) };
    const afterDough = baseDough(updated);
    if (hold === "dough" && before.ok && afterDough > 0) {
      updated = {
        ...updated,
        scaleLock: "dough",
        targetDough: before.scaled.totalDough,
        loaves: updated.baseLoaves * (before.scaled.totalDough / afterDough),
      };
    } else {
      updated = syncScale({ ...updated, scaleLock: "loaves" });
    }
    const after = viewSourdough(
      {
        water: updated.water,
        salt: updated.salt,
        starter: updated.starter,
        starterHydrationPct: updated.starterHydration,
        flours: updated.flours,
        baseLoaves: updated.baseLoaves,
        loaves: updated.loaves,
      },
      updated.includeStarter,
    );
    if (before.ok && after.ok) {
      const changed: string[] = [];
      const keys = new Set([...before.lines.map((line) => line.key), ...after.lines.map((line) => line.key)]);
      for (const key of keys) {
        const left = before.lines.find((line) => line.key === key)?.grams ?? 0;
        const right = after.lines.find((line) => line.key === key)?.grams ?? 0;
        if (amountsDiffer(left, right, state.settings)) changed.push(key);
      }
      updated = { ...updated, changed };
    }
    patchSourdough(updated);
  },
  resetSourdough() {
    const session = state.sourdough;
    if (session.recipeId === SOURDOUGH_OG_ID) {
      patchSourdough(sessionFromSourdough(builtinSourdough(), state.settings));
      return;
    }
    const saved = findSaved(session.recipeId);
    if (saved && saved.kind === "sourdough") {
      patchSourdough(sessionFromSourdough(saved, state.settings, saved.baseLoaves));
      return;
    }
    patchSourdough({ ...emptySourdough(state.settings), recipeId: session.recipeId, name: session.name });
  },
  loadSourdough(id: string) {
    if (id === SOURDOUGH_OG_ID) {
      patchSourdough(sessionFromSourdough(builtinSourdough(), state.settings));
      return;
    }
    const saved = findSaved(id);
    if (saved && saved.kind === "sourdough") {
      patchSourdough(sessionFromSourdough(saved, state.settings));
    }
  },
  newSourdough() {
    patchSourdough(emptySourdough(state.settings));
  },
  saveSourdough(name?: string): { needsName: boolean } {
    const session = state.sourdough;
    if (Object.keys(session.pending).length > 0) {
      commit({
        ...state,
        toast: toast("Fix the highlighted fields before saving.", "error"),
      });
      return { needsName: false };
    }
    if (session.builtin || name) {
      if (!name?.trim()) return { needsName: true };
      const recipe = sourdoughFromSession(session, createId(), name.trim());
      commit({
        ...state,
        saved: [recipe, ...state.saved],
        sourdough: { ...session, recipeId: recipe.id, name: recipe.name, builtin: false },
        toast: toast(`Saved "${recipe.name}"`, "success", state.saved),
      });
      return { needsName: false };
    }
    const recipe = sourdoughFromSession(session, session.recipeId, session.name.trim() || "Untitled sourdough");
    const exists = state.saved.some((item) => item.id === recipe.id);
    const saved = exists
      ? state.saved.map((item) => (item.id === recipe.id ? recipe : item))
      : [recipe, ...state.saved];
    commit({
      ...state,
      saved,
      sourdough: { ...session, name: recipe.name, builtin: false },
      toast: toast(`Saved "${recipe.name}"`, "success", state.saved),
    });
    return { needsName: false };
  },
  setGeneralName(name: string) {
    patchGeneral({ ...state.general, name });
  },
  setYieldLabel(yieldLabel: string) {
    patchGeneral({ ...state.general, yieldLabel });
  },
  setBaseYield(text: string) {
    updateGeneralNumber("baseYield", text, "Base yield must be above 0.", (value) => value <= 0);
  },
  setTargetYield(text: string) {
    updateGeneralNumber("targetYield", text, "Yield must be above 0.", (value) => value <= 0, () => ({
      scaleMode: "yield" as const,
    }));
  },
  setTargetWeight(text: string) {
    const session = state.general;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchGeneral({ ...session, pending: withPending(session.pending, "targetWeight", { text, error: parsed.error }) });
      return;
    }
    const grams = displayNumberToGrams(parsed.value, state.settings);
    if (grams <= 0) {
      patchGeneral({
        ...session,
        pending: withPending(session.pending, "targetWeight", {
          text,
          error: "Target weight must be above 0.",
        }),
      });
      return;
    }
    patchGeneral({
      ...session,
      targetWeight: grams,
      scaleMode: "weight",
      ballSize: undefined,
      pending: withPending(session.pending, "targetWeight", null),
    });
  },
  setLimitingAmount(text: string) {
    const session = state.general;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchGeneral({
        ...session,
        pending: withPending(session.pending, "limitingAmount", { text, error: parsed.error }),
      });
      return;
    }
    const grams = displayNumberToGrams(parsed.value, state.settings);
    if (grams <= 0) {
      patchGeneral({
        ...session,
        pending: withPending(session.pending, "limitingAmount", {
          text,
          error: "Amount must be above 0.",
        }),
      });
      return;
    }
    patchGeneral({
      ...session,
      limitingAmount: grams,
      scaleMode: "limiting",
      ballSize: undefined,
      pending: withPending(session.pending, "limitingAmount", null),
    });
  },
  setScaleMode(scaleMode: GeneralSession["scaleMode"]) {
    patchGeneral({ ...state.general, scaleMode, ballSize: undefined });
  },
  setLimitingId(limitingId: string) {
    const ingredient = state.general.ingredients.find((item) => item.id === limitingId);
    patchGeneral({
      ...state.general,
      limitingId,
      scaleMode: "limiting",
      ballSize: undefined,
      limitingAmount: ingredient?.grams ?? state.general.limitingAmount,
      pending: withPending(state.general.pending, "limitingAmount", null),
    });
  },
  setIngredientGrams(id: string, text: string) {
    const session = state.general;
    const key = `ing:${id}`;
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      patchGeneral({ ...session, pending: withPending(session.pending, key, { text, error: parsed.error }) });
      return;
    }
    const grams = displayNumberToGrams(parsed.value, state.settings);
    if (grams < 0) {
      patchGeneral({
        ...session,
        pending: withPending(session.pending, key, { text, error: "Amount can't be negative." }),
      });
      return;
    }
    patchGeneral({
      ...session,
      ingredients: session.ingredients.map((item) => (item.id === id ? { ...item, grams } : item)),
      pending: withPending(withPending(session.pending, key, null), "pct:" + id, null),
    });
  },
  setIngredientName(id: string, name: string) {
    const session = state.general;
    patchGeneral({
      ...session,
      ingredients: session.ingredients.map((item) => (item.id === id ? { ...item, name } : item)),
    });
  },
  toggleFlour(id: string) {
    const session = state.general;
    patchGeneral({
      ...session,
      ingredients: session.ingredients.map((item) =>
        item.id === id ? { ...item, isFlour: !item.isFlour } : item,
      ),
    });
  },
  addIngredient() {
    const session = state.general;
    const id = createId();
    const ingredients = [...session.ingredients, { id, name: "Ingredient", grams: 0, isFlour: false }];
    patchGeneral({
      ...session,
      ingredients,
      limitingId: session.limitingId || id,
    });
  },
  removeIngredient(id: string) {
    const session = state.general;
    const ingredients = session.ingredients.filter((item) => item.id !== id);
    const pending = { ...session.pending };
    delete pending[`ing:${id}`];
    const limitingId = session.limitingId === id ? ingredients[0]?.id ?? "" : session.limitingId;
    patchGeneral({ ...session, ingredients, pending, limitingId });
  },
  loadPizza(batch?: PizzaBatch) {
    const session = pizzaSession(batch);
    if (batch && batch.ballWeight !== DEFAULT_PIZZA_BATCH.ballWeight) {
      patchGeneral({ ...session, scaleMode: "yield", ballSize: batch.ballWeight });
    } else {
      patchGeneral(session);
    }
  },
  setPizzaSize(size: number) {
    if (!Number.isFinite(size) || size <= 0) return;
    const session = state.general;
    const count = currentGeneralCount(session);
    const pending = clearScalePending(session.pending);
    patchGeneral({
      ...session,
      scaleMode: "yield",
      targetYield: count,
      ballSize: size === DEFAULT_PIZZA_BATCH.ballWeight ? undefined : size,
      pending,
    });
  },
  setGeneralPortions(text: string) {
    const session = state.general;
    const parsed = parseDecimal(text);
    if (!parsed.ok || parsed.value <= 0) {
      patchGeneral({
        ...session,
        pending: withPending(session.pending, "targetYield", {
          text,
          error: parsed.ok ? "Yield must be above 0." : parsed.error,
        }),
      });
      return;
    }
    const count = currentGeneralCount(session);
    const pending = clearScalePending(session.pending);
    const pizza = isPizzaRecipeSession(session);
    if (pizza && session.scaleMode !== "yield") {
      const current = calculateGeneral(session);
      if (current.ok && count > 0) {
        patchGeneral({
          ...session,
          scaleMode: "weight",
          targetYield: parsed.value,
          targetWeight: current.total / count * parsed.value,
          ballSize: undefined,
          pending,
        });
        return;
      }
    }
    patchGeneral({
      ...session,
      scaleMode: "yield",
      targetYield: parsed.value,
      ballSize: session.scaleMode === "yield" ? session.ballSize : undefined,
      pending,
    });
  },
  stepGeneralPortions(delta: number) {
    const session = state.general;
    const count = currentGeneralCount(session);
    let next: number;
    if (delta > 0) next = Math.floor(count + 1e-8) + 1;
    else next = Math.ceil(count - 1e-8) - 1;
    if (next <= 0) return;
    baker.setGeneralPortions(String(next));
  },
  startLimitingScale() {
    const session = state.general;
    const ingredient = session.ingredients.find((item) => item.id === session.limitingId) ?? session.ingredients[0];
    if (!ingredient) return;
    const current = calculateGeneral(session);
    patchGeneral({
      ...session,
      scaleMode: "limiting",
      ballSize: undefined,
      limitingId: ingredient.id,
      limitingAmount: ingredient.grams * (current.ok ? current.factor : 1),
      pending: clearScalePending(session.pending),
    });
  },
  resetGeneralIngredients() {
    const session = state.general;
    const original = session.recipeId === PIZZA_DOUGH_ID ? pizzaDough() : findSaved(session.recipeId);
    if (!original || original.kind !== "general") {
      baker.resetGeneral();
      return;
    }
    const pending = { ...session.pending };
    for (const key of Object.keys(pending)) {
      if (key.startsWith("ing:") || key.startsWith("pct:")) delete pending[key];
    }
    const ingredients = original.ingredients.map((item) => ({ ...item }));
    patchGeneral({
      ...session,
      ingredients,
      pending,
      limitingId: ingredients.some((item) => item.id === session.limitingId) ? session.limitingId : ingredients[0]?.id ?? "",
    });
  },
  setGeneralPercent(id: string, text: string) {
    const session = state.general;
    const key = `pct:${id}`;
    const parsed = parseDecimal(text);
    const flour = session.ingredients.filter((item) => item.isFlour).reduce((sum, item) => sum + item.grams, 0);
    const error = !parsed.ok ? parsed.error : parsed.value < 0 ? "Percentage can't be negative." : flour <= 0 ? "Add flour before adjusting percentages." : null;
    if (error || !parsed.ok) {
      patchGeneral({ ...session, pending: withPending(session.pending, key, { text, error: error ?? "Enter a percentage." }) });
      return;
    }
    const pending = withPending(withPending(session.pending, key, null), `ing:${id}`, null);
    patchGeneral({
      ...session,
      ingredients: session.ingredients.map((item) => item.id === id ? { ...item, grams: flour * parsed.value / 100 } : item),
      pending,
    });
  },
  loadGeneral(id: string) {
    if (id === PIZZA_DOUGH_ID) {
      patchGeneral(pizzaSession());
      return;
    }
    const saved = findSaved(id);
    if (saved && saved.kind === "general") patchGeneral(sessionFromGeneral(saved));
  },
  resetGeneral() {
    const session = state.general;
    if (session.recipeId === PIZZA_DOUGH_ID) {
      patchGeneral(pizzaSession());
      return;
    }
    const saved = findSaved(session.recipeId);
    if (saved && saved.kind === "general") {
      patchGeneral(sessionFromGeneral(saved));
      return;
    }
    patchGeneral({ ...emptyGeneral(), recipeId: session.recipeId, name: session.name });
  },
  saveGeneral(name?: string): { needsName: boolean } {
    const session = state.general;
    if (Object.keys(session.pending).length > 0) {
      commit({ ...state, toast: toast("Fix the highlighted fields before saving.", "error") });
      return { needsName: false };
    }
    if (session.builtin || name) {
      if (!name?.trim()) return { needsName: true };
      const recipe = generalFromSession(session, createId(), name.trim());
      commit({
        ...state,
        saved: [recipe, ...state.saved],
        general: { ...session, recipeId: recipe.id, name: recipe.name, builtin: false },
        toast: toast(`Saved "${recipe.name}"`, "success", state.saved),
      });
      return { needsName: false };
    }
    const recipe = generalFromSession(session, session.recipeId, session.name.trim() || "Untitled recipe");
    const exists = state.saved.some((item) => item.id === recipe.id);
    const saved = exists
      ? state.saved.map((item) => (item.id === recipe.id ? recipe : item))
      : [recipe, ...state.saved];
    commit({
      ...state,
      saved,
      general: { ...session, name: recipe.name, builtin: false },
      toast: toast(`Saved "${recipe.name}"`, "success", state.saved),
    });
    return { needsName: false };
  },
  renameRecipe(id: string, name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const current = findSaved(id);
    if (!current || current.builtin) return;
    const saved = state.saved.map((recipe) =>
      recipe.id === id ? { ...recipe, name: trimmed, updatedAt: Date.now() } : recipe,
    );
    let sourdough = state.sourdough;
    let general = state.general;
    if (sourdough.recipeId === id) sourdough = { ...sourdough, name: trimmed };
    if (general.recipeId === id) general = { ...general, name: trimmed };
    commit({
      ...state,
      saved,
      sourdough,
      general,
      toast: toast(`Renamed to "${trimmed}"`, "success", state.saved),
    });
  },
  duplicateRecipe(id: string) {
    const source =
      id === SOURDOUGH_OG_ID
        ? builtinSourdough()
        : id === PIZZA_DOUGH_ID
            ? pizzaDough()
            : findSaved(id);
    if (!source) return;
    const copy: Recipe =
      source.kind === "sourdough"
        ? { ...sourdoughFromSession(sessionFromSourdough(source, state.settings), createId(), `${source.name} copy`) }
        : { ...generalFromSession(sessionFromGeneral(source), createId(), `${source.name} copy`) };
    commit({
      ...state,
      saved: [copy, ...state.saved],
      toast: toast(`Duplicated "${source.name}"`, "success", state.saved),
    });
  },
  deleteRecipe(id: string) {
    const recipe = findSaved(id);
    if (!recipe || recipe.builtin) return;
    const saved = state.saved.filter((item) => item.id !== id);
    let sourdough = state.sourdough;
    let general = state.general;
    if (sourdough.recipeId === id) sourdough = sessionFromSourdough(builtinSourdough(), state.settings);
    if (general.recipeId === id) general = pizzaSession();
    commit({
      ...state,
      saved,
      sourdough,
      general,
      toast: toast(`Deleted "${recipe.name}"`, "success", state.saved),
    });
  },
  replaceSourdoughSession(session: SourdoughSession) {
    patchSourdough(session);
  },
  captureEditBaseline() {
    if (editActive) return;
    editBaseline = structuredClone(state.sourdough);
    editCommitted = false;
    editActive = true;
  },
  commitEdit() {
    editCommitted = true;
  },
  restoreEditBaseline() {
    if (!editBaseline) return;
    editCommitted = true;
    patchSourdough(structuredClone(editBaseline));
  },
  abandonEditIfNeeded() {
    if (!editCommitted && editBaseline) {
      const snapshot = structuredClone(editBaseline);
      editBaseline = null;
      editActive = false;
      editCommitted = false;
      patchSourdough(snapshot);
      return;
    }
    editBaseline = null;
    editActive = false;
    editCommitted = false;
  },
};

function clearScalePending(pending: Record<string, PendingField>) {
  const next = { ...pending };
  delete next.targetYield;
  delete next.targetWeight;
  delete next.limitingAmount;
  return next;
}

function calculateGeneral(session: GeneralSession) {
  return viewGeneral({
    ingredients: session.ingredients,
    baseYield: session.baseYield,
    mode: session.scaleMode,
    targetYield: session.targetYield,
    targetWeight: session.targetWeight,
    limitingId: session.limitingId,
    limitingAmount: session.limitingAmount,
    ballSize: session.ballSize,
  });
}

function currentGeneralCount(session: GeneralSession) {
  const pizza = isPizzaRecipeSession(session);
  const current = calculateGeneral(session);
  if (current.ok) return generalPortionCount(session, current.factor, pizza);
  return session.targetYield > 0 ? session.targetYield : session.baseYield;
}

let editBaseline: SourdoughSession | null = null;
let editCommitted = false;
let editActive = false;

function updateGeneralNumber(
  key: "baseYield" | "targetYield",
  text: string,
  message: string,
  invalid: (value: number) => boolean,
  extra?: () => Partial<GeneralSession>,
) {
  const session = state.general;
  const parsed = parseDecimal(text);
  if (!parsed.ok) {
    patchGeneral({ ...session, pending: withPending(session.pending, key, { text, error: parsed.error }) });
    return;
  }
  if (invalid(parsed.value)) {
    patchGeneral({ ...session, pending: withPending(session.pending, key, { text, error: message }) });
    return;
  }
  patchGeneral({
    ...session,
    ...extra?.(),
    [key]: parsed.value,
    pending: withPending(session.pending, key, null),
  });
}

function sourdoughFromSession(session: SourdoughSession, id: string, name: string): SourdoughRecipe {
  return {
    id,
    kind: "sourdough",
    name,
    builtin: false,
    water: session.water,
    salt: session.salt,
    starter: session.starter,
    starterHydration: session.starterHydration,
    baseLoaves: session.baseLoaves,
    flours: cloneFlours(session.flours),
    flourOptions: session.flourOptions?.map((option) => ({
      ...option,
      flours: cloneFlours(option.flours),
    })),
    updatedAt: Date.now(),
  };
}

function generalFromSession(session: GeneralSession, id: string, name: string): GeneralRecipe {
  return {
    id,
    kind: "general",
    name,
    builtin: false,
    baseYield: session.baseYield,
    yieldLabel: session.yieldLabel,
    ingredients: session.ingredients.map((item) => ({ ...item })),
    updatedAt: Date.now(),
  };
}

export function sourdoughLibrary(app: AppState): SourdoughRecipe[] {
  return [sourdoughOg(), ...app.saved.filter((recipe): recipe is SourdoughRecipe => recipe.kind === "sourdough")];
}

export function generalLibrary(app: AppState): GeneralRecipe[] {
  return [pizzaDough(), ...app.saved.filter((recipe): recipe is GeneralRecipe => recipe.kind === "general")];
}
