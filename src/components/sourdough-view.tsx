"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { isSourdoughEmpty, viewSourdough, type IngredientLine, type SourdoughView } from "@/lib/calc";
import { portionWeight } from "@/lib/portions";
import {
  flourBlendPhrase,
  formatFactor,
  formatInputAmount,
  formatLoafCount,
  formatLoaves,
  formatPct,
  formatWeight,
} from "@/lib/format";
import { sourdoughLibrary, baker } from "@/lib/store";
import type { Settings, SourdoughSession } from "@/lib/types";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { FlourOptions, Mark, Micro, Stepper, SwitchControl, UnderlineInput } from "@/components/controls";
import { LoadingScreen } from "@/components/shell";
import { RecipePicker } from "@/components/recipe-picker";
import { RecipeFields } from "@/components/recipe-fields";
import { AdjustRatios } from "@/components/adjust-ratios";
import { Overlay } from "@/components/overlay";
import { cn } from "@/lib/utils";
import { CalculatorFeed, JumpToFeed } from "@/components/companion/calculator-feed";
import { PIZZA_DOUGH_ID } from "@/lib/pizza";
import { selectPizzaView } from "@/lib/companion-tabs";

type Focus = "hydration" | "salt" | "starter" | "all";

export function SourdoughView({ includePizza = false }: { includePizza?: boolean }) {
  const app = useBaker();
  const session = app.sourdough;
  const [adjust, setAdjust] = useState<Focus | null>(null);
  const [help, setHelp] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  if (!app.ready) return <LoadingScreen />;

  const model = readModel(session);
  const invalid = !model.empty && !model.view;
  const library = sourdoughLibrary(app);
  const groups = groupsFor(library);
  if (includePizza) {
    const pizzaOption = { id: PIZZA_DOUGH_ID, label: "Pizza Dough (Dough Guy)", detail: "Active dry yeast · no starter needed" };
    const builtin = groups.find((group) => group.name === "Built-in");
    if (builtin) builtin.options.push(pizzaOption);
    else groups.unshift({ name: "Built-in", options: [pizzaOption] });
  }
  function selectRecipe(id: string) {
    if (includePizza && id === PIZZA_DOUGH_ID) {
      baker.loadPizza();
      selectPizzaView("pizza-calculator");
    } else {
      baker.loadSourdough(id);
    }
  }

  function save() {
    const result = baker.saveSourdough();
    if (result.needsName) setSaveOpen(true);
  }

  return (
    <>
      <div className="mx-auto max-w-[640px] px-5 pt-2 pb-5 lg:hidden">
        <div className="mt-4 border-b border-hairline pb-3">
          <Micro>Recipe</Micro>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <RecipePicker
                label="Recipe"
                value={session.recipeId}
                groups={groups}
                onSelect={selectRecipe}
              />
            </div>
            <button type="button" className="mt-2 min-h-11 min-w-11 shrink-0 underline underline-offset-4" onClick={save}>
              Save
            </button>
          </div>
        </div>
        {session.flourOptions ? (
          <div className="border-b border-hairline py-4">
            <Micro className="mb-2">Flour option</Micro>
            <FlourOptions
              value={session.flourOption}
              options={session.flourOptions}
              onChange={(id) => baker.selectFlourOption(id)}
            />
            {session.flourOption === "custom" ? (
              <p className="mt-2 text-sm text-secondary-text">Custom blend. Pick A, B, or C to restore a preset.</p>
            ) : null}
          </div>
        ) : null}
        <ScaleRow session={session} settings={app.settings} />
        <div className="pt-4"><JumpToFeed /></div>
        <section className="pt-4">
          <div className="mb-1 flex items-baseline justify-between">
            <Micro>Ingredients</Micro>
            <span className="text-xs text-muted-foreground">({app.settings.unit})</span>
          </div>
          {model.empty ? (
            <EmptyState />
          ) : (
            <>
              {model.error ? <p className="mb-2 text-sm text-destructive">! {model.error}</p> : null}
              <IngredientList lines={model.view?.lines ?? placeholderLines(session)} view={model.view} settings={app.settings} changed={session.changed} invalid={invalid} />
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 py-3">
                <span className="font-semibold">Total dough</span>
                <span className="num text-[26px] font-semibold tracking-tight">
                  {model.view ? formatWeight(model.view.totalDough, app.settings) : "—"}
                </span>
              </div>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl bg-brand-soft px-3 py-3 text-[var(--brand-soft-foreground)]">
                <span className="font-semibold">Per loaf</span>
                <span className="num text-xl font-semibold" data-testid="per-loaf">
                  {loafPortion(model, session, app.settings)}
                </span>
              </div>
            </>
          )}
          <Button variant="outline" className="mt-2 w-full" render={<Link href="/edit" />}>
            Edit recipe / blend
          </Button>
        </section>
        <RatioBlock
          model={model}
          session={session}
          settings={app.settings}
          help={help}
          setHelp={setHelp}
          onAdjust={setAdjust}
        />
        <Button variant="secondary" className="mt-4 w-full" onClick={() => setSaveOpen(true)}>
          Save as new recipe
        </Button>
      </div>

      <div className="mx-auto hidden max-w-[1200px] lg:block">
        <div className="grid grid-cols-[minmax(0,42%)_minmax(0,58%)]">
          <div className="border-r border-hairline px-8 py-6">
            <Micro>Recipe</Micro>
            <RecipePicker
              label="Recipe"
              value={session.recipeId}
              groups={groups}
              onSelect={selectRecipe}
            />
            {session.flourOptions ? (
              <div className="mt-5 border-t border-hairline pt-4">
                <Micro className="mb-2">Flour option</Micro>
                <FlourOptions
                  value={session.flourOption}
                  options={session.flourOptions}
                  onChange={(id) => baker.selectFlourOption(id)}
                />
                {session.flourOption === "custom" ? (
                  <p className="mt-2 text-sm text-secondary-text">Custom blend. Pick A, B, or C to restore a preset.</p>
                ) : null}
              </div>
            ) : null}
            <div className="mt-2 border-t border-hairline pt-4">
              <Micro className="mb-3">Scale</Micro>
              <ScaleRow session={session} settings={app.settings} />
              <div className="mt-4"><JumpToFeed /></div>
            </div>
            <div className="mt-2 border-t border-hairline pt-4">
              <Micro className="mb-1">Recipe ingredients (base, {formatLoafCount(session.baseLoaves)}) · inline editing</Micro>
              <RecipeFields mode="inline" />
            </div>
          </div>
          <div className="px-8 py-6">
            <Hero model={model} session={session} settings={app.settings} />
            <div className="mt-6">
              <div className="mb-2 flex items-baseline justify-between">
                <Micro>
                  Ingredients
                  {session.flourOption !== "custom" ? ` · Opt ${session.flourOption}` : ""} · {formatLoafCount(session.loaves)} ({formatFactor(model.view?.factor ?? NaN)})
                </Micro>
                <span className="text-xs text-muted-foreground">({app.settings.unit})</span>
              </div>
              {model.empty ? (
                <EmptyState />
              ) : (
                <ResultsTable model={model} session={session} settings={app.settings} invalid={invalid} />
              )}
            </div>
            <RatioBlock
              model={model}
              session={session}
              settings={app.settings}
              help={help}
              setHelp={setHelp}
              onAdjust={setAdjust}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-hairline px-8 py-4">
          <Button variant="ghost" onClick={() => baker.resetSourdough()}>
            Reset to recipe
          </Button>
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" onClick={save}>
              Save
            </Button>
            <Button onClick={() => setSaveOpen(true)}>Save as new recipe</Button>
          </div>
        </div>
      </div>

      <CalculatorFeed />
      <SummaryBar
        model={model}
        session={session}
        settings={app.settings}
        expanded={expanded}
        onToggle={() => setExpanded((value) => !value)}
        invalid={invalid}
      />
      <p className="sr-only" aria-live="polite">
        {liveText(model, app.settings)}
      </p>
      {adjust ? <AdjustRatios focus={adjust === "all" ? "hydration" : adjust} onClose={() => setAdjust(null)} /> : null}
      {saveOpen ? (
        <SaveRecipeDialog
          initial={`${session.name} copy`}
          onClose={() => setSaveOpen(false)}
          onSave={(name) => {
            baker.saveSourdough(name);
            setSaveOpen(false);
          }}
        />
      ) : null}
    </>
  );
}

