"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Overlay({
  title,
  onClose,
  children,
  placement = "dialog",
  initial = "first",
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  placement?: "dialog" | "sheet" | "panel";
  initial?: "first" | "cancel";
  wide?: boolean;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previous.current = document.activeElement as HTMLElement | null;
    const root = panel.current;
    if (!root) return;
    const items = () =>
      [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => element.offsetParent !== null || element === document.activeElement);
    const start =
      initial === "cancel"
        ? root.querySelector<HTMLElement>("[data-cancel]")
        : root.querySelector<HTMLElement>("[data-autofocus]") ?? items()[0];
    start?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !root) return;
      const list = items();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previous.current?.focus();
    };
  }, [initial, onClose]);

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "absolute z-10 flex max-h-[92dvh] flex-col gap-4 overflow-y-auto bg-card p-6 text-card-foreground shadow-[var(--shadow-lg)]",
          placement === "sheet" &&
            "inset-x-0 bottom-0 rounded-t-3xl border-t border-hairline pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:inset-auto lg:top-1/2 lg:left-1/2 lg:max-h-[min(720px,90dvh)] lg:w-[min(440px,calc(100vw-2rem))] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-[20px] lg:border",
          placement === "dialog" &&
            "top-1/2 left-1/2 w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-[20px] border border-hairline",
          placement === "panel" &&
            "inset-x-0 bottom-0 rounded-t-3xl border-t border-hairline lg:inset-y-0 lg:right-0 lg:left-auto lg:h-full lg:max-h-none lg:w-[min(760px,100vw)] lg:rounded-none lg:border-l lg:border-t-0",
          wide && placement === "dialog" && "lg:w-[min(640px,calc(100vw-2rem))]",
        )}
      >
        <div className={cn("mx-auto h-1 w-10 rounded-full bg-hairline lg:hidden", placement === "dialog" && "hidden")} />
        <div className="flex items-start justify-between gap-3">
          <h2 className="serif-title text-[26px]">{title}</h2>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full hover:bg-muted"
            aria-label="Close"
            onClick={onClose}
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
