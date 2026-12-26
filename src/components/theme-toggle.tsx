"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { baker } from "@/lib/store";

function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  return (
    <div className="sw-theme" role="group" aria-label="Color theme">
      <button type="button" aria-pressed={!dark} aria-label="Light mode" title="Light mode" onClick={() => baker.setTheme("light")}>
        <Sun aria-hidden="true" />
        <span>Light</span>
      </button>
      <button type="button" aria-pressed={dark} aria-label="Dark mode" title="Dark mode" onClick={() => baker.setTheme("dark")}>
        <Moon aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  );
}
