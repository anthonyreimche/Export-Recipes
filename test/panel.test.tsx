// The Export Recipes panel over the fake API: the recipe list and its edits
// (new, rename, duplicate, reorder, tick, delete), the settings of the recipe
// picked, each recipe's kept folder, and the run: one core export with a job per
// ticked recipe, one progress count, cancel, the failures, and what it says at
// the end.

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { newRecipe, readRecipes, type Recipe, type RecipeSeed } from "../src/recipe";
import { RecipesPanel } from "../src/RecipesPanel";
import { React, initRuntime } from "../src/rt";
import type { CatalogPhoto, ExportResult, RegistryState } from "../src/safelight";
import { DEFAULT_PREFS, RESULT, fakeApi, fakeDir, photo, type FakeDir, type KeptEntry, type Rig } from "./support/fake-api";

afterEach(() => {
  cleanup();
});

const A = photo("a");
const B = photo("b");
const C = photo("c");
const SEED: RecipeSeed = DEFAULT_PREFS;

const stock = (id: string, name: string, patch: Partial<Recipe> = {}): Recipe => ({ ...newRecipe(id, name, SEED), ...patch });
/** A folder kept under "t-out" in an earlier session. */
const OUT = { name: "Out", path: "D:\\Out", token: "t-out" };

function mount(
  opts: {
    recipes?: Recipe[];
    selected?: string[];
    active?: string | null;
    prefs?: NonNullable<Parameters<typeof fakeApi>[0]>["prefs"];
    photos?: CatalogPhoto[];
    kept?: Record<string, KeptEntry>;
  } = {},
): Rig {
  const rig = fakeApi({
    photos: opts.photos ?? [A, B, C],
    selected: opts.selected,
    active: opts.active,
    prefs: opts.prefs,
    stored: opts.recipes ? { recipes: opts.recipes } : {},
    kept: opts.kept,
  });
  initRuntime(rig.api);
  render(<RecipesPanel />);
  return rig;
}

const stored = (rig: Rig) => readRecipes(rig.stored.recipes);
const button = (name: string | RegExp) => screen.getByRole<HTMLButtonElement>("button", { name });
const exportButton = () => screen.getByRole<HTMLButtonElement>("button", { name: /^Export( \d+)?$/ });
const status = () => screen.getByRole("status").textContent;

async function click(name: string | RegExp) {
  await act(async () => {
    fireEvent.click(button(name));
  });
}

async function runExport() {
  await act(async () => {
    fireEvent.click(exportButton());
  });
}

/** Two ticked recipes writing into one kept folder, and two photos selected,
 *  once the panel has opened the folder. */
async function ready(extra: Partial<Recipe>[] = [{}, {}]) {
  const out = fakeDir("Out", "D:\\Out");
  const recipes = [
    stock("web", "Web", { subfolder: "Web", longEdge: 2048, folder: OUT, ...extra[0] }),
    stock("archive", "Archive", { format: "image/tiff", folder: OUT, ...extra[1] }),
  ];
  const rig = mount({ recipes, selected: ["a", "b"], kept: { "t-out": out } });
  await act(async () => undefined);
  return { rig, out };
}

