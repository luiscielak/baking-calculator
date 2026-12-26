"use client";

import { useState } from "react";
import { buildBatch, floursFromShare, sumFlour } from "@/lib/calc";
import { formatInputAmount, formatPct, formatWeight } from "@/lib/format";
import { baker } from "@/lib/store";
import type { Flour } from "@/lib/types";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { FieldError, UnderlineInput } from "@/components/controls";
import { Overlay } from "@/components/overlay";

export function RecipeFields({ mode }: { mode: "inline" | "page" }) {
  const app = useBaker();
  const session = app.sourdough;
  const settings = app.settings;
  const unit = settings.unit;
  const [blendOpen, setBlendOpen] = useState(false);
  const added = sumFlour(session.flours);

  return (
    <div className="space-y-1">
      {mode === "page" ? (
        <Labeled label="Name">
          <UnderlineInput
            label="Recipe name"
            value={session.name}
            align="left"
            inputMode="text"
            onChange={(value) => baker.setSourdoughName(value)}
          />
        </Labeled>
      ) : null}
      <Labeled label="Water">
        <UnderlineInput
          label="Water"
          unit={unit}
          value={textOf(session, "water", session.water, settings)}
          error={session.pending.water?.error}
          onChange={(value) => baker.setWater(value)}
        />
      </Labeled>
      <Labeled label="Sea salt">
        <UnderlineInput
          label="Sea salt"
          unit={unit}
          value={textOf(session, "salt", session.salt, settings)}
          error={session.pending.salt?.error}
          onChange={(value) => baker.setSalt(value)}
        />
      </Labeled>
      <Labeled label="Starter">
        <UnderlineInput
          label="Starter"
          unit={unit}
          value={textOf(session, "starter", session.starter, settings)}
          error={session.pending.starter?.error}
          onChange={(value) => baker.setStarter(value)}
        />
      </Labeled>
      <Labeled label="Starter hydration">
        <UnderlineInput
          label="Starter hydration"
          unit="%"
          value={session.pending.starterHydration?.text ?? trimNumber(session.starterHydration)}
          error={session.pending.starterHydration?.error}
          onChange={(value) => baker.setStarterHydration(value)}
        />
      </Labeled>
      <Labeled label="Base loaves">
        <UnderlineInput
          label="Base loaves"
          value={session.pending.baseLoaves?.text ?? trimNumber(session.baseLoaves)}
          error={session.pending.baseLoaves?.error}
          onChange={(value) => baker.setBaseLoaves(value)}
        />
      </Labeled>
      <p className="micro pt-4">Flours</p>
      <div className="space-y-3">
        {session.flours.map((flour) =>
          mode === "page" ? (
            <div key={flour.id} className="space-y-2 border-b border-hairline py-3">
              <UnderlineInput
                label={`${flour.name || "Flour"} name`}
                value={flour.name}
                align="left"
                inputMode="text"
                onChange={(value) => baker.setFlourName(flour.id, value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <UnderlineInput
                  label={`${flour.name || "Flour"} grams`}
                  unit={unit}
                  value={textOf(session, `flour:${flour.id}`, flour.grams, settings)}
                  error={session.pending[`flour:${flour.id}`]?.error}
                  onChange={(value) => baker.setFlourGrams(flour.id, value)}
                />
                <UnderlineInput
                  label={`${flour.name || "Flour"} share of added flour`}
                  unit="%"
                  value={
                    session.pending[`share:${flour.id}`]?.text ??
                    (added > 0 ? ((flour.grams / added) * 100).toFixed(1) : "0")
                  }
                  error={session.pending[`share:${flour.id}`]?.error}
                  onChange={(value) => baker.setFlourShare(flour.id, value)}
                />
              </div>
              <Button variant="ghost" size="sm" onClick={() => baker.removeFlour(flour.id)}>
                Remove {flour.name || "flour"}
              </Button>
            </div>
          ) : (
            <div key={flour.id} className="grid grid-cols-[minmax(0,1fr)_120px_auto] items-end gap-2">
              <UnderlineInput
                label={`${flour.name || "Flour"} name`}
                value={flour.name}
                align="left"
                inputMode="text"
                onChange={(value) => baker.setFlourName(flour.id, value)}
              />
              <UnderlineInput
                label={`${flour.name || "Flour"} grams`}
                unit={unit}
                value={textOf(session, `flour:${flour.id}`, flour.grams, settings)}
                error={session.pending[`flour:${flour.id}`]?.error}
                onChange={(value) => baker.setFlourGrams(flour.id, value)}
              />
              <Button variant="outline" size="sm" onClick={() => baker.removeFlour(flour.id)}>
                Remove
              </Button>
            </div>
          ),
        )}
      </div>
      {mode === "page" && session.flours.length > 0 ? (
        <p className="pt-2 text-sm text-secondary-text">
          Total added flour {formatWeight(added, settings)}
          {session.flours.length > 0 ? ` · base dough ${formatWeight(batchTotal(session), settings)}` : ""}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-3">
        <Button variant="outline" size="sm" onClick={() => baker.addFlour()}>
          + Add flour
        </Button>
        {mode === "inline" ? (
          <Button variant="outline" size="sm" onClick={() => setBlendOpen(true)}>
            Edit blend shares
          </Button>
        ) : null}
        {mode === "inline"
          ? session.flours.length === 0
            ? null
            : null
          : null}
      </div>
      {mode === "page" && session.flours.length === 0 ? (
        <Button variant="outline" className="mt-2" onClick={() => baker.addFlour()}>
          Add ingredients
        </Button>
      ) : null}
      {blendOpen ? <BlendDialog onClose={() => setBlendOpen(false)} /> : null}
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-center gap-2 border-b border-hairline py-2 sm:grid-cols-[160px_minmax(0,1fr)]">
      <span className="text-[15px]">{label}</span>
      {children}
    </div>
  );
}

function textOf(
  session: { pending: Record<string, { text: string }> },
  key: string,
  grams: number,
  settings: Parameters<typeof formatInputAmount>[1],
) {
  return session.pending[key]?.text ?? formatInputAmount(grams, settings);
}

function trimNumber(value: number) {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 1000) / 1000);
}

function batchTotal(session: { water: number; salt: number; starter: number; flours: Flour[]; starterHydration: number }) {
  return buildBatch(session.water, session.salt, session.starter, session.flours, session.starterHydration).totalDough;
}

function BlendDialog({ onClose }: { onClose: () => void }) {
  const app = useBaker();
  const session = app.sourdough;
  const [flours, setFlours] = useState<Flour[]>(session.flours.map((flour) => ({ ...flour })));
  const [error, setError] = useState<string | null>(null);
  const added = sumFlour(flours);
  const starterFlour = session.starter / (1 + session.starterHydration / 100);
  const totalIncl = added + starterFlour;

  function commitGrams(id: string, text: string) {
    const value = Number(text);
    if (!Number.isFinite(value)) {
      setError("Enter a number.");
      return;
    }
    if (value < 0) {
      setError("Flour can't be negative.");
      return;
    }
    setError(null);
    setFlours((current) => current.map((flour) => (flour.id === id ? { ...flour, grams: value } : flour)));
  }

  return (
    <Overlay title="Edit blend shares" onClose={onClose} placement="dialog" wide>
      <p className="text-sm text-secondary-text">
        Shares are of added flour. Changing a share keeps the added-flour total at {formatWeight(added, app.settings)}.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] tracking-widest text-secondary-text uppercase">
              <th className="py-2 font-semibold">Flour</th>
              <th className="py-2 text-right font-semibold">Grams</th>
              <th className="py-2 text-right font-semibold">Share of added</th>
              <th className="py-2 text-right font-semibold">Share of total</th>
            </tr>
          </thead>
          <tbody>
            {flours.map((flour) => (
              <tr key={flour.id} className="border-t border-hairline">
                <td className="py-2 pr-3">{flour.name || "Flour"}</td>
                <td className="py-2">
                  <UnderlineInput
                    label={`${flour.name} grams`}
                    unit={app.settings.unit}
                    value={formatInputAmount(flour.grams, app.settings)}
                    onChange={(value) => commitGrams(flour.id, value)}
                  />
                </td>
                <td className="py-2">
                  <UnderlineInput
                    label={`${flour.name} share of added flour`}
                    unit="%"
                    value={added > 0 ? ((flour.grams / added) * 100).toFixed(1) : "0"}
                    onChange={(value) => {
                      const parsed = Number(value);
                      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
                        setError("Share must be between 0 and 100.");
                        return;
                      }
                      setError(null);
                      setFlours(floursFromShare(flours, flour.id, parsed));
                    }}
                  />
                </td>
                <td className="num py-2 text-right text-muted-foreground">
                  {totalIncl > 0 ? formatPct(flour.grams / totalIncl) : "—"}
                </td>
              </tr>
            ))}
            <tr className="border-t border-hairline text-muted-foreground">
              <td className="py-2">Starter flour (rye)</td>
              <td className="num py-2 text-right">{formatWeight(starterFlour, app.settings)}</td>
              <td className="py-2 text-right">—</td>
              <td className="num py-2 text-right">{totalIncl > 0 ? formatPct(starterFlour / totalIncl) : "—"}</td>
            </tr>
            <tr className="border-t border-hairline font-semibold">
              <td className="py-2">Total flour</td>
              <td className="num py-2 text-right">{formatWeight(totalIncl, app.settings)}</td>
              <td />
              <td className="py-2 text-right">100%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <FieldError message={error ?? undefined} />
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" data-cancel onClick={onClose}>
          Cancel
        </Button>
        <Button
          className="flex-1"
          onClick={() => {
            if (error) return;
            baker.replaceFlours(flours);
            onClose();
          }}
        >
          Apply
        </Button>
      </div>
    </Overlay>
  );
}
