// What activate() registers: the panel in the Library's right column, under
// the Export panel, and its stylesheet, both named under the manifest's id.

import { describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import pkg from "../package.json";
import { PANEL_ID, STYLESHEET_ID, activate } from "../src/index";
import { RecipesPanel } from "../src/RecipesPanel";
import { fakeApi } from "./support/fake-api";

describe("activate", () => {
  it("registers the panel in the Library, under the Export panel", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.panels).toEqual([
      {
        id: PANEL_ID,
        title: "Export Recipes",
        component: RecipesPanel,
        defaultDock: { module: "library", direction: "right", order: 2, width: 280 },
      },
    ]);
  });

  it("registers its stylesheet, drawn from the theme's tokens", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.stylesheets.map((s) => s.id)).toEqual([STYLESHEET_ID]);
    expect(rig.stylesheets[0].css).toContain("font-family: var(--font-code)");
  });

  it("names its contributions under the manifest's id, at one version in both manifests", () => {
    expect(PANEL_ID.startsWith(`${manifest.id}.`)).toBe(true);
    expect(STYLESHEET_ID.startsWith(`${manifest.id}.`)).toBe(true);
    expect(pkg.version).toBe(manifest.version);
  });
});
