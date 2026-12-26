"use client";

import { COMPANION_TABS, selectCompanionTab, useCompanionTab } from "@/lib/companion-tabs";

export function CompanionTabs() {
  const active = useCompanionTab();

  return (
    <div className="sw-tabs-wrap">
      <div role="tablist" aria-label="Sourdough OG sections" className="sw-tabs">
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
              onClick={() => selectCompanionTab(tab.id)}
              onKeyDown={(event) => {
                let next = -1;
                if (event.key === "ArrowRight") next = (index + 1) % COMPANION_TABS.length;
                if (event.key === "ArrowLeft") next = (index + COMPANION_TABS.length - 1) % COMPANION_TABS.length;
                if (event.key === "Home") next = 0;
                if (event.key === "End") next = COMPANION_TABS.length - 1;
                if (next < 0) return;
                event.preventDefault();
                const id = COMPANION_TABS[next].id;
                selectCompanionTab(id);
                document.getElementById(`companion-tab-${id}`)?.focus();
              }}
              className="sw-tab"
            >
              <span className="sw-tab-index" aria-hidden="true">0{index + 1}</span>
              <span>{tab.label}</span>
              <span className="sw-tab-count" aria-hidden="true">{["04 DAYS", "06 STEPS", "65%"][index]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