function readModel(session: SourdoughSession) {
  const numbers = {
    water: session.water,
    salt: session.salt,
    starter: session.starter,
    starterHydrationPct: session.starterHydration,
    flours: session.flours,
    baseLoaves: session.baseLoaves,
    loaves: session.loaves,
  };
  const pending = Object.values(session.pending);
  const empty = pending.length === 0 && isSourdoughEmpty(numbers);
  if (empty) return { empty: true as const, error: null, view: null };
  if (pending.length > 0) return { empty: false as const, error: pending[0].error, view: null };
  const view = viewSourdough(numbers, session.includeStarter);
  if (!view.ok) return { empty: false as const, error: view.error, view: null };
  return { empty: false as const, error: null, view };
}

function groupsFor(recipes: { id: string; name: string; builtin?: boolean; baseLoaves: number }[]) {
  return [
    {
      name: "Built-in",
      options: recipes.filter((recipe) => recipe.builtin).map((recipe) => ({ id: recipe.id, label: recipe.name, detail: "A Bread · B +einkorn · C +AP" })),
    },
    {
      name: "Saved",
      options: recipes.filter((recipe) => !recipe.builtin).map((recipe) => ({ id: recipe.id, label: recipe.name })),
    },
  ].filter((group) => group.options.length > 0);
}

