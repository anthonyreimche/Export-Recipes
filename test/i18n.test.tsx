// Export Recipes in the interface's language (Safelight 3.2.11, #326). Its text
// is keyed by the English: the panel reads it through api.i18n, and hands the
// run and its helpers api.i18n.t for the lines they word; what it registers
// (the panel's title) Safelight translates under the same key. Every locale
// file translates every key the panel shows; en.json holds only the English
// plural forms.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import { activate } from "../src/index";
import { newRecipe, type Recipe } from "../src/recipe";
import { RecipesPanel } from "../src/RecipesPanel";
import { React, initRuntime } from "../src/rt";
import type { ExportResult } from "../src/safelight";
import { DEFAULT_PREFS, RESULT, fakeApi, fakeDir, photo, type KeptEntry, type Message, type Rig } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, Message> => JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const forms = (message: Message): string[] => (typeof message === "string" ? [message] : Object.values(message).filter((f) => f !== undefined));

afterEach(cleanup);

const stock = (id: string, name: string, patch: Partial<Recipe> = {}): Recipe => ({ ...newRecipe(id, name, DEFAULT_PREFS), ...patch });
const OUT = { name: "Out", path: "D:\\Out", token: "t-out" };
const PHOTOS = [photo("a"), photo("b")];

interface Mount {
  recipes?: Recipe[];
  selected?: string[];
  kept?: Record<string, KeptEntry>;
  language?: string;
  messages?: Record<string, Message>;
}

async function mount({ recipes = [], selected = ["a", "b"], kept = {}, language, messages }: Mount = {}): Promise<Rig> {
  const rig = fakeApi({ photos: PHOTOS, selected, stored: { recipes }, kept, language, messages });
  initRuntime(rig.api);
  render(<RecipesPanel />);
  await act(async () => undefined);
  return rig;
}

const click = async (name: string | RegExp) =>
  act(async () => {
    fireEvent.click(screen.getAllByRole("button", { name })[0]);
  });
const openPanels = async (...titles: string[]) => {
  for (const title of titles) await click(title);
};

