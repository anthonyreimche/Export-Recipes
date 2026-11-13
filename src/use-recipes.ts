// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

import { RECIPES_KEY, folderTokens, readRecipes, type Recipe } from "./recipe";
import { React, api } from "./rt";

/** The stored recipes and a writer that changes them. Every change is saved at
 *  once, so it reaches the other windows and the next session; a change made
 *  in another window shows here as it lands. A kept folder no recipe writes
 *  into any more is let go. */
export function useRecipes(): [Recipe[], (change: (recipes: Recipe[]) => Recipe[]) => void] {
  const [recipes, setRecipes] = React.useState(() => readRecipes(api.settings.get<unknown>(RECIPES_KEY, [])));
  // Two changes in one event (a pick, then a tick) must each see the other.
  const latest = React.useRef(recipes);

  React.useEffect(
    () =>
      api.settings.onChange((key, value) => {
        if (key !== RECIPES_KEY) return;
        latest.current = readRecipes(value);
        setRecipes(latest.current);
      }),
    [],
  );

  const update = React.useCallback((change: (recipes: Recipe[]) => Recipe[]) => {
    const before = latest.current;
    const next = change(before);
    if (next === before) return;
    latest.current = next;
    setRecipes(next);
    api.settings.set(RECIPES_KEY, next);
    // A copied recipe shares its folder's token, so one is let go only once no recipe holds it.
    const kept = folderTokens(next);
    for (const token of folderTokens(before)) if (!kept.has(token)) void api.project.forgetKeptDirectory(token);
  }, []);

  return [recipes, update];
}
