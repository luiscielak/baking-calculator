"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function RecipePicker({
  label,
  value,
  groups,
  onSelect,
}: {
  label: string;
  value: string;
  groups: { name: string; options: { id: string; label: string; detail?: string }[] }[];
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const options = groups.flatMap((group) => group.options);
  const current = options.find((option) => option.id === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  function move(next: number) {
    const index = (next + options.length) % options.length;
    setActive(index);
    document.getElementById(`${listId}-${options[index]?.id}`)?.focus();
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${current?.label ?? "Choose a recipe"}`}
        onClick={() => {
          setOpen((value) => !value);
          setActive(Math.max(0, options.findIndex((option) => option.id === current?.id)));
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className={cn("serif-title min-w-0 text-[32px] lg:text-[30px]", value === "pizza-dough-doughguy" ? "py-1 !text-[26px] break-words lg:!text-[30px]" : "truncate")}>{current?.label}</span>
        <ChevronDown className="size-5 shrink-0 text-secondary-text" aria-hidden="true" />
      </button>
      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label={label}
          className="absolute z-20 mt-2 max-h-80 w-full min-w-[240px] overflow-auto rounded-2xl border border-hairline bg-card p-1.5 shadow-[var(--shadow-md)]"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              setOpen(false);
            } else if (event.key === "ArrowDown") {
              event.preventDefault();
              move(active + 1);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              move(active - 1);
            } else if (event.key === "Enter") {
              event.preventDefault();
              const option = options[active];
              if (option) {
                onSelect(option.id);
                setOpen(false);
              }
            } else if (event.key.length === 1) {
              const found = options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()));
              if (found >= 0) move(found);
            }
          }}
        >
          {groups.map((group) => (
            <div key={group.name}>
              <p className="micro px-2.5 pt-2 pb-1">{group.name}</p>
              {group.options.map((option) => {
                const selected = option.id === value;
                const index = options.findIndex((item) => item.id === option.id);
                return (
                  <button
                    key={option.id}
                    id={`${listId}-${option.id}`}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between rounded-lg px-2.5 text-left",
                      index === active && "bg-muted",
                      selected && "font-semibold text-[var(--brand-soft-foreground)]",
                    )}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => {
                      onSelect(option.id);
                      setOpen(false);
                    }}
                  >
                    <span className="truncate">
                      {option.label}
                      {option.detail ? <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{option.detail}</span> : null}
                    </span>
                    {selected ? <span aria-hidden="true">✓</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
