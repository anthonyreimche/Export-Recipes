// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// The entry point. Safelight imports dist/index.js (built from this file) and
// calls activate() once with the API, scoped to this extension. Everything else
// lives in the panel: while it is closed the extension holds and runs nothing.

import { RecipesPanel } from "./RecipesPanel";
import { initRuntime } from "./rt";
import type { SafelightAPI } from "./safelight";
import { recipesCss } from "./styles";

export const PANEL_ID = "export-recipes.panel";
export const STYLESHEET_ID = "export-recipes.styles";

/** Under the Export panel (order 1) in the Library's right column. */
const DOCK = { module: "library", direction: "right", order: 2, width: 280 } as const;

export function activate(host: SafelightAPI): void {
  initRuntime(host);
  host.registerStylesheet({ id: STYLESHEET_ID, css: recipesCss(host.ui.tokens) });
  host.registerPanel({ id: PANEL_ID, title: "Export Recipes", component: RecipesPanel, defaultDock: DOCK });
}
