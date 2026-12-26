"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { baker, generalLibrary, sourdoughLibrary } from "@/lib/store";
import type { Recipe } from "@/lib/types";
import { useBaker } from "@/lib/use-baker";
import { Button } from "@/components/ui/button";
import { LoadingScreen } from "@/components/shell";
import { Overlay } from "@/components/overlay";
import { cn } from "@/lib/utils";

export function RecipesView() {
  const app = useBaker();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [renameId, setRenameId] = useState<string | null>(null);
  const all = useMemo(() => [...sourdoughLibrary(app), ...generalLibrary(app)], [app]);
  if (!app.ready) return <LoadingScreen />;
  const filtered = all.filter((recipe) => recipe.name.toLowerCase().includes(query.trim().toLowerCase()));
  const builtin = filtered.filter((recipe) => recipe.builtin);
  const saved = filtered.filter((recipe) => !recipe.builtin);
  const deleting = saved.find((recipe) => recipe.id === deleteId) ?? all.find((recipe) => recipe.id === deleteId);
  const renaming = all.find((recipe) => recipe.id === renameId);

  function open(recipe: Recipe) {
    if (recipe.kind === "sourdough") {
      baker.loadSourdough(recipe.id);
      router.push("/#calculator");
    } else {
      baker.loadGeneral(recipe.id);
      router.push("/general");
    }
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 pt-2 pb-28 lg:px-8 lg:pt-8">
      <div className="mb-4 flex items-center gap-3 lg:hidden">
        <Link href="/#calculator" className="grid size-11 place-items-center rounded-full hover:bg-muted" aria-label="Back">
          ‹
        </Link>
        <h1 className="serif-title text-[32px]">Recipes</h1>
      </div>
      <h1 className="serif-title mb-4 hidden text-[32px] lg:block">Recipes</h1>
      {app.corrupt.length > 0 ? (
        <div className="mb-4 rounded-2xl border border-destructive bg-[var(--destructive-bg)] px-4 py-3 text-sm text-destructive" role="alert">
          <p>! Couldn&apos;t load &ldquo;{app.corrupt[0].name}&rdquo;. It may be corrupted.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                baker.loadSourdough("sourdough-og");
                baker.dismissCorrupt();
                router.push("/#calculator");
              }}
            >
              Open Sourdough OG
            </Button>
            <Button size="sm" variant="ghost" onClick={() => baker.dismissCorrupt()}>
              Back to recipes
            </Button>
          </div>
        </div>
      ) : null}
      <div className="underline-field max-w-md">
        <Search className="size-4 text-secondary-text" aria-hidden="true" />
        <input
          className="text-left"
          placeholder="Search recipes"
          aria-label="Search recipes"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "recipe" : "recipes"}
      </p>
      <div className="mt-6 hidden lg:block">
        <div className="mb-3 flex justify-end gap-2">
          <Button variant="outline" onClick={() => { baker.newSourdough(); router.push("/#calculator"); }}>
            + New sourdough
          </Button>
          <Button variant="outline" onClick={() => { baker.newGeneral(); router.push("/general"); }}>
            + New general
          </Button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] tracking-widest text-secondary-text uppercase">
              <th className="py-2 font-semibold">Name</th>
              <th className="py-2 font-semibold">Type</th>
              <th className="py-2 font-semibold">Base</th>
              <th className="py-2 font-semibold">Last edited</th>
              <th className="py-2 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((recipe) => (
              <tr key={recipe.id} className="border-t border-hairline">
                <td className="py-3 font-medium">
                  {recipe.name}
                  {recipe.builtin ? <span className="ml-2 text-xs font-normal text-muted-foreground">(built-in)</span> : null}
                </td>
                <td className="py-3 capitalize">{recipe.kind}</td>
                <td className="py-3">{recipe.kind === "sourdough" ? `${recipe.baseLoaves} loaf` : `${recipe.baseYield} ${recipe.yieldLabel}`}</td>
                <td className="py-3">{recipe.updatedAt ? formatDate(recipe.updatedAt) : "—"}</td>
                <td className="py-3">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => open(recipe)}>
                      Open
                    </Button>
                    <Button size="sm" variant="outline" disabled={recipe.builtin} onClick={() => setRenameId(recipe.id)}>
                      Rename
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => baker.duplicateRecipe(recipe.id)}>
                      Duplicate
                    </Button>
                    <Button size="sm" variant="destructive" disabled={recipe.builtin} onClick={() => setDeleteId(recipe.id)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? <Empty query={query} /> : null}
      </div>
      <div className="mt-6 space-y-6 lg:hidden">
        <section>
          <MicroLabel>Built-in</MicroLabel>
          {builtin.map((recipe) => (
            <RecipeRow key={recipe.id} recipe={recipe} onOpen={() => open(recipe)} />
          ))}
        </section>
        <section>
          <MicroLabel>Saved</MicroLabel>
          {saved.length === 0 ? (
            <p className="py-3 text-sm text-secondary-text">No saved recipes yet. Save a recipe from the calculator to find it here.</p>
          ) : (
            saved.map((recipe) => (
              <div key={recipe.id} className="relative border-b border-hairline">
                <div className="flex min-h-[52px] items-center gap-2">
                  <button type="button" className="min-h-11 flex-1 py-2 text-left" onClick={() => open(recipe)}>
                    <span className="serif-title block text-[22px]">{recipe.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {recipe.kind === "sourdough" ? "Sourdough" : "General"}
                      {recipe.updatedAt ? ` · ${formatDate(recipe.updatedAt)}` : ""}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="grid size-11 place-items-center rounded-full"
                    aria-haspopup="menu"
                    aria-expanded={menu === recipe.id}
                    aria-label={`Actions for ${recipe.name}`}
                    onClick={() => setMenu(menu === recipe.id ? null : recipe.id)}
                  >
                    ···
                  </button>
                  <Button size="sm" variant="outline" onClick={() => open(recipe)}>
                    Open
                  </Button>
                </div>
                {menu === recipe.id ? (
                  <div role="menu" className="mb-2 rounded-2xl border border-hairline bg-card p-1 shadow-[var(--shadow-md)]" aria-label={`${recipe.name} actions`}>
                    <MenuItem label="Rename" onClick={() => { setMenu(null); setRenameId(recipe.id); }} />
                    <MenuItem label="Duplicate" onClick={() => { setMenu(null); baker.duplicateRecipe(recipe.id); }} />
                    <MenuItem label="Delete" onClick={() => { setMenu(null); setDeleteId(recipe.id); }} />
                  </div>
                ) : null}
              </div>
            ))
          )}
        </section>
        <div className="grid gap-2">
          <Button variant="outline" onClick={() => { baker.newSourdough(); router.push("/#calculator"); }}>
            + New sourdough recipe
          </Button>
          <Button variant="outline" onClick={() => { baker.newGeneral(); router.push("/general"); }}>
            + New general recipe
          </Button>
        </div>
      </div>
      {deleting && !deleting.builtin ? (
        <Overlay title={`Delete "${deleting.name}"?`} onClose={() => setDeleteId(null)} initial="cancel">
          <p>This can&apos;t be undone.</p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" data-cancel onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={() => {
                baker.deleteRecipe(deleting.id);
                setDeleteId(null);
              }}
            >
              Delete
            </Button>
          </div>
        </Overlay>
      ) : null}
      {renaming && !renaming.builtin ? (
        <RenameDialog
          initial={renaming.name}
          onClose={() => setRenameId(null)}
          onSave={(name) => {
            baker.renameRecipe(renaming.id, name);
            setRenameId(null);
          }}
        />
      ) : null}
    </div>
  );
}

