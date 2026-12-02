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

  it("sizes its small text from core's text tokens, which follow Larger text", () => {
    const rig = fakeApi();
    activate(rig.api);
    const css = rig.stylesheets[0].css;
    expect(css).toContain("font-size: var(--sl-text-xs)");
    expect(css).toContain("font-size: var(--sl-text-sm)");
    expect(css).not.toMatch(/font-size:\s*\d+px/);
    expect(css).not.toContain("sl-larger-text");
  });

  it("wraps long folder paths inside the panel instead of clipping them", () => {
    const rig = fakeApi();
    activate(rig.api);
    const rule = (name: string) => rig.stylesheets[0].css.split("\n").find((line) => line.startsWith(`:where(.export-recipes-${name}) {`)) ?? "";
    expect(rule("grow")).toContain("min-width: 0");
    expect(rule("grow")).toContain("overflow-wrap: anywhere");
    expect(rule("note")).toContain("overflow-wrap: anywhere");
    expect(rule("status")).toContain("overflow-wrap: anywhere");
  });

  it("names its contributions under the manifest's id, at one version in both manifests", () => {
    expect(PANEL_ID.startsWith(`${manifest.id}.`)).toBe(true);
    expect(STYLESHEET_ID.startsWith(`${manifest.id}.`)).toBe(true);
    expect(pkg.version).toBe(manifest.version);
  });

  it("asks for the Safelight that has the text tokens and the resolution tooltip", () => {
    expect(manifest.minAppVersion).toBe("3.2.9");
  });
});
