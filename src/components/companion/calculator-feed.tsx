"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { viewSourdough } from "@/lib/calc";
import { selectCompanionTab } from "@/lib/companion-tabs";
import { formatLoaves, formatWeight } from "@/lib/format";
import { baker } from "@/lib/store";
import { calculatorRamp, dehydratedRamp, g, loafText, overnightFeed, rampWhen, RATIO_111, SPLIT_JARS, SPLIT_JARS_KEEP } from "@/lib/starter";
import { useBaker } from "@/lib/use-baker";
import { cn } from "@/lib/utils";
import { Card, FeedResult, LoafPicker, RampTable } from "./shared";

export function CalculatorFeed() {
  const app = useBaker();
  const [mode, setMode] = useState<"overnight" | "dehydrated">("overnight");
  if (!app.ready) return null;

  const session = app.sourdough;
  const pending = Object.keys(session.pending).length > 0;
  const result = viewSourdough(
    {
      water: session.water,
      salt: session.salt,
      starter: session.starter,
      starterHydrationPct: session.starterHydration,
      flours: session.flours,
      baseLoaves: session.baseLoaves,
      loaves: session.loaves,
    },
    session.includeStarter,
  );
  const valid = !pending && result.ok;
  const target = valid && result.ok ? result.scaled.starter : 0;
  const feed = overnightFeed(target);
  const ramp = dehydratedRamp(target);
  const rampSteps = calculatorRamp(target);
  const last = ramp?.[ramp.length - 1];

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-44 lg:px-8 lg:pb-12">
      <Card id="calculator-starter-feed" aria-labelledby="calculator-feed-heading" className="scroll-mt-36 lg:mt-6">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0">
            <p className="micro mb-1 !text-[var(--brand-soft-foreground)]">Starter feed</p>
            <h2 id="calculator-feed-heading" className="serif-title text-[30px] lg:text-[36px]">
              {formatLoaves(session.loaves)} {session.loaves === 1 ? "loaf" : "loaves"} for tomorrow morning
            </h2>
            <p className="mt-3 mb-5 leading-relaxed text-secondary-text">
              Synced with the loaf count and target dough weight for {session.name || "this recipe"}.
            </p>
            <LoafPicker
              label="Loaves tomorrow"
              value={session.loaves}
              onChange={(value) => baker.setLoaves(String(value))}
            />
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-secondary-text">
              {valid && result.ok ? (
                <>
                  <span>Dough: <strong className="text-foreground">{formatWeight(result.totalDough, app.settings)}</strong></span>
                  <span>Starter needed: <strong className="text-foreground">{g(target)}</strong></span>
                </>
              ) : null}
            </div>
          </div>

          <div className="min-w-0">
            <div role="group" aria-label="Starter feeding method" className="mb-4 grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1">
              {([
                { id: "overnight", label: "Overnight 1:5:5" },
                { id: "dehydrated", label: "From dehydrated" },
              ] as const).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={mode === item.id}
                  onClick={() => setMode(item.id)}
                  className={cn(
                    "min-h-11 rounded-xl px-2 text-[15px] font-semibold",
                    mode === item.id
                      ? "bg-thumb text-foreground shadow-[var(--shadow-thumb),inset_0_0_0_1.5px_var(--brand)]"
                      : "text-secondary-text",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {!valid ? (
              <p className="leading-relaxed text-secondary-text">Fix the calculator&apos;s ingredients or scaling to see the starter feed.</p>
            ) : target <= 0 ? (
              <p className="leading-relaxed text-secondary-text">This recipe doesn&apos;t use any starter. Add starter in the calculator to plan a feed.</p>
            ) : mode === "overnight" ? (
              <div>
                <p className="mb-3 text-[15px] leading-relaxed text-secondary-text">
                  Feed active starter the night before. A 1:5:5 build peaks in 10–12 hours.
                </p>
                {feed ? <FeedResult feed={feed} testId="calculator-feed" /> : <p>This batch is too large to plan a feed.</p>}
                {session.starterHydration !== 100 ? (
                  <p className="mt-2 text-sm text-secondary-text">This feed makes a 100% hydration starter; your recipe uses {session.starterHydration}% hydration starter.</p>
                ) : null}
              </div>
            ) : (
              <div data-testid="calculator-ramp">
                <p className="mb-3 text-[15px] leading-relaxed text-secondary-text">
                  Start with 5 g dehydrated rye starter + 5 g water on Day 1, then add rye flour on Day 2. Building it up takes about a week. No discard. {RATIO_111}
                </p>
                {ramp && rampSteps && last ? (
                  <>
                    <p className="mb-1 text-xs text-secondary-text">All amounts in grams. Day 1 uses dehydrated starter and water only.</p>
                    <RampTable steps={rampSteps} highlightDay={last.day} />
                    <p className="mt-3 text-[15px] leading-relaxed text-secondary-text">
                      {last.day >= 5 ? "Once active, scaling up gives" : `${rampWhen(last.day)} yields`} <strong className="text-foreground">{g(last.total)}</strong>, enough for {loafText(session.loaves)} ({g(target)} needed).
                      {last.total - target >= 0.05 ? <> {g(last.total - target)} left over.</> : null}
                    </p>
                  </>
                ) : (
                  <p>This batch is too large to plan a feed.</p>
                )}
                <p className="mt-2 text-[15px] leading-relaxed text-secondary-text">
                  Allow about a week from dehydrated. Use it once it&apos;s doubled, domed, and bubbly. If it&apos;s not ripe yet, split it up. {SPLIT_JARS} {SPLIT_JARS_KEEP}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => selectCompanionTab("starter")}
              className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-[var(--brand-soft-foreground)] underline-offset-4 hover:underline"
            >
              View starter guide <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function JumpToFeed() {
  return (
    <button
      type="button"
      onClick={() => {
        const element = document.getElementById("calculator-starter-feed");
        element?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
      }}
      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl bg-brand-soft px-4 py-2 text-left text-[15px] font-medium text-[var(--brand-soft-foreground)]"
    >
      Plan tomorrow&apos;s starter feed
      <ArrowRight className="size-4 shrink-0 rotate-90" aria-hidden="true" />
    </button>
  );
}
