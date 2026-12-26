"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChoiceGroup, SwitchControl, TextTabs } from "@/components/controls";
import { Overlay } from "@/components/overlay";
import { ThemeToggle } from "@/components/theme-toggle";
import { CompanionTabs } from "@/components/companion/tabs";
import { notifyTabChange, selectCompanionTab, useCompanionTab } from "@/lib/companion-tabs";
import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import { cn } from "@/lib/utils";

function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("sw-mark", className)} aria-hidden="true">
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none">
        <rect width="32" height="32" fill="currentColor" />
        <path d="M5 27V16a11 11 0 0 1 22 0v11H5Z" fill="var(--primary-foreground)" />
        <path d="M16 5v22H5V16A11 11 0 0 1 16 5Z" fill="var(--brand)" />
        <path d="M5 16h22" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </span>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const app = useBaker();
  const companionTab = useCompanionTab();

  useEffect(() => {
    notifyTabChange();
  }, [pathname]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastPaused, setToastPaused] = useState(false);

  useEffect(() => {
    baker.hydrate();
  }, []);

  useEffect(() => {
    if (pathname !== "/edit" || !app.ready) return;
    baker.captureEditBaseline();
    return () => {
      baker.abandonEditIfNeeded();
    };
  }, [pathname, app.ready]);

  useEffect(() => {
    if (!app.toast || toastPaused) return;
    const timer = window.setTimeout(() => baker.dismissToast(), 4000);
    return () => window.clearTimeout(timer);
  }, [app.toast, toastPaused]);

  const mode = pathname.startsWith("/general")
    ? "general"
    : pathname === "/" || pathname === "/edit"
      ? "sourdough"
      : "";
  const showBottomNav = pathname !== "/edit";

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main");
          main?.setAttribute("tabindex", "-1");
          main?.focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-[2px] focus:bg-card focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sw-header">
        <div className="sw-header-inner">
          <Link
            href="/"
            className="sw-brand"
            onClick={(event) => {
              if (pathname === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                selectCompanionTab("starter");
                window.scrollTo({ top: 0 });
              }
            }}
          >
            <Logo />
            <span className="sw-brand-text">
              <span className="sw-brand-title">Sourdough OG</span>
              <span className="sw-brand-sub">NO-DISCARD RYE · 65% HYDRATION</span>
            </span>
          </Link>
          <div className={cn("hidden lg:block", pathname === "/" && companionTab !== "calculator" && "lg:hidden")}>
            <TextTabs
              label="Recipe mode"
              value={mode}
              tabs={[
                { id: "sourdough", label: "Sourdough" },
                { id: "general", label: "General" },
              ]}
              onChange={(id) => {
                if (id === "general") router.push("/general");
                else if (pathname === "/") selectCompanionTab("calculator");
                else router.push("/#calculator");
              }}
            />
          </div>
          <div className="sw-header-actions">
            {pathname === "/" && companionTab !== "calculator" ? (
              <Link href="/general" className="sw-header-link hidden lg:inline-flex">General recipes</Link>
            ) : null}
            <Link href="/recipes" aria-current={pathname === "/recipes" ? "page" : undefined} className="sw-header-link hidden lg:inline-flex">
              Recipes
            </Link>
            <button
              type="button"
              className="sw-settings"
              aria-label="Settings"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings className="size-[18px]" />
            </button>
            <ThemeToggle />
          </div>
        </div>
        {pathname === "/" ? <CompanionTabs /> : null}
      </header>
      <div id="main">{children}</div>
      {showBottomNav ? (
        <nav
          className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
          aria-label="Primary"
        >
          <div className="grid h-14 grid-cols-3">
            <NavItem href="/recipes" current={pathname === "/recipes"} label="Recipes" />
            <NavItem href="/#calculator" current={(pathname === "/" && companionTab === "calculator") || pathname === "/edit"} label="Calculator" />
            <NavItem href="/general" current={pathname.startsWith("/general")} label="General" />
          </div>
        </nav>
      ) : null}
      <footer className={cn("sw-footer", showBottomNav && "sw-footer-nav")}>
        <span>SOURDOUGH OG</span>
        <span>NO-DISCARD RYE · 65% HYDRATION</span>
      </footer>
      {app.toast ? (
        <div
          className="fixed bottom-20 left-1/2 z-40 flex w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 items-center gap-3 border border-[var(--frame)] bg-card px-4 py-3 text-sm lg:bottom-6"
          role="status"
          onMouseEnter={() => setToastPaused(true)}
          onMouseLeave={() => setToastPaused(false)}
          onFocus={() => setToastPaused(true)}
          onBlur={() => setToastPaused(false)}
        >
          <span className={app.toast.tone === "error" ? "text-destructive" : "text-[var(--success)]"} aria-hidden="true">
            {app.toast.tone === "error" ? "!" : <Check className="size-4" />}
          </span>
          <span className="flex-1">{app.toast.message}</span>
          {app.toast.undoSaved ? (
            <button type="button" className="min-h-11 font-semibold underline-offset-2 hover:underline" onClick={() => baker.undoToast()}>
              Undo
            </button>
          ) : null}
        </div>
      ) : null}
      {settingsOpen ? <SettingsDialog onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}