function placeholderLines(session: SourdoughSession): IngredientLine[] {
  return [
    { key: "water", name: "Water", grams: session.water, pct: null },
    { key: "salt", name: "Sea salt", grams: session.salt, pct: null },
    { key: "starter", name: "Starter", detail: `${trim(session.starterHydration)}% hydration`, grams: session.starter, pct: null },
    ...session.flours.map((flour) => ({ key: `flour:${flour.id}`, name: flour.name || "Flour", grams: flour.grams, pct: null })),
  ];
}

function trim(value: number) {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
}

function IngredientList({
  lines,
  view,
  settings,
  changed,
  invalid,
}: {
  lines: IngredientLine[];
  view: SourdoughView | null;
  settings: Settings;
  changed: string[];
  invalid: boolean;
}) {
  return (
    <div>
      {lines.map((line) => {
        const marked = changed.includes(line.key);
        const label = invalid
          ? `${line.name}, unavailable`
          : `${line.name}, ${formatWeight(line.grams, settings)}, ${line.pct === null ? "" : `${formatPct(line.pct)} of total flour`}`;
        return (
          <div key={line.key} className={cn("flex items-baseline justify-between gap-3 border-b border-hairline py-3", marked && "changed-flash")} aria-label={label}>
            <div>
              <p>{line.name}</p>
              {line.detail ? <p className="text-xs text-muted-foreground">{line.detail}</p> : null}
            </div>
            <p className="num text-[22px] font-medium tracking-tight">
              {invalid || !view ? "—" : formatWeight(line.grams, settings)}
              {!invalid && view && line.pct !== null ? (
                <span className="ml-2 text-xs font-normal text-muted-foreground">· {formatPct(line.pct)}</span>
              ) : null}
              <Mark on={marked && !invalid} />
            </p>
          </div>
        );
      })}
    </div>
  );
}

function ResultsTable({
  model,
  session,
  settings,
  invalid,
}: {
  model: ReturnType<typeof readModel>;
  session: SourdoughSession;
  settings: Settings;
  invalid: boolean;
}) {
  const lines = model.view?.lines ?? placeholderLines(session);
  return (
    <table className="w-full">
      <thead>
        <tr className="text-left text-[11px] tracking-widest text-secondary-text uppercase">
          <th className="py-2 font-semibold">Ingredient</th>
          <th className="py-2 text-right font-semibold">{settings.unit === "oz" ? "Ounces" : "Grams"}</th>
          <th className="py-2 text-right font-semibold">Baker&apos;s %</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          <tr key={line.key} className="border-t border-hairline">
            <td className="py-3">
              {line.name}
              {line.detail ? <span className="ml-2 text-xs text-muted-foreground">({line.detail})</span> : null}
              {session.changed.includes(line.key) && !invalid ? <span className="ml-1 text-[var(--brand-soft-foreground)]">•</span> : null}
            </td>
            <td className="num py-3 text-right text-[19px] font-medium">
              {invalid || !model.view ? "—" : formatWeight(line.grams, settings)}
            </td>
            <td className="num py-3 text-right text-sm text-muted-foreground">
              {invalid || !model.view || line.pct === null ? "—" : formatPct(line.pct)}
            </td>
          </tr>
        ))}
        <tr className="border-t border-hairline">
          <td className="py-3 font-semibold">Total dough</td>
          <td className="num py-3 text-right text-[22px] font-semibold">
            {model.view ? formatWeight(model.view.totalDough, settings) : "—"}
          </td>
          <td />
        </tr>
        <tr className="border-t border-hairline">
          <td className="py-3 font-semibold">Per loaf</td>
          <td className="num py-3 text-right text-lg font-semibold">{loafPortion(model, session, settings)}</td>
          <td />
        </tr>
      </tbody>
    </table>
  );
}

