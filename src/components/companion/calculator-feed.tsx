"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { viewSourdough } from "@/lib/calc";
import { selectCompanionTab } from "@/lib/companion-tabs";
import { formatLoaves, formatWeight } from "@/lib/format";
import { baker } from "@/lib/store";
import { dehydratedRamp, g, loafText, overnightFeed } from "@/lib/starter";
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
  const last = ramp?.[ramp.length - 1];

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-52 lg:px-8 lg:pt-8 lg:pb-12">
      <Card id="calculator-starter-feed" aria-labelledby="calculator-feed-heading" className="sw-calc-feed scroll-mt-40">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="min-w-0">
            <p className="micro mb-2 !text-[var(--brand)]">Plan tomorrow&apos;s starter feed</p>
            <h2 id="calculator-feed-heading" className="serif-title text-[28px] lg:text-[34px]">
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
                  <span>Dough: <strong className="num text-foreground">{formatWeight(result.totalDough, app.settings)}</strong></span>
                  <span>Starter needed: <strong className="num text-foreground">{g(target)}</strong></span>
                </>
              ) : null}
            </div>
          </div>

          <div className="min-w-0">
            <div role="group" aria-label="Starter feeding method" className="sw-segments mb-4 grid grid-cols-2">
              {([
                { id: "overnight", label: "Overnight 1:5:5" },
                { id: "dehydrated", label: "From dehydrated" },
              ] as const).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={mode === item.id}
                  onClick={() => setMode(item.id)}
                  className={cn("sw-segment", mode === item.id && "is-selected")}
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
                  Start with 5 g dehydrated rye starter and feed 1:1:1 daily with rye flour and water. No discard.
                </p>
                {ramp && last ? (
                  <>
                    <p className="mb-1 text-xs text-secondary-text">All amounts in grams. Day 1 starts with dehydrated starter.</p>
                    <RampTable days={ramp} highlightDay={last.day} />
                    <p className="mt-3 text-[15px] leading-relaxed text-secondary-text">
                      Day {last.day} yields <strong className="num text-foreground">{g(last.total)}</strong>, enough for {loafText(session.loaves)} ({g(target)} needed).
                      {last.total - target >= 0.05 ? <> {g(last.total - target)} left over.</> : null}
                    </p>
                  </>
                ) : (
                  <p>This batch is too large to plan a feed.</p>
                )}
                <p className="mt-2 text-[15px] leading-relaxed text-secondary-text">
                  Allow about a week from dehydrated. Use it once it&apos;s doubled, domed, and bubbly. If it&apos;s not ripe yet, split into multiple jars and keep feeding 1:1:1.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => selectCompanionTab("starter")}
              className="sw-link mt-3"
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
      className="sw-jump"
    >
      Plan tomorrow&apos;s starter feed
      <ArrowRight className="size-4 shrink-0 rotate-90" aria-hidden="true" />
    </button>
  );
}
