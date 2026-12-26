"use client";

import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import { SOURDOUGH_OG_ID } from "@/lib/recipes";
import { PIZZA_DOUGH_ID, PIZZA_INGREDIENTS } from "@/lib/pizza";
import type { GeneralSession } from "@/lib/types";
import { selectCompanionTab, selectPizzaView } from "@/lib/companion-tabs";
import { cn } from "@/lib/utils";

export function isPizzaSession(session: GeneralSession) {
  return session.recipeId === PIZZA_DOUGH_ID ||
    (session.yieldLabel === "dough balls" && PIZZA_INGREDIENTS.every((base) => session.ingredients.some((item) => item.id === base.id)));
}

export function CalculatorSwitcher({ pizza }: { pizza: boolean }) {
  const app = useBaker();

  function choose(nextPizza: boolean) {
    if (nextPizza) {
      if (app.ready && !isPizzaSession(app.general)) baker.loadPizza();
      selectPizzaView("pizza-calculator");
    } else {
      if (app.ready && app.sourdough.recipeId !== SOURDOUGH_OG_ID) baker.loadSourdough(SOURDOUGH_OG_ID);
      selectCompanionTab("calculator");
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-5 lg:px-8 lg:pt-8">
      <div role="group" aria-label="Choose calculator recipe" className="grid w-full grid-cols-2 gap-1 rounded-full bg-muted p-1 sm:max-w-md">
        {[false, true].map((isPizza) => {
          const selected = pizza === isPizza;
          return (
            <button
              key={String(isPizza)}
              type="button"
              aria-pressed={selected}
              onClick={() => choose(isPizza)}
              className={cn("min-h-11 rounded-full px-3 text-[15px] font-medium", selected ? "bg-thumb font-semibold text-foreground shadow-[var(--shadow-thumb)]" : "text-secondary-text hover:text-foreground")}
            >
              {isPizza ? "Pizza Dough" : "Sourdough OG"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