function ScaleRow({ session, settings }: { session: SourdoughSession; settings: Settings }) {
  const scaleBlocked = Boolean(session.pending.loaves || session.pending.target);
  return (
    <div className="border-b border-hairline py-4 lg:border-b-0 lg:py-0">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p>Loaves</p>
          <p className="text-xs text-muted-foreground">
            Factor{" "}
            {scaleBlocked || !(session.baseLoaves > 0) ? "—" : formatFactor(session.loaves / session.baseLoaves)}
          </p>
        </div>
        <div className="text-right">
          <StepperLoaves session={session} />
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-sm text-secondary-text">or target dough</p>
        <div className="w-40">
          <UnderlineInput
            label="Target dough"
            unit={settings.unit}
            value={
              session.pending.target?.text ??
              (session.pending.loaves ? "—" : formatInputAmount(session.targetDough, settings))
            }
            error={session.pending.target?.error}
            onChange={(value) => baker.setTargetDough(value)}
          />
        </div>
      </div>
    </div>
  );
}

function StepperLoaves({ session }: { session: SourdoughSession }) {
  return (
    <Stepper
      label="Loaves"
      value={session.pending.loaves?.text ?? formatLoaves(session.loaves)}
      error={session.pending.loaves?.error}
      decreaseDisabled={session.loaves - 1 <= 0 && !session.pending.loaves}
      onChange={(value) => baker.setLoaves(value)}
      onStep={(delta) => baker.stepLoaves(delta)}
    />
  );
}

function Hero({
  model,
  session,
  settings,
}: {
  model: ReturnType<typeof readModel>;
  session: SourdoughSession;
  settings: Settings;
}) {
  const view = model.view;
  const option = session.flourOption === "custom" ? "Custom blend" : `Opt ${session.flourOption}`;
  return (
    <div className="flex items-end justify-between gap-6 border-b border-foreground pb-4">
      <div>
        <span className="micro">
          Total dough · {session.pending.loaves ? "—" : formatLoafCount(session.loaves)} · {view ? formatFactor(view.factor) : "—"}
        </span>
        <p className="num mt-1 text-[64px] leading-[0.95] font-semibold tracking-[-0.04em]">
          {view ? formatWeight(view.totalDough, settings, false) : "—"}
          {view ? <span className="ml-2 inline-block text-2xl font-medium tracking-normal text-secondary-text">{settings.unit}</span> : null}
        </p>
        <p className="num mt-3 inline-flex flex-wrap items-baseline gap-x-2 rounded-xl bg-brand-soft px-3 py-2 text-[var(--brand-soft-foreground)]">
          <span className="text-sm font-medium">Per loaf</span>
          <strong className="text-xl font-semibold">{loafPortion(model, session, settings)}</strong>
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {option}
          {session.flours.length > 0 ? ` · ${flourBlendPhrase(session.flours, settings)} per loaf` : ""}
        </p>
      </div>
      <div className="text-right">
        <span className="micro">{session.includeStarter ? "True hydration" : "Hydration"}</span>
        <p className="num mt-1 text-[40px] leading-[0.95] font-semibold tracking-[-0.03em] text-[var(--brand)]">
          {view ? formatPct(view.hydration) : "—"}
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {view
            ? `${session.includeStarter ? "incl. starter" : "added flour only"} · salt ${formatPct(view.saltPct)} · starter ${formatPct(view.starterPct)}`
            : model.error ?? "—"}
        </p>
      </div>
    </div>
  );
}

