"use client";

import { StarterPhoto } from "./photos";
import { ArrowRight, Moon } from "lucide-react";
import { selectCompanionTab } from "@/lib/companion-tabs";
import { g, guideTarget, loafText, overnightFeed, rampDay } from "@/lib/starter";
import { Card, FeedResult, LoafPicker, RecommendedFlours, SectionIntro, useCompanionLoaves } from "./shared";

const DAYS = [1, 2, 3, 4].map(rampDay);
const NOTES: Record<number, string> = {
  3: "Enough for 1 loaf.",
  4: "Optional, for bigger bakes. Enough for 3 loaves.",
};

export function StarterGuide() {
  const [loaves, setLoaves] = useCompanionLoaves();
  const target = guideTarget(loaves);
  const feed = overnightFeed(target);

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-28 lg:px-8 lg:pt-10 lg:pb-16">
      <SectionIntro eyebrow="From dehydrated rye starter" title={<>Wake up your starter, <em className="text-[var(--brand)]">no discard.</em></>}>
        Start with just 5 g of dehydrated rye starter and feed it once a day. Equal parts starter, water, and rye flour — nothing goes down the sink.
      </SectionIntro>
      <StarterPhoto />

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
        <div className="grid min-w-0 gap-4 lg:gap-6">
          <Card aria-labelledby="ramp-heading">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="micro mb-1">Daily feeding</p>
                <h2 id="ramp-heading" className="serif-title text-[28px]">No-discard 1:1:1 ramp</h2>
              </div>
            </div>
            <ol className="mt-4">
              {DAYS.map((day) => (
                <li key={day.day} className="flex gap-3 border-b border-hairline py-4 last:border-b-0 last:pb-0">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-semibold text-[var(--brand-soft-foreground)]" aria-hidden="true">
                    {day.day}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <h3 className="font-semibold">Day {day.day}{day.day === 4 ? <span className="ml-1.5 text-sm font-normal text-secondary-text">optional</span> : null}</h3>
                      <p className="num font-semibold">{g(day.total)} <span className="text-sm font-normal text-secondary-text">total</span></p>
                    </div>
                    <p className="num mt-1 text-[15px] leading-relaxed text-secondary-text">
                      {g(day.starter)} {day.day === 1 ? "dehydrated starter" : "starter"} + {g(day.water)} water + {g(day.flour)} rye flour
                    </p>
                    {day.day >= 3 ? <p className="mt-1 text-sm font-medium text-[var(--brand-soft-foreground)]">{NOTES[day.day]}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card aria-labelledby="ripe-heading">
            <h2 id="ripe-heading" className="serif-title text-[28px]">Is it ripe?</h2>
            <ul className="mt-4 grid grid-cols-3 gap-2">
              {["Doubled", "Domed", "Bubbly"].map((cue) => (
                <li key={cue} className="rounded-xl bg-muted px-2 py-3 text-center font-semibold">{cue}</li>
              ))}
            </ul>
            <p className="mt-4 leading-relaxed text-secondary-text">
              From dehydrated, it takes about a week to get going. Go by how the starter looks, not just the day count.
            </p>
            <p className="mt-2 leading-relaxed text-secondary-text">
              <strong className="font-semibold text-foreground">Still sluggish or not ripe yet?</strong> Split it into multiple jars and keep feeding 1:1:1 until it&apos;s ready.
            </p>
          </Card>
        </div>

        <div className="grid min-w-0 gap-4 lg:gap-6">
          <Card aria-labelledby="overnight-heading">
            <div className="flex items-center gap-2 text-[var(--brand-soft-foreground)]">
              <Moon className="size-4" aria-hidden="true" />
              <p className="micro !text-[var(--brand-soft-foreground)]">For active starter</p>
            </div>
            <h2 id="overnight-heading" className="serif-title mt-1 text-[28px]">Overnight 1:5:5 build</h2>
            <p className="mt-2 mb-5 leading-relaxed text-secondary-text">
              Feed your active starter before bed. It should peak in 10–12 hours, right when you wake up.
            </p>
            <LoafPicker label="Overnight loaves" value={loaves} onChange={setLoaves} />
            <div className="mt-5">
              <p className="mb-3 text-sm text-secondary-text">Tomorrow&apos;s feed for {loafText(loaves)}</p>
              {feed ? <FeedResult feed={feed} testId="guide-feed" /> : <p>Enter a valid number of loaves.</p>}
            </div>

            <div className="mt-5 border-t border-hairline pt-4">
              <h3 className="font-semibold">Quick cheat sheet</h3>
              <ul className="mt-2">
                {[1, 2].map((count) => {
                  const example = overnightFeed(guideTarget(count))!;
                  return (
                    <li key={count} className="border-b border-hairline py-3 last:border-b-0 last:pb-0">
                      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                        <span className="font-medium">{loafText(count)}</span>
                        <span className="text-sm text-secondary-text">{g(example.target)} target</span>
                      </div>
                      <p className="num mt-1 text-[15px] leading-relaxed">
                        {g(example.starter)} starter + {g(example.flour)} flour + {g(example.water)} water = <strong>{g(example.total)}</strong>
                      </p>
                      <p className="mt-0.5 text-sm text-secondary-text">Leaves ~{g(example.reserve)} in the jar.</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Card>

          <RecommendedFlours />
          <button
            type="button"
            onClick={() => selectCompanionTab("recipe")}
            className="flex min-h-12 w-full items-center justify-between rounded-full bg-primary px-5 py-3 font-medium text-primary-foreground hover:bg-[var(--primary-hover)]"
          >
            Starter&apos;s ready? Bake a loaf
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
