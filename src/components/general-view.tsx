"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";
import { isGeneralEmpty, viewGeneral } from "@/lib/calc";
import { formatFactor, formatInputAmount, formatPct, formatWeight } from "@/lib/format";
import { baker, generalLibrary } from "@/lib/store";
import type { GeneralSession, Settings } from "@/lib/types";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { ChoiceGroup, Micro, TextTabs, UnderlineInput } from "@/components/controls";
import { LoadingScreen } from "@/components/shell";
import { RecipePicker } from "@/components/recipe-picker";
import { SaveRecipeDialog } from "@/components/sourdough-view";

export function GeneralView() {
  const app = useBaker();
  const router = useRouter();
  const session = app.general;
  const [saveOpen, setSaveOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  if (!app.ready) return <LoadingScreen />;

  const model = readGeneral(session);
  const library = generalLibrary(app);

  function save() {
    const result = baker.saveGeneral();
    if (result.needsName) setSaveOpen(true);
  }

  return (
    <>
      <div className="mx-auto max-w-[1200px] px-5 pt-2 pb-44 lg:px-8 lg:pb-10">
        <div className="lg:hidden">
          <TextTabs
            label="Recipe mode"
            value="general"
            tabs={[
              { id: "sourdough", label: "Sourdough" },
              { id: "general", label: "General" },
            ]}
            onChange={(id) => {
              if (id === "sourdough") router.push("/#calculator");
            }}
          />
        </div>
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <div>
            <Micro>Recipe</Micro>
            <RecipePicker
              label="Recipe"
              value={session.recipeId}
              groups={[
                {
                  name: "Built-in",
                  options: library.filter((recipe) => recipe.builtin).map((recipe) => ({ id: recipe.id, label: recipe.name })),
                },
                {
                  name: "Saved",
                  options: library.filter((recipe) => !recipe.builtin).map((recipe) => ({ id: recipe.id, label: recipe.name })),
                },
              ].filter((group) => group.options.length > 0)}
              onSelect={(id) => baker.loadGeneral(id)}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
                    <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_110px_auto] items-end gap-2 border-b border-hairline py-3">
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
                        value={session.pending[`ing:${item.id}`]?.text ?? formatInputAmount(item.grams, app.settings)}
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
                <p className="mt-3 text-sm text-secondary-text">Total weight {model.baseTotal === null ? "—" : formatWeight(model.baseTotal, app.settings)}</p>
              ) : null}
            </div>
          </div>
          <div>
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
                  value={session.pending.targetWeight?.text ?? formatInputAmount(session.targetWeight, app.settings)}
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
                    className="min-h-11 w-full rounded-[2px] border border-[var(--input)] bg-transparent px-3"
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
                    value={session.pending.limitingAmount?.text ?? formatInputAmount(session.limitingAmount, app.settings)}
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
                        <td className="num py-3 text-right text-lg font-medium">{formatWeight(line.grams, app.settings)}</td>
                        <td className="num py-3 text-right text-muted-foreground">{line.pct === null ? "—" : formatPct(line.pct)}</td>
                      </tr>
                    ))}
                    <tr className="border-t border-hairline font-semibold">
                      <td className="py-3">Total</td>
                      <td className="num py-3 text-right">{formatWeight(model.view.total, app.settings)}</td>
                      <td />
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
      <GeneralSummary model={model} settings={app.settings} expanded={expanded} onToggle={() => setExpanded((value) => !value)} />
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

function GeneralSummary({
  model,
  settings,
  expanded,
  onToggle,
}: {
  model: ReturnType<typeof readGeneral>;
  settings: Settings;
  expanded: boolean;
  onToggle: () => void;
}) {
  const view = model.view;
  return (
    <div role="status" className="fixed inset-x-0 bottom-14 z-20 border-t border-hairline bg-background px-5 py-2 lg:hidden">
      <button type="button" className="flex min-h-11 w-full items-center justify-between" aria-expanded={expanded} onClick={onToggle}>
        <span className="micro">Total weight · {view ? formatFactor(view.factor) : "—"}</span>
        {expanded ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
      </button>
      <strong className="num text-[34px] leading-none font-[650] tracking-tight">
        {view ? formatWeight(view.total, settings) : "—"}
      </strong>
      {expanded && view ? (
        <ul className="mt-2 text-sm">
          {view.lines.map((line) => (
            <li key={line.id} className="flex justify-between py-1">
              <span>{line.name}</span>
              <span>{formatWeight(line.grams, settings)}</span>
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
