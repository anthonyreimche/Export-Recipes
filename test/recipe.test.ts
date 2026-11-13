// The recipe model: what a new recipe starts from, how stored recipes are read
// back (anything malformed is mended or dropped, never trusted), and the list
// edits the panel makes: rename checks, duplicate, reorder.

import { describe, expect, it } from "vitest";
import {
  type Recipe,
  type RecipeSeed,
  duplicateRecipe,
  folderTokens,
  moveRecipe,
  newRecipe,
  readRecipes,
  recipeNameError,
  uniqueRecipeName,
} from "../src/recipe";

const SEED: RecipeSeed = {
  exportFormat: "image/jpeg",
  exportQuality: 90,
  exportLongEdge: null,
  exportColorSpace: "srgb",
  exportTiffBitDepth: 16,
  exportPngBitDepth: 8,
};

const recipe = (id: string, name: string, patch: Partial<Recipe> = {}): Recipe => ({ ...newRecipe(id, name, SEED), ...patch });

describe("a new recipe", () => {
  it("starts from the Preferences ▸ Export defaults, ticked, with no folder and the photo's own name", () => {
    expect(newRecipe("r1", "Web", { ...SEED, exportLongEdge: 2048, exportColorSpace: "display-p3" })).toEqual({
      id: "r1",
      name: "Web",
      ticked: true,
      format: "image/jpeg",
      quality: 90,
      longEdge: 2048,
      tiffBitDepth: 16,
      pngBitDepth: 8,
      colorSpace: "display-p3",
      sharpenAmount: 0,
      sharpenRadius: 1,
      processorSettings: {},
      folder: null,
      subfolder: "",
      filenameTemplate: "",
    });
  });
});

describe("stored recipes read back", () => {
  it("keeps a well-formed recipe as it was", () => {
    const web = recipe("r1", "Web", {
      format: "image/tiff",
      quality: 75,
      longEdge: 2048,
      tiffBitDepth: 8,
      colorSpace: "adobe-rgb",
      sharpenAmount: 40,
      sharpenRadius: 1.5,
      processorSettings: { "ext.mark": { enabled: true, text: "AR" } },
      folder: { name: "Web", path: "D:\\Exports\\Web", token: "t-web" },
      subfolder: "2026/Trip",
      filenameTemplate: "{filename}_web",
      ticked: false,
    });
    expect(readRecipes(JSON.parse(JSON.stringify([web])))).toEqual([web]);
  });

  it("reads nothing from a value that isn't a list", () => {
    expect(readRecipes(undefined)).toEqual([]);
    expect(readRecipes({ recipes: [] })).toEqual([]);
    expect(readRecipes("[]")).toEqual([]);
  });

  it("drops entries without an id or a name, and a second entry with an id already read", () => {
    const keep = recipe("r1", "Web");
    expect(readRecipes([null, 3, { name: "No id" }, { id: "r2", name: "  " }, keep, { ...keep, name: "Again" }])).toEqual([keep]);
  });

  it("mends each field that is missing or out of range", () => {
    const [mended] = readRecipes([
      {
        id: "r1",
        name: "Odd",
        ticked: "yes",
        format: "image/gif",
        quality: 400,
        longEdge: -5,
        tiffBitDepth: 12,
        pngBitDepth: "16",
        colorSpace: "rec2020",
        sharpenAmount: 900,
        sharpenRadius: 0,
        processorSettings: { good: { a: 1 }, bad: 3 },
        folder: { name: 4 },
        subfolder: 7,
        filenameTemplate: null,
      },
    ]);
    expect(mended).toEqual({
      id: "r1",
      name: "Odd",
      ticked: false,
      format: "image/jpeg",
      quality: 100,
      longEdge: null,
      tiffBitDepth: 16,
      pngBitDepth: 8,
      colorSpace: "srgb",
      sharpenAmount: 150,
      sharpenRadius: 0.3,
      processorSettings: { good: { a: 1 } },
      folder: null,
      subfolder: "",
      filenameTemplate: "",
    });
  });

  it("rounds a long edge and a quality to whole numbers", () => {
    const [r] = readRecipes([{ ...recipe("r1", "Web"), longEdge: 2047.6, quality: 80.4 }]);
    expect(r).toMatchObject({ longEdge: 2048, quality: 80 });
  });

  it("keeps a folder without a path, as the browser build has none", () => {
    const [r] = readRecipes([{ ...recipe("r1", "Web"), folder: { name: "Web", path: null, token: "t-web" } }]);
    expect(r.folder).toEqual({ name: "Web", path: null, token: "t-web" });
  });

  it("keeps a folder without a token to open it by, to be chosen again", () => {
    const [r] = readRecipes([{ ...recipe("r1", "Web"), folder: { name: "Web", path: "D:\\Web" } }]);
    expect(r.folder).toEqual({ name: "Web", path: "D:\\Web", token: null });
    const [odd] = readRecipes([{ ...recipe("r1", "Web"), folder: { name: "Web", path: "D:\\Web", token: 7 } }]);
    expect(odd.folder?.token).toBeNull();
  });
});

describe("recipe names", () => {
  const list = [recipe("r1", "Web"), recipe("r2", "Archive")];

  it("asks for a name", () => {
    expect(recipeNameError("   ", list)).toBe("Name the recipe.");
  });

  it("refuses a name another recipe has, in any case", () => {
    expect(recipeNameError(" web ", list)).toBe('A recipe named "web" already exists.');
  });

  it("lets a recipe keep its own name", () => {
    expect(recipeNameError("WEB", list, "r1")).toBeNull();
    expect(recipeNameError("Proofs", list)).toBeNull();
  });

  it("numbers a name that is taken", () => {
    expect(uniqueRecipeName("Proofs", list)).toBe("Proofs");
    expect(uniqueRecipeName("Web", list)).toBe("Web 2");
    expect(uniqueRecipeName("Web", [...list, recipe("r3", "web 2")])).toBe("Web 3");
  });
});

describe("list edits", () => {
  const a = recipe("a", "A");
  const b = recipe("b", "B", { format: "image/png", folder: { name: "Out", path: "D:\\Out", token: "t-out" } });
  const c = recipe("c", "C");

  it("duplicates a recipe right after it, with every setting and a new name", () => {
    const next = duplicateRecipe([a, b, c], "b", "b2");
    expect(next.map((r) => r.id)).toEqual(["a", "b", "b2", "c"]);
    expect(next[2]).toEqual({ ...b, id: "b2", name: "B copy" });
    expect(next[2].processorSettings).not.toBe(b.processorSettings);
  });

  it("names each kept folder the recipes use once", () => {
    const copy = duplicateRecipe([a, b, c], "b", "b2");
    expect([...folderTokens(copy)]).toEqual(["t-out"]);
    expect(folderTokens([a, c]).size).toBe(0);
  });

  it("numbers a second copy", () => {
    const once = duplicateRecipe([a], "a", "a2");
    expect(duplicateRecipe(once, "a", "a3").map((r) => r.name)).toEqual(["A", "A copy 2", "A copy"]);
  });

  it("moves a recipe up and down, and not past either end", () => {
    expect(moveRecipe([a, b, c], "c", -1).map((r) => r.id)).toEqual(["a", "c", "b"]);
    expect(moveRecipe([a, b, c], "a", 1).map((r) => r.id)).toEqual(["b", "a", "c"]);
    expect(moveRecipe([a, b, c], "a", -1).map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(moveRecipe([a, b, c], "c", 1).map((r) => r.id)).toEqual(["a", "b", "c"]);
  });
});
