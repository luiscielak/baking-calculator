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
    <div className="sw-edit-page mx-auto px-4 pt-3 pb-16 lg:px-8 lg:pt-6">
      <div className="sw-edit-toolbar">
        <button type="button" className="min-h-11 px-1" onClick={cancel}>
          ‹ Back
        </button>
        <h1 className="serif-title text-2xl">Edit recipe</h1>
        <button type="button" className="min-h-11 px-1 font-semibold" onClick={done}>
          Done
        </button>
      </div>
      <div className="sw-edit-fields"><RecipeFields mode="page" /></div>
      {error ? <p className="mt-4 text-sm text-destructive">! {error}</p> : null}
      <p className="sw-edit-total">
        <span>Base total</span>
        <strong className="num">{total === null ? "—" : formatWeight(total, app.settings)}</strong>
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
