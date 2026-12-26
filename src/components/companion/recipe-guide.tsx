"use client";

import { useState } from "react";
import { RecipeLoafPhoto, RecipePhotoGallery } from "./photos";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { FlourOptions } from "@/components/controls";
import { selectCompanionTab, selectPizzaView, useCompanionHash } from "@/lib/companion-tabs";
import { PizzaRecipe } from "./pizza-recipe";
import { useRecipeProgress } from "@/lib/recipe-progress";
import { SOURDOUGH_OG_ID } from "@/lib/recipes";
import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import type { FlourOptionId } from "@/lib/types";
import { g, loafText, OG_STARTER_PER_LOAF } from "@/lib/starter";
import { portionWeight } from "@/lib/portions";
import { cn } from "@/lib/utils";
import { Card, LoafPicker, RecommendedFlours, useCompanionLoaves } from "./shared";

const OPTIONS: { id: FlourOptionId; subtitle: string; flours: { name: string; grams: number }[] }[] = [
  { id: "A", subtitle: "Bread", flours: [{ name: "High-protein / bread flour", grams: 375 }] },
  {
    id: "B",
    subtitle: "Bread + einkorn",
    flours: [
      { name: "Bread flour", grams: 240 },
      { name: "Einkorn", grams: 135 },
    ],
  },
  {
    id: "C",
    subtitle: "Bread + AP + einkorn",
    flours: [
      { name: "Bread flour", grams: 150 },
      { name: "AP flour", grams: 110 },
      { name: "Einkorn", grams: 110 },
    ],
  },
];

const STEPS = [
  { title: "Mix", text: "Dissolve salt in water, stir in starter, mix flour by hand to a shaggy dough. Cover and rest 1–2 hrs." },
  { title: "Fold", text: "Scrape onto clean unfloured counter (wet fingers if sticky), fold all 4 sides in, turn into a tight ball. Return to covered bowl." },
  { title: "Bulk ferment", text: "4–5 hrs at room temp until puffy, domed, bubbly (~50–75% bigger)." },
  { title: "Shape", text: "Gently pull into a rectangle on a clean counter, fold all 4 sides in, flip seam-side down, rest 5–20 min. Flip seam-side up, stretch gently, roll tightly into a round or batard, place seam-side up in a well-floured banneton." },
  { title: "Proof", text: "Cover and proof 2 hrs at room temp, or overnight in the fridge." },
  { title: "Bake", text: "Preheat oven + Dutch oven to 480°F (250°C). Flip onto parchment, score, load into pot. Bake 20 min covered at 480°F, then uncovered at 425°F (220°C) for 15–25 min until deep golden brown." },
];

export function RecipeGuide() {
  const pizza = useCompanionHash() === "pizza";
  const switcher = (
    <div role="group" aria-label="Choose recipe" className="mb-5 grid w-full grid-cols-2 gap-1 rounded-full bg-muted p-1 sm:max-w-md lg:mb-7">
      <button
        type="button"
        aria-pressed={!pizza}
        onClick={() => selectCompanionTab("recipe")}
        className={cn("min-h-11 rounded-full px-3 text-[15px] font-medium", !pizza ? "bg-thumb font-semibold text-foreground shadow-[var(--shadow-thumb)]" : "text-secondary-text hover:text-foreground")}
      >
        Sourdough OG
      </button>
      <button
        type="button"
        aria-pressed={pizza}
        onClick={() => selectPizzaView("pizza")}
        className={cn("min-h-11 rounded-full px-3 text-[15px] font-medium", pizza ? "bg-thumb font-semibold text-foreground shadow-[var(--shadow-thumb)]" : "text-secondary-text hover:text-foreground")}
      >
        Pizza Dough
      </button>
    </div>
  );
  if (pizza) {
    return (
      <div className="mx-auto max-w-[1200px] px-5 pt-5 pb-28 lg:px-8 lg:pt-8 lg:pb-16">
        {switcher}
        <PizzaRecipe />
      </div>
    );
  }
  return <SourdoughRecipe switcher={switcher} />;
}

