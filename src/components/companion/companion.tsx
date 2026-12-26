"use client";

import { SourdoughView } from "@/components/sourdough-view";
import { COMPANION_TABS, useCompanionTab } from "@/lib/companion-tabs";
import { StarterGuide } from "./starter-guide";
import { RecipeGuide } from "./recipe-guide";

export function Companion() {
  const active = useCompanionTab();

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
            <SourdoughView />
          ) : active === tab.id ? (
            tab.id === "starter" ? <StarterGuide /> : <RecipeGuide />
          ) : null}
        </div>
      ))}
    </>
  );
}
