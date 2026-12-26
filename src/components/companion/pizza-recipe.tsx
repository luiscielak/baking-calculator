"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowRight, Check, Minus, Plus, RotateCcw } from "lucide-react";
import { selectPizzaView } from "@/lib/companion-tabs";
import { parseDecimal } from "@/lib/format";
import {
  DEFAULT_PIZZA_BATCH,
  PIZZA_SIZES,
  PIZZA_STEPS,
  pizzaGrams,
  pizzaNumber,
  scalePizza,
  type PizzaBatch,
} from "@/lib/pizza";
import { usePizzaProgress } from "@/lib/recipe-progress";
import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import { cn } from "@/lib/utils";
import { Card } from "./shared";

// Keep the selected batch when moving between companion tabs.
let batch: PizzaBatch = DEFAULT_PIZZA_BATCH;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function setBatch(next: PizzaBatch) {
  batch = next;
  listeners.forEach((listener) => listener());
}

function BatchInput({
  label, value, min, max, integer = false, unit, onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  integer?: boolean;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState(false);
  return (
    <div className="min-w-0">
      <div className="underline-field">
        <input
          aria-label={label}
          aria-invalid={error || undefined}
          inputMode={integer ? "numeric" : "decimal"}
          className={cn("text-center font-semibold", integer ? "w-12" : "w-20")}
          value={draft ?? String(value)}
          onFocus={(event) => {
            setDraft(String(value));
            event.currentTarget.select();
          }}
          onChange={(event) => {
            const text = event.target.value;
            setDraft(text);
            const parsed = parseDecimal(text);
            if (parsed.ok && parsed.value >= min && parsed.value <= max && (!integer || Number.isInteger(parsed.value))) {
              setError(false);
              onChange(parsed.value);
            } else {
              setError(true);
            }
          }}
          onBlur={() => { setDraft(null); setError(false); }}
          onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
        />
        {unit ? <span className="text-sm text-secondary-text">{unit}</span> : null}
      </div>
      {error ? (
        <p role="alert" className="absolute mt-1 max-w-[220px] rounded-lg bg-card p-2 text-xs text-destructive shadow-[var(--shadow-md)] z-10">
          {integer ? "Enter a whole number from 1 to 8." : "Enter a weight from 50 to 2000 g."}
        </p>
      ) : null}
    </div>
  );
}

export function PizzaRecipe() {
  const app = useBaker();
  const current = useSyncExternalStore(subscribe, () => batch, () => DEFAULT_PIZZA_BATCH);
  const { balls, ballWeight } = current;
  const scaled = scalePizza(balls, ballWeight);
  const progress = usePizzaProgress();
  const done = progress.steps.filter(Boolean).length;
  const size = PIZZA_SIZES.find((item) => item.weight === ballWeight);
  const ballText = balls + (balls === 1 ? " ball" : " balls");
  const tags = [
    "Regular dough",
    "Cold ferment 2–4 days",
    ...(size ? [size.size + " pies"] : []),
    ballText + " · " + pizzaNumber(ballWeight) + " g each",
  ];
  const metrics = [
    { label: "Dough ball", value: pizzaNumber(ballWeight) + " g each" },
    { label: "Total flour", value: pizzaGrams(scaled.ingredients[0].grams) },
    { label: "Total water", value: pizzaGrams(scaled.ingredients[1].grams) },
    { label: "Hydration", value: "62%" },
  ];

  return (
    <div data-testid="pizza-recipe">
      <div className="mb-5 lg:mb-7">
        <p className="micro mb-2 !text-[var(--brand-soft-foreground)]">Recipe · Dough Guy formula</p>
        <h1 className="serif-title text-[32px] lg:text-[48px]">Pizza Dough</h1>
        <p className="mt-2 text-base leading-relaxed text-secondary-text">Cold-fermented pizza dough with active dry yeast.</p>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Recipe details">
          {tags.map((tag) => (
            <li key={tag} className="rounded-full bg-brand-soft px-3 py-1.5 text-sm font-medium text-[var(--brand-soft-foreground)]">{tag}</li>
          ))}
        </ul>
      </div>

      <dl className="mb-5 grid grid-cols-2 gap-3 lg:mb-8 lg:grid-cols-4 lg:gap-5" data-testid="pizza-summary">
        {metrics.map((metric) => (
          <div key={metric.label} className="min-w-0 rounded-2xl border border-hairline bg-card p-4 lg:p-5">
            <dt className="micro">{metric.label}</dt>
            <dd className="serif-title num mt-2 text-[26px] break-words lg:text-[32px]">{metric.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-8">
        <Card aria-labelledby="pizza-ingredients" className="!p-4 sm:!p-5 lg:!p-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="pizza-ingredients" className="serif-title text-[28px]">Ingredients</h2>
            <span className="text-sm text-secondary-text">{ballText} · {pizzaNumber(ballWeight)} g each</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-medium">Balls</span>
            <div className="relative inline-flex items-center gap-1 rounded-full bg-muted p-[3px]">
              <button
                type="button"
                aria-label="Decrease balls"
                disabled={balls <= 1}
                onClick={() => setBatch({ ...current, balls: Math.max(1, balls - 1) })}
                className="grid size-11 place-items-center rounded-full bg-thumb shadow-[var(--shadow-thumb)] disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <div className="relative w-12 [&>div>div]:border-0">
                <BatchInput label="Balls" value={balls} min={1} max={8} integer onChange={(value) => setBatch({ ...current, balls: value })} />
              </div>
              <button
                type="button"
                aria-label="Increase balls"
                disabled={balls >= 8}
                onClick={() => setBatch({ ...current, balls: Math.min(8, balls + 1) })}
                className="grid size-11 place-items-center rounded-full bg-thumb shadow-[var(--shadow-thumb)] disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <span className="font-medium">Ball weight</span>
              <div className="relative w-24">
                <BatchInput label="Ball weight in grams" value={ballWeight} min={50} max={2000} unit="g" onChange={(value) => setBatch({ ...current, ballWeight: value })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Ball weight: quick choices">
              {PIZZA_SIZES.map((item) => (
                <button
                  key={item.weight}
                  type="button"
                  aria-pressed={ballWeight === item.weight}
                  onClick={() => setBatch({ ...current, ballWeight: item.weight })}
                  className={cn(
                    "min-h-12 rounded-xl border px-1 py-2 text-sm font-medium",
                    ballWeight === item.weight
                      ? "border-[var(--brand)] bg-brand-soft text-[var(--brand-soft-foreground)]"
                      : "border-hairline bg-card text-secondary-text hover:bg-muted",
                  )}
                >
                  {item.weight} g · {item.size}
                </button>
              ))}
            </div>
          </div>

          <table className="mt-5 w-full table-fixed text-left" data-testid="pizza-ingredients">
            <colgroup>
              <col className="w-[46%]" />
              <col className="w-[29%]" />
              <col className="w-[25%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-hairline text-xs text-secondary-text">
                <th scope="col" className="py-2 font-medium">Ingredient</th>
                <th scope="col" className="py-2 text-right font-medium">Amount</th>
                <th scope="col" className="py-2 text-right font-medium">Baker&apos;s %</th>
              </tr>
            </thead>
            <tbody>
              {scaled.ingredients.map((item) => (
                <tr key={item.id} data-ingredient={item.id} className="border-b border-hairline">
                  <th scope="row" className="py-3 pr-2 font-normal">
                    {item.name}
                    {item.note ? <span className="block text-sm text-secondary-text">{item.note}</span> : null}
                  </th>
                  <td className="num py-3 text-right text-base font-medium sm:text-lg">{pizzaGrams(item.grams, item.id)}</td>
                  <td className="num py-3 text-right text-sm text-secondary-text">{item.pct}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="pt-3 font-semibold">Total dough</th>
                <td className="num pt-3 text-right text-base font-semibold sm:text-lg">{pizzaGrams(scaled.total)}</td>
                <td className="num pt-3 text-right text-sm text-secondary-text">170.2%</td>
              </tr>
            </tfoot>
          </table>
          <p className="mt-3 text-sm leading-relaxed text-secondary-text">
            Scaled from the original formula, which makes slightly more than the nominal batch weight. Divide evenly into {ballText}.
          </p>
          <button
            type="button"
            disabled={!app.ready}
            onClick={() => {
              baker.loadPizza(current);
              selectPizzaView("pizza-calculator");
            }}
            className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-[var(--brand-soft-foreground)] underline-offset-4 hover:underline disabled:opacity-50"
          >
            Open in Calculator <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </Card>

        <Card aria-labelledby="pizza-method" className="!p-4 sm:!p-5 lg:!p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="pizza-method" className="serif-title text-[28px]">Instructions</h2>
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
            {done} of {PIZZA_STEPS.length} steps done · saved on this device
          </p>
          <div className="mt-3 mb-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div className="h-full rounded-full bg-[var(--brand)] transition-[width] motion-reduce:transition-none" style={{ width: (done / PIZZA_STEPS.length) * 100 + "%" }} />
          </div>
          <ol>
            {PIZZA_STEPS.map((step, index) => {
              const checked = progress.steps[index];
              return (
                <li key={step} className="border-b border-hairline last:border-b-0">
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 py-2">
                    <span className="relative grid size-11 shrink-0 place-items-center">
                      <input
                        type="checkbox"
                        className="peer absolute inset-0 size-11 cursor-pointer opacity-0"
                        checked={checked}
                        onChange={() => progress.toggle(index)}
                        aria-label={"Step " + (index + 1) + ": " + step}
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none grid size-7 place-items-center rounded-lg border-[1.5px] text-xs font-semibold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]",
                          checked
                            ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-foreground)]"
                            : "border-[var(--input)] bg-card text-secondary-text",
                        )}
                      >
                        {checked ? <Check className="size-4" strokeWidth={3} /> : String(index + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <span className={cn("min-w-0 flex-1 text-base leading-relaxed", checked ? "text-secondary-text line-through" : "text-foreground")}>
                      {step}
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </div>
  );
}
