"use client";

import { COMPANION_TABS, selectMainCompanionTab, useCompanionTab } from "@/lib/companion-tabs";
import { cn } from "@/lib/utils";

export function CompanionTabs() {
  const active = useCompanionTab();

  return (
    <div className="border-t border-hairline">
      <div role="tablist" aria-label="Sourdough OG sections" className="mx-auto grid max-w-[1200px] grid-cols-3 px-3 lg:flex lg:gap-6 lg:px-8">
        {COMPANION_TABS.map((tab, index) => {
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              id={`companion-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`companion-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectMainCompanionTab(tab.id)}
              onKeyDown={(event) => {
                let next = -1;
                if (event.key === "ArrowRight") next = (index + 1) % COMPANION_TABS.length;
                if (event.key === "ArrowLeft") next = (index + COMPANION_TABS.length - 1) % COMPANION_TABS.length;
                if (event.key === "Home") next = 0;
                if (event.key === "End") next = COMPANION_TABS.length - 1;
                if (next < 0) return;
                event.preventDefault();
                const id = COMPANION_TABS[next].id;
                selectMainCompanionTab(id);
                document.getElementById(`companion-tab-${id}`)?.focus();
              }}
              className={cn(
                "relative min-h-12 px-1 text-[14px] whitespace-nowrap sm:text-[15px] lg:px-1",
                selected ? "font-semibold text-foreground" : "font-medium text-secondary-text hover:text-foreground",
              )}
            >
              {tab.label}
              {selected ? <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[var(--brand)] lg:inset-x-0" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
