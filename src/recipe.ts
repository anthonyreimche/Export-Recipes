// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// A recipe is one named export: everything the Export panel sets, plus where
// the files go and how they are named. Recipes are stored in the extension's
// settings, which persist across sessions and projects and reach every window.

import type { AppSettings, ColorSpaceId, ExportFormat, ProcessorSettings } from "./safelight";
import { english, type Translate } from "./text";

/** The key the recipe list is stored under in `api.settings`. */
export const RECIPES_KEY = "recipes";

export interface RecipeFolder {
  /** The folder's own name, for the panel to show. */
  name: string;
  /** Its absolute path on the desktop; null in the browser build. */
  path: string | null;
  /** The token Safelight keeps the folder under (`api.project.pickKeptDirectory`),
   *  which opens it again in a later session; null when it must be chosen again. */
  token: string | null;
}

export interface Recipe {
  id: string;
  name: string;
  /** Exported with in the next run. */
  ticked: boolean;
  format: ExportFormat;
  /** 1–100, as the Export panel shows it. */
  quality: number;
  /** Long edge in pixels; null for the original size. */
  longEdge: number | null;
  tiffBitDepth: 8 | 16;
  pngBitDepth: 8 | 16;
  colorSpace: ColorSpaceId;
  sharpenAmount: number;
  sharpenRadius: number;
  processorSettings: ProcessorSettings;
  /** The folder chosen for it, kept across sessions by its token. */
  folder: RecipeFolder | null;
  /** Folders inside it, "/" between them; "" for none. */
  subfolder: string;
  /** A filename template; "" names each file after its photo. */
  filenameTemplate: string;
}

/** The Preferences ▸ Export values a new recipe starts from. */
export type RecipeSeed = Pick<
  AppSettings,
  "exportFormat" | "exportQuality" | "exportLongEdge" | "exportColorSpace" | "exportTiffBitDepth" | "exportPngBitDepth"
>;

export const FORMATS: { value: ExportFormat; label: string }[] = [
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
  { value: "image/webp", label: "WebP" },
  { value: "image/tiff", label: "TIFF" },
];

/** Core's colour spaces with its labels (src/rendering/color-space.ts). */
export const COLOR_SPACES: { value: ColorSpaceId; label: string }[] = [
  { value: "srgb", label: "sRGB" },
  { value: "display-p3", label: "Display P3" },
  { value: "adobe-rgb", label: "Adobe RGB" },
  { value: "prophoto-rgb", label: "ProPhoto RGB" },
];

export const QUALITY = { min: 1, max: 100, default: 90 } as const;
export const SHARPEN_AMOUNT = { min: 0, max: 150, default: 0 } as const;
export const SHARPEN_RADIUS = { min: 0.3, max: 3, default: 1 } as const;

export function makeRecipeId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

export function newRecipe(id: string, name: string, seed: RecipeSeed): Recipe {
  return {
    id,
    name,
    ticked: true,
    format: seed.exportFormat,
    quality: seed.exportQuality,
    longEdge: seed.exportLongEdge,
    tiffBitDepth: seed.exportTiffBitDepth,
    pngBitDepth: seed.exportPngBitDepth,
    colorSpace: seed.exportColorSpace,
    sharpenAmount: SHARPEN_AMOUNT.default,
    sharpenRadius: SHARPEN_RADIUS.default,
    processorSettings: {},
    folder: null,
    subfolder: "",
    filenameTemplate: "",
  };
}

// Stored values come back from localStorage, which any window or a hand edit
// may have written: each field is checked and mended, never trusted.
type Stored = Record<string, unknown>;

const isRecord = (v: unknown): v is Stored => typeof v === "object" && v !== null && !Array.isArray(v);

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function numberIn(v: unknown, range: { min: number; max: number; default: number }): number {
  return typeof v === "number" && Number.isFinite(v) ? clamp(v, range.min, range.max) : range.default;
}

function oneOf<T>(v: unknown, values: readonly T[], fallback: T): T {
  return values.find((x) => x === v) ?? fallback;
}

const depth = (v: unknown, fallback: 8 | 16): 8 | 16 => oneOf(v, [8, 16] as const, fallback);

function readLongEdge(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= 1 ? Math.round(v) : null;
}

function readProcessorSettings(v: unknown): ProcessorSettings {
  if (!isRecord(v)) return {};
  const out: ProcessorSettings = {};
  for (const [id, fields] of Object.entries(v)) if (isRecord(fields)) out[id] = { ...fields };
  return out;
}

