"use client";

import { StarterPhoto } from "./photos";
import { ArrowRight, Moon } from "lucide-react";
import { selectCompanionTab } from "@/lib/companion-tabs";
import { g, guideTarget, loafText, overnightFeed, rampDay } from "@/lib/starter";
import { Card, FeedResult, LoafPicker, RecommendedFlours, SectionIntro, useCompanionLoaves } from "./shared";

const STEPS = [
  {
    step: 1,
    when: "Days 1–2",
    badge: "1–2",
    title: "Rehydrate & wake up",
    note: "Let it soak and rest 12–24 hrs until you see first bubbles.",
  },
  {
    step: 2,
    when: "Days 3–4",
    badge: "3–4",
    title: "Build volume",
    note: "Wait 24 hrs (or until bubbly and rising) before stepping up.",
  },
  {
    step: 3,
    when: "Days 5–6",
    badge: "5–6",
    title: "Reach 1-loaf size",
    note: "Enough for 1 loaf. Check for ripe cues: doubled, domed, and bubbly in 4–6 hrs.",
  },
  {
    step: 4,
    when: "Day 7+",
    badge: "7+",
    title: "Ripen or scale up",
    note: "Still sluggish? Split into smaller jars and keep feeding 1:1:1 daily until it reliably doubles. Ready for a bigger bake? Feed 135 g + 135 g + 135 g = 405 g (3 loaves).",
  },
].map((item) => ({ ...item, feed: rampDay(item.step) }));

export function StarterGuide() {
  const [loaves, setLoaves] = useCompanionLoaves();
  const target = guideTarget(loaves);
  const feed = overnightFeed(target);

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-28 lg:px-8 lg:pt-10 lg:pb-16">
      <SectionIntro eyebrow="From dehydrated rye starter" title="No-discard starter guide">
        Start with 5 g of dehydrated rye starter. Building it up takes about a week. Feed 1:1:1 with equal parts starter, water, and rye flour, and give each step a day or two.
      </SectionIntro>
      <StarterPhoto />

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
        <div className="grid min-w-0 gap-4 lg:gap-6">
          <Card aria-labelledby="ramp-heading">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="micro mb-1">About a week · no discard</p>
                <h2 id="ramp-heading" className="serif-title text-[28px]">No-discard 1:1:1 ramp</h2>
              </div>
            </div>
            <ol className="mt-4">
              {STEPS.map(({ step, when, badge, title, note, feed }) => (
                <li key={step} className="flex gap-3 border-b border-hairline py-4 last:border-b-0 last:pb-0">
                  <span className="num grid h-9 min-w-9 shrink-0 place-items-center rounded-full bg-brand-soft px-1.5 text-sm font-semibold text-[var(--brand-soft-foreground)]" aria-hidden="true">
                    {badge}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <h3 className="font-semibold">{when} · {title}</h3>
                      <p className="num font-semibold">{g(feed.total)} <span className="text-sm font-normal text-secondary-text">total</span></p>
                    </div>
                    <p className="num mt-1 text-[15px] leading-relaxed text-secondary-text">
                      {g(feed.starter)} {step === 1 ? "dehydrated starter" : "starter"} + {g(feed.water)} water + {g(feed.flour)} rye flour
                    </p>
                    <p className="mt-1 text-sm font-medium text-[var(--brand-soft-foreground)]">{note}</p>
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
              Dehydrated starter takes about a week to become active. Check these signs before baking.
            </p>
            <p className="mt-2 leading-relaxed text-secondary-text">
              <strong className="font-semibold text-foreground">Sluggish or not ripe yet?</strong> Split into multiple jars and keep feeding 1:1:1.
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
              Feed active starter the night before. It peaks in 10–12 hours.
            </p>
            <LoafPicker label="Overnight loaves" value={loaves} onChange={setLoaves} />
            <div className="mt-5">
              <p className="mb-3 text-sm text-secondary-text">Feed for {loafText(loaves)}</p>
              {feed ? <FeedResult feed={feed} testId="guide-feed" /> : <p>Enter a valid number of loaves.</p>}
            </div>

            <div className="mt-5 border-t border-hairline pt-4">
              <h3 className="font-semibold">Cheat sheet</h3>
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
            Go to the Sourdough OG recipe
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
