"use client";

import { GeneralView } from "@/components/general-view";
import { CalculatorSwitcher } from "./calculator-switcher";
import { SourdoughView } from "@/components/sourdough-view";
import { COMPANION_TABS, useCompanionHash, useCompanionTab } from "@/lib/companion-tabs";
import { StarterGuide } from "./starter-guide";
import { RecipeGuide } from "./recipe-guide";

export function Companion() {
  const active = useCompanionTab();
  const hash = useCompanionHash();
  const pizzaCalculator = hash === "pizza-calculator";
  return (
    <>
      {COMPANION_TABS.map((tab) => (
        <div
          key={tab.id}
          id={`companion-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`companion-tab-${tab.id}`}
          hidden={active !== tab.id}
        >
          {tab.id === "calculator" ? (
            <><CalculatorSwitcher pizza={pizzaCalculator} />{pizzaCalculator ? <GeneralView embedded /> : <SourdoughView includePizza />}</>
          ) : active === tab.id ? (
            tab.id === "starter" ? <StarterGuide /> : <RecipeGuide />
          ) : null}
        </div>
      ))}
    </>
  );
}
