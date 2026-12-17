"use client";

import { useState } from "react";
import { solveRatios, viewSourdough, type SourdoughView } from "@/lib/calc";
import { formatLoafCount, formatWeight, parseDecimal } from "@/lib/format";
import { baker } from "@/lib/store";
import type { Settings, SourdoughSession } from "@/lib/types";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { ChoiceGroup, FieldError, Stepper, SwitchControl } from "@/components/controls";
import { Overlay } from "@/components/overlay";

type Focus = "hydration" | "salt" | "starter";

function numbersFrom(session: SourdoughSession) {
  return {
    water: session.water,
    salt: session.salt,
    starter: session.starter,
    starterHydrationPct: session.starterHydration,
    flours: session.flours,
    baseLoaves: session.baseLoaves,
    loaves: session.loaves,
  };
}

export function AdjustRatios({ focus, onClose }: { focus: Focus | "all"; onClose: () => void }) {
  const app = useBaker();
  const session = app.sourdough;
  const current = viewSourdough(numbersFrom(session), session.includeStarter);
  const seed = current.ok ? current : null;
  const [baseline] = useState(() => {
    const view = viewSourdough(numbersFrom(session), session.includeStarter);
    if (!view.ok) return null;
    return {
      hydration: view.hydration * 100,
      salt: view.saltPct * 100,
      starter: view.starterPct * 100,
      basis: session.includeStarter,
    };
  });
  const [hydration, setHydration] = useState(baseline?.hydration ?? 70);
  const [salt, setSalt] = useState(baseline?.salt ?? 0);
  const [starter, setStarter] = useState(baseline?.starter ?? 0);
  const [hydrationText, setHydrationText] = useState<string | null>(null);
  const [saltText, setSaltText] = useState<string | null>(null);
  const [starterText, setStarterText] = useState<string | null>(null);
  const [hold, setHold] = useState<"dough" | "loaves">("dough");
  const [fieldError, setFieldError] = useState<string | null>(null);

  if (!seed || !current.ok) {
    return (
      <Overlay title="Adjust ratios" onClose={onClose} placement="panel">
        <p className="text-sm text-destructive">! Fix the recipe before adjusting ratios.</p>
      </Overlay>
    );
  }

  const solvedRaw = solveRatios({
    hydrationPct: hydration,
    saltPct: salt,
    starterPct: starter,
    starterHydrationPct: session.starterHydration,
    includeStarter: session.includeStarter,
    hold,
    scaled: current.scaled,
    flourShares: current.scaled.flours,
  });
  const solved = fieldError ? ({ ok: false, error: fieldError } as const) : solvedRaw;
  const blocked = !solved.ok;

  function edit(kind: "hydration" | "salt" | "starter", text: string, setValue: (value: number) => void, setText: (value: string | null) => void) {
    setText(text);
    const parsed = parseDecimal(text);
    if (!parsed.ok) {
      setFieldError(parsed.error);
      return;
    }
    if (kind === "hydration" && parsed.value <= 0) {
      setFieldError("Hydration must be above 0%.");
      return;
    }
    if (parsed.value < 0) {
      setFieldError(kind === "salt" ? "Salt can't be negative." : "Starter % can't be negative.");
      return;
    }
    setFieldError(null);
    setValue(parsed.value);
  }

  function toggleBasis() {
    const next = !session.includeStarter;
    baker.setIncludeStarter(next);
    const view = viewSourdough(numbersFrom(session), next);
    if (!view.ok) return;
    setHydration(view.hydration * 100);
    setSalt(view.saltPct * 100);
    setStarter(view.starterPct * 100);
    setHydrationText(null);
    setSaltText(null);
    setStarterText(null);
    setFieldError(null);
  }

  function reset() {
    if (!baseline) return;
    baker.setIncludeStarter(baseline.basis);
    setHydration(baseline.hydration);
    setSalt(baseline.salt);
    setStarter(baseline.starter);
    setHydrationText(null);
    setSaltText(null);
    setStarterText(null);
    setHold("dough");
    setFieldError(null);
  }

  function apply() {
    if (!solved.ok) return;
    baker.applyRatioBatch(
      { water: solved.water, salt: solved.salt, starter: solved.starter, flours: solved.flours },
      hold,
    );
    onClose();
  }

  const doughLabel = `Total dough weight (${formatWeight(current.totalDough, app.settings)})`;
  const loafLabel = `Loaf count (${formatLoafCount(session.loaves)})`;

  return (
    <Overlay title="Adjust ratios" onClose={onClose} placement="panel" initial="first">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <RatioStepper
            label={session.includeStarter ? "True hydration" : "Hydration"}
            value={hydrationText ?? hydration.toFixed(1)}
            autoFocus={focus === "hydration" || focus === "all"}
            onChange={(text) => edit("hydration", text, setHydration, setHydrationText)}
            onStep={(delta) => {
              const next = Math.round((hydration + delta) * 10) / 10;
              if (next <= 0) {
                setFieldError("Hydration must be above 0%.");
                return;
              }
              setFieldError(null);
              setHydration(next);
              setHydrationText(null);
            }}
          />
          <RatioStepper
            label="Salt"
            value={saltText ?? salt.toFixed(1)}
            autoFocus={focus === "salt"}
            onChange={(text) => edit("salt", text, setSalt, setSaltText)}
            onStep={(delta) => {
              const next = Math.max(0, Math.round((salt + delta) * 10) / 10);
              setSalt(next);
              setSaltText(null);
              setFieldError(null);
            }}
          />
          <RatioStepper
            label="Starter"
            value={starterText ?? starter.toFixed(1)}
            autoFocus={focus === "starter"}
            onChange={(text) => edit("starter", text, setStarter, setStarterText)}
            onStep={(delta) => {
              const next = Math.max(0, Math.round((starter + delta) * 10) / 10);
              setStarter(next);
              setStarterText(null);
              setFieldError(null);
            }}
          />
          <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
            <div>
              <p className="font-medium">Include starter</p>
              <p className="text-xs text-muted-foreground">
                {session.includeStarter ? "of total flour incl. starter" : "added flour only"}
              </p>
            </div>
            <SwitchControl label="Include starter" checked={session.includeStarter} onCheckedChange={toggleBasis} />
          </div>
          <div>
            <p className="micro mb-2">Keep constant</p>
            <ChoiceGroup
              label="Keep constant"
              value={hold}
              onChange={setHold}
              options={[
                { id: "dough", label: doughLabel },
                { id: "loaves", label: loafLabel },
              ]}
            />
          </div>
        </div>
        <div>
          <p className="micro mb-2">Preview</p>
          <div aria-live="polite">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] tracking-widest text-secondary-text uppercase">
                  <th className="py-2 font-semibold">Ingredient</th>
                  <th className="py-2 text-right font-semibold">Before</th>
                  <th className="py-2 text-right font-semibold">After</th>
                </tr>
              </thead>
              <tbody>
                {current.lines.map((line) => {
                  const after = solved.ok ? afterGrams(line.key, solved) : null;
                  const changed = solved.ok && after !== null && differ(line.grams, after, app.settings);
                  return (
                    <tr key={line.key} className="border-t border-hairline">
                      <td className="py-2.5">{line.name}</td>
                      <td className="num py-2.5 text-right">{formatWeight(line.grams, app.settings)}</td>
                      <td className="num py-2.5 text-right">
                        {solved.ok && after !== null ? (
                          <>
                            {formatWeight(after, app.settings)}
                            {changed ? <span className="ml-1 font-bold text-[var(--brand-soft-foreground)]">•</span> : null}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t border-hairline font-semibold">
                  <td className="py-2.5">Total dough</td>
                  <td className="num py-2.5 text-right">{formatWeight(current.totalDough, app.settings)}</td>
                  <td className="num py-2.5 text-right">
                    {solved.ok ? formatWeight(hold === "dough" ? current.totalDough : solved.totalDough, app.settings) : "—"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          {!solved.ok ? <FieldError message={solved.error} /> : null}
          <p className="mt-3 text-xs text-muted-foreground">Changed rows are marked •</p>
        </div>
      </div>
      <div className="mt-auto flex gap-2">
        <Button variant="outline" className="flex-1" data-cancel onClick={reset}>
          Reset
        </Button>
        <Button variant="accent" className="flex-1" disabled={blocked} onClick={apply}>
          Apply
        </Button>
      </div>
    </Overlay>
  );
}

function RatioStepper({
  label,
  value,
  onChange,
  onStep,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onStep: (delta: number) => void;
  autoFocus?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="font-medium">{label}</span>
      <Stepper label={`${label} percent`} value={value} onChange={onChange} onStep={onStep} autoFocus={autoFocus} />
    </div>
  );
}

function afterGrams(
  key: string,
  solved: { water: number; salt: number; starter: number; flours: { id: string; grams: number }[] },
): number | null {
  if (key === "water") return solved.water;
  if (key === "salt") return solved.salt;
  if (key === "starter") return solved.starter;
  if (key.startsWith("flour:")) {
    const id = key.slice("flour:".length);
    return solved.flours.find((flour) => flour.id === id)?.grams ?? null;
  }
  return null;
}

function differ(left: number, right: number, settings: Settings) {
  return formatWeight(left, settings) !== formatWeight(right, settings);
}

export type { SourdoughView };
