"use client";

import { StarterPhoto } from "./photos";
import { ArrowDown, ArrowRight, ChevronDown, Moon } from "lucide-react";
import { selectCompanionTab } from "@/lib/companion-tabs";
import { g, guideTarget, loafText, OG_STARTER_PER_LOAF, overnightFeed, RATIO_111, RATIO_155, SPLIT_JARS, SPLIT_JARS_KEEP, STARTER_RAMP } from "@/lib/starter";
import { Card, FeedResult, LoafPicker, RecommendedFlours, SectionIntro, useCompanionLoaves } from "./shared";

const JUMPS = [
  { id: "dehydrated-ramp", label: "Start from dehydrated" },
  { id: "overnight-build", label: "Feed active starter" },
];

const RIPENESS = [
  { name: "Doubled", detail: "Twice as big in 4–6 hrs" },
  { name: "Domed", detail: "Rounded, not sunken" },
  { name: "Bubbly", detail: "Bubbles throughout" },
];

export function StarterGuide() {
  const [loaves, setLoaves] = useCompanionLoaves();
  const target = guideTarget(loaves);
  const feed = overnightFeed(target);

  return (
    <div className="starter-guide mx-auto max-w-[1200px] px-5 pt-6 pb-28 lg:px-8 lg:pt-10 lg:pb-16">
      <div className="mb-5 grid gap-4 lg:mb-7 lg:grid-cols-2 lg:items-stretch lg:gap-6">
        <div className="flex min-w-0 flex-col justify-center">
          <SectionIntro eyebrow="From dehydrated rye starter" title="No-discard starter guide" compact>
            Start with 5 g dehydrated rye starter + 5 g water on Day 1, then add rye flour on Day 2. Building it up takes about a week.
          </SectionIntro>
          <nav aria-label="Starter guide sections" className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {JUMPS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => {
                  const section = document.getElementById(id);
                  section?.focus({ preventScroll: true });
                }}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--brand-soft-foreground)] underline decoration-[var(--input)] underline-offset-4 hover:decoration-current"
              >
                {label}
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
        <StarterPhoto />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
        <div className="grid min-w-0 gap-4 lg:gap-6">
          <Card id="dehydrated-ramp" tabIndex={-1} aria-labelledby="ramp-heading" className="outline-none">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="micro mb-1">About a week · no discard</p>
                <h2 id="ramp-heading" className="serif-title text-[28px]">No-discard 1:1:1 ramp</h2>
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-secondary-text">{RATIO_111}</p>
            <ol className="mt-2">
              {STARTER_RAMP.map(({ step, when, badge, title, note, feed, ripening, formula }) => (
                <li key={step} className="flex gap-3 border-b border-hairline py-4 last:border-b-0 last:pb-0">
                  <span className="num grid h-9 min-w-9 shrink-0 place-items-center rounded-full bg-brand-soft px-1.5 text-sm font-semibold text-[var(--brand-soft-foreground)]" aria-hidden="true">
                    {badge}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <h3 className="font-semibold">{when} · {title}</h3>
                      {ripening ? (
                        <p className="font-semibold">split if needed</p>
                      ) : (
                        <p className="num ml-auto shrink-0 font-semibold whitespace-nowrap">{g(feed.total)} <span className="text-sm font-normal text-secondary-text">total</span></p>
                      )}
                    </div>
                    <p className="num mt-1 text-sm leading-relaxed text-secondary-text">
                      {formula}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground">{note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card id="is-it-ripe" aria-labelledby="ripe-heading">
            <h2 id="ripe-heading" className="serif-title text-[28px]">Is it ripe?</h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary-text">
              Dehydrated starter takes about a week to become active. Look for all three signs before baking.
            </p>
            <dl className="mt-3 divide-y divide-hairline border-y border-hairline">
              {RIPENESS.map(({ name, detail }) => (
                <div key={name} className="flex items-baseline gap-3 py-2 text-sm">
                  <dt className="w-16 shrink-0 font-semibold">{name}</dt>
                  <dd className="text-secondary-text">{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm leading-relaxed text-secondary-text">
              <strong className="font-semibold text-foreground">Sluggish or not ripe yet?</strong> {SPLIT_JARS} {SPLIT_JARS_KEEP}
            </p>
          </Card>
        </div>

        <div className="grid min-w-0 gap-4 lg:gap-6">
          <Card id="overnight-build" tabIndex={-1} aria-labelledby="overnight-heading" className="outline-none">
            <div className="flex items-center gap-2 text-[var(--brand-soft-foreground)]">
              <Moon className="size-4" aria-hidden="true" />
              <p className="micro !text-[var(--brand-soft-foreground)]">For active starter</p>
            </div>
            <h2 id="overnight-heading" className="serif-title mt-1 text-[28px]">Overnight 1:5:5 build</h2>
            <p className="mt-2 mb-5 text-sm leading-relaxed text-secondary-text">
              Feed active starter the night before. {RATIO_155} It peaks in 10–12 hours. Use {g(OG_STARTER_PER_LOAF)} per loaf.
            </p>
            <LoafPicker label="Overnight loaves" value={loaves} onChange={setLoaves} />
            <div className="mt-5">
              <p className="mb-3 text-sm text-secondary-text">Feed for {loafText(loaves)}</p>
              {feed ? <FeedResult feed={feed} testId="guide-feed" /> : <p>Enter a valid number of loaves.</p>}
            </div>

            <details className="group mt-5 border-t border-hairline pt-2">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                Cheat sheet for 1–3 loaves
                <ChevronDown className="size-4 shrink-0 text-secondary-text transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="mt-1">
                {[1, 2, 3].map((count) => {
                  const example = overnightFeed(guideTarget(count))!;
                  return (
                    <li key={count} className="border-b border-hairline py-3 last:border-b-0 last:pb-0">
                      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                        <span className="font-medium">{loafText(count)}</span>
                        <span className="text-sm text-secondary-text">{g(example.target)} for the dough</span>
                      </div>
                      <p className="num mt-1 text-sm leading-relaxed">
                        {g(example.starter)} starter + {g(example.flour)} flour + {g(example.water)} water&nbsp;=&nbsp;<strong className="whitespace-nowrap">{g(example.total)}</strong>
                      </p>
                      <p className="mt-0.5 text-sm text-secondary-text">Leaves {g(example.reserve)} in the jar.</p>
                    </li>
                  );
                })}
              </ul>
            </details>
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
