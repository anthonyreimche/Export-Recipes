// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// The list of recipes: tick the ones the next run exports with, pick one to
// edit, and add, rename, duplicate, reorder or delete them.

import {
  duplicateRecipe,
  makeRecipeId,
  moveRecipe,
  newRecipe,
  recipeNameError,
  type Recipe,
  type RecipeSeed,
} from "./recipe";
import { React, api } from "./rt";
import { cls } from "./styles";

type Naming = { mode: "new" } | { mode: "rename"; id: string };

export function RecipeList({
  recipes,
  selected,
  onSelect,
  update,
}: {
  recipes: Recipe[];
  selected: Recipe | undefined;
  onSelect: (id: string) => void;
  update: (change: (recipes: Recipe[]) => Recipe[]) => void;
}) {
  const { Panel } = api.components;
  const { Button, TextInput, Toggle } = api.ui;
  const [naming, setNaming] = React.useState<Naming | null>(null);
  const [name, setName] = React.useState("");

  const ownId = naming?.mode === "rename" ? naming.id : undefined;
  const error = naming && name.trim() !== "" ? recipeNameError(name, recipes, ownId) : null;

  const openNaming = (next: Naming, initial: string) => {
    setNaming(next);
    setName(initial);
  };

  const saveName = () => {
    if (!naming || recipeNameError(name, recipes, ownId)) return;
    const trimmed = name.trim();
    if (naming.mode === "new") {
      const seed: RecipeSeed = api.stores.useSettings.getState();
      const recipe = newRecipe(makeRecipeId(), trimmed, seed);
      update((list) => [...list, recipe]);
      onSelect(recipe.id);
    } else {
      update((list) => list.map((r) => (r.id === naming.id ? { ...r, name: trimmed } : r)));
    }
    setNaming(null);
  };

  const duplicate = (recipe: Recipe) => {
    const id = makeRecipeId();
    update((list) => duplicateRecipe(list, recipe.id, id));
    onSelect(id);
  };

  const remove = async (recipe: Recipe) => {
    const confirmed = await api.ui.confirmDialog({
      title: "Delete recipe",
      message: `Delete the recipe "${recipe.name}"? Files it exported stay where they are.`,
      confirmLabel: "Delete",
      variant: "danger",
    });
    if (!confirmed) return;
    update((list) => list.filter((r) => r.id !== recipe.id));
  };

  const tick = (recipe: Recipe, ticked: boolean) =>
    update((list) => list.map((r) => (r.id === recipe.id ? { ...r, ticked } : r)));

  return (
    <Panel title="Recipes">
      {recipes.length === 0 ? (
        <p className={cls.note}>No recipes yet.</p>
      ) : (
        <div className={cls.stack}>
          {recipes.map((r, i) => (
            <div key={r.id} className={cls.recipeRow}>
              <Toggle checked={r.ticked} onChange={(ticked) => tick(r, ticked)} ariaLabel={`Export with ${r.name}`} />
              <div className={cls.nameChip}>
                <Button size="sm" full active={selected?.id === r.id} onClick={() => onSelect(r.id)}>
                  {r.name}
                </Button>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => update((list) => moveRecipe(list, r.id, -1))}
                disabled={i === 0}
                aria-label={`Move ${r.name} up`}
                title="Move up"
              >
                {"↑"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => update((list) => moveRecipe(list, r.id, 1))}
                disabled={i === recipes.length - 1}
                aria-label={`Move ${r.name} down`}
                title="Move down"
              >
                {"↓"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void remove(r)}
                aria-label={`Delete ${r.name}`}
                title="Delete recipe"
              >
                {"×"}
              </Button>
            </div>
          ))}
        </div>
      )}

      {naming ? (
        <>
          <form
            className={cls.nameForm}
            onSubmit={(e) => {
              e.preventDefault();
              saveName();
            }}
          >
            <div className={cls.nameInput}>
              <TextInput
                value={name}
                onChange={setName}
                placeholder="Recipe name"
                aria-label="Recipe name"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Escape") setNaming(null);
                }}
              />
            </div>
            <Button type="submit" size="sm" disabled={name.trim() === "" || error !== null}>
              Save
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setNaming(null)} aria-label="Cancel naming" title="Cancel">
              {"×"}
            </Button>
          </form>
          {error && <p className={`${cls.note} ${cls.hintClose}`}>{error}</p>}
        </>
      ) : (
        <div className={cls.tools}>
          <Button
            size="sm"
            onClick={() => openNaming({ mode: "new" }, "")}
            title="A recipe keeps a format, size, folder and file name. Tick several to export the selection with each of them in one pass."
          >
            New...
          </Button>
          <Button size="sm" onClick={() => selected && duplicate(selected)} disabled={!selected}>
            Duplicate
          </Button>
          <Button
            size="sm"
            onClick={() => selected && openNaming({ mode: "rename", id: selected.id }, selected.name)}
            disabled={!selected}
          >
            Rename...
          </Button>
        </div>
      )}
    </Panel>
  );
}
