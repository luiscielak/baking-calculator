"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";
import { isGeneralEmpty, viewGeneral } from "@/lib/calc";
import { formatLoaves } from "@/lib/format";
import { generalPortionCount, portionUnit, portionWeight } from "@/lib/portions";
import { formatFactor, formatInputAmount, formatPct, formatWeight } from "@/lib/format";
import { baker, generalLibrary, sourdoughLibrary } from "@/lib/store";
import { PIZZA_DOUGH_ID, PIZZA_INGREDIENTS, pizzaNumber } from "@/lib/pizza";
import { selectCompanionTab, selectPizzaView } from "@/lib/companion-tabs";
import { cn } from "@/lib/utils";
import type { GeneralSession, Settings } from "@/lib/types";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { ChoiceGroup, Micro, UnderlineInput } from "@/components/controls";
import { LoadingScreen } from "@/components/shell";
import { RecipePicker } from "@/components/recipe-picker";
import { SaveRecipeDialog } from "@/components/sourdough-view";

export function GeneralView({ embedded = false }: { embedded?: boolean }) {
  const app = useBaker();
  const router = useRouter();
  const session = app.general;
  const [saveOpen, setSaveOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  if (!app.ready) return <LoadingScreen />;

  const model = readGeneral(session);
  const library = generalLibrary(app);
  const pizza = isPizzaSession(session);
  const weight = (grams: number, id?: string) => pizza ? pizzaWeight(grams, app.settings, id) : formatWeight(grams, app.settings);
  const unit = portionUnit(session.yieldLabel);
  const portionCount = model.view ? generalPortionCount(session, model.view.factor, pizza) : 0;
  const each = model.view ? portionWeight(model.view.total, portionCount) : null;
  const portion = each === null ? "—" : `${weight(each)} / ${unit}`;
  const input = (grams: number, id?: string) => pizza && app.settings.unit === "g" ? String(Number(grams.toFixed(id === "yeast" ? 3 : 2))) : formatInputAmount(grams, app.settings);
  const sourdough = embedded ? sourdoughLibrary(app) : [];
  const flour = session.ingredients.filter((item) => item.isFlour).reduce((sum, item) => sum + item.grams, 0);

  function save() {
    const result = baker.saveGeneral();
    if (result.needsName) setSaveOpen(true);
  }

  return (
    <>
      <div className="mx-auto max-w-[1200px] px-5 pt-2 pb-44 lg:px-8 lg:pb-10">
        <div className={cn("mt-4 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2 [&>div]:min-w-0", pizza && "max-lg:gap-5")}>

          <div className={pizza ? "max-lg:contents" : undefined}>
          <div className={pizza ? "min-w-0 max-lg:-order-2" : undefined}>
            <Micro>Recipe</Micro>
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
                if (embedded && sourdough.some((recipe) => recipe.id === id)) {
                  baker.loadSourdough(id);
                  selectCompanionTab("calculator");
                } else {
                  baker.loadGeneral(id);
                }
              }}
            />
            {pizza ? (
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 text-sm text-secondary-text">
                <span>Active dry yeast · no starter needed</span>
                <button
                  type="button"
                  className="min-h-11 font-medium text-[var(--brand-soft-foreground)] underline-offset-4 hover:underline"
                  onClick={() => embedded ? selectPizzaView("pizza") : router.push("/#pizza")}
                >
                  View pizza recipe
                </button>
              </div>
            ) : null}
          </div>
          <div>
            <div className={cn("grid gap-3 sm:grid-cols-2", pizza ? "lg:mt-4" : "mt-4")}>
              <div>
                <p className="mb-1 text-sm text-secondary-text">Name</p>
                <UnderlineInput label="Recipe name" align="left" inputMode="text" value={session.name} onChange={(value) => baker.setGeneralName(value)} />
              </div>
              <div>
                <p className="mb-1 text-sm text-secondary-text">Base yield</p>
                <div className="flex items-end gap-2">
                  <div className="w-24">
                    <UnderlineInput
                      label="Base yield"
                      value={session.pending.baseYield?.text ?? trim(session.baseYield)}
                      error={session.pending.baseYield?.error}
                      onChange={(value) => baker.setBaseYield(value)}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <UnderlineInput
                      label="Yield unit"
                      align="left"
                      inputMode="text"
                      value={session.yieldLabel}
                      onChange={(value) => baker.setYieldLabel(value)}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 border-t border-hairline pt-4">
              <Micro className="mb-2">Ingredients</Micro>
              {session.ingredients.length === 0 ? (
                <div className="py-6">
                  <p className="font-medium">No ingredients yet.</p>
                  <p className="mt-1 text-sm text-secondary-text">Add an ingredient to start scaling.</p>
                </div>
              ) : (
                <ul>
                  {session.ingredients.map((item) => (
                    <li key={item.id} className={cn("grid items-end gap-2 border-b border-hairline py-3", pizza ? "grid-cols-[minmax(0,1fr)_84px_auto] sm:grid-cols-[minmax(0,1fr)_110px_auto]" : "grid-cols-[minmax(0,1fr)_110px_auto]")}>
                      <UnderlineInput
                        label={`${item.name || "Ingredient"} name`}
                        align="left"
                        inputMode="text"
                        value={item.name}
                        onChange={(value) => baker.setIngredientName(item.id, value)}
                      />
                      <UnderlineInput
                        label={`${item.name || "Ingredient"} amount`}
                        unit={app.settings.unit}
                        value={session.pending[`ing:${item.id}`]?.text ?? input(item.grams, item.id)}
                        error={session.pending[`ing:${item.id}`]?.error}
                        onChange={(value) => baker.setIngredientGrams(item.id, value)}
                      />
                      <label className="mb-2 flex min-h-11 items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          className="size-5 accent-[var(--brand)]"
                          checked={item.isFlour}
                          aria-label={`Flour base: ${item.name || "ingredient"}`}
                          onChange={() => baker.toggleFlour(item.id)}
                        />
                        Flour?
                      </label>
                      <button type="button" className="col-span-3 min-h-11 text-left text-sm text-secondary-text underline" onClick={() => baker.removeIngredient(item.id)}>
                        Remove {item.name || "ingredient"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <Button variant="outline" className="mt-3" onClick={() => baker.addIngredient()}>
                + Add ingredient
              </Button>
              {!model.empty ? (
                <p className="mt-3 text-sm text-secondary-text">Total weight {model.baseTotal === null ? "—" : weight(model.baseTotal)}</p>
              ) : null}
            </div>
          </div>
          </div>
          <div className={cn("min-w-0", pizza && "max-lg:-order-1")}>
            {pizza ? (
              <div className="mb-6 rounded-2xl border border-hairline bg-card p-4 lg:p-5" data-testid="pizza-ratios">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <Micro>Adjust baker&apos;s percentages</Micro>
                  <button type="button" onClick={() => baker.resetGeneral()} className="min-h-11 text-sm text-secondary-text underline underline-offset-4">
                    Reset to recipe
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
                  {session.ingredients.filter((item) => !item.isFlour && PIZZA_INGREDIENTS.some((base) => base.id === item.id)).map((item) => {
                    const original = PIZZA_INGREDIENTS.find((base) => base.id === item.id)!;
                    const unchanged = flour === 1137 && item.grams === original.grams;
                    const pct = unchanged ? original.pct : flour > 0 ? Number((item.grams / flour * 100).toFixed(2)) : 0;
                    const label = item.id === "water" ? "Hydration" : item.name;
                    return (
                      <div key={item.id} className="min-w-0">
                        <p className="text-sm text-secondary-text">{label}</p>
                        <UnderlineInput
                          label={label + " percentage"}
                          align="left"
                          unit="%"
                          value={session.pending["pct:" + item.id]?.text ?? String(pct)}
                          error={session.pending["pct:" + item.id]?.error}
                          onChange={(value) => baker.setGeneralPercent(item.id, value)}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
            <Micro className="mb-2">Scale by</Micro>
            <ChoiceGroup
              label="Scale by"
              value={session.scaleMode}
              onChange={(mode) => baker.setScaleMode(mode)}
              options={[
                { id: "yield", label: `Yield (${session.yieldLabel || "servings"})` },
                { id: "weight", label: "Target total weight" },
                { id: "limiting", label: "Limiting ingredient" },
              ]}
            />
            <div className="mt-3">
              {session.scaleMode === "yield" ? (
                <UnderlineInput
                  label="New yield"
                  value={session.pending.targetYield?.text ?? trim(session.targetYield)}
                  error={session.pending.targetYield?.error}
                  onChange={(value) => baker.setTargetYield(value)}
                />
              ) : null}
              {session.scaleMode === "weight" ? (
                <UnderlineInput
                  label="Target total weight"
                  unit={app.settings.unit}
                  value={session.pending.targetWeight?.text ?? input(session.targetWeight)}
                  error={session.pending.targetWeight?.error}
                  onChange={(value) => baker.setTargetWeight(value)}
                />
              ) : null}
              {session.scaleMode === "limiting" ? (
                <div className="space-y-3">
                  <label className="block text-sm text-secondary-text" htmlFor="limiting">
                    Limiting ingredient
                  </label>
                  <select
                    id="limiting"
                    className="min-h-11 w-full rounded-xl border border-[var(--input)] bg-transparent px-3"
                    value={session.limitingId}
                    onChange={(event) => baker.setLimitingId(event.target.value)}
                  >
                    {session.ingredients.length === 0 ? <option value="">Add an ingredient</option> : null}
                    {session.ingredients.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name || "Ingredient"}
                      </option>
                    ))}
                  </select>
                  <UnderlineInput
                    label="Amount you have"
                    unit={app.settings.unit}
                    value={session.pending.limitingAmount?.text ?? input(session.limitingAmount, session.limitingId)}
                    error={session.pending.limitingAmount?.error}
                    onChange={(value) => baker.setLimitingAmount(value)}
                  />
                </div>
              ) : null}
            </div>
            <p className="mt-3 text-sm text-secondary-text">Factor {model.view ? formatFactor(model.view.factor) : "—"}</p>
            <div className="mt-6 border-t border-hairline pt-4" aria-live="polite">
              <Micro className="mb-2">Scaled</Micro>
              {model.empty ? (
                <p className="text-sm text-secondary-text">Add ingredients to see scaled amounts.</p>
              ) : model.error ? (
                <p className="text-sm text-destructive">! {model.error}</p>
              ) : model.view ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[11px] tracking-widest text-secondary-text uppercase">
                      <th className="py-2 font-semibold">Ingredient</th>
                      <th className="py-2 text-right font-semibold">Scaled</th>
                      <th className="py-2 text-right font-semibold">Baker&apos;s %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {model.view.lines.map((line) => (
                      <tr key={line.id} className="border-t border-hairline">
                        <td className="py-3">
                          {line.name}
                          {line.isFlour ? <span className="ml-2 text-xs text-muted-foreground">flour</span> : null}
                        </td>
                        <td className="num py-3 text-right text-lg font-medium">{weight(line.grams, line.id)}</td>
                        <td className="num py-3 text-right text-muted-foreground">{line.pct === null ? "—" : formatPct(line.pct)}</td>
                      </tr>
                    ))}
                    <tr className="border-t border-hairline font-semibold">
                      <td className="py-3">Total</td>
                      <td colSpan={2} className="num py-3 pr-2 text-right text-lg">{weight(model.view.total)}</td>
                    </tr>
                    <tr className="bg-brand-soft font-semibold text-[var(--brand-soft-foreground)]">
                      <td className="py-3 pl-2">
                        Per {unit}
                        {session.scaleMode !== "yield" ? (
                          <span className="block text-xs font-normal">
                            {formatLoaves(portionCount)} {session.yieldLabel.trim() || "portions"}
                          </span>
                        ) : null}
                      </td>
                      <td colSpan={2} className="num py-3 pr-2 text-right text-lg" data-testid="per-portion">{portion}</td>
                    </tr>
                  </tbody>
                </table>
              ) : null}
              {model.view && !model.view.hasFlour ? (
                <p className="mt-2 text-sm text-secondary-text">Mark a flour to see baker&apos;s percentages.</p>
              ) : null}
            </div>
            <div className="mt-6 hidden gap-2 lg:flex">
              <Button variant="ghost" onClick={() => baker.resetGeneral()}>
                Clear
              </Button>
              <Button className="ml-auto" onClick={save}>
                Save recipe
              </Button>
              <Button variant="secondary" onClick={() => setSaveOpen(true)}>
                Save as new
              </Button>
            </div>
            <Button className="mt-4 w-full lg:hidden" onClick={save}>
              Save recipe
            </Button>
          </div>
        </div>
      </div>
      <GeneralSummary portion={portion} pizza={pizza} model={model} settings={app.settings} expanded={expanded} onToggle={() => setExpanded((value) => !value)} />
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
  });
  if (!view.ok) return { empty: false as const, error: view.error, view: null, baseTotal };
  return { empty: false as const, error: null, view, baseTotal };
}

function isPizzaSession(session: GeneralSession) {
  return session.recipeId === PIZZA_DOUGH_ID ||
    (session.yieldLabel === "dough balls" && PIZZA_INGREDIENTS.every((base) => session.ingredients.some((item) => item.id === base.id)));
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
  expanded,
  onToggle,
}: {
  portion: string;
  pizza: boolean;
  model: ReturnType<typeof readGeneral>;
  settings: Settings;
  expanded: boolean;
  onToggle: () => void;
}) {
  const view = model.view;
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-background px-5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
      <button type="button" className="flex min-h-11 w-full items-center justify-between" aria-expanded={expanded} onClick={onToggle}>
        <span className="micro">Total weight · {view ? formatFactor(view.factor) : "—"}</span>
        {expanded ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <strong className="num text-[32px] leading-none font-[650] tracking-tight whitespace-nowrap">
          {view ? (pizza ? pizzaWeight(view.total, settings) : formatWeight(view.total, settings)) : "—"}
        </strong>
        <span className="num rounded-xl bg-brand-soft px-3 py-1.5 text-lg leading-tight font-semibold text-[var(--brand-soft-foreground)]" data-testid="sticky-per-portion">
          {portion}
        </span>
      </div>
      {expanded && view ? (
        <ul className="mt-2 text-sm">
          {view.lines.map((line) => (
            <li key={line.id} className="flex justify-between py-1">
              <span>{line.name}</span>
              <span>{pizza ? pizzaWeight(line.grams, settings, line.id) : formatWeight(line.grams, settings)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function trim(value: number) {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 1000) / 1000);
}
