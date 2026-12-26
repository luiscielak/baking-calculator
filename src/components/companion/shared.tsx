"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import { SOURDOUGH_OG_ID } from "@/lib/recipes";
import { formatLoaves } from "@/lib/format";
import { g, type OvernightFeed, type RampDay } from "@/lib/starter";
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

  function choose(next: number) {
    setDraft(null);
    setError(false);
    onChange(next);
  }

  return (
    <div>
      <div className="sw-loaf-row">
        <span className="micro">{label}</span>
        <div className="sw-stepper">
          <button
            type="button"
            aria-label={`Decrease ${label.toLowerCase()}`}
            disabled={value <= 1}
            onClick={() => choose(Math.max(1, Math.ceil(value) - 1))}
            className="sw-stepper-button"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <input
            aria-label={label}
            aria-invalid={error || undefined}
            inputMode="numeric"
            className="sw-stepper-input"
            value={draft ?? formatLoaves(value)}
            onFocus={(event) => {
              setDraft(formatLoaves(value));
              event.currentTarget.select();
            }}
            onChange={(event) => {
              const text = event.target.value;
              setDraft(text);
              const next = Number(text);
              if (/^\d+$/.test(text) && next >= 1 && next <= MAX_LOAVES) {
                setError(false);
                onChange(next);
              } else {
                setError(true);
              }
            }}
            onBlur={() => {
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
            className="sw-stepper-button"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          Enter a whole number from 1 to {MAX_LOAVES}.
        </p>
      ) : null}
      {quick ? (
        <div className="sw-segments sw-quick grid grid-cols-4" role="group" aria-label={`${label}: quick choices`}>
          {[1, 2, 3, 4].map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={value === count}
              onClick={() => choose(count)}
              className={cn("sw-segment", value === count && "is-selected")}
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
    <section {...props} className={cn("sw-card", className)}>
      {children}
    </section>
  );
}

export function SectionIntro({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-5 lg:mb-7">
      <p className="micro mb-2">{eyebrow}</p>
      <h1 className="serif-title text-[36px] lg:text-[48px]">{title}</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary-text">{children}</p>
    </div>
  );
}

export function RecommendedFlours({ compact = false }: { compact?: boolean }) {
  return (
    <aside className={cn("sw-flours", compact && "sw-flours-compact")} aria-label="Recommended flours">
      <h2 className="micro">Recommended flours <span className="sw-optional">(optional)</span></h2>
      <dl>
        <div>
          <dt className="micro">Baking</dt>
          <dd>King Arthur Bread Flour</dd>
        </div>
        <div>
          <dt className="micro">Feeding the starter</dt>
          <dd>King Arthur Rye Flour</dd>
        </div>
      </dl>
    </aside>
  );
}

export function FeedResult({ feed, testId }: { feed: OvernightFeed; testId?: string }) {
  return (
    <div data-testid={testId} aria-live="polite" className="sw-feed">
      <dl className="sw-feed-grid">
        {[
          { label: "Starter", ratio: "1", value: feed.starter },
          { label: "Flour", ratio: "5", value: feed.flour },
          { label: "Water", ratio: "5", value: feed.water },
        ].map((item) => (
          <div key={item.label} className="sw-feed-cell">
            <dt className="micro">{item.label}</dt>
            <dd className="sw-feed-value">{g(item.value)}</dd>
            <dd className="sw-feed-ratio">{item.ratio} {item.ratio === "1" ? "part" : "parts"}</dd>
          </div>
        ))}
      </dl>
      <div className="sw-feed-total">
        <span>Total overnight build</span>
        <strong className="num">{g(feed.total)}</strong>
      </div>
      <p className="sw-feed-note">
        Use <strong className="num text-foreground">{g(feed.target)}</strong> for the dough and leave{" "}
        <strong className="num text-foreground">{g(feed.reserve)}</strong> in the jar for next time.
      </p>
    </div>
  );
}

export function RampTable({ days, highlightDay }: { days: RampDay[]; highlightDay?: number }) {
  return (
    <table className="sw-ramp-table w-full table-fixed text-left text-[13px]">
      <caption className="sr-only">Daily no-discard 1:1:1 starter feedings in grams</caption>
      <thead>
        <tr className="border-b border-hairline text-secondary-text">
          <th scope="col" className="w-[19%] py-2 pr-1 font-medium">Day</th>
          <th scope="col" className="px-1 py-2 text-right font-medium">Starter</th>
          <th scope="col" className="px-1 py-2 text-right font-medium">Water</th>
          <th scope="col" className="px-1 py-2 text-right font-medium">Rye flour</th>
          <th scope="col" className="py-2 pl-1 text-right font-medium">Total</th>
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={day.day} className={cn("border-b border-hairline last:border-b-0", highlightDay === day.day && "bg-brand-soft")}>
            <th scope="row" className="py-3 pr-1 font-medium whitespace-nowrap">{String(day.day).padStart(2, "0")}</th>
            <td className="num px-1 py-3 text-right break-words">{number(day.starter)}</td>
            <td className="num px-1 py-3 text-right break-words">{number(day.water)}</td>
            <td className="num px-1 py-3 text-right break-words">{number(day.flour)}</td>
            <td className="num py-3 pl-1 text-right font-semibold break-words">{number(day.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function number(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
}