describe("the recipe list", () => {
  it("says there are none yet, and explains recipes in the New... tooltip", () => {
    mount();
    expect(screen.getByText("No recipes yet.")).not.toBeNull();
    expect(button("New...").title).toBe(
      "A recipe keeps a format, size, folder and file name. Tick several to export the selection with each of them in one pass.",
    );
    expect(screen.queryByRole("region", { name: "Format" })).toBeNull();
  });

  it("closes the name field from its Cancel button without adding a recipe", async () => {
    const rig = mount({ recipes: [stock("web", "Web")] });
    await click("New...");
    fireEvent.change(screen.getByRole("textbox", { name: "Recipe name" }), { target: { value: "Print" } });
    await click("Cancel naming");
    expect(screen.queryByRole("textbox", { name: "Recipe name" })).toBeNull();
    expect(button("New...")).not.toBeNull();
    expect(stored(rig).map((r) => r.name)).toEqual(["Web"]);
  });

  it("adds a named recipe from the Preferences defaults, ticked and picked for editing", async () => {
    const rig = mount({ prefs: { exportLongEdge: 2048, exportColorSpace: "display-p3" } });
    await click("New...");
    fireEvent.change(screen.getByRole("textbox", { name: "Recipe name" }), { target: { value: "  Web " } });
    await click("Save");
    const [web] = stored(rig);
    expect(web).toMatchObject({ name: "Web", ticked: true, longEdge: 2048, colorSpace: "display-p3", format: "image/jpeg" });
    expect(button("Web").getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("region", { name: "Format" })).not.toBeNull();
  });

  it("refuses a name another recipe has, and closes the name field on Escape", async () => {
    const rig = mount({ recipes: [stock("web", "Web")] });
    await click("New...");
    const name = screen.getByRole("textbox", { name: "Recipe name" });
    expect(button("Save").disabled).toBe(true);
    fireEvent.change(name, { target: { value: "web" } });
    expect(screen.getByText('A recipe named "web" already exists.')).not.toBeNull();
    expect(button("Save").disabled).toBe(true);
    fireEvent.keyDown(name, { key: "Escape" });
    expect(screen.queryByRole("textbox", { name: "Recipe name" })).toBeNull();
    expect(stored(rig)).toHaveLength(1);
  });

  it("renames the recipe picked", async () => {
    const rig = mount({ recipes: [stock("web", "Web"), stock("proofs", "Proofs")] });
    await click("Proofs");
    await click("Rename...");
    const name = screen.getByRole<HTMLInputElement>("textbox", { name: "Recipe name" });
    expect(name.value).toBe("Proofs");
    fireEvent.change(name, { target: { value: "Client proofs" } });
    await click("Save");
    expect(stored(rig).map((r) => r.name)).toEqual(["Web", "Client proofs"]);
  });

  it("duplicates the recipe picked right after it, folder included, and picks the copy", async () => {
    const rig = mount({
      recipes: [stock("web", "Web", { format: "image/webp", longEdge: 1600, folder: OUT }), stock("archive", "Archive")],
      kept: { "t-out": fakeDir("Out", "D:\\Out") },
    });
    await click("Duplicate");
    const list = stored(rig);
    expect(list.map((r) => r.name)).toEqual(["Web", "Web copy", "Archive"]);
    expect(list[1]).toMatchObject({ format: "image/webp", longEdge: 1600 });
    expect(list[1].id).not.toBe("web");
    expect(button("Web copy").getAttribute("aria-pressed")).toBe("true");
    expect(list[1].folder).toEqual(OUT);
    expect(await within(screen.getByRole("region", { name: "Destination" })).findByText("Out")).not.toBeNull();
  });

  it("moves a recipe up and down", async () => {
    const rig = mount({ recipes: [stock("a", "A"), stock("b", "B"), stock("c", "C")] });
    await click("Move C up");
    expect(stored(rig).map((r) => r.id)).toEqual(["a", "c", "b"]);
    await click("Move A down");
    expect(stored(rig).map((r) => r.id)).toEqual(["c", "a", "b"]);
    expect(button("Move C up").disabled).toBe(true);
    expect(button("Move B down").disabled).toBe(true);
  });

  it("asks in the app's dialogue before deleting a recipe, and keeps it on Cancel", async () => {
    const rig = mount({ recipes: [stock("web", "Web"), stock("archive", "Archive")] });
    rig.confirmAnswers.push(false);
    await click("Delete Web");
    expect(rig.confirms).toEqual([
      expect.objectContaining({ title: "Delete recipe", confirmLabel: "Delete", variant: "danger" }),
    ]);
    expect(rig.confirms[0].message).toContain('"Web"');
    expect(stored(rig)).toHaveLength(2);
    await click("Delete Web");
    expect(stored(rig).map((r) => r.name)).toEqual(["Archive"]);
    expect(screen.queryByRole("button", { name: "Web" })).toBeNull();
  });

  it("ticks and unticks a recipe for the next run", () => {
    const rig = mount({ recipes: [stock("web", "Web")] });
    const tick = screen.getByRole("switch", { name: "Export with Web" });
    expect(tick.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(tick);
    expect(stored(rig)[0].ticked).toBe(false);
  });

  it("follows a change another window made", () => {
    const rig = mount({ recipes: [stock("web", "Web")] });
    act(() => rig.storeFromElsewhere("recipes", [stock("web", "Web"), stock("print", "Print")]));
    expect(button("Print")).not.toBeNull();
  });
});

describe("editing a recipe", () => {
  it("writes the Export panel's settings to the recipe picked, and only to it", async () => {
    const rig = mount({ recipes: [stock("web", "Web"), stock("archive", "Archive")] });
    await click("Archive");
    fireEvent.click(button("TIFF"));
    fireEvent.click(button("8-bit"));
    fireEvent.click(button("2048 px"));
    fireEvent.change(screen.getByRole("combobox", { name: "Colour space" }), { target: { value: "adobe-rgb" } });
    fireEvent.click(button("Output Sharpening"));
    fireEvent.change(screen.getByRole("slider", { name: "Amount" }), { target: { value: "40" } });
    const [web, archive] = stored(rig);
    expect(archive).toMatchObject({ format: "image/tiff", tiffBitDepth: 8, longEdge: 2048, colorSpace: "adobe-rgb", sharpenAmount: 40 });
    expect(web).toEqual(stock("web", "Web"));
  });

  it("puts the long-edge tooltip on core's resolution control itself", () => {
    mount({ recipes: [stock("web", "Web")] });
    const control = button("Original").parentElement;
    expect(control?.title).toBe("Long edge. Output is capped at the largest decodable size.");
    expect(control?.parentElement?.tagName).toBe("SECTION");
  });

  it("shows Quality for JPEG and WebP only, and each format's own bit depth", () => {
    const rig = mount({ recipes: [stock("web", "Web")] });
    fireEvent.change(screen.getByRole("slider", { name: "Quality" }), { target: { value: "70" } });
    expect(stored(rig)[0].quality).toBe(70);
    expect(screen.queryByRole("region", { name: "Bit Depth" })).toBeNull();
    fireEvent.click(button("PNG"));
    expect(screen.queryByRole("region", { name: "Quality" })).toBeNull();
    expect(button("8-bit").getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button("TIFF"));
    expect(button("16-bit").getAttribute("aria-pressed")).toBe("true");
  });

  it("warns about ProPhoto at 8 bits and offers a 16-bit TIFF", () => {
    const rig = mount({ recipes: [stock("web", "Web", { colorSpace: "prophoto-rgb" })] });
    expect(screen.getByText("ProPhoto at 8 bits can band in smooth gradients.")).not.toBeNull();
    fireEvent.click(button("Use 16-bit TIFF"));
    expect(stored(rig)[0]).toMatchObject({ format: "image/tiff", tiffBitDepth: 16 });
    expect(screen.queryByText("ProPhoto at 8 bits can band in smooth gradients.")).toBeNull();
  });

  it("names files by the recipe's template, showing an example and the words that aren't variables", () => {
    const rig = mount({ recipes: [stock("web", "Web")], selected: ["b"] });
    fireEvent.click(button("Filename"));
    expect(screen.getByText("b.jpg")).not.toBeNull();
    fireEvent.change(screen.getByRole("textbox", { name: "Filename template" }), { target: { value: "{filename}_web_{seq}" } });
    expect(stored(rig)[0].filenameTemplate).toBe("{filename}_web_{seq}");
    expect(screen.getByText("b_web_{seq}.jpg")).not.toBeNull();
    expect(screen.getByText("{seq} isn't a variable, so it is written as it is.")).not.toBeNull();
    fireEvent.click(button("Default"));
    expect(stored(rig)[0].filenameTemplate).toBe("");
  });

  it("fills the template from one another extension registered", () => {
    const rig = mount({ recipes: [stock("web", "Web")] });
    act(() =>
      rig.registry.setState({
        filenameTemplates: { "ext.date": { id: "ext.date", label: "By date", template: "{year}-{month}-{filename}", extensionId: "ext" } },
      }),
    );
    fireEvent.click(button("Filename"));
    fireEvent.click(button("By date"));
    expect(stored(rig)[0].filenameTemplate).toBe("{year}-{month}-{filename}");
    expect(button("By date").getAttribute("aria-pressed")).toBe("true");
  });

  it("keeps each export processor's fields per recipe", () => {
    const rig = mount({ recipes: [stock("web", "Web"), stock("archive", "Archive")] });
    const processors: RegistryState["exportProcessors"] = {
      "ext.mark": {
        id: "ext.mark",
        label: "Watermark",
        extensionId: "ext",
        order: 1,
        settings: [
          { key: "enabled", label: "Enabled", type: "boolean", default: false },
          { key: "text", label: "Text", type: "string", default: "©" },
        ],
      },
    };
    act(() => rig.registry.setState({ exportProcessors: processors }));
    fireEvent.click(button("Watermark"));
    fireEvent.click(screen.getByRole("switch", { name: "Enabled" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Text" }), { target: { value: "AR" } });
    const [web, archive] = stored(rig);
    expect(web.processorSettings).toEqual({ "ext.mark": { enabled: true, text: "AR" } });
    expect(archive.processorSettings).toEqual({});
  });
});

describe("a recipe's folder", () => {
  it("is chosen under the recipe's own picker, and kept by name, path and token", async () => {
    const rig = mount({ recipes: [stock("web", "Web")] });
    expect(screen.getByText("No folder chosen yet.")).not.toBeNull();
    rig.pickQueue.push(fakeDir("Out", "D:\\Out"));
    await click("Choose...");
    expect(rig.picks).toEqual([{ id: "recipe-web", replacing: null }]);
    expect(stored(rig)[0].folder).toEqual({ name: "Out", path: "D:\\Out", token: "kept-1" });
    expect(within(screen.getByRole("region", { name: "Destination" })).getByText("Out")).not.toBeNull();
    expect(button("Change...")).not.toBeNull();
  });

  it("keeps the folder it had when the picker is cancelled", async () => {
    const rig = mount({ recipes: [stock("web", "Web", { folder: OUT })], kept: { "t-out": fakeDir("Out", "D:\\Out") } });
    await click("Change...");
    expect(rig.picks).toEqual([{ id: "recipe-web", replacing: "t-out" }]);
    expect(stored(rig)[0].folder).toEqual(OUT);
    expect(rig.forgotten).toEqual([]);
  });

  it("writes into a folder kept from an earlier session without asking for it again", async () => {
    const rig = mount({ recipes: [stock("web", "Web", { folder: OUT })], kept: { "t-out": fakeDir("Out", "D:\\Out") }, selected: ["a"] });
    expect(await screen.findByText("Out")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Choose the folder for Web" })).toBeNull();
    await runExport();
    expect(rig.picks).toEqual([]);
    expect(rig.exports[0].jobs.map((j) => (j.destDir as FakeDir).path)).toEqual(["D:\\Out"]);
  });

  it("says plainly when its folder is gone, runs the other recipes, and takes a new folder in its place", async () => {
    const rig = mount({
      recipes: [stock("web", "Web", { folder: { name: "Web", path: "D:\\Exports\\Web", token: "t-web" } }), stock("archive", "Archive", { folder: OUT })],
      kept: { "t-web": "gone", "t-out": fakeDir("Out", "D:\\Out") },
      selected: ["a", "b"],
    });
    const note = "Web: the folder D:\\Exports\\Web isn't there any more, or its drive isn't connected, so it won't export.";
    expect(await screen.findByText(note)).not.toBeNull();
    expect(screen.getByText("2 photos with 1 recipe: 2 files.")).not.toBeNull();
    expect(exportButton().disabled).toBe(false);

    await runExport();
    expect(rig.exports[0].jobs.map((j) => (j.destDir as FakeDir).path)).toEqual(["D:\\Out"]);
    expect(screen.getByText("Web: Not exported: the folder D:\\Exports\\Web isn't there any more, or its drive isn't connected.")).not.toBeNull();
    expect(screen.getByText("Archive: Exported 2 photos.")).not.toBeNull();
    expect(status()).toBe("Exported 2; 2 could not be exported.");

    rig.pickQueue.push(fakeDir("Web", "E:\\Web"));
    await act(async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Choose the folder for Web" })[0]);
    });
    expect(rig.picks).toEqual([{ id: "recipe-web", replacing: "t-web" }]);
    expect(stored(rig)[0].folder).toEqual({ name: "Web", path: "E:\\Web", token: "kept-1" });
    expect(rig.forgotten).toEqual(["t-web"]);
    expect(screen.queryByText(note)).toBeNull();
    expect(screen.getByText("2 photos with 2 recipes: 4 files.")).not.toBeNull();
  });

  it("says when its folder can't be written to", async () => {
    mount({ recipes: [stock("web", "Web", { folder: OUT })], kept: { "t-out": "unwritable" }, selected: ["a"] });
    expect(await screen.findByText("Web: the folder D:\\Out can't be written to, so it won't export.")).not.toBeNull();
    expect(screen.getByText("The folder D:\\Out can't be written to.")).not.toBeNull();
    expect(exportButton().disabled).toBe(true);
  });

  it("says when its folder can't be opened just now, without calling it gone", async () => {
    const rig = mount({ recipes: [stock("web", "Web", { folder: OUT })], kept: { "t-out": new Error("EBUSY: resource busy or locked") }, selected: ["a"] });
    expect(await screen.findByText("Web: its folder D:\\Out couldn't be opened just now; Export tries it again.")).not.toBeNull();
    expect(screen.getByText("1 photo with 1 recipe: 1 file.")).not.toBeNull();
    rig.kept.set("t-out", fakeDir("Out", "D:\\Out"));
    await runExport();
    expect(rig.exports[0].jobs.map((j) => (j.destDir as FakeDir).path)).toEqual(["D:\\Out"]);
  });

  // On Windows a folder whose permissions refuse writes opens as usable: its
  // first files report it.
  it("says plainly when its folder refuses the files, and offers another", async () => {
    const rig = mount({
      recipes: [stock("web", "Web", { folder: OUT }), stock("archive", "Archive", { folder: { name: "Arc", path: "D:\\Arc", token: "t-arc" } })],
      kept: { "t-out": fakeDir("Out", "D:\\Out"), "t-arc": fakeDir("Arc", "D:\\Arc") },
      selected: ["a", "b"],
    });
    await act(async () => undefined);
    const locked = "the file is locked or not writable";
    rig.exportAnswers.push([
      { ...RESULT, exported: 0, failed: ["a.RAF", "b.RAF"], failures: [{ filename: "a.RAF", reason: locked }, { filename: "b.RAF", reason: locked }], stopped: locked },
      { ...RESULT, exported: 2 },
    ]);
    await runExport();
    expect(screen.getByText(`Web: Stopped: ${locked}, before exporting any photos.`)).not.toBeNull();
    expect(screen.getByText("Archive: Exported 2 photos.")).not.toBeNull();
    expect(button("Choose the folder for Web")).not.toBeNull();
  });

  it("asks for a folder it no longer has on record to be chosen again", async () => {
    mount({ recipes: [stock("web", "Web", { folder: { name: "Out", path: "D:\\Out", token: null } })], selected: ["a"] });
    expect(await screen.findByText("Web: its folder D:\\Out needs choosing again, so it won't export.")).not.toBeNull();
    expect(button("Choose the folder for Web")).not.toBeNull();
  });

  it("checks the folders again when the export starts", async () => {
    const rig = mount({ recipes: [stock("web", "Web", { folder: OUT }), stock("archive", "Archive", { folder: OUT })], kept: { "t-out": fakeDir("Out", "D:\\Out") }, selected: ["a"] });
    expect(await screen.findByText("1 photo with 2 recipes: 2 files.")).not.toBeNull();
    rig.kept.set("t-out", "gone");
    await runExport();
    expect(rig.exports).toEqual([]);
    expect(status()).toBe("Exported 0; 2 could not be exported.");
    expect(screen.getByText(/^Web: the folder D:\\Out isn't there any more/)).not.toBeNull();
  });

  it("lets a kept folder go once no recipe uses it", async () => {
    const rig = mount({ recipes: [stock("web", "Web", { folder: OUT }), stock("archive", "Archive")], kept: { "t-out": fakeDir("Out", "D:\\Out") } });
    await click("Duplicate");
    expect(stored(rig)[1].folder).toEqual(OUT);
    await click("Delete Web");
    expect(rig.forgotten).toEqual([]);
    await click("Delete Web copy");
    expect(rig.forgotten).toEqual(["t-out"]);
  });

  it("takes a subfolder, and refuses one it can't make", () => {
    const rig = mount({ recipes: [stock("web", "Web")], selected: ["a"] });
    const sub = screen.getByRole("textbox", { name: "Subfolder" });
    fireEvent.change(sub, { target: { value: "2026/Web" } });
    expect(stored(rig)[0].subfolder).toBe("2026/Web");
    fireEvent.change(sub, { target: { value: "../Web" } });
    expect(screen.getAllByText('A subfolder can\'t be "." or "..".')).not.toHaveLength(0);
  });

  it("opens the folder it writes into", async () => {
    const rig = mount({ recipes: [stock("web", "Web", { folder: OUT })], kept: { "t-out": fakeDir("Out", "D:\\Out") } });
    const open = await screen.findByRole("button", { name: "Open Folder" });
    await act(async () => {
      fireEvent.click(open);
    });
    expect(rig.reveals).toEqual(["D:\\Out"]);
  });
});

describe("a run", () => {
  it("asks for photos, then for a ticked recipe, and counts the files", () => {
    const rig = mount({ recipes: [stock("web", "Web", { ticked: false, folder: OUT })], kept: { "t-out": fakeDir("Out", "D:\\Out") } });
    expect(screen.getByText("Select one or more photos in the Library to export.")).not.toBeNull();
    expect(exportButton().disabled).toBe(true);
    act(() => rig.catalog.setState({ selectedIds: new Set(["a", "b"]) }));
    expect(screen.getByText("Tick one or more recipes to export with.")).not.toBeNull();
    fireEvent.click(screen.getByRole("switch", { name: "Export with Web" }));
    expect(screen.getByText("2 photos with 1 recipe: 2 files.")).not.toBeNull();
  });

  it("falls back to the active photo with nothing selected", async () => {
    const rig = mount({ recipes: [stock("web", "Web", { folder: OUT })], kept: { "t-out": fakeDir("Out", "D:\\Out") }, active: "c" });
    await runExport();
    expect(rig.exports.map((e) => e.photos)).toEqual([[C]]);
  });

  it("exports the selection with every ticked recipe in one export, each into its subfolder", async () => {
    const recipes = [
      stock("web", "Web", { subfolder: "Web", longEdge: 2048, folder: OUT }),
      stock("skip", "Skip", { ticked: false, folder: OUT }),
      stock("archive", "Archive", { format: "image/tiff", folder: OUT }),
    ];
    const rig = mount({ recipes, kept: { "t-out": fakeDir("Out", "D:\\Out") }, selected: ["b", "a"], prefs: { exportIncludeMetadata: true } });
    expect(screen.getByText("2 photos with 2 recipes: 4 files.")).not.toBeNull();
    expect(exportButton().textContent).toBe("Export 4");
    await runExport();
    expect(rig.exports).toHaveLength(1);
    expect(rig.exports[0].photos).toEqual([A, B]);
    expect(rig.exports[0].jobs.map((j) => [j.settings.format, j.settings.longEdge, (j.destDir as FakeDir).path])).toEqual([
      ["image/jpeg", 2048, "D:\\Out/Web"],
      ["image/tiff", null, "D:\\Out"],
    ]);
    expect(rig.exports[0].jobs[0].settings).toMatchObject({ delivery: "folder", includeMetadata: true, includeLocation: false });
    expect(status()).toBe("Exported 4 photos.");
    expect(screen.getByText("Web: Exported 2 photos.")).not.toBeNull();
    expect(screen.getByText("Archive: Exported 2 photos.")).not.toBeNull();
    await click("Open the Web folder");
    expect(rig.reveals).toEqual(["D:\\Out/Web"]);
  });

  it("shows one progress count for the whole run, and cancels it from its Cancel button", async () => {
    const { rig } = await ready();
    let finish: (r: ExportResult[]) => void = () => {};
    rig.exportAnswers.push(new Promise((resolve) => (finish = resolve)));
    await runExport();
    expect(button("Exporting 0/4...").disabled).toBe(true);
    expect(screen.getByText("Exporting with Web (1 of 2).")).not.toBeNull();
    act(() => rig.exports[0].onProgress?.({ done: 2, total: 4, filename: "a.RAF", job: 1 }));
    expect(button("Exporting 2/4...")).not.toBeNull();
    expect(screen.getByText("Exporting with Archive (2 of 2).")).not.toBeNull();

    const signal = rig.exports[0].signal;
    fireEvent.click(button("Cancel"));
    expect(signal?.aborted).toBe(true);
    expect(button("Cancel").disabled).toBe(true);
    await act(async () =>
      finish([
        { ...RESULT, exported: 1, cancelled: true },
        { ...RESULT, exported: 1, cancelled: true },
      ]),
    );
    expect(status()).toBe("Cancelled after exporting 2 photos.");
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    expect(exportButton().textContent).toBe("Export 4");
  });

  it("lists each failed file under its recipe, and offers another folder for one that stopped", async () => {
    const { rig } = await ready();
    rig.exportAnswers.push([
      { ...RESULT, exported: 0, failed: ["a.RAF"], failures: [{ filename: "a.RAF", reason: "the disk is full" }], stopped: "the disk is full" },
      { ...RESULT, exported: 1, failed: ["b.RAF"], failures: [{ filename: "b.RAF", reason: "The original isn't available." }] },
    ]);
    await runExport();
    expect(status()).toBe("Exported 1; 3 could not be exported.");
    expect(screen.getByText("Web: Stopped: the disk is full, before exporting any photos.")).not.toBeNull();
    expect(screen.getByText("Archive: b.RAF: The original isn't available.")).not.toBeNull();
    expect(button("Choose the folder for Web")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Choose the folder for Archive" })).toBeNull();
  });

  it("numbers the files of a later recipe that writes the same names into the same folder, and says so", async () => {
    const { rig } = await ready([{ subfolder: "", format: "image/jpeg" }, { format: "image/jpeg" }]);
    expect(await screen.findByText("Archive writes the same names into the same folder as Web, so its files get a number.")).not.toBeNull();
    await runExport();
    expect(rig.exports[0].jobs[0].settings).not.toHaveProperty("ifExists");
    expect(rig.exports[0].jobs[1].settings.ifExists).toBe("number");
  });

  it("hands each run a fresh signal", async () => {
    const { rig } = await ready();
    await runExport();
    await runExport();
    expect(rig.exports[1].signal).not.toBe(rig.exports[0].signal);
    expect(rig.exports[1].signal?.aborted).toBe(false);
  });

  it("adds no Privacy section of explanatory text", () => {
    mount();
    expect(screen.queryByRole("button", { name: "Privacy" })).toBeNull();
    expect(screen.queryByText(/EXIF|nothing leaves your device/)).toBeNull();
  });
});