function RecipeRow({ recipe, onOpen }: { recipe: Recipe; onOpen: () => void }) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-hairline py-2">
      <div className="min-w-0">
        <p className="serif-title truncate text-[22px]">{recipe.name}</p>
        <p className="text-xs text-muted-foreground">
          {recipe.kind === "sourdough" ? "A Bread · B +einkorn · C +AP · 761 g / loaf" : `${recipe.baseYield} ${recipe.yieldLabel}`}
        </p>
      </div>
      <Button size="sm" variant="outline" onClick={onOpen}>
        Open
      </Button>
    </div>
  );
}

function MenuItem({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" role="menuitem" className="flex min-h-11 w-full items-center rounded-xl px-3 text-left hover:bg-muted" onClick={onClick}>
      {label}
    </button>
  );
}

function MicroLabel({ children }: { children: React.ReactNode }) {
  return <p className={cn("micro mb-1")}>{children}</p>;
}

function Empty({ query }: { query: string }) {
  return (
    <p className="py-8 text-sm text-secondary-text">
      {query ? `No recipes match “${query}”.` : "No saved recipes yet. Save a recipe from the calculator to find it here."}
    </p>
  );
}

function RenameDialog({ initial, onClose, onSave }: { initial: string; onClose: () => void; onSave: (name: string) => void }) {
  const [name, setName] = useState(initial);
  return (
    <Overlay title="Rename recipe" onClose={onClose}>
      <div className="underline-field">
        <input data-autofocus className="text-left" aria-label="Recipe name" value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" data-cancel onClick={onClose}>
          Cancel
        </Button>
        <Button className="flex-1" onClick={() => name.trim() && onSave(name.trim())}>
          Rename
        </Button>
      </div>
    </Overlay>
  );
}

function formatDate(value: number) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(value);
}
