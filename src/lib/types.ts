export type Unit = "g" | "oz";
export type Rounding = "whole" | "tenth";
export type ThemeChoice = "system" | "light" | "dark";

export type Settings = {
  unit: Unit;
  rounding: Rounding;
  includeStarterDefault: boolean;
  theme: ThemeChoice;
};

export type Flour = {
  id: string;
  name: string;
  grams: number;
};

export type FlourOptionId = "A" | "B" | "C";

export type FlourOption = {
  id: FlourOptionId;
  subtitle: string;
  flours: Flour[];
};

export type SourdoughRecipe = {
  id: string;
  kind: "sourdough";
  name: string;
  builtin?: boolean;
  water: number;
  salt: number;
  starter: number;
  starterHydration: number;
  baseLoaves: number;
  flours: Flour[];
  flourOptions?: FlourOption[];
  updatedAt: number | null;
};

export type GeneralIngredient = {
  id: string;
  name: string;
  grams: number;
  isFlour: boolean;
};

export type GeneralRecipe = {
  id: string;
  kind: "general";
  name: string;
  builtin?: boolean;
  baseYield: number;
  yieldLabel: string;
  ingredients: GeneralIngredient[];
  updatedAt: number | null;
};

export type Recipe = SourdoughRecipe | GeneralRecipe;

export type PendingField = {
  text: string;
  error: string;
};

export type ScaleLock = "loaves" | "dough";

export type SourdoughSession = {
  recipeId: string;
  name: string;
  builtin: boolean;
  water: number;
  salt: number;
  starter: number;
  starterHydration: number;
  baseLoaves: number;
  flours: Flour[];
  flourOptions?: FlourOption[];
  flourOption: FlourOptionId | "custom";
  loaves: number;
  scaleLock: ScaleLock;
  /** Target dough in grams. Kept in sync with loaves when scaleLock is "loaves". */
  targetDough: number;
  includeStarter: boolean;
  changed: string[];
  pending: Record<string, PendingField>;
};

export type GeneralScaleMode = "yield" | "weight" | "limiting";

export type GeneralSession = {
  recipeId: string;
  name: string;
  builtin: boolean;
  baseYield: number;
  yieldLabel: string;
  ingredients: GeneralIngredient[];
  scaleMode: GeneralScaleMode;
  /** Nominal pizza ball size; 480 g is the base recipe. */
  ballSize?: number;
  targetYield: number;
  targetWeight: number;
  limitingId: string;
  limitingAmount: number;
  pending: Record<string, PendingField>;
};

export type ToastState = {
  id: number;
  tone: "success" | "error";
  message: string;
  /** Previous saved-recipe list, restored by Undo. */
  undoSaved?: Recipe[];
};

export type CorruptNote = {
  name: string;
};

export const DEFAULT_SETTINGS: Settings = {
  unit: "g",
  rounding: "whole",
  includeStarterDefault: true,
  theme: "system",
};
