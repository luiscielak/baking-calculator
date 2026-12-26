"use client";

import { StarterPhoto } from "./photos";
import { ArrowRight } from "lucide-react";
import { selectCompanionTab } from "@/lib/companion-tabs";
import { g, guideTarget, loafText, overnightFeed, rampDay } from "@/lib/starter";
import { FeedResult, LoafPicker, RecommendedFlours, useCompanionLoaves } from "./shared";

const DAYS = [1, 2, 3, 4].map(rampDay);
const NOTES: Record<number, string> = {
  1: "Start here",
  2: "No discard",
  3: "Enough for 1 loaf",
  4: "Optional · 3 loaves",
};

export function StarterGuide() {
  const [loaves, setLoaves] = useCompanionLoaves();
  const target = guideTarget(loaves);
  const feed = overnightFeed(target);

  return (
    <div className="sw-page">
      <section className="sw-hero" aria-labelledby="starter-title">
        <div className="sw-hero-copy">
          <p className="micro sw-kicker"><span className="sw-square" aria-hidden="true" />From dehydrated rye starter</p>
          <h1 id="starter-title">No-discard<br />starter guide<span className="sw-period">.</span></h1>
          <p className="sw-lead">
            Start with 5 g of dehydrated rye starter. Feed once a day with equal parts starter, water, and rye flour.
          </p>
          <dl className="sw-hero-specs">
            <div><dt className="micro">Starting weight</dt><dd>5 g</dd></div>
            <div><dt className="micro">Daily feed</dt><dd>1:1:1</dd></div>
            <div><dt className="micro">Dough hydration</dt><dd>65%</dd></div>
          </dl>
        </div>
        <div className="sw-hero-media">
          <StarterPhoto />
          <p className="sw-photo-note"><span className="micro">Note</span>Mark the level after each feeding to track the rise.</p>
        </div>
      </section>

      <section className="sw-section" aria-labelledby="ramp-heading">
        <div className="sw-section-head">
          <div>
            <p className="micro">A / Daily feeding</p>
            <h2 id="ramp-heading">No-discard <span className="sw-heading-mono">1:1:1</span> ramp</h2>
          </div>
          <span className="micro sw-section-meta">Starter + water + rye flour</span>
        </div>
        <ol className="sw-days">
          {DAYS.map((day) => (
            <li key={day.day} className="sw-day" data-day={day.day}>
              <div className="sw-day-top">
                <h3><span className="sw-day-label">DAY</span> {String(day.day).padStart(2, "0")}</h3>
                <span className={cnNote(day.day)}>{NOTES[day.day]}</span>
              </div>
              <p className="sw-day-total">{g(day.total)}<span>total</span></p>
              <div className="sw-day-bar" aria-hidden="true">
                <span style={{ width: `${Math.max(4, (day.total / 405) * 100)}%` }} />
              </div>
              <dl className="sw-day-ledger">
                <div><dt>{day.day === 1 ? "Dehydrated starter" : "Starter"}</dt><dd>{g(day.starter)}</dd></div>
                <div><dt>Water</dt><dd>{g(day.water)}</dd></div>
                <div><dt>Rye flour</dt><dd>{g(day.flour)}</dd></div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <div className="sw-starter-lower">
        <section className="sw-instrument" aria-labelledby="overnight-heading">
          <div className="sw-instrument-head">
            <div>
              <p className="micro">B / For active starter</p>
              <h2 id="overnight-heading">Overnight <span className="sw-heading-mono">1:5:5</span> build</h2>
            </div>
            <span className="sw-badge">10–12 HRS</span>
          </div>
          <div className="sw-instrument-body">
            <p className="sw-description">Feed active starter the night before. It peaks in 10–12 hours.</p>
            <LoafPicker label="Overnight loaves" value={loaves} onChange={setLoaves} />
            <div className="sw-instrument-output">
              <p className="micro sw-output-label">Feed for {loafText(loaves)}</p>
              {feed ? <FeedResult feed={feed} testId="guide-feed" /> : <p>Enter a valid number of loaves.</p>}
            </div>
          </div>
          <div className="sw-cheat">
            <h3 className="micro">Cheat sheet</h3>
            <table>
              <caption className="sr-only">Reference overnight feeds for one and two loaves</caption>
              <thead>
                <tr>
                  <th scope="col">Batch</th>
                  <th scope="col">Starter</th>
                  <th scope="col">Flour</th>
                  <th scope="col">Water</th>
                  <th scope="col">Total</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2].map((count) => {
                  const example = overnightFeed(guideTarget(count))!;
                  return (
                    <tr key={count}>
                      <th scope="row">{loafText(count)}</th>
                      <td className="num">{g(example.starter)}</td>
                      <td className="num">{g(example.flour)}</td>
                      <td className="num">{g(example.water)}</td>
                      <td className="num"><strong>{g(example.total)}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="sw-cheat-note">
              {[1, 2].map((count) => {
                const example = overnightFeed(guideTarget(count))!;
                return (
                  <span key={count}>{loafText(count)}: {g(example.target)} target, ~{g(example.reserve)} left in the jar.</span>
                );
              })}
            </p>
          </div>
        </section>

        <div className="sw-starter-side">
          <section className="sw-card sw-ripe" aria-labelledby="ripe-heading">
            <p className="micro">C / Readiness check</p>
            <h2 id="ripe-heading">Is it ripe?</h2>
            <p className="sw-description">
              Dehydrated starter takes about a week to become active. Check these signs before baking.
            </p>
            <ul className="sw-cues">
              {["Doubled", "Domed", "Bubbly"].map((cue, i) => (
                <li key={cue}>
                  <span className="sw-cue-index" aria-hidden="true">0{i + 1}</span>
                  <strong>{cue}</strong>
                </li>
              ))}
            </ul>
            <div className="sw-ripe-note">
              <strong>Sluggish or not ripe yet?</strong>
              <p>Split into multiple jars and keep feeding <span className="num">1:1:1</span>.</p>
            </div>
          </section>
          <button type="button" onClick={() => selectCompanionTab("recipe")} className="sw-next">
            <span className="num">02</span>
            <span>Go to the Sourdough OG recipe</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="sw-section">
        <RecommendedFlours />
      </div>
    </div>
  );
}

function cnNote(day: number) {
  return day >= 3 ? "sw-day-note is-ready" : "sw-day-note";
}