function SourdoughRecipe({ switcher }: { switcher: React.ReactNode }) {
  const app = useBaker();
  const [loaves, setLoaves] = useCompanionLoaves();
  const [localOption, setLocalOption] = useState<FlourOptionId>("A");
  const progress = useRecipeProgress();
  const linked = app.ready && app.sourdough.recipeId === SOURDOUGH_OG_ID && Boolean(app.sourdough.flourOptions);
  const linkedOption = app.sourdough.flourOption;
  const option: FlourOptionId = linked && linkedOption !== "custom" ? linkedOption : localOption;
  const selected = OPTIONS.find((item) => item.id === option) ?? OPTIONS[0];

  function chooseOption(id: FlourOptionId) {
    setLocalOption(id);
    if (linked) baker.selectFlourOption(id);
  }

  const ingredients = [
    { name: "Water", grams: 246 },
    { name: "Sea salt", grams: 12 },
    { name: "Active starter", detail: "100% hydration", grams: OG_STARTER_PER_LOAF },
    ...selected.flours,
  ];
  const total = ingredients.reduce((sum, item) => sum + item.grams, 0) * loaves;
  const done = progress.steps.filter(Boolean).length;

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-5 pb-28 lg:px-8 lg:pt-8 lg:pb-16">
      {switcher}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-8">
        <div className="min-w-0">
          <div className="aspect-video w-full overflow-hidden rounded-2xl border border-hairline bg-muted">
            <iframe
              src="https://www.youtube.com/embed/4r8irdLuUtc?start=1"
              title="Sourdough OG video walkthrough"
              className="size-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="mt-6 mb-5 flex items-center justify-between gap-4 lg:mb-7">
            <div className="min-w-0 flex-1">
              <p className="micro mb-2 !text-[var(--brand-soft-foreground)]">Recipe</p>
              <h1 className="serif-title text-[32px] whitespace-nowrap lg:text-[48px]">Sourdough OG</h1>
              <p className="mt-2 text-base leading-relaxed text-secondary-text">Everyday sourdough loaf, start to finish.</p>
            </div>
            <RecipeLoafPhoto />
          </div>
          <Card aria-labelledby="recipe-ingredients" className="mb-4">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="recipe-ingredients" className="serif-title text-[28px]">Ingredients</h2>
              <span className="text-sm text-secondary-text">{loafText(loaves)} · ~{g(total)} dough</span>
            </div>
            <LoafPicker label="Recipe loaves" value={loaves} onChange={setLoaves} quick={false} />
            <div className="mt-5">
              <p className="micro mb-2">Flour — pick one</p>
              <FlourOptions value={option} options={OPTIONS} onChange={chooseOption} />
            </div>
            <ul className="mt-4" data-testid="recipe-ingredients">
              {ingredients.map((item) => (
                <li key={item.name} className="flex items-baseline justify-between gap-3 border-b border-hairline py-3">
                  <span>
                    {item.name}
                    {"detail" in item && item.detail ? <span className="block text-sm text-secondary-text">{item.detail}</span> : null}
                  </span>
                  <span className="num shrink-0 text-xl font-medium">{g(item.grams * loaves)}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 pt-3">
              <span className="font-semibold">Total dough</span>
              <strong className="num text-2xl">{g(total)}</strong>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl bg-brand-soft px-3 py-2.5 text-[var(--brand-soft-foreground)]">
              <span className="font-semibold">Per loaf</span>
              <strong className="num text-lg" data-testid="recipe-per-loaf">{g(portionWeight(total, loaves) ?? NaN)} / loaf</strong>
            </div>
            {option === "C" ? (
              <p className="mt-3 text-sm leading-relaxed text-secondary-text">
                Opt C makes 756 g per loaf. The Calculator uses 155 g bread flour per loaf ({g(155 * loaves)} for this batch), for 761 g dough per loaf.
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => selectCompanionTab("calculator")}
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-[var(--brand-soft-foreground)] underline-offset-4 hover:underline"
            >
              Adjust hydration and ratios <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </Card>
          <RecommendedFlours compact />
        </div>

        <Card aria-labelledby="recipe-method">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="recipe-method" className="serif-title text-[28px]">Method</h2>
            <button
              type="button"
              onClick={progress.reset}
              disabled={done === 0}
              className="inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-full px-2 text-sm text-secondary-text hover:bg-muted disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset steps
            </button>
          </div>
          <p className="text-sm text-secondary-text" aria-live="polite">
            {done} of {STEPS.length} steps done · saved on this device
          </p>
          <div className="mt-3 mb-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full bg-[var(--brand)] transition-[width] motion-reduce:transition-none" style={{ width: `${(done / STEPS.length) * 100}%` }} />
          </div>
          <ol>
            {STEPS.map((step, index) => {
              const checked = progress.steps[index];
              return (
                <li key={step.title} className="border-b border-hairline last:border-b-0">
                  <label className="flex min-h-11 cursor-pointer items-start gap-2 py-3">
                    <span className="relative grid size-11 shrink-0 place-items-center">
                      <input
                        type="checkbox"
                        className="peer absolute inset-0 size-11 cursor-pointer opacity-0"
                        checked={checked}
                        onChange={() => progress.toggle(index)}
                        aria-label={`Step ${index + 1}: ${step.title}`}
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none grid size-7 place-items-center rounded-lg border-[1.5px] text-sm font-semibold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]",
                          checked
                            ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-foreground)]"
                            : "border-[var(--input)] bg-card text-secondary-text",
                        )}
                      >
                        {checked ? <Check className="size-4" strokeWidth={3} /> : index + 1}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1 pt-2">
                      <span className={cn("block text-lg leading-tight font-semibold", checked && "text-secondary-text line-through")}>
                        {step.title}
                      </span>
                      <span className={cn("mt-1.5 block text-base leading-relaxed", checked ? "text-secondary-text" : "text-foreground")}>
                        {step.text}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
      <RecipePhotoGallery />
    </div>
  );
}