/** The states the panel has, each leaving its rig's asked keys behind. */
const STATES: (() => Promise<Rig>)[] = [
  // Nothing selected, then no recipes, then one untouched.
  () => mount({ selected: [] }),
  () => mount(),
  async () => {
    const rig = await mount({ recipes: [stock("web", "Web", { ticked: false })] });
    await click("New...");
    fireEvent.change(screen.getByRole("textbox", { name: "Recipe name" }), { target: { value: "web" } });
    return rig;
  },
  // Every folder state, ticked, and the editor of a recipe whose folder is gone.
  () =>
    mount({
      recipes: [
        stock("gone", "Gone", { folder: { name: "G", path: "D:\\G", token: "t-g" } }),
        stock("none", "None"),
        stock("locked", "Locked", { folder: { name: "L", path: "D:\\L", token: "t-l" } }),
        stock("again", "Again", { folder: { name: "A", path: "D:\\A", token: null } }),
        stock("busy", "Busy", { folder: { name: "B", path: "D:\\B", token: "t-b" } }),
        stock("bad", "Bad", { folder: OUT, subfolder: "../x" }),
      ],
      kept: { "t-g": "gone", "t-l": "unwritable", "t-b": new Error("EBUSY"), "t-out": fakeDir("Out", "D:\\Out") },
    }),
  // An editor with no folder, then each subfolder problem, the template's words, ProPhoto at 8 bits.
  async () => {
    const rig = await mount({ recipes: [stock("tiff", "Tiff", { format: "image/tiff", tiffBitDepth: 8, colorSpace: "prophoto-rgb", subfolder: "a:b" })] });
    act(() =>
      rig.registry.setState({ exportProcessors: { "ext.none": { id: "ext.none", label: "Bare", extensionId: "ext", order: 1, settings: [] } } }),
    );
    await openPanels("Output Sharpening", "Filename", "Bare");
    const template = screen.getByRole("textbox", { name: "Filename template" });
    fireEvent.change(template, { target: { value: "{seq}" } });
    fireEvent.change(template, { target: { value: "{seq}{n}" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Subfolder" }), { target: { value: "x." } });
    await click("Duplicate");
    await click("Delete Tiff");
    return rig;
  },
  // A ready folder, two recipes writing the same names into it, and a run in progress.
  async () => {
    const out = fakeDir("Out", "D:\\Out");
    const rig = await mount({
      recipes: [stock("web", "Web", { folder: OUT }), stock("copy", "Copy", { folder: OUT })],
      kept: { "t-out": out },
    });
    let finish: (r: ExportResult[]) => void = () => {};
    rig.exportAnswers.push(new Promise((resolve) => (finish = resolve)));
    await click(/^Export/);
    await act(async () =>
      finish([
        { ...RESULT, exported: 1, failed: Array.from({ length: 12 }, (_, i) => `f${i}.RAF`) },
        { ...RESULT, exported: 2 },
      ]),
    );
    return rig;
  },
  // A run whose export fails, and one whose subfolder can't be made.
  async () => {
    const rig = await mount({
      recipes: [stock("web", "Web", { folder: OUT }), stock("gone", "Gone", { folder: { name: "G", path: "D:\\G", token: "t-g" } })],
      kept: { "t-out": fakeDir("Out", "D:\\Out"), "t-g": "gone" },
    });
    rig.exportAnswers.push(new Error("disk full"));
    await click(/^Export/);
    rig.kept.set("t-out", fakeDir("Out", "D:\\Out", [], new Error("denied")));
    rig.stored.recipes = [stock("web", "Web", { folder: OUT, subfolder: "Sub" })];
    cleanup();
    initRuntime(rig.api);
    render(<RecipesPanel />);
    await act(async () => undefined);
    await click(/^Export/);
    return rig;
  },
];

async function shownKeys(): Promise<Set<string>> {
  const keys = new Set<string>([manifest.name]);
  const registered = fakeApi();
  activate(registered.api);
  for (const p of registered.panels) keys.add(p.title);
  for (const state of STATES) {
    const rig = await state();
    for (const k of rig.asked) keys.add(k);
    cleanup();
  }
  return keys;
}

describe("Export Recipes in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", async () => {
    const keys = [...(await shownKeys())].sort();
    for (const code of manifest.languages.available.filter((c) => c !== "en")) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) for (const form of forms(table[k])) expect(placeholders(form), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("gives English only the plural forms of keys it shows", async () => {
    const keys = await shownKeys();
    for (const [k, message] of Object.entries(locale("en"))) {
      expect(keys.has(k), k).toBe(true);
      expect(typeof message, k).toBe("object");
      for (const form of forms(message)) expect(placeholders(form), k).toEqual(placeholders(k));
    }
  });

  it("counts the photos, recipes and files in the language in use", async () => {
    const fr = locale("fr");
    await mount({ recipes: [stock("web", "Web", { folder: OUT })], kept: { "t-out": fakeDir("Out", "D:\\Out") }, selected: ["a"], language: "fr", messages: fr });
    expect(screen.getByText("1 photo avec 1 recette : 1 fichier.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Exporter 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: String(fr.Recipes) })).toBeTruthy();
    expect(screen.queryByText("Recipes")).toBeNull();
  });

  it("words a folder that can't be written to, and the run's lines, in the language in use", async () => {
    const de = locale("de");
    const rig = await mount({
      recipes: [stock("web", "Web", { folder: OUT }), stock("arc", "Arc", { folder: { name: "Arc", path: "D:\\Arc", token: "t-arc" } })],
      kept: { "t-out": "unwritable", "t-arc": fakeDir("Arc", "D:\\Arc") },
      language: "de",
      messages: de,
    });
    expect(screen.getByText("Web: Der Ordner D:\\Out ist nicht beschreibbar, daher wird es nicht exportiert.")).toBeTruthy();
    expect(screen.getByText("Der Ordner D:\\Out ist nicht beschreibbar.")).toBeTruthy();
    rig.exportAnswers.push(new Error("Platte voll"));
    await click(String(de["Export {count}"]).replace("{count}", "2"));
    expect(screen.getByText("Arc: Export fehlgeschlagen: Platte voll")).toBeTruthy();
  });
});
