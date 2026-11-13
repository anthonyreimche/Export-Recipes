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
import { cls, optClass } from "./styles";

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
        <p className={cls.note}>
          No recipes yet. A recipe keeps a format, size, folder and file name; tick several to export the selection with
          each of them in one pass.
        </p>
      ) : (
        <div className={cls.stack}>
          {recipes.map((r, i) => (
            <div key={r.id} className={cls.recipeRow}>
              <input
                type="checkbox"
                checked={r.ticked}
                onChange={(e) => tick(r, e.target.checked)}
                aria-label={`Export with ${r.name}`}
                className={cls.checkbox}
              />
              <button
                onClick={() => onSelect(r.id)}
                aria-pressed={selected?.id === r.id}
                className={`${cls.nameChip} ${optClass(selected?.id === r.id)}`}
              >
                {r.name}
              </button>
              <button
                onClick={() => update((list) => moveRecipe(list, r.id, -1))}
                disabled={i === 0}
                aria-label={`Move ${r.name} up`}
                title="Move up"
                className={cls.rowButton}
              >
                {"↑"}
              </button>
              <button
                onClick={() => update((list) => moveRecipe(list, r.id, 1))}
                disabled={i === recipes.length - 1}
                aria-label={`Move ${r.name} down`}
                title="Move down"
                className={cls.rowButton}
              >
                {"↓"}
              </button>
              <button
                onClick={() => void remove(r)}
                aria-label={`Delete ${r.name}`}
                title="Delete recipe"
                className={cls.rowButton}
              >
                {"×"}
              </button>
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
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Recipe name"
              aria-label="Recipe name"
              autoFocus
              className={`${cls.textInput} ${cls.nameInput}`}
              onKeyDown={(e) => {
                if (e.key === "Escape") setNaming(null);
              }}
            />
            <button type="submit" disabled={name.trim() === "" || error !== null} className={cls.save}>
              Save
            </button>
          </form>
          {error && <p className={`${cls.note} ${cls.hintClose}`}>{error}</p>}
        </>
      ) : (
        <div className={cls.tools}>
          <button onClick={() => openNaming({ mode: "new" }, "")} className={cls.saveOpen}>
            New...
          </button>
          <button onClick={() => selected && duplicate(selected)} disabled={!selected} className={cls.saveOpen}>
            Duplicate
          </button>
          <button
            onClick={() => selected && openNaming({ mode: "rename", id: selected.id }, selected.name)}
            disabled={!selected}
            className={cls.saveOpen}
          >
            Rename...
          </button>
        </div>
      )}
    </Panel>
  );
}
