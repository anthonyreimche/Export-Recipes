// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// A run exports the photos once per ticked recipe, in one call to core's
// exportPhotos with a job per recipe: core builds one renderer for the batch,
// decodes each photo once, at the largest size any recipe asks for, and draws
// it once per recipe, decoding the next photo while it draws this one. Core
// names, numbers and writes the files; a recipe that can't run, or stops, says
// why, and the others run.

import { openSubfolder, sameDestination } from "./folders";
import { namesMatch } from "./naming";
import type { Recipe } from "./recipe";
import type { CatalogPhoto, ExportJob, ExportPhotosOptions, ExportProgress, ExportResult, ExportSettings } from "./safelight";
import { english, type Translate } from "./text";

/** The metadata Preferences, which every export follows (Preferences ▸ Export). */
export interface MetadataPrefs {
  includeMetadata: boolean;
  includeLocation: boolean;
}

/** The export settings a recipe hands core. `numbered` asks for a number on a
 *  name already taken, whatever the Preference says, so a run never writes
 *  over a file an earlier recipe of it wrote; otherwise the Preference decides,
 *  as it does for the Export panel. */
export function exportSettingsFor(recipe: Recipe, prefs: MetadataPrefs, numbered = false): ExportSettings {
  return {
    format: recipe.format,
    quality: recipe.quality / 100,
    longEdge: recipe.longEdge,
    bundle: false,
    delivery: "folder",
    colorSpace: recipe.colorSpace,
    processorSettings: recipe.processorSettings,
    filenameTemplate: recipe.filenameTemplate,
    sharpenAmount: recipe.sharpenAmount,
    sharpenRadius: recipe.sharpenRadius,
    tiffBitDepth: recipe.tiffBitDepth,
    pngBitDepth: recipe.pngBitDepth,
    includeMetadata: prefs.includeMetadata,
    includeLocation: prefs.includeLocation,
    ...(numbered ? { ifExists: "number" as const } : {}),
  };
}

type PathOf = (handle: unknown) => string | null;

export interface PlannedJob {
  recipe: Recipe;
  folder: FileSystemDirectoryHandle;
  /** An earlier recipe of the run writes the same names into the same folder. */
  numbered: boolean;
  /** That earlier recipe. */
  clashesWith?: Recipe;
}

/** The recipes a run exports with, in order, each with its folder; a recipe
 *  without one is left out. */
export async function planJobs(
  recipes: Recipe[],
  folderOf: (recipe: Recipe) => FileSystemDirectoryHandle | undefined,
  pathOf: PathOf,
): Promise<PlannedJob[]> {
  const jobs: PlannedJob[] = [];
  for (const recipe of recipes) {
    const folder = folderOf(recipe);
    if (!folder) continue;
    let clashesWith: Recipe | undefined;
    for (const earlier of jobs) {
      if (!namesMatch(earlier.recipe, recipe)) continue;
      const here = { folder, subfolder: recipe.subfolder };
      if (await sameDestination({ folder: earlier.folder, subfolder: earlier.recipe.subfolder }, here, pathOf)) {
        clashesWith = earlier.recipe;
        break;
      }
    }
    jobs.push({ recipe, folder, numbered: clashesWith !== undefined, ...(clashesWith ? { clashesWith } : {}) });
  }
  return jobs;
}

export interface RunJob {
  recipe: Recipe;
  folder: FileSystemDirectoryHandle;
  settings: ExportSettings;
}

/** A ticked recipe the run leaves out, and why ("no folder chosen yet"). */
export interface SkippedRecipe {
  recipe: Recipe;
  reason: string;
}

export interface RunProgress {
  /** Files tried across the whole run, and how many it holds. */
  done: number;
  total: number;
  /** The recipe of the file in progress: its name, and which it is of how many (from 1). */
  recipe: string;
  index: number;
  count: number;
}

export interface RecipeOutcome {
  recipeId: string;
  name: string;
  /** The recipe's line for the person: its name and how its export went. */
  line: string;
  exported: number;
  notExported: number;
  /** Where its files went, for Open Folder: null in the browser or with none written. */
  revealPath: string | null;
  /** Its folder couldn't be written into, so another may be chosen. */
  needsFolder: boolean;
}

export interface RunSummary {
  outcomes: RecipeOutcome[];
  /** Each file that failed, named "<recipe>: <file>", with core's reason. */
  failures: { filename: string; reason: string }[];
  exported: number;
  failed: number;
  cancelled: boolean;
  degradedTo8Bit: number;
  reducedPrecision: number;
  withoutStages: number;
}

export interface RunDeps {
  exportPhotos: (
    photos: CatalogPhoto[],
    jobs: ExportJob[],
    onProgress?: (p: ExportProgress) => void,
    options?: ExportPhotosOptions,
  ) => Promise<ExportResult[]>;
  pathOf: PathOf;
  describeResult: (result: ExportResult) => string;
  /** Words the recipes' lines in the language in use; English without it. */
  t?: Translate;
}

