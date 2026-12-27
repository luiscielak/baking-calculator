"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, ChevronUp, X } from "lucide-react";
import { isGeneralEmpty, viewGeneral } from "@/lib/calc";
import {
  formatFactor,
  formatInputAmount,
  formatLoaves,
  formatPct,
  formatWeight,
} from "@/lib/format";
import { generalPortionCount, portionUnit, portionWeight } from "@/lib/portions";
import { baker, generalLibrary, sourdoughLibrary } from "@/lib/store";
import {
  DEFAULT_PIZZA_BATCH,
  PIZZA_DOUGH_ID,
  PIZZA_INGREDIENTS,
  PIZZA_SIZES,
  isPizzaRecipeSession,
  pizzaDough,
  pizzaNumber,
  selectedPizzaSize,
} from "@/lib/pizza";
import { selectCompanionTab, selectPizzaView } from "@/lib/companion-tabs";
import { cn } from "@/lib/utils";
import type { GeneralSession, Settings } from "@/lib/types";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { Micro, Stepper, UnderlineInput } from "@/components/controls";
import { LoadingScreen } from "@/components/shell";
import { RecipePicker } from "@/components/recipe-picker";
import { SaveRecipeDialog } from "@/components/sourdough-view";

const RATIO_ORDER = ["water", "salt", "sugar", "oil", "yeast"];