function RatioBlock({
  model,
  session,
  settings,
  help,
  setHelp,
  onAdjust,
}: {
  model: ReturnType<typeof readModel>;
  session: SourdoughSession;
  settings: Settings;
  help: boolean;
  setHelp: (value: boolean) => void;
  onAdjust: (focus: Focus) => void;
}) {
  const view = model.view;
  const disabled = !view;
  return (
    <section className="border-t border-hairline pt-4">
      <Micro className="mb-2">Ratios & controls</Micro>
      <div className="flex items-center justify-between gap-3 py-2">
        <div>
          <p className="font-medium">Include starter</p>
          <p className="text-xs text-muted-foreground">{view?.basisLabel ?? (session.includeStarter ? "of total flour incl. starter" : "added flour only")}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-sm hover:bg-muted"
            aria-expanded={help}
            aria-controls="basis-help"
            onClick={() => setHelp(!help)}
          >
            <span className="sr-only">About baker&apos;s percentage basis</span>?
          </button>
          <SwitchControl
            label="Include starter"
            checked={session.includeStarter}
            onCheckedChange={(checked) => baker.setIncludeStarter(checked)}
          />
        </div>
      </div>
      {help ? (
        <p id="basis-help" className="mb-3 text-sm text-secondary-text">
          When this is on, baker&apos;s percentages use total flour: the flour you add plus the flour in the starter.
          True hydration is total water divided by that flour. When it is off, percentages use only the flour and water you add, and the starter stays its own ingredient. Starter flour is shown as rye.
        </p>
      ) : null}
      <RatioButton
        label={session.includeStarter ? "True hydration" : "Hydration"}
        value={view ? formatPct(view.hydration) : "—"}
        caption={
          view
            ? `${formatWeight(view.hydrationWater, settings)} water / ${formatWeight(view.hydrationFlour, settings)} flour`
            : undefined
        }
        accent
        marked={false}
        disabled={disabled}
        onClick={() => onAdjust("hydration")}
      />
      <RatioButton
        label="Salt"
        value={view ? formatPct(view.saltPct) : "—"}
        disabled={disabled}
        onClick={() => onAdjust("salt")}
      />
      <RatioButton
        label="Starter (inoculation)"
        value={view ? formatPct(view.starterPct) : "—"}
        caption={view?.prefermentedPct !== null && view?.prefermentedPct !== undefined ? `flour from starter ${formatPct(view.prefermentedPct)}` : undefined}
        disabled={disabled}
        onClick={() => onAdjust("starter")}
      />
      {view && view.blend.length > 0 ? (
        <div className="pt-3">
          <p className="text-sm text-secondary-text">
            Flour blend · {session.includeStarter ? "share of total flour" : "share of added flour"}
          </p>
          <div className="mt-2 flex h-1 gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            {view.blend.map((line, index) => (
              <span
                key={line.key}
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(0, line.pct) * 100}%`,
                  background: line.key === "starter-flour" ? "var(--input)" : "var(--brand)",
                  opacity: line.key === "starter-flour" ? 1 : Math.max(0.35, 1 - index * 0.25),
                }}
              />
            ))}
          </div>
          <ul className="mt-2">
            {view.blend.map((line) => (
              <li key={line.key} className="flex justify-between py-1 text-sm">
                <span>{line.name}</span>
                <span className="num">{formatPct(line.pct)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : model.error ? (
        <p className="pt-3 text-sm text-destructive">! {model.error}</p>
      ) : (
        <p className="pt-3 text-sm text-secondary-text">Enter flour, water, and starter to see ratios.</p>
      )}
      <Button variant="accent" className="mt-3" disabled={disabled} onClick={() => onAdjust("all")}>
        Adjust ratios
      </Button>
    </section>
  );
}

function RatioButton({
  label,
  value,
  caption,
  accent,
  disabled,
  onClick,
}: {
  label: string;
  value: string;
  caption?: string;
  accent?: boolean;
  marked?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex min-h-11 w-full items-center justify-between gap-3 border-b border-hairline py-2 text-left disabled:opacity-50"
    >
      <span>
        {label}
        {caption ? <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{caption}</span> : null}
      </span>
      <span className={cn("num text-xl font-medium", accent && "text-2xl font-semibold text-[var(--brand)]")}>
        {value}
        <span className="ml-2 text-xs font-normal text-secondary-text underline decoration-[var(--input)] underline-offset-[3px]">
          edit
        </span>
      </span>
    </button>
  );
}

function SummaryBar({
  model,
  session,
  settings,
  expanded,
  onToggle,
  invalid,
}: {
  model: ReturnType<typeof readModel>;
  session: SourdoughSession;
  settings: Settings;
  expanded: boolean;
  onToggle: () => void;
  invalid: boolean;
}) {
  const view = model.view;
  return (
    <div
      role="status"
      aria-label="Scaled grams summary"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-background px-5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <button type="button" className="flex min-h-11 w-full items-center justify-between" aria-expanded={expanded} onClick={onToggle}>
        <span className="micro">
          Total dough · {view ? formatFactor(view.factor) : "—"} · {session.includeStarter ? "true hydration" : "hydration"}{" "}
          <b className="text-[var(--brand)]">{view ? formatPct(view.hydration) : "—"}</b>
        </span>
        {expanded ? <ChevronDown className="size-4" aria-hidden="true" /> : <ChevronUp className="size-4" aria-hidden="true" />}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <strong className="num shrink-0 text-[32px] leading-none font-[650] tracking-[-0.03em] whitespace-nowrap">
          {view ? formatWeight(view.totalDough, settings) : "—"}
        </strong>
        <span className="num rounded-xl bg-brand-soft px-3 py-1.5 text-lg leading-tight font-semibold text-[var(--brand-soft-foreground)]" data-testid="sticky-per-loaf">
          {loafPortion(model, session, settings)}
        </span>
      </div>
      <div className="mt-1.5 flex items-baseline gap-3">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-secondary-text">
          {(view?.lines ?? placeholderLines(session)).map((line) => (
            <span key={line.key}>
              {short(line.name)} <b className="text-foreground">{invalid || !view ? "—" : formatWeight(line.grams, settings, false)}</b>
              {session.changed.includes(line.key) && view ? " •" : ""}
            </span>
          ))}
        </div>
      </div>
      {expanded && view ? (
        <ul className="mt-2 border-t border-hairline pt-2 text-sm">
          {view.lines.map((line) => (
            <li key={line.key} className="flex justify-between py-1">
              <span>{line.name}</span>
              <span className="num">{formatWeight(line.grams, settings)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function loafPortion(model: ReturnType<typeof readModel>, session: SourdoughSession, settings: Settings): string {
  const each = model.view ? portionWeight(model.view.totalDough, session.loaves) : null;
  return each === null ? "—" : `${formatWeight(each, settings)} / loaf`;
}

function short(name: string) {
  if (name === "Sea salt") return "Salt";
  if (name.endsWith(" flour")) return name.replace(/ flour$/, "");
  return name;
}

function EmptyState() {
  return (
    <div className="py-8">
      <p className="font-medium">No ingredients yet.</p>
      <p className="mt-1 text-sm text-secondary-text">Enter flour, water, and starter to see ratios.</p>
      <Button variant="accent" className="mt-4" render={<Link href="/edit" />}>
        Add ingredients
      </Button>
    </div>
  );
}

function liveText(model: ReturnType<typeof readModel>, settings: Settings) {
  if (model.empty) return "No ingredients yet.";
  if (!model.view) return `Results unavailable. ${model.error ?? ""}`;
  return `Total dough ${formatWeight(model.view.totalDough, settings)}. Hydration ${formatPct(model.view.hydration)}.`;
}

export function SaveRecipeDialog({
  initial,
  onClose,
  onSave,
}: {
  initial: string;
  onClose: () => void;
  onSave: (name: string) => void;
}) {
  const [name, setName] = useState(initial);
  return (
    <Overlay title="Save as new recipe" onClose={onClose}>
      <label className="block text-sm text-secondary-text" htmlFor="save-name">
        Name
      </label>
      <div className="underline-field">
        <input
          id="save-name"
          data-autofocus
          className="text-left"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" data-cancel onClick={onClose}>
          Cancel
        </Button>
        <Button
          className="flex-1"
          onClick={() => {
            if (!name.trim()) return;
            onSave(name.trim());
          }}
        >
          Save
        </Button>
      </div>
    </Overlay>
  );
}