/** core's wording for the one stop no other folder helps with. */
const GRAPHICS_RESET = "the graphics driver reset";

// A DOMException from a folder handle isn't always an Error of this realm.
function message(e: unknown): string {
  if (typeof e === "object" && e !== null && "message" in e && typeof e.message === "string" && e.message !== "") return e.message;
  return String(e);
}

/** Exports `photos` with every recipe of `entries` that has a folder, in one
 *  core export: each photo is decoded once and drawn once per recipe. A recipe
 *  left out, or whose subfolder can't be made, says why; the others run. */
export async function runRecipes(
  deps: RunDeps,
  photos: CatalogPhoto[],
  entries: (RunJob | SkippedRecipe)[],
  onProgress: (p: RunProgress) => void,
  signal: AbortSignal,
): Promise<RunSummary> {
  const summary: RunSummary = {
    outcomes: [],
    failures: [],
    exported: 0,
    failed: 0,
    cancelled: false,
    degradedTo8Bit: 0,
    reducedPrecision: 0,
    withoutStages: 0,
  };
  if (signal.aborted) {
    summary.cancelled = true;
    return summary;
  }
  // In list order, whether the recipe ran or not.
  const outcomes: (RecipeOutcome | undefined)[] = entries.map(() => undefined);
  const t = deps.t ?? english;
  const fail = (recipe: Recipe, line: string, needsFolder: boolean): RecipeOutcome => {
    summary.failed += photos.length;
    return {
      recipeId: recipe.id,
      name: recipe.name,
      line: t("{recipe}: {text}", { recipe: recipe.name, text: line }),
      exported: 0,
      notExported: photos.length,
      revealPath: null,
      needsFolder,
    };
  };

  const running: { job: RunJob; dir: FileSystemDirectoryHandle; at: number }[] = [];
  for (const [at, entry] of entries.entries()) {
    if ("reason" in entry) {
      outcomes[at] = fail(entry.recipe, t("Not exported: {reason}.", { reason: entry.reason }), true);
      continue;
    }
    try {
      running.push({ job: entry, dir: await openSubfolder(entry.folder, entry.recipe.subfolder), at });
    } catch (e) {
      outcomes[at] = fail(
        entry.recipe,
        t("The subfolder {subfolder} can't be made: {message}", { subfolder: entry.recipe.subfolder.trim(), message: message(e) }),
        true,
      );
    }
  }

  if (running.length > 0) {
    const total = photos.length * running.length;
    const progress = (done: number, k: number) =>
      onProgress({ done, total, recipe: running[k].job.recipe.name, index: k + 1, count: running.length });
    progress(0, 0);
    let results: ExportResult[] | null = null;
    try {
      results = await deps.exportPhotos(
        photos,
        running.map(({ job, dir }) => ({ settings: job.settings, destDir: dir })),
        (p) => progress(p.done, p.job ?? 0),
        { signal },
      );
    } catch (e) {
      for (const { job, at } of running) outcomes[at] = fail(job.recipe, t("Export failed: {message}", { message: message(e) }), false);
    }
    for (const [k, { job, dir, at }] of running.entries()) {
      const result = results?.[k];
      if (!result) continue;
      const reasons = new Map((result.failures ?? []).map((f) => [f.filename, f.reason]));
      for (const filename of result.failed) {
        summary.failures.push({ filename: `${job.recipe.name}: ${filename}`, reason: reasons.get(filename) ?? t("render failed") });
      }
      const notExported = result.cancelled ? result.failed.length : photos.length - result.exported;
      outcomes[at] = {
        recipeId: job.recipe.id,
        name: job.recipe.name,
        line: t("{recipe}: {text}", { recipe: job.recipe.name, text: deps.describeResult(result) }),
        exported: result.exported,
        notExported,
        revealPath: result.exported > 0 ? deps.pathOf(dir) : null,
        needsFolder: result.stopped !== undefined && result.stopped !== GRAPHICS_RESET,
      };
      summary.exported += result.exported;
      summary.failed += notExported;
      summary.degradedTo8Bit += result.degradedTo8Bit;
      summary.reducedPrecision += result.reducedPrecision;
      summary.withoutStages += result.withoutStages ?? 0;
      if (result.cancelled) summary.cancelled = true;
    }
  }
  summary.outcomes = outcomes.filter((o): o is RecipeOutcome => o !== undefined);
  return summary;
}

/** The run's line for the person: the whole run worded as core words one export. */
export function runStatus(summary: RunSummary, describeResult: (result: ExportResult) => string): string {
  return describeResult({
    exported: summary.exported,
    failed: Array.from({ length: summary.failed }, () => ""),
    cancelled: summary.cancelled ? true : undefined,
    degradedTo8Bit: summary.degradedTo8Bit,
    reducedPrecision: summary.reducedPrecision,
    withoutStages: summary.withoutStages,
  });
}
