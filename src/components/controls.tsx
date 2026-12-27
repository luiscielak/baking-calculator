"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function Micro({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("micro", className)}>{children}</p>;
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 flex items-center gap-1.5 text-[13px] text-destructive" role="alert">
      <span aria-hidden="true">!</span>
      {message}
    </p>
  );
}

type UnderlineProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  error?: string;
  align?: "left" | "right";
  inputMode?: "decimal" | "text";
  labelledBy?: boolean;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  autoFocus?: boolean;
  name?: string;
};

export function UnderlineInput({
  label,
  value,
  onChange,
  unit,
  error,
  align = "right",
  inputMode = "decimal",
  onKeyDown,
  autoFocus,
  name,
}: UnderlineProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const draft = useDraftValue(value);
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className={cn("underline-field", error && "is-error")}>
        <input
          id={id}
          name={name}
          value={draft.shown}
          inputMode={inputMode}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={align === "right" ? "text-right" : "text-left"}
          onChange={(event) => {
            draft.set(event.target.value);
            onChange(event.target.value);
          }}
          onFocus={(event) => {
            draft.begin(value);
            event.currentTarget.select();
          }}
          onBlur={draft.end}
          onKeyDown={onKeyDown}
        />
        {unit ? <span className="text-sm text-secondary-text">{unit}</span> : null}
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function useDraftValue(committed: string) {
  const [draft, setDraft] = useState<string | null>(null);
  return {
    shown: draft ?? committed,
    begin(value: string) {
      setDraft(value);
    },
    set(value: string) {
      setDraft(value);
    },
    end() {
      setDraft(null);
    },
  };
}

export function Stepper({
  label,
  value,
  onChange,
  onStep,
  error,
  decreaseDisabled,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onStep: (delta: number) => void;
  error?: string;
  decreaseDisabled?: boolean;
  autoFocus?: boolean;
}) {
  const hold = useRef<number | null>(null);
  const errorId = useId();
  const draft = useDraftValue(value);

  useEffect(() => {
    return () => {
      if (hold.current) window.clearInterval(hold.current);
    };
  }, []);

  function start(delta: number) {
    draft.end();
    onStep(delta);
    hold.current = window.setInterval(() => onStep(delta), 160);
  }
  function stop() {
    if (hold.current) window.clearInterval(hold.current);
    hold.current = null;
  }

  return (
    <div>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-muted p-[3px]">
        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-full bg-thumb text-xl shadow-[var(--shadow-thumb)] active:scale-[0.92] motion-reduce:transform-none disabled:opacity-40"
          aria-label={`Decrease ${label}`}
          disabled={decreaseDisabled}
          onPointerDown={() => start(-1)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          −
        </button>
        <div className={cn("underline-field w-16 border-b-0", error && "is-error")}>
          <input
            aria-label={label}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            inputMode="decimal"
            value={draft.shown}
            autoFocus={autoFocus}
            data-autofocus={autoFocus ? "" : undefined}
            className="text-center text-xl font-semibold"
            onChange={(event) => {
              draft.set(event.target.value);
              onChange(event.target.value);
            }}
            onFocus={(event) => {
              draft.begin(value);
              event.currentTarget.select();
            }}
            onBlur={draft.end}
            onKeyDown={(event) => {
              if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault();
                draft.end();
                onStep(event.key === "ArrowUp" ? 1 : -1);
              }
            }}
          />
        </div>
        <button
          type="button"
          className="flex size-11 items-center justify-center rounded-full bg-thumb text-xl shadow-[var(--shadow-thumb)] active:scale-[0.92] motion-reduce:transform-none"
          aria-label={`Increase ${label}`}
          onPointerDown={() => start(1)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          +
        </button>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function SwitchControl({
  checked,
  onCheckedChange,
  label,
  describedBy,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-describedby={describedBy}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-11 w-14 shrink-0 items-center rounded-full px-1",
        checked ? "justify-end" : "justify-start",
      )}
    >
      <span
        className={cn("absolute inset-x-1 top-2 h-7 rounded-full", checked ? "bg-[var(--brand)]" : "bg-[var(--input)]")}
      />
      <span className="relative size-[22px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)]" />
    </button>
  );
}

export function TextTabs<T extends string>({
  label,
  value,
  tabs,
  onChange,
}: {
  label: string;
  value: T;
  tabs: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-5 border-b border-hairline">
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        const tabStop = value ? selected : index === 0;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={tabStop ? 0 : -1}
            className={cn(
              "relative min-h-11 bg-transparent px-0 text-[15px]",
              selected ? "font-semibold text-foreground" : "font-medium text-secondary-text",
            )}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              event.preventDefault();
              const found = tabs.findIndex((item) => item.id === value);
              const index = found < 0 ? 0 : found;
              const next =
                event.key === "ArrowRight"
                  ? tabs[(index + 1) % tabs.length]
                  : tabs[(index - 1 + tabs.length) % tabs.length];
              onChange(next.id);
              focusInGroup(event.currentTarget.parentElement, `[data-tab="${cssEscape(next.id)}"]`);
            }}
            data-tab={tab.id}
          >
            {tab.label}
            {selected ? (
              <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-[var(--brand)]" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  name,
}: {
  label: string;
  value: T;
  options: { id: T; label: string; detail?: string }[];
  onChange: (id: T) => void;
  name?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-1">
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            name={name}
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            data-choice={option.id}
            className="flex min-h-11 items-center gap-3 rounded-xl px-1 text-left"
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => {
              const index = options.findIndex((item) => item.id === value);
              const prev = event.key === "ArrowUp" || event.key === "ArrowLeft";
              const next = event.key === "ArrowDown" || event.key === "ArrowRight";
              if (!prev && !next) return;
              event.preventDefault();
              const target = options[(index + (next ? 1 : -1) + options.length) % options.length];
              onChange(target.id);
              focusInGroup(event.currentTarget.parentElement, `[data-choice="${cssEscape(target.id)}"]`);
            }}
          >
            <span
              className="grid size-5 place-items-center rounded-full border-[1.5px] border-[var(--input)]"
              style={
                selected
                  ? { borderColor: "var(--brand)", background: "radial-gradient(circle, var(--brand) 0 5px, transparent 6px)" }
                  : undefined
              }
              aria-hidden="true"
            />
            <span className={cn("text-[15px]", selected && "font-semibold")}>
              {option.label}
              {option.detail ? <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{option.detail}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function FlourOptions({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { id: string; subtitle: string }[];
  onChange: (id: "A" | "B" | "C") => void;
}) {
  return (
    <div role="radiogroup" aria-label="Flour option" className="flex gap-1 rounded-2xl bg-muted p-1">
      {options.map((option, index) => {
        const selected = option.id === value;
        const anySelected = options.some((item) => item.id === value);
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (!anySelected && index === 0) ? 0 : -1}
            data-choice={option.id}
            className={cn(
              "flex min-h-[54px] flex-1 flex-col items-center justify-center rounded-xl px-1 text-center",
              selected
                ? "bg-thumb font-semibold text-foreground shadow-[var(--shadow-thumb),inset_0_0_0_1.5px_var(--brand)]"
                : "font-semibold text-secondary-text",
            )}
            onClick={() => onChange(option.id as "A" | "B" | "C")}
            onKeyDown={(event) => {
              const found = options.findIndex((item) => item.id === value);
              const index = found < 0 ? 0 : found;
              const prev = event.key === "ArrowLeft" || event.key === "ArrowUp";
              const next = event.key === "ArrowRight" || event.key === "ArrowDown";
              if (!prev && !next) return;
              event.preventDefault();
              const target = options[(index + (next ? 1 : -1) + options.length) % options.length];
              onChange(target.id as "A" | "B" | "C");
              focusInGroup(event.currentTarget.parentElement, `[data-choice="${cssEscape(target.id)}"]`);
            }}
          >
            {option.id}
            <small
              className={cn(
                "mt-0.5 text-[11px] font-medium leading-tight",
                selected ? "text-[var(--brand-soft-foreground)]" : "text-secondary-text",
              )}
            >
              {option.subtitle}
            </small>
          </button>
        );
      })}
    </div>
  );
}

function focusInGroup(group: HTMLElement | null, selector: string) {
  requestAnimationFrame(() => {
    group?.querySelector<HTMLButtonElement>(selector)?.focus();
  });
}

function cssEscape(value: string) {
  return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(value) : value.replace(/"/g, "");
}

export function useMenuKeyboard(open: boolean, onClose: () => void) {
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const node = ref.current?.querySelector<HTMLElement>('[role="option"], [role="menuitem"]');
    node?.focus();
  }, [open]);
  return { active, setActive, ref, onClose };
}

export function Mark({ on }: { on: boolean }) {
  if (!on) return null;
  return (
    <span className="font-bold text-[var(--brand-soft-foreground)]" aria-hidden="true">
      •
    </span>
  );
}

export function useDisclosure(initial = false) {
  const [open, setOpen] = useState(initial);
  return { open, setOpen, toggle: () => setOpen((value) => !value) };
}
