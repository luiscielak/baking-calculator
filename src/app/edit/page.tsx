"use client";

import { useRouter } from "next/navigation";
import { isSourdoughEmpty, viewSourdough } from "@/lib/calc";
import { formatWeight } from "@/lib/format";
import { baker } from "@/lib/store";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { RecipeFields } from "@/components/recipe-fields";
import { LoadingScreen } from "@/components/shell";

export default function EditPage() {
  const app = useBaker();
  const router = useRouter();
  if (!app.ready) return <LoadingScreen />;

  const session = app.sourdough;
  const numbers = {
    water: session.water,
    salt: session.salt,
    starter: session.starter,
    starterHydrationPct: session.starterHydration,
    flours: session.flours,
    baseLoaves: session.baseLoaves,
    loaves: session.loaves,
  };
  const pending = Object.keys(session.pending).length > 0;
  const empty = !pending && isSourdoughEmpty(numbers);
  const view = pending || empty ? null : viewSourdough(numbers, session.includeStarter);
  const error = pending ? Object.values(session.pending)[0]?.error : view && !view.ok ? view.error : null;

  function done() {
    if (error) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    baker.commitEdit();
    router.push("/#calculator");
  }

  function cancel() {
    baker.restoreEditBaseline();
    router.push("/#calculator");
  }

  const total = view && view.ok ? view.base.totalDough : null;

  return (
    <div className="mx-auto max-w-[720px] px-5 pt-2 pb-16">
      <div className="sticky top-0 z-20 -mx-5 mb-4 flex items-center justify-between bg-background/95 px-5 py-2 backdrop-blur">
        <button type="button" className="min-h-11 px-1" onClick={cancel}>
          ‹ Back
        </button>
        <h1 className="serif-title text-2xl">Edit recipe</h1>
        <button type="button" className="min-h-11 px-1 font-semibold" onClick={done}>
          Done
        </button>
      </div>
      <RecipeFields mode="page" />
      {error ? <p className="mt-4 text-sm text-destructive">! {error}</p> : null}
      <p className="mt-4 text-sm text-secondary-text">
        Base total {total === null ? "—" : formatWeight(total, app.settings)}
      </p>
      <div className="mt-6 flex gap-2">
        <Button variant="outline" className="flex-1" onClick={cancel}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={done}>
          Done
        </Button>
      </div>
    </div>
  );
}
