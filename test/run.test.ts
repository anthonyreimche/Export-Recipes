// A run: the export settings each recipe hands core, which recipes must number
// their files so a run never writes over its own, and the orchestration — one
// core export with a job per recipe, each into its subfolder, with one progress
// count for the whole run, a cancel that stops it, and a recipe that can't run
// or fails leaving the others to run.

import { describe, expect, it } from "vitest";
import { newRecipe, type Recipe, type RecipeSeed } from "../src/recipe";
import { exportSettingsFor, planJobs, runRecipes, runStatus, type RunJob, type RunProgress, type SkippedRecipe } from "../src/run";
import type { CatalogPhoto, ExportJob, ExportPhotosOptions, ExportProgress, ExportResult } from "../src/safelight";
import { RESULT, describeResult, fakeDir, photo, type FakeDir } from "./support/fake-api";

const SEED: RecipeSeed = {
  exportFormat: "image/jpeg",
  exportQuality: 90,
  exportLongEdge: null,
  exportColorSpace: "srgb",
  exportTiffBitDepth: 16,
  exportPngBitDepth: 8,
};
const recipe = (id: string, patch: Partial<Recipe> = {}): Recipe => ({ ...newRecipe(id, id.toUpperCase(), SEED), ...patch });
const PREFS = { includeMetadata: false, includeLocation: false };
const pathOf = (h: unknown) => (h as Partial<FakeDir> | null)?.path ?? null;

describe("the settings a recipe exports with", () => {
  it("are the recipe's own, into a folder, with quality as 0..1 and the metadata Preferences", () => {
    const r = recipe("web", {
      format: "image/webp",
      quality: 80,
      longEdge: 2048,
      colorSpace: "display-p3",
      sharpenAmount: 30,
      sharpenRadius: 0.8,
      tiffBitDepth: 8,
      pngBitDepth: 16,
      processorSettings: { "ext.mark": { enabled: true } },
      filenameTemplate: "{filename}_web",
    });
    expect(exportSettingsFor(r, { includeMetadata: true, includeLocation: false })).toEqual({
      format: "image/webp",
      quality: 0.8,
      longEdge: 2048,
      bundle: false,
      delivery: "folder",
      colorSpace: "display-p3",
      processorSettings: { "ext.mark": { enabled: true } },
      filenameTemplate: "{filename}_web",
      sharpenAmount: 30,
      sharpenRadius: 0.8,
      tiffBitDepth: 8,
      pngBitDepth: 16,
      includeMetadata: true,
      includeLocation: false,
    });
  });

  it("leave a name clash to the Preference unless told to number", () => {
    expect(exportSettingsFor(recipe("a"), PREFS)).not.toHaveProperty("ifExists");
    expect(exportSettingsFor(recipe("a"), PREFS, true).ifExists).toBe("number");
  });
});

describe("planning a run", () => {
  const out = fakeDir("Out", "D:\\Out");

  it("numbers a later recipe that writes the same names into the same folder", async () => {
    const recipes = [recipe("a", { subfolder: "Web" }), recipe("b", { subfolder: "web/" }), recipe("c", { subfolder: "Web", format: "image/png" })];
    const plan = await planJobs(recipes, () => out, pathOf);
    expect(plan.map((j) => [j.recipe.id, j.numbered, j.clashesWith?.id])).toEqual([
      ["a", false, undefined],
      ["b", true, "a"],
      ["c", false, undefined],
    ]);
  });

  it("tells the same folder by its path, in any case, or as one handle", async () => {
    const a = recipe("a");
    const b = recipe("b");
    const byPath = await planJobs([a, b], (r) => (r.id === "a" ? out : fakeDir("out", "d:/out/")), pathOf);
    expect(byPath[1].numbered).toBe(true);
    const elsewhere = await planJobs([a, b], (r) => (r.id === "a" ? out : fakeDir("Out", "E:\\Out")), pathOf);
    expect(elsewhere[1].numbered).toBe(false);
    const browser = fakeDir("Out");
    expect((await planJobs([a, b], () => browser, pathOf))[1].numbered).toBe(true);
  });

  it("tells one folder reached as a folder and a subfolder, or as the folder itself", async () => {
    const outer = recipe("a", { subfolder: "Web" });
    const inner = recipe("b");
    const plan = await planJobs([outer, inner], (r) => (r.id === "a" ? out : fakeDir("Web", "D:\\Out\\Web")), pathOf);
    expect(plan[1].numbered).toBe(true);
  });

  it("asks the browser whether two handles without paths are one folder", async () => {
    const one = fakeDir("Out", null, ["same"]);
    const two = fakeDir("Out", null, ["same"]);
    const other = fakeDir("Out", null, ["other"]);
    const plan = (b: FakeDir) => planJobs([recipe("a"), recipe("b")], (r) => (r.id === "a" ? one : b), pathOf);
    expect((await plan(two))[1].numbered).toBe(true);
    expect((await plan(other))[1].numbered).toBe(false);
  });

  it("leaves out a recipe without a folder to write into", async () => {
    const plan = await planJobs([recipe("a"), recipe("b")], (r) => (r.id === "b" ? out : undefined), pathOf);
    expect(plan.map((j) => j.recipe.id)).toEqual(["b"]);
  });
});

