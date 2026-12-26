"use client";

import { useState } from "react";
import { RecipeLoafPhoto, RecipePhotoGallery } from "./photos";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { FlourOptions } from "@/components/controls";
import { selectCompanionTab } from "@/lib/companion-tabs";
import { useRecipeProgress } from "@/lib/recipe-progress";
import { SOURDOUGH_OG_ID } from "@/lib/recipes";
import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import type { FlourOptionId } from "@/lib/types";
import { g, loafText } from "@/lib/starter";
import { cn } from "@/lib/utils";
import { LoafPicker, RecommendedFlours, useCompanionLoaves } from "./shared";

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
    { name: "Active starter", detail: "100% hydration", grams: 128 },
    ...selected.flours,
  ];
  const total = ingredients.reduce((sum, item) => sum + item.grams, 0) * loaves;
  const done = progress.steps.filter(Boolean).length;

  return (
    <div className="sw-page">
      <div className="sw-recipe-hero">
        <div className="sw-recipe-intro">
          <div>
            <p className="micro sw-kicker"><span className="sw-square" aria-hidden="true" />Recipe + video</p>
            <h1>Sourdough OG<span className="sw-period">.</span></h1>
            <p className="sw-lead">Everyday sourdough loaf, start to finish.</p>
          </div>
          <dl className="sw-hero-specs">
            <div><dt className="micro">Hydration</dt><dd>65%</dd></div>
            <div><dt className="micro">Flour options</dt><dd>A / B / C</dd></div>
            <div><dt className="micro">Method</dt><dd>06 steps</dd></div>
          </dl>
        </div>
        <RecipeLoafPhoto />
      </div>


      <div className="sw-recipe-grid">
        <div className="sw-recipe-main">
          <figure className="sw-figure sw-video">
            <div className="sw-video-frame">
              <iframe
                src="https://www.youtube.com/embed/4r8irdLuUtc?start=1"
                title="Sourdough OG video walkthrough"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <figcaption className="sw-caption sw-caption-split">
              <span>VID. 01 — SOURDOUGH OG WALKTHROUGH</span>
              <span>YOUTUBE</span>
            </figcaption>
          </figure>

          <section className="sw-instrument" aria-labelledby="recipe-ingredients">
            <div className="sw-instrument-head">
              <div>
                <p className="micro">A / Formula</p>
                <h2 id="recipe-ingredients">Ingredients</h2>
              </div>
              <span className="sw-badge">{loafText(loaves)}</span>
            </div>
            <div className="sw-instrument-body">
              <LoafPicker label="Recipe loaves" value={loaves} onChange={setLoaves} quick={false} />
              <div className="mt-5">
                <p className="micro mb-2">Flour — pick one</p>
                <FlourOptions value={option} options={OPTIONS} onChange={chooseOption} />
              </div>
              <table className="sw-ledger">
                <caption className="sr-only">Sourdough OG ingredients</caption>
                <thead>
                  <tr><th scope="col">Ingredient</th><th scope="col">Weight</th></tr>
                </thead>
                <tbody data-testid="recipe-ingredients">
                  {ingredients.map((item) => (
                    <tr key={item.name}>
                      <td>
                        {item.name}
                        {"detail" in item && item.detail ? <span className="sw-ledger-detail">{item.detail}</span> : null}
                      </td>
                      <td className="num">{g(item.grams * loaves)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Total dough</th>
                    <td className="num">{g(total)}</td>
                  </tr>
                </tfoot>
              </table>
              {option === "C" ? (
                <p className="mt-3 text-sm leading-relaxed text-secondary-text">
                  Opt C makes <span className="num">756 g</span> per loaf. The Calculator uses <span className="num">155 g</span> bread flour per loaf (<span className="num">{g(155 * loaves)}</span> for this batch), for <span className="num">761 g</span> dough per loaf.
                </p>
              ) : null}
              <button type="button" onClick={() => selectCompanionTab("calculator")} className="sw-link mt-3">
                Adjust hydration and ratios <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </section>
          <RecommendedFlours compact />
        </div>

        <section className="sw-instrument sw-method" aria-labelledby="recipe-method">
          <div className="sw-instrument-head">
            <div>
              <p className="micro">B / Procedure</p>
              <h2 id="recipe-method">Method</h2>
            </div>
            <button
              type="button"
              onClick={progress.reset}
              disabled={done === 0}
              className="sw-reset"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset steps
            </button>
          </div>
          <div className="sw-progress-wrap">
            <p className="micro" aria-live="polite">
              {String(done).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")} steps done · saved on this device
            </p>
            <div className="sw-progress" aria-hidden="true">
              {STEPS.map((step, i) => <span key={step.title} className={i < done ? "is-done" : undefined} />)}
            </div>
          </div>
          <ol className="sw-steps">
            {STEPS.map((step, index) => {
              const checked = progress.steps[index];
              return (
                <li key={step.title} className={checked ? "is-done" : undefined}>
                  <label className="sw-step">
                    <span className="sw-step-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <span className="sw-step-copy">
                      <span className="sw-step-title">{step.title}</span>
                      <span className="sw-step-text">{step.text}</span>
                    </span>
                    <span className="sw-check-wrap">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => progress.toggle(index)}
                        aria-label={`Step ${index + 1}: ${step.title}`}
                      />
                      <span aria-hidden="true" className={cn("sw-check", checked && "is-checked")}>
                        {checked ? <Check className="size-4" strokeWidth={2.5} /> : null}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
      <RecipePhotoGallery />
    </div>
  );
}