export function GeneralView({ embedded = false }: { embedded?: boolean }) {
  const app = useBaker();
  const router = useRouter();
  const session = app.general;
  const settings = app.settings;
  const [saveOpen, setSaveOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [editingRatio, setEditingRatio] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [limitingOpen, setLimitingOpen] = useState(false);
  const [mobileEditOpen, setMobileEditOpen] = useState(false);

  if (!app.ready) return <LoadingScreen />;

  const model = readGeneral(session);
  const view = model.view;
  const library = generalLibrary(app);
  const pizza = isPizzaRecipeSession(session);
  const weight = (grams: number, id?: string) =>
    pizza ? pizzaWeight(grams, settings, id) : formatWeight(grams, settings);
  const unit = pizza ? "ball" : portionUnit(session.yieldLabel);
  const portionCount = view ? generalPortionCount(session, view.factor, pizza) : session.targetYield;
  const each = view ? portionWeight(view.total, portionCount) : null;
  const portion = each === null ? "—" : `${weight(each)} / ${unit}`;
  const input = (grams: number, id?: string) =>
    pizza && settings.unit === "g"
      ? String(Number(grams.toFixed(id === "yeast" ? 3 : 2)))
      : formatInputAmount(grams, settings);
  const sourdough = embedded ? sourdoughLibrary(app) : [];
  const flour = session.ingredients.filter((item) => item.isFlour).reduce((sum, item) => sum + item.grams, 0);
  const factor = view ? formatFactor(view.factor) : "—";
  const size = pizza ? selectedPizzaSize(session) : null;
  const selectedSize = PIZZA_SIZES.find((item) => item.weight === size);
  const sizeLabel = selectedSize ? selectedSize.size : "Custom size";
  const countLabel = pizza
    ? `${formatLoaves(portionCount)} ${portionCount === 1 ? "ball" : "balls"}`
    : `${formatLoaves(portionCount)} ${session.yieldLabel.trim() || "portions"}`;
  const baseLabel = pizza
    ? `${formatLoaves(session.baseYield)} ${session.baseYield === 1 ? "ball" : "balls"}`
    : `${formatLoaves(session.baseYield)} ${session.yieldLabel.trim() || "portions"}`;

  function ratioOf(id: string): number | null {
    const item = session.ingredients.find((ingredient) => ingredient.id === id);
    if (!item || flour <= 0) return null;
    const original = pizza ? PIZZA_INGREDIENTS.find((base) => base.id === id) : undefined;
    if (original && flour === 1137 && item.grams === original.grams) return original.pct / 100;
    return item.grams / flour;
  }

  const water = session.ingredients.find((item) => item.id === "water") ??
    session.ingredients.find((item) => /water/i.test(item.name));
  const hydration = water ? ratioOf(water.id) : null;
  const pctText = (value: number | null) => value === null ? "—" : formatPct(value);

  const ratioItems = pizza
    ? RATIO_ORDER.flatMap((id) => session.ingredients.filter((item) => item.id === id && !item.isFlour))
    : session.ingredients.filter((item) => !item.isFlour);
  const extraRatios = pizza
    ? session.ingredients.filter((item) => !item.isFlour && !RATIO_ORDER.includes(item.id))
    : [];

  const original = session.recipeId === PIZZA_DOUGH_ID
    ? pizzaDough()
    : app.saved.find((recipe) => recipe.id === session.recipeId && recipe.kind === "general");
  const originalIngredients = original && original.kind === "general" ? original.ingredients : null;
  const ingredientsChanged = originalIngredients !== null &&
    JSON.stringify(session.ingredients) !== JSON.stringify(originalIngredients);
  const ingredientError = Object.keys(session.pending).some((key) => key.startsWith("ing:") || key.startsWith("pct:"));
  const modified = originalIngredients !== null && original?.kind === "general" && (
    ingredientsChanged ||
    session.name !== original.name ||
    session.baseYield !== original.baseYield ||
    session.yieldLabel !== original.yieldLabel ||
    session.scaleMode !== "yield" ||
    session.targetYield !== original.baseYield ||
    (session.ballSize !== undefined && session.ballSize !== DEFAULT_PIZZA_BATCH.ballWeight) ||
    Object.keys(session.pending).length > 0
  );

  const flourLines = view?.lines.filter((line) => line.isFlour) ?? [];
  const flourSummary = flourLines.length > 0
    ? flourLines.map((line) => `${weight(line.grams, line.id)} ${line.name.toLowerCase()}`).join(" + ")
    : "No flour marked";

  function save() {
    const result = baker.saveGeneral();
    if (result.needsName) setSaveOpen(true);
  }

  function finishRatio(id: string) {
    if (session.pending["pct:" + id]) return;
    setEditingRatio(null);
  }

  const lines = view?.lines ?? session.ingredients.map((item) => ({
    id: item.id,
    name: item.name || "Ingredient",
    baseGrams: item.grams,
    grams: item.grams,
    pct: null,
    isFlour: item.isFlour,
  }));

  const saveActions = (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" onClick={save}>Save recipe</Button>
      <Button variant="ghost" size="sm" onClick={() => setSaveOpen(true)}>Save as new</Button>
    </div>
  );

  return (
    <>
      <div className="mx-auto max-w-[640px] px-5 pt-2 pb-52 lg:max-w-[1200px] lg:px-0 lg:pb-0">
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,42%)_minmax(0,58%)]">
          <div className="min-w-0 max-lg:contents lg:border-r lg:border-hairline lg:px-8 lg:py-6">
            <div className="mt-4 min-w-0 border-b border-hairline pb-3 max-lg:order-1 lg:mt-0 lg:border-b-0 lg:pb-0">
              <Micro>Recipe</Micro>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <RecipePicker
                    label="Recipe"
                    value={session.recipeId}
                    groups={[
                      {
                        name: "Built-in",
                        options: [
                          ...sourdough.filter((recipe) => recipe.builtin),
                          ...library.filter((recipe) => recipe.builtin),
                        ].map((recipe) => ({ id: recipe.id, label: recipe.name })),
                      },
                      {
                        name: "Saved",
                        options: [
                          ...sourdough.filter((recipe) => !recipe.builtin),
                          ...library.filter((recipe) => !recipe.builtin),
                        ].map((recipe) => ({ id: recipe.id, label: recipe.name })),
                      },
                    ].filter((group) => group.options.length > 0)}
                    onSelect={(id) => {
                      setEditingRatio(null);
                      if (embedded && sourdough.some((recipe) => recipe.id === id)) {
                        baker.loadSourdough(id);
                        selectCompanionTab("calculator");
                      } else {
                        baker.loadGeneral(id);
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            {pizza ? (
              <div className="border-b border-hairline py-4 max-lg:order-2 lg:mt-5 lg:border-t lg:border-b-0 lg:pb-0">
                <Micro className="mb-2">Ball size</Micro>
                <BallSizes value={selectedSize ? String(selectedSize.weight) : ""} />
                {!selectedSize ? (
                  <p className="mt-2 text-sm text-secondary-text">Custom size. Pick 12&quot;, 14&quot;, or 16&quot; to use a preset.</p>
                ) : null}
              </div>
            ) : null}

            <div className={cn("border-b border-hairline py-4 max-lg:order-3 lg:border-t lg:border-b-0 lg:pt-4 lg:pb-0", pizza ? "lg:mt-2" : "lg:mt-5")}>
              <Micro className="mb-3 hidden lg:block">Scale</Micro>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p>{pizza ? "Dough balls" : capitalize(session.yieldLabel.trim() || "Yield")}</p>
                  <p className="text-xs text-muted-foreground">Factor {factor}</p>
                </div>
                <div className="shrink-0 text-right">
                  <Stepper
                    label={pizza ? "Dough balls" : "Yield"}
                    value={session.pending.targetYield?.text ?? formatLoaves(portionCount)}
                    error={session.pending.targetYield?.error}
                    decreaseDisabled={Math.ceil(portionCount - 1e-8) - 1 <= 0 && !session.pending.targetYield}
                    onChange={(value) => baker.setGeneralPortions(value)}
                    onStep={(delta) => baker.stepGeneralPortions(delta)}
                  />
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <p className="text-sm text-secondary-text">or target dough</p>
                <div className="w-40">
                  <UnderlineInput
                    label="Target dough"
                    unit={settings.unit}
                    value={
                      session.pending.targetWeight?.text ??
                      (view
                        ? pizza && settings.unit === "g"
                          ? pizzaNumber(view.total, 2)
                          : input(view.total)
                        : "—")
                    }
                    error={session.pending.targetWeight?.error}
                    onChange={(value) => baker.setTargetWeight(value)}
                  />
                </div>
              </div>

              <details
                className="group mt-2"
                open={limitingOpen || session.scaleMode === "limiting" || Boolean(session.pending.limitingAmount)}
                onToggle={(event) => {
                  const open = event.currentTarget.open;
                  if (session.scaleMode !== "limiting") setLimitingOpen(open);
                }}
              >
                <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1 text-sm text-secondary-text hover:text-foreground [&::-webkit-details-marker]:hidden">
                  Scale by limiting ingredient
                  <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="space-y-2 pb-2">
                  <label className="sr-only" htmlFor="limiting">Limiting ingredient</label>
                  <select
                    id="limiting"
                    className="min-h-11 w-full rounded-xl border border-[var(--input)] bg-background px-3 text-sm"
                    value={session.limitingId}
                    onChange={(event) => baker.setLimitingId(event.target.value)}
                  >
                    {session.ingredients.length === 0 ? <option value="">Add an ingredient</option> : null}
                    {session.ingredients.map((item) => (
                      <option key={item.id} value={item.id}>{item.name || "Ingredient"}</option>
                    ))}
                  </select>
                  {session.scaleMode === "limiting" ? (
                    <div className="grid grid-cols-[minmax(0,1fr)_140px] items-center gap-2">
                      <span className="text-sm text-secondary-text">Amount you have</span>
                      <UnderlineInput
                        label="Amount you have"
                        unit={settings.unit}
                        value={session.pending.limitingAmount?.text ?? input(session.limitingAmount, session.limitingId)}
                        error={session.pending.limitingAmount?.error}
                        onChange={(value) => baker.setLimitingAmount(value)}
                      />
                    </div>
                  ) : (
                    <Button variant="outline" size="sm" disabled={session.ingredients.length === 0} onClick={() => baker.startLimitingScale()}>
                      Use this ingredient
                    </Button>
                  )}
                </div>
              </details>

              {pizza ? (
                <button
                  type="button"
                  onClick={() => embedded ? selectPizzaView("pizza") : router.push("/#pizza")}
                  className="mt-3 flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-brand-soft px-4 py-2 text-left text-[15px] font-medium text-[var(--brand-soft-foreground)]"
                >
                  View pizza recipe
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="min-w-0 pt-4 max-lg:order-5 lg:mt-2 lg:border-t lg:border-hairline">
              <div className="lg:hidden">
                <Button
                  variant="outline"
                  className="w-full"
                  aria-expanded={mobileEditOpen || ingredientError}
                  aria-controls="general-recipe-editor"
                  onClick={() => setMobileEditOpen((value) => !value)}
                >
                  {mobileEditOpen || ingredientError ? "Close recipe editor" : "Edit recipe"}
                </Button>
              </div>
              <div
                id="general-recipe-editor"
                className={cn("max-lg:pt-4", !mobileEditOpen && !ingredientError && "max-lg:hidden")}
              >
                <Micro className="mb-1">Recipe ingredients (base, {baseLabel}) · inline editing</Micro>
                {session.ingredients.length === 0 ? (
                  <div className="py-6">
                    <p className="font-medium">No ingredients yet.</p>
                    <p className="mt-1 text-sm text-secondary-text">Add an ingredient to start scaling.</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-[minmax(0,1fr)_88px_32px_28px] items-center gap-1.5 pt-2 text-[11px] text-muted-foreground sm:grid-cols-[minmax(0,1fr)_140px_36px_32px]">
                      <span>Ingredient</span>
                      <span className="text-right">Amount</span>
                      <span className="text-center">Flour</span>
                      <span className="sr-only">Remove</span>
                    </div>
                    <ul>
                      {session.ingredients.map((item) => (
                        <li
                          key={item.id}
                          className="grid grid-cols-[minmax(0,1fr)_88px_32px_28px] items-center gap-1.5 border-b border-hairline py-2 sm:grid-cols-[minmax(0,1fr)_140px_36px_32px]"
                        >
                          <UnderlineInput
                            label={`${item.name || "Ingredient"} name`}
                            align="left"
                            inputMode="text"
                            value={item.name}
                            onChange={(value) => baker.setIngredientName(item.id, value)}
                          />
                          <UnderlineInput
                            label={`${item.name || "Ingredient"} amount`}
                            unit={settings.unit}
                            value={session.pending[`ing:${item.id}`]?.text ?? input(item.grams, item.id)}
                            error={session.pending[`ing:${item.id}`]?.error}
                            onChange={(value) => baker.setIngredientGrams(item.id, value)}
                          />
                          <label className="flex min-h-11 cursor-pointer items-center justify-center">
                            <input
                              type="checkbox"
                              className="size-4 accent-[var(--brand)]"
                              checked={item.isFlour}
                              aria-label={`Flour base: ${item.name || "ingredient"}`}
                              onChange={() => baker.toggleFlour(item.id)}
                            />
                          </label>
                          <button
                            type="button"
                            className="grid min-h-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                            aria-label={`Remove ${item.name || "ingredient"}`}
                            title={`Remove ${item.name || "ingredient"}`}
                            onClick={() => baker.removeIngredient(item.id)}
                          >
                            <X className="size-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="grid grid-cols-[minmax(0,1fr)_88px_32px_28px] items-center gap-1.5 border-b border-hairline py-2 sm:grid-cols-[minmax(0,1fr)_140px_36px_32px]">
                  <span className="text-[15px]">{pizza ? "Base balls" : "Base yield"}</span>
                  <UnderlineInput
                    label="Base yield"
                    value={session.pending.baseYield?.text ?? trim(session.baseYield)}
                    error={session.pending.baseYield?.error}
                    onChange={(value) => baker.setBaseYield(value)}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                  <Button variant="outline" size="sm" onClick={() => baker.addIngredient()}>
                    + Add ingredient
                  </Button>
                  <button
                    type="button"
                    className="min-h-9 text-sm text-secondary-text underline underline-offset-4 hover:text-foreground"
                    aria-expanded={detailsOpen}
                    aria-controls="general-recipe-details"
                    onClick={() => setDetailsOpen((value) => !value)}
                  >
                    Recipe details
                  </button>
                </div>

                {detailsOpen ? (
                  <div id="general-recipe-details" className="mt-2">
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-center gap-2 border-b border-hairline py-2">
                      <span className="text-[15px]">Recipe name</span>
                      <UnderlineInput label="Recipe name" align="left" inputMode="text" value={session.name} onChange={(value) => baker.setGeneralName(value)} />
                    </div>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] items-center gap-2 border-b border-hairline py-2">
                      <span className="text-[15px]">Yield unit</span>
                      <UnderlineInput label="Yield unit" align="left" inputMode="text" value={session.yieldLabel} onChange={(value) => baker.setYieldLabel(value)} />
                    </div>
                    {!model.empty ? (
                      <p className="pt-2 text-xs text-muted-foreground">Base total weight {weight(model.baseTotal)}</p>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-3 border-t border-hairline pt-3 max-lg:hidden">
                  {saveActions}
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 max-lg:contents lg:px-8 lg:py-6">
            <div className="hidden items-end justify-between gap-6 border-b border-foreground pb-4 lg:flex">
              <div className="min-w-0">
                <span className="micro">
                  Total dough · {view ? countLabel : "—"} · {factor}
                </span>
                <p className="num mt-1 text-[64px] leading-[0.95] font-semibold tracking-[-0.04em]">
                  {view ? weight(view.total).replace(new RegExp(` ${settings.unit}$`), "") : "—"}
                  {view ? <span className="ml-2 inline-block text-2xl font-medium tracking-normal text-secondary-text">{settings.unit}</span> : null}
                </p>
                <p className="num mt-3 inline-flex flex-wrap items-baseline gap-x-2 rounded-xl bg-brand-soft px-3 py-2 text-[var(--brand-soft-foreground)]">
                  <span className="text-sm font-medium">Per {unit}</span>
                  <strong className="text-xl font-semibold">{portion}</strong>
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {pizza ? `${sizeLabel} · ` : ""}{view ? flourSummary : "—"}
                </p>
              </div>
              <div className="min-w-0 text-right">
                <span className="micro">Hydration</span>
                <p className="num mt-1 text-[40px] leading-[0.95] font-semibold tracking-[-0.03em] text-[var(--brand)]">
                  {view ? pctText(hydration) : "—"}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {view
                    ? pizza
                      ? `salt ${pctText(ratioOf("salt"))} · oil ${pctText(ratioOf("oil"))} · yeast ${pctText(ratioOf("yeast"))}`
                      : `${weight(flour * view.factor)} flour`
                    : model.error ?? "—"}
                </p>
              </div>
            </div>

            <section className="min-w-0 pt-4 max-lg:order-4 lg:mt-6 lg:pt-0">
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <Micro>
                  Ingredients · {view ? countLabel : "—"} ({factor})
                </Micro>
                <span className="shrink-0 text-xs text-muted-foreground">({settings.unit})</span>
              </div>
              {model.empty ? (
                <p className="py-8 text-sm text-secondary-text">Add ingredients to see scaled amounts.</p>
              ) : (
                <>
                  {model.error ? <p className="mb-2 text-sm text-destructive">! {model.error}</p> : null}
                  <div className="lg:hidden">
                    {lines.map((line) => (
                      <div key={line.id} className="flex items-baseline justify-between gap-3 border-b border-hairline py-3">
                        <p className="min-w-0 break-words">{line.name}</p>
                        <p className="num shrink-0 text-right text-[22px] font-medium tracking-tight">
                          {view ? weight(line.grams, line.id) : "—"}
                          {view && line.pct !== null ? (
                            <span className="ml-2 text-xs font-normal text-muted-foreground">· {formatPct(line.pct)}</span>
                          ) : null}
                        </p>
                      </div>
                    ))}
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 py-3">
                      <span className="font-semibold">Total dough</span>
                      <span className="num text-[26px] font-semibold tracking-tight">{view ? weight(view.total) : "—"}</span>
                    </div>
                    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl bg-brand-soft px-3 py-3 text-[var(--brand-soft-foreground)]">
                      <span className="font-semibold">Per {unit}</span>
                      <span className="num text-xl font-semibold" data-testid="mobile-per-portion">{portion}</span>
                    </div>
                  </div>
                  <table className="hidden w-full lg:table">
                    <thead>
                      <tr className="text-left text-[11px] tracking-widest text-secondary-text uppercase">
                        <th className="py-2 font-semibold">Ingredient</th>
                        <th className="py-2 text-right font-semibold">{settings.unit === "oz" ? "Ounces" : "Grams"}</th>
                        <th className="py-2 text-right font-semibold">Baker&apos;s %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((line) => (
                        <tr key={line.id} className="border-t border-hairline">
                          <td className="py-3 break-words">{line.name}</td>
                          <td className="num py-3 text-right text-[19px] font-medium whitespace-nowrap">
                            {view ? weight(line.grams, line.id) : "—"}
                          </td>
                          <td className="num py-3 text-right text-sm text-muted-foreground">
                            {!view || line.pct === null ? "—" : formatPct(line.pct)}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t border-hairline">
                        <td className="py-3 font-semibold">Total dough</td>
                        <td className="num py-3 text-right text-[22px] font-semibold whitespace-nowrap">
                          {view ? weight(view.total) : "—"}
                        </td>
                        <td />
                      </tr>
                      <tr className="border-t border-hairline">
                        <td className="py-3 font-semibold">Per {unit}</td>
                        <td className="num py-3 text-right text-lg font-semibold whitespace-nowrap" data-testid="per-portion">{portion}</td>
                        <td />
                      </tr>
                    </tbody>
                  </table>
                  {view && !view.hasFlour ? (
                    <p className="mt-2 text-sm text-secondary-text">Mark a flour to see baker&apos;s percentages.</p>
                  ) : null}
                </>
              )}
            </section>

            <section className="min-w-0 border-t border-hairline pt-4 max-lg:order-6" data-testid="pizza-ratios">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <Micro>Ratios &amp; controls</Micro>
                {ingredientsChanged || Object.keys(session.pending).some((key) => key.startsWith("pct:")) ? (
                  <button
                    type="button"
                    onClick={() => {
                      baker.resetGeneralIngredients();
                      setEditingRatio(null);
                    }}
                    className="min-h-9 text-sm text-secondary-text underline underline-offset-4 hover:text-foreground"
                  >
                    Reset to recipe
                  </button>
                ) : null}
              </div>
              {[...ratioItems, ...extraRatios].map((item) => {
                const label = item.id === "water" ? "Hydration" : item.name || "Ingredient";
                const error = session.pending["pct:" + item.id]?.error;
                const editing = editingRatio === item.id || Boolean(error);
                const ratio = ratioOf(item.id);
                const accent = item.id === "water";
                return (
                  <div key={item.id} className="border-b border-hairline">
                    {editing ? (
                      <div className="flex min-h-11 items-center justify-between gap-3 py-2">
                        <span className="min-w-0">{label}</span>
                        <div className="flex shrink-0 items-center gap-2">
                          <div className="w-28 text-[var(--brand)]">
                            <UnderlineInput
                              label={label + " percentage"}
                              unit="%"
                              autoFocus
                              value={session.pending["pct:" + item.id]?.text ?? (ratio === null ? "" : String(Number((ratio * 100).toFixed(2))))}
                              error={error}
                              onChange={(value) => baker.setGeneralPercent(item.id, value)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === "Escape") {
                                  event.preventDefault();
                                  finishRatio(item.id);
                                }
                              }}
                            />
                          </div>
                          <button
                            type="button"
                            className="min-h-11 text-sm text-secondary-text underline underline-offset-4"
                            onClick={() => finishRatio(item.id)}
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={flour <= 0}
                        onClick={() => setEditingRatio(item.id)}
                        aria-label={`Edit ${label.toLowerCase()}, ${pctText(ratio)}`}
                        className="flex min-h-11 w-full items-center justify-between gap-3 py-2 text-left disabled:opacity-50"
                      >
                        <span className="min-w-0">
                          {label}
                          {accent && view ? (
                            <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                              {weight(item.grams * view.factor, item.id)} water / {weight(view.flourBase)} flour
                            </span>
                          ) : null}
                        </span>
                        <span className={cn("num shrink-0 text-xl font-medium text-[var(--brand)]", accent && "text-2xl font-semibold")}>
                          {pctText(ratio)}
                          <span className="ml-2 text-xs font-normal text-secondary-text underline decoration-[var(--input)] underline-offset-[3px]">
                            edit
                          </span>
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
              {pizza ? (
                <p className="pt-3 text-sm text-secondary-text">Active dry yeast · no starter needed</p>
              ) : null}
            </section>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline py-4 lg:px-8">
          <Button variant="ghost" onClick={() => {
            baker.resetGeneral();
            setEditingRatio(null);
          }} disabled={!modified && !original}>
            Reset to recipe
          </Button>
          <div className="ml-auto flex flex-wrap justify-end gap-2 lg:hidden">
            <Button variant="secondary" onClick={save}>Save</Button>
            <Button onClick={() => setSaveOpen(true)}>Save as new recipe</Button>
          </div>
        </div>
      </div>

      <GeneralSummary
        portion={portion}
        pizza={pizza}
        model={model}
        settings={settings}
        hydration={hydration}
        expanded={expanded}
        onToggle={() => setExpanded((value) => !value)}
      />
      <p className="sr-only" aria-live="polite">
        {view ? `Total dough ${weight(view.total)}. Per ${unit} ${portion}.` : model.error ?? "No ingredients yet."}
      </p>
      {saveOpen ? (
        <SaveRecipeDialog
          initial={`${session.name} copy`}
          onClose={() => setSaveOpen(false)}
          onSave={(name) => {
            baker.saveGeneral(name);
            setSaveOpen(false);
          }}
        />
      ) : null}
    </>
  );
}

function BallSizes({ value }: { value: string }) {
  return (
    <div role="radiogroup" aria-label="Ball size" className="flex gap-1 rounded-2xl bg-muted p-1">
      {PIZZA_SIZES.map((option, index) => {
        const id = String(option.weight);
        const selected = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (!value && index === 0) ? 0 : -1}
            data-choice={id}
            className={cn(
              "flex min-h-[54px] flex-1 flex-col items-center justify-center rounded-xl px-1 text-center font-semibold",
              selected
                ? "bg-thumb text-foreground shadow-[var(--shadow-thumb),inset_0_0_0_1.5px_var(--brand)]"
                : "text-secondary-text",
            )}
            onClick={() => baker.setPizzaSize(option.weight)}
            onKeyDown={(event) => {
              const prev = event.key === "ArrowLeft" || event.key === "ArrowUp";
              const next = event.key === "ArrowRight" || event.key === "ArrowDown";
              if (!prev && !next) return;
              event.preventDefault();
              const target = PIZZA_SIZES[(index + (next ? 1 : -1) + PIZZA_SIZES.length) % PIZZA_SIZES.length];
              baker.setPizzaSize(target.weight);
              const group = event.currentTarget.parentElement;
              requestAnimationFrame(() => {
                group?.querySelector<HTMLButtonElement>(`[data-choice="${target.weight}"]`)?.focus();
              });
            }}
          >
            {option.size}
            <small className={cn("mt-0.5 text-[11px] leading-tight font-medium", selected ? "text-[var(--brand-soft-foreground)]" : "text-secondary-text")}>
              {option.weight} g
            </small>
          </button>
        );
      })}
    </div>
  );
}

function readGeneral(session: GeneralSession) {
  const pending = Object.values(session.pending);
  const empty = pending.length === 0 && isGeneralEmpty(session.ingredients);
  const baseTotal = session.ingredients.reduce((sum, item) => sum + item.grams, 0);
  if (empty) return { empty: true as const, error: null, view: null, baseTotal };
  if (pending.length > 0) return { empty: false as const, error: pending[0].error, view: null, baseTotal };
  const view = viewGeneral({
    ingredients: session.ingredients,
    baseYield: session.baseYield,
    mode: session.scaleMode,
    targetYield: session.targetYield,
    targetWeight: session.targetWeight,
    limitingId: session.limitingId,
    limitingAmount: session.limitingAmount,
    ballSize: session.ballSize,
  });
  if (!view.ok) return { empty: false as const, error: view.error, view: null, baseTotal };
  return { empty: false as const, error: null, view, baseTotal };
}

function pizzaWeight(grams: number, settings: Settings, id?: string) {
  if (settings.unit !== "g") return formatWeight(grams, settings);
  return pizzaNumber(grams, id === "yeast" ? 2 : 1) + " g";
}

function GeneralSummary({
  portion,
  pizza,
  model,
  settings,
  hydration,
  expanded,
  onToggle,
}: {
  portion: string;
  pizza: boolean;
  model: ReturnType<typeof readGeneral>;
  settings: Settings;
  hydration: number | null;
  expanded: boolean;
  onToggle: () => void;
}) {
  const view = model.view;
  const weight = (grams: number, id?: string) => pizza ? pizzaWeight(grams, settings, id) : formatWeight(grams, settings);
  const compact = (grams: number) => pizza && settings.unit === "g"
    ? pizzaNumber(grams, 0)
    : formatWeight(grams, settings, false);

  const summary = view
    ? pizza
      ? [
          { label: "Flour", grams: view.flourBase },
          ...[
            { id: "water", label: "Water" },
            { id: "salt", label: "Salt" },
            { id: "oil", label: "Oil" },
          ].flatMap(({ id, label }) => {
            const line = view.lines.find((item) => item.id === id);
            return line ? [{ label, grams: line.grams }] : [];
          }),
        ]
      : view.lines.slice(0, 4).map((line) => ({ label: line.name, grams: line.grams }))
    : [];

  return (
    <div
      role="status"
      aria-label="Scaled grams summary"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-background px-5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <button type="button" className="flex min-h-11 w-full items-center justify-between" aria-expanded={expanded} onClick={onToggle}>
        <span className="micro text-left max-[350px]:tracking-normal">
          Total dough · {view ? formatFactor(view.factor) : "—"}
          {hydration !== null ? (
            <> · hydration <b className="text-[var(--brand)]">{view ? formatPct(hydration) : "—"}</b></>
          ) : null}
        </span>
        {expanded ? <ChevronDown className="size-4 shrink-0" aria-hidden="true" /> : <ChevronUp className="size-4 shrink-0" aria-hidden="true" />}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <strong className="num shrink-0 text-[32px] leading-none font-[650] tracking-[-0.03em] whitespace-nowrap max-[350px]:text-[26px]">
          {view ? weight(view.total) : "—"}
        </strong>
        <span className="num rounded-xl bg-brand-soft px-3 py-1.5 text-lg leading-tight font-semibold text-[var(--brand-soft-foreground)] max-[350px]:px-2 max-[350px]:text-sm" data-testid="sticky-per-portion">
          {portion}
        </span>
      </div>
      <div className="mt-1.5 flex items-baseline gap-3">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-secondary-text">
          {summary.map((item, index) => (
            <span key={index}>
              {item.label} <b className="text-foreground">{compact(item.grams)}</b>
            </span>
          ))}
        </div>
      </div>
      {expanded && view ? (
        <ul className="mt-2 max-h-[40vh] overflow-y-auto border-t border-hairline pt-2 text-sm">
          {view.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3 py-1">
              <span>{line.name}</span>
              <span className="num">{weight(line.grams, line.id)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function trim(value: number) {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 1000) / 1000);
}