interface Call {
  photos: CatalogPhoto[];
  jobs: ExportJob[];
  signal: AbortSignal | undefined;
}

/** core's exportPhotos with a list of jobs, answering each call with what `answer` gives for it. */
function fakeExport(answer: (call: Call, onProgress?: (p: ExportProgress) => void) => Promise<ExportResult[]> | ExportResult[]) {
  const calls: Call[] = [];
  const exportPhotos = async (
    photos: CatalogPhoto[],
    jobs: ExportJob[],
    onProgress?: (p: ExportProgress) => void,
    options?: ExportPhotosOptions,
  ): Promise<ExportResult[]> => {
    const call = { photos, jobs, signal: options?.signal };
    calls.push(call);
    return answer(call, onProgress);
  };
  return { calls, exportPhotos };
}

const everyPhoto = (c: Call) => c.jobs.map(() => ({ ...RESULT, exported: c.photos.length }));

const A = photo("a");
const B = photo("b");
const job = (r: Recipe, folder: FileSystemDirectoryHandle = fakeDir("Out", "D:\\Out")): RunJob => ({
  recipe: r,
  folder,
  settings: exportSettingsFor(r, PREFS),
});

describe("a run", () => {
  it("exports every photo once per recipe in one core export, each recipe into its own subfolder", async () => {
    const root = fakeDir("Out", "D:\\Out");
    const fx = fakeExport(everyPhoto);
    const summary = await runRecipes(
      { exportPhotos: fx.exportPhotos, pathOf, describeResult },
      [A, B],
      [job(recipe("archive", { format: "image/tiff" }), root), job(recipe("web", { subfolder: "2026/Web" }), root)],
      () => undefined,
      new AbortController().signal,
    );
    expect(fx.calls).toHaveLength(1);
    expect(fx.calls[0].photos).toEqual([A, B]);
    expect(fx.calls[0].jobs.map((j) => [j.settings.format, (j.destDir as FakeDir).path])).toEqual([
      ["image/tiff", "D:\\Out"],
      ["image/jpeg", "D:\\Out/2026/Web"],
    ]);
    expect(root.created).toEqual(["2026"]);
    expect(summary.exported).toBe(4);
    expect(summary.failed).toBe(0);
    expect(summary.outcomes.map((o) => [o.name, o.line, o.revealPath, o.needsFolder])).toEqual([
      ["ARCHIVE", "ARCHIVE: Exported 2 photos.", "D:\\Out", false],
      ["WEB", "WEB: Exported 2 photos.", "D:\\Out/2026/Web", false],
    ]);
    expect(runStatus(summary, describeResult)).toBe("Exported 4 photos.");
  });

  it("counts progress over the whole run, naming the recipe of each file", async () => {
    const seen: RunProgress[] = [];
    const fx = fakeExport((c, onProgress) => {
      let done = 0;
      for (const p of c.photos)
        for (const k of c.jobs.keys()) onProgress?.({ done: ++done, total: c.photos.length * c.jobs.length, filename: p.filename, job: k });
      return everyPhoto(c);
    });
    await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult }, [A, B], [job(recipe("one")), job(recipe("two"))], (p) => seen.push(p), new AbortController().signal);
    expect(seen.map((p) => `${p.recipe} ${p.index}/${p.count} ${p.done}/${p.total}`)).toEqual([
      "ONE 1/2 0/4",
      "ONE 1/2 1/4",
      "TWO 2/2 2/4",
      "ONE 1/2 3/4",
      "TWO 2/2 4/4",
    ]);
  });

  it("hands core the run's signal and says how far each recipe got when cancelled", async () => {
    const run = new AbortController();
    const fx = fakeExport(() => {
      run.abort();
      return [
        { ...RESULT, exported: 1, cancelled: true as const },
        { ...RESULT, exported: 0, cancelled: true as const },
      ];
    });
    const summary = await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult }, [A, B], [job(recipe("one")), job(recipe("two"))], () => undefined, run.signal);
    expect(fx.calls[0].signal).toBe(run.signal);
    expect(summary.cancelled).toBe(true);
    expect(summary.outcomes.map((o) => o.line)).toEqual([
      "ONE: Cancelled after exporting 1 photo.",
      "TWO: Cancelled before exporting any photos.",
    ]);
    expect(runStatus(summary, describeResult)).toBe("Cancelled after exporting 1 photo.");
  });

  it("runs nothing once cancelled before it starts", async () => {
    const run = new AbortController();
    run.abort();
    const fx = fakeExport(everyPhoto);
    const summary = await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult }, [A], [job(recipe("one"))], () => undefined, run.signal);
    expect(fx.calls).toEqual([]);
    expect(runStatus(summary, describeResult)).toBe("Cancelled before exporting any photos.");
  });

  it("runs the others when a recipe's folder can't be used, its subfolder can't be made or it stops on a full disk", async () => {
    const locked = fakeDir("Locked", "D:\\Locked", [], new DOMException("denied", "NotAllowedError"));
    const fx = fakeExport(() => [
      { ...RESULT, exported: 1, failed: ["b.RAF"], stopped: "the disk is full" },
      { ...RESULT, exported: 2 },
    ]);
    const skipped: SkippedRecipe = { recipe: recipe("gone"), reason: "the folder D:\\Old isn't there any more" };
    const summary = await runRecipes(
      { exportPhotos: fx.exportPhotos, pathOf, describeResult },
      [A, B],
      [skipped, job(recipe("two", { subfolder: "Web" }), locked), job(recipe("three")), job(recipe("four"))],
      () => undefined,
      new AbortController().signal,
    );
    expect(fx.calls[0].jobs).toHaveLength(2);
    expect(summary.outcomes.map((o) => [o.line, o.needsFolder])).toEqual([
      ["GONE: Not exported: the folder D:\\Old isn't there any more.", true],
      ["TWO: The subfolder Web can't be made: denied", true],
      ["THREE: Stopped: the disk is full, after exporting 1 photo.", true],
      ["FOUR: Exported 2 photos.", false],
    ]);
    expect(summary.exported).toBe(3);
    expect(summary.failed).toBe(5);
    expect(runStatus(summary, describeResult)).toBe("Exported 3; 5 could not be exported.");
  });

  it("offers no other folder for a graphics driver reset", async () => {
    const fx = fakeExport(() => [{ ...RESULT, exported: 0, failed: ["a.RAF"], stopped: "the graphics driver reset" }]);
    const summary = await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult }, [A], [job(recipe("one"))], () => undefined, new AbortController().signal);
    expect(summary.outcomes[0].needsFolder).toBe(false);
  });

  it("fails every recipe it ran when core's export throws", async () => {
    const fx = fakeExport(() => {
      throw new Error("WebGL is unavailable");
    });
    const summary = await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult }, [A, B], [job(recipe("one")), job(recipe("two"))], () => undefined, new AbortController().signal);
    expect(summary.outcomes.map((o) => o.line)).toEqual(["ONE: Export failed: WebGL is unavailable", "TWO: Export failed: WebGL is unavailable"]);
    expect(summary.failed).toBe(4);
  });

  it("calls core not at all when no recipe can run", async () => {
    const fx = fakeExport(everyPhoto);
    const summary = await runRecipes(
      { exportPhotos: fx.exportPhotos, pathOf, describeResult },
      [A],
      [{ recipe: recipe("one"), reason: "no folder chosen yet" }],
      () => undefined,
      new AbortController().signal,
    );
    expect(fx.calls).toEqual([]);
    expect(summary.outcomes.map((o) => o.line)).toEqual(["ONE: Not exported: no folder chosen yet."]);
  });

  it("lists each failed file under its recipe, with core's reason", async () => {
    const fx = fakeExport(() => [
      { ...RESULT, exported: 1, failed: ["b.RAF"], failures: [{ filename: "b.RAF", reason: "The original isn't available." }] },
      { ...RESULT, exported: 1, failed: ["a.RAF"] },
    ]);
    const summary = await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult }, [A, B], [job(recipe("web")), job(recipe("proofs"))], () => undefined, new AbortController().signal);
    expect(summary.failures).toEqual([
      { filename: "WEB: b.RAF", reason: "The original isn't available." },
      { filename: "PROOFS: a.RAF", reason: "render failed" },
    ]);
  });

  it("adds what fell short of what a recipe asked for", async () => {
    const fx = fakeExport((c) => c.jobs.map(() => ({ ...RESULT, exported: 2, degradedTo8Bit: 1, reducedPrecision: 1, withoutStages: 2 })));
    const summary = await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult }, [A, B], [job(recipe("one")), job(recipe("two"))], () => undefined, new AbortController().signal);
    expect(runStatus(summary, describeResult)).toBe(
      "Exported 4 photos. 2 exported as 8-bit (device can't render 16-bit). 2 exported at reduced 16-bit precision (device can't render full precision). 4 exported without an extension's effect (it couldn't run on this graphics card).",
    );
  });

  it("words the run's line, and each recipe's, with the describeResult it is handed", async () => {
    const fx = fakeExport((c) => c.jobs.map(() => ({ ...RESULT, exported: 2 })));
    const words: string[] = [];
    const describe = (r: ExportResult) => {
      words.push(`${r.exported}/${r.failed.length}/${r.cancelled === true}`);
      return `core says ${r.exported}`;
    };
    const summary = await runRecipes({ exportPhotos: fx.exportPhotos, pathOf, describeResult: describe }, [A, B], [job(recipe("one")), job(recipe("two"))], () => undefined, new AbortController().signal);
    expect(summary.outcomes.map((o) => o.line)).toEqual(["ONE: core says 2", "TWO: core says 2"]);
    expect(runStatus(summary, describe)).toBe("core says 4");
    expect(words.at(-1)).toBe("4/0/false");
  });
});
