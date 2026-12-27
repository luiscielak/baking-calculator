"use client";

import { useId, useState } from "react";
import { Minus, Plus, Wheat } from "lucide-react";
import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import { SOURDOUGH_OG_ID } from "@/lib/recipes";
import { formatLoaves } from "@/lib/format";
import { g, type OvernightFeed, type RampStep } from "@/lib/starter";
import { cn } from "@/lib/utils";

export const MAX_LOAVES = 99;

/** Share the batch size with the calculator while it is on Sourdough OG. */
export function useCompanionLoaves(): [number, (value: number) => void] {
  const app = useBaker();
  const [local, setLocal] = useState(1);
  const linked = app.ready && app.sourdough.recipeId === SOURDOUGH_OG_ID;
  if (linked) {
    return [app.sourdough.loaves, (value) => baker.setLoaves(String(value))];
  }
  return [local, setLocal];
}

export function LoafPicker({
  label,
  value,
  onChange,
  quick = true,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  quick?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [restored, setRestored] = useState<number | null>(null);
  const id = useId();
  const messageId = `${id}-message`;
  const showRestored = !error && restored !== null && restored === value;

  function choose(next: number) {
    setDraft(null);
    setError(false);
    setRestored(null);
    onChange(next);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor={id} className="font-medium">{label}</label>
        <div className="inline-flex items-center gap-1 rounded-full bg-muted p-[3px]">
          <button
            type="button"
            aria-label={`Decrease ${label.toLowerCase()}`}
            disabled={value <= 1}
            onClick={() => choose(Math.max(1, Math.ceil(value) - 1))}
            className="grid size-11 place-items-center rounded-full bg-thumb shadow-[var(--shadow-thumb)] disabled:opacity-40"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <input
            id={id}
            aria-invalid={error || undefined}
            aria-describedby={error || showRestored ? messageId : undefined}
            inputMode="numeric"
            className="h-11 w-14 min-w-0 rounded-lg bg-transparent text-center text-xl font-semibold"
            value={draft ?? formatLoaves(value)}
            onFocus={(event) => {
              setDraft(formatLoaves(value));
              event.currentTarget.select();
            }}
            onChange={(event) => {
              const text = event.target.value;
              setDraft(text);
              setRestored(null);
              const next = Number(text);
              if (/^\d+$/.test(text) && next >= 1 && next <= MAX_LOAVES) {
                setError(false);
                onChange(next);
              } else {
                setError(true);
              }
            }}
            onBlur={() => {
              if (error) setRestored(value);
              setDraft(null);
              setError(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          <button
            type="button"
            aria-label={`Increase ${label.toLowerCase()}`}
            disabled={value >= MAX_LOAVES}
            onClick={() => choose(Math.min(MAX_LOAVES, Math.floor(value) + 1))}
            className="grid size-11 place-items-center rounded-full bg-thumb shadow-[var(--shadow-thumb)] disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      {error ? (
        <p id={messageId} role="alert" className="mt-2 text-sm text-destructive">
          Enter a whole number from 1 to {MAX_LOAVES}.
        </p>
      ) : null}
      <p id={showRestored ? messageId : undefined} role="status" className={showRestored ? "mt-2 text-sm text-secondary-text" : "sr-only"}>
        {showRestored ? `Invalid entry. Restored to ${formatLoaves(value)} ${value === 1 ? "loaf" : "loaves"}.` : ""}
      </p>
      {quick ? (
        <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label={`${label}: quick choices`}>
          {[1, 2, 3, 4].map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={value === count}
              onClick={() => choose(count)}
              className={cn(
                "min-h-11 rounded-xl border px-1 text-[14px] font-medium whitespace-nowrap",
                value === count
                  ? "border-[var(--brand)] bg-brand-soft text-[var(--brand-soft-foreground)]"
                  : "border-[var(--input)] bg-card text-secondary-text hover:bg-muted",
              )}
            >
              {count} {count === 1 ? "loaf" : "loaves"}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Card({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section {...props} className={cn("min-w-0 rounded-2xl border border-hairline bg-card p-5 lg:p-6", className)}>
      {children}
    </section>
  );
}

export function SectionIntro({ eyebrow, title, children, compact = false }: { eyebrow: string; title: React.ReactNode; children: React.ReactNode; compact?: boolean }) {
  return (
    <div className={compact ? undefined : "mb-5 lg:mb-7"}>
      <p className="micro mb-2 !text-[var(--brand-soft-foreground)]">{eyebrow}</p>
      <h1 className="serif-title text-[36px] lg:text-[48px]">{title}</h1>
      <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-secondary-text">{children}</p>
    </div>
  );
}

export function RecommendedFlours({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={cn("rounded-2xl bg-brand-soft", compact ? "p-4" : "p-5 lg:p-6")} aria-label="Recommended flours">
      <div className="flex items-start gap-2">
        <Wheat className="mt-1 size-4 shrink-0 text-[var(--brand-soft-foreground)]" aria-hidden="true" />
        <div>
          <h2 className="font-semibold">Recommended flours <span className="font-normal text-secondary-text">(optional)</span></h2>
        </div>
      </div>
      <dl className={cn("mt-3 text-sm", compact ? "space-y-1.5" : "space-y-2")}>
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-secondary-text">Baking</dt>
          <dd className="font-medium">King Arthur Bread Flour</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3">
          <dt className="text-secondary-text">Feeding the starter</dt>
          <dd className="font-medium">King Arthur Rye Flour</dd>
        </div>
      </dl>
    </aside>
  );
}

export function FeedResult({ feed, testId }: { feed: OvernightFeed; testId?: string }) {
  return (
    <div data-testid={testId} aria-live="polite">
      <dl className="grid grid-cols-3 gap-2">
        {[
          { label: "Starter", ratio: "1", value: feed.starter },
          { label: "Flour", ratio: "5", value: feed.flour },
          { label: "Water", ratio: "5", value: feed.water },
        ].map((item) => (
          <div key={item.label} className="min-w-0 rounded-xl bg-brand-soft px-2 py-3 text-center">
            <dt className="text-sm text-secondary-text">{item.label}</dt>
            <dd className="num mt-1 break-words text-[22px] leading-tight font-semibold tracking-tight text-[var(--brand-soft-foreground)] lg:text-2xl">
              {g(item.value)}
            </dd>
            <dd className="mt-1 text-xs text-secondary-text">{item.ratio} {item.ratio === "1" ? "part" : "parts"}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline py-2.5">
        <span>Total overnight build</span>
        <strong className="num text-xl">{g(feed.total)}</strong>
      </div>
      <p className="pt-3 text-sm leading-relaxed text-secondary-text">
        Use <strong className="text-foreground">{g(feed.target)}</strong> for the dough and leave{" "}
        <strong className="text-foreground">{g(feed.reserve)}</strong> in the jar for next time.
      </p>
    </div>
  );
}

export function RampTable({ steps, highlightDay }: { steps: RampStep[]; highlightDay?: number }) {
  return (
    <table className="w-full table-fixed text-left text-[15px]">
      <caption className="sr-only">No-discard starter ramp over about a week, in grams. Day 1 uses water only.</caption>
      <thead>
        <tr className="border-b border-hairline text-xs text-secondary-text">
          <th scope="col" className="w-[32%] py-2 pr-1 font-medium sm:w-[22%]">When</th>
          <th scope="col" className="px-1 py-2 text-right font-medium">Starter</th>
          <th scope="col" className="px-1 py-2 text-right font-medium">Water</th>
          <th scope="col" className="px-1 py-2 text-right font-medium">Rye flour</th>
          <th scope="col" className="py-2 pl-1 text-right font-medium">Total</th>
        </tr>
      </thead>
      {steps.map((item) => {
        const highlighted = !item.ripening && highlightDay === item.feed.day;
        return (
          <tbody key={item.step} data-ramp-step={item.step} className={cn("border-b border-hairline last:border-b-0", highlighted && "bg-brand-soft")}>
            {item.ripening ? (
              <tr>
                <th scope="row" className="pt-3 pr-1 align-top font-medium whitespace-nowrap">{item.when}</th>
                <td colSpan={4} className="pt-3 pl-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="font-semibold">{item.title}</span>
                    <span className="text-sm font-semibold">split if needed</span>
                  </div>
                </td>
              </tr>
            ) : (
              <tr>
                <th scope="row" className="pt-3 pr-1 align-top font-medium whitespace-nowrap">{item.when}</th>
                <td className="num px-1 pt-3 text-right align-top break-words">{number(item.feed.starter)}</td>
                <td className="num px-1 pt-3 text-right align-top break-words">{number(item.feed.water)}</td>
                <td className="num px-1 pt-3 text-right align-top break-words">{number(item.feed.flour)}</td>
                <td className="num pt-3 pl-1 text-right align-top font-semibold break-words">{number(item.feed.total)}</td>
              </tr>
            )}
            <tr>
              <td colSpan={5} className="pt-1 pb-3 text-sm leading-relaxed">
                {!item.ripening ? <p className="font-semibold">{item.title}</p> : null}
                <p className="num text-secondary-text">{item.formula}</p>
                <p className="mt-0.5 whitespace-pre-line text-foreground">{item.note}</p>
              </td>
            </tr>
          </tbody>
        );
      })}
    </table>
  );
}

function number(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
}