function NavItem({ href, current, label }: { href: string; current: boolean; label: string }) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      onClick={(event) => {
        if (
          pathname === "/" &&
          href === "/#calculator" &&
          !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
        ) {
          event.preventDefault();
          selectCompanionTab("calculator");
        }
      }}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex flex-col items-center justify-center gap-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ring)]",
        current ? "font-semibold text-foreground" : "text-secondary-text",
      )}
    >
      {label}
      <span className={cn("h-[2px] w-4", current ? "bg-[var(--brand)]" : "bg-transparent")} />
    </Link>
  );
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const app = useBaker();
  const { settings } = app;
  return (
    <Overlay title="Settings" onClose={onClose} placement="sheet">
      <div>
        <p className="micro mb-2">Appearance</p>
        <div role="radiogroup" aria-label="Appearance" className="sw-segments grid grid-cols-3">
          {(["system", "light", "dark"] as const).map((theme) => {
            const themes = ["system", "light", "dark"] as const;
            const selected = settings.theme === theme;
            return (
              <button
                key={theme}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                data-choice={theme}
                className={cn(
                  "sw-segment min-h-11 capitalize",
                  selected && "is-selected",
                )}
                onClick={() => baker.setTheme(theme)}
                onKeyDown={(event) => {
                  const nextKey = event.key === "ArrowRight" || event.key === "ArrowDown";
                  const prevKey = event.key === "ArrowLeft" || event.key === "ArrowUp";
                  if (!nextKey && !prevKey) return;
                  event.preventDefault();
                  const index = themes.indexOf(settings.theme);
                  const next = themes[(index + (nextKey ? 1 : -1) + themes.length) % themes.length];
                  baker.setTheme(next);
                  const group = event.currentTarget.parentElement;
                  requestAnimationFrame(() => {
                    group?.querySelector<HTMLButtonElement>(`[data-choice="${next}"]`)?.focus();
                  });
                }}
              >
                {theme}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="micro mb-2">Units</p>
        <ChoiceGroup
          label="Units"
          value={settings.unit}
          onChange={(unit) => baker.setUnit(unit)}
          options={[
            { id: "g", label: "Grams (g)" },
            { id: "oz", label: "Ounces (oz)" },
          ]}
        />
      </div>
      <div>
        <p className="micro mb-2">Rounding</p>
        <ChoiceGroup
          label="Rounding"
          value={settings.rounding}
          onChange={(rounding) => baker.setRounding(rounding)}
          options={[
            { id: "whole", label: "Whole grams", detail: "Ounces show 1 decimal" },
            { id: "tenth", label: "1 decimal", detail: "Ounces show 2 decimals" },
          ]}
        />
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-hairline pt-4">
        <div>
          <p className="font-medium">Include starter by default</p>
          <p className="text-sm text-muted-foreground">
            {settings.includeStarterDefault ? "of total flour incl. starter" : "added flour only"}
          </p>
        </div>
        <SwitchControl
          label="Include starter by default"
          checked={settings.includeStarterDefault}
          onCheckedChange={(checked) => baker.setIncludeStarterDefault(checked)}
        />
      </div>
      <Button className="w-full" onClick={onClose} data-autofocus>
        Done
      </Button>
    </Overlay>
  );
}

export function LoadingScreen() {
  return (
    <div className="mx-auto max-w-[640px] px-5 py-8" aria-busy="true" aria-live="polite">
      <p className="text-secondary-text">Loading recipe…</p>
      <div className="mt-6 space-y-3">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-14 w-full" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-4/5" />
        <div className="skeleton h-24 w-full" />
      </div>
    </div>
  );
}

export { Logo };
