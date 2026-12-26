"use client";

import { useSyncExternalStore } from "react";

export type CompanionTab = "starter" | "recipe" | "calculator";

export const COMPANION_TABS: { id: CompanionTab; label: string }[] = [
  { id: "starter", label: "Starter Guide" },
  { id: "recipe", label: "Recipes" },
  { id: "calculator", label: "Calculator" },
];

const EVENT = "sourdough-og-tab";

function isTab(value: string | null): value is CompanionTab {
  return value === "starter" || value === "recipe" || value === "calculator";
}

function readTab(): CompanionTab {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash === "pizza") return "recipe";
  if (hash === "pizza-calculator") return "calculator";
  if (hash === "dehydrated-ramp" || hash === "overnight-build" || hash === "is-it-ripe") return "starter";
  if (isTab(hash)) return hash;
  const query = new URLSearchParams(window.location.search).get("tab");
  if (isTab(query)) return query;
  return "starter";
}

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
    window.removeEventListener(EVENT, callback);
  };
}

export function useCompanionTab() {
  return useSyncExternalStore<CompanionTab>(subscribe, readTab, () => "starter");
}

export function notifyTabChange() {
  window.dispatchEvent(new Event(EVENT));
}

export function selectCompanionTab(tab: CompanionTab) {
  if (readTab() === tab && window.location.hash === `#${tab}`) return;
  const url = new URL(window.location.href);
  url.searchParams.delete("tab");
  url.hash = tab;
  window.history.pushState(null, "", url.pathname + url.search + url.hash);
  notifyTabChange();
  window.scrollTo({ top: 0 });
}

function readHash() {
  return window.location.hash.replace(/^#/, "");
}

export function useCompanionHash() {
  return useSyncExternalStore(subscribe, readHash, () => "");
}

export function selectPizzaView(view: "pizza" | "pizza-calculator") {
  const url = new URL(window.location.href);
  if (readHash() === view && !url.searchParams.has("tab")) return;
  url.searchParams.delete("tab");
  url.hash = view;
  window.history.pushState(null, "", url.pathname + url.search + url.hash);
  notifyTabChange();
  window.scrollTo({ top: 0 });
}

export function selectMainCompanionTab(tab: CompanionTab) {
  const hash = readHash();
  if (readTab() === tab && (hash === "pizza" || hash === "pizza-calculator")) return;
  selectCompanionTab(tab);
}