function readFolder(v: unknown): RecipeFolder | null {
  if (!isRecord(v) || typeof v.name !== "string" || v.name === "") return null;
  return {
    name: v.name,
    path: typeof v.path === "string" && v.path !== "" ? v.path : null,
    token: typeof v.token === "string" && v.token !== "" ? v.token : null,
  };
}

function readRecipe(v: Stored, id: string, name: string): Recipe {
  return {
    id,
    name,
    ticked: v.ticked === true,
    format: oneOf(
      v.format,
      FORMATS.map((f) => f.value),
      "image/jpeg",
    ),
    quality: Math.round(numberIn(v.quality, QUALITY)),
    longEdge: readLongEdge(v.longEdge),
    tiffBitDepth: depth(v.tiffBitDepth, 16),
    pngBitDepth: depth(v.pngBitDepth, 8),
    colorSpace: oneOf(
      v.colorSpace,
      COLOR_SPACES.map((c) => c.value),
      "srgb",
    ),
    sharpenAmount: numberIn(v.sharpenAmount, SHARPEN_AMOUNT),
    sharpenRadius: numberIn(v.sharpenRadius, SHARPEN_RADIUS),
    processorSettings: readProcessorSettings(v.processorSettings),
    folder: readFolder(v.folder),
    subfolder: typeof v.subfolder === "string" ? v.subfolder : "",
    filenameTemplate: typeof v.filenameTemplate === "string" ? v.filenameTemplate : "",
  };
}

/** The recipes in a stored value: entries without an id or a name, and a
 *  second entry with an id already read, are dropped. */
export function readRecipes(stored: unknown): Recipe[] {
  if (!Array.isArray(stored)) return [];
  const seen = new Set<string>();
  const out: Recipe[] = [];
  for (const entry of stored) {
    if (!isRecord(entry)) continue;
    const { id, name } = entry;
    if (typeof id !== "string" || id === "" || seen.has(id)) continue;
    if (typeof name !== "string" || name.trim() === "") continue;
    seen.add(id);
    out.push(readRecipe(entry, id, name));
  }
  return out;
}

const nameKey = (name: string) => name.trim().toLocaleLowerCase();

/** Why `name` can't name a recipe, or null when it can. `ownId` is the recipe
 *  being renamed, which may keep its own name. */
export function recipeNameError(name: string, recipes: Recipe[], ownId?: string, t: Translate = english): string | null {
  const trimmed = name.trim();
  if (trimmed === "") return t("Name the recipe.");
  if (recipes.some((r) => r.id !== ownId && nameKey(r.name) === nameKey(trimmed))) {
    return t('A recipe named "{name}" already exists.', { name: trimmed });
  }
  return null;
}

/** `base`, or the first of "base 2", "base 3", … that no recipe has. */
export function uniqueRecipeName(base: string, recipes: Recipe[]): string {
  const taken = new Set(recipes.map((r) => nameKey(r.name)));
  if (!taken.has(nameKey(base))) return base;
  let n = 2;
  while (taken.has(nameKey(`${base} ${n}`))) n++;
  return `${base} ${n}`;
}

/** The list with a copy of recipe `id` right after it, named "<name> copy". */
export function duplicateRecipe(recipes: Recipe[], id: string, newId: string, t: Translate = english): Recipe[] {
  const at = recipes.findIndex((r) => r.id === id);
  if (at < 0) return recipes;
  const source = recipes[at];
  const copy: Recipe = {
    ...structuredClone(source),
    id: newId,
    name: uniqueRecipeName(t("{name} copy", { name: source.name }), recipes),
  };
  return [...recipes.slice(0, at + 1), copy, ...recipes.slice(at + 1)];
}

/** The list with recipe `id` moved `delta` places, kept inside the list. */
export function moveRecipe(recipes: Recipe[], id: string, delta: number): Recipe[] {
  const from = recipes.findIndex((r) => r.id === id);
  const to = clamp(from + delta, 0, recipes.length - 1);
  if (from < 0 || to === from) return recipes;
  const next = [...recipes];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** The tokens of the kept folders the recipes write into, each once. */
export function folderTokens(recipes: Recipe[]): Set<string> {
  const tokens = new Set<string>();
  for (const r of recipes) if (r.folder?.token) tokens.add(r.folder.token);
  return tokens;
}
