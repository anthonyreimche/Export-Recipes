// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// File names and subfolders. Core names each file (exportPhotos with the
// recipe's `filenameTemplate`); the example here follows the same rules as
// core's resolveFilenameTemplate and safeFileName (src/modules/export/
// export-image.ts), so the panel shows the name a file gets.

import type { CatalogPhoto, ExportFormat } from "./safelight";
import { english, type Translate } from "./text";

const EXTENSION: Record<ExportFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/tiff": "tif",
};

/** The variables core fills in a filename template. */
export const TEMPLATE_VARIABLES = ["filename", "ext", "year", "month", "day", "rating", "camera", "lens"] as const;

const VARIABLE = /{(\w+)}/g;

// Characters Windows forbids in a file name, as core's export replaces them.
const UNSAFE_NAME_CHARS = /[\\/:*?"<>|\u0000-\u001f]+/g;

function safeFileName(name: string): string {
  const safe = name.replace(UNSAFE_NAME_CHARS, "-").replace(/[. ]+$/, "");
  return safe === "" ? "untitled" : safe;
}

/** What a file name is made from. */
export type NamedPhoto = Pick<CatalogPhoto, "filename" | "copyName" | "rating" | "exif">;

// The photo's name without its extension, a virtual copy's name folded in.
function exportBase(photo: NamedPhoto): string {
  const dot = photo.filename.lastIndexOf(".");
  const base = dot > 0 ? photo.filename.slice(0, dot) : photo.filename;
  return photo.copyName ? `${base}_${photo.copyName}` : base;
}

/** The name a photo's file gets from `template` in `format`. */
export function exampleFilename(template: string, photo: NamedPhoto, format: ExportFormat): string {
  const ext = EXTENSION[format];
  if (template === "") return `${safeFileName(exportBase(photo))}.${ext}`;
  const [year = "", month = "", day = ""] = (photo.exif.dateTimeOriginal ?? "").replace(/:/g, "-").slice(0, 10).split("-");
  const vars: Record<string, string> = {
    filename: exportBase(photo),
    ext,
    year,
    month,
    day,
    rating: String(photo.rating),
    camera: photo.exif.cameraModel ?? "",
    lens: photo.exif.lens ?? "",
  };
  const resolved = template.replace(VARIABLE, (whole, key: string) => vars[key] ?? whole);
  const dotExt = `.${ext}`;
  const stem = resolved.endsWith(dotExt) ? resolved.slice(0, -dotExt.length) : resolved;
  return `${safeFileName(stem)}${dotExt}`;
}

/** The words in braces that aren't variables, which core writes as they are. */
export function unknownVariables(template: string): string[] {
  const known = new Set<string>(TEMPLATE_VARIABLES);
  const unknown = [...template.matchAll(VARIABLE)].map((m) => m[0]).filter((v) => !known.has(v.slice(1, -1)));
  return [...new Set(unknown)];
}

/** Whether two recipes give a photo's file the same name. */
export function namesMatch(
  a: { filenameTemplate: string; format: ExportFormat },
  b: { filenameTemplate: string; format: ExportFormat },
): boolean {
  const template = (t: string) => (t === "" ? "{filename}" : t);
  return template(a.filenameTemplate) === template(b.filenameTemplate) && EXTENSION[a.format] === EXTENSION[b.format];
}

/** The folders a subfolder names, outermost first. */
export function subfolderSegments(subfolder: string): string[] {
  return subfolder
    .split(/[/\\]/)
    .map((s) => s.trim())
    .filter((s) => s !== "");
}

/** A subfolder as a folder export compares it: any case, either slash. */
export function subfolderKey(subfolder: string): string {
  return subfolderSegments(subfolder)
    .map((s) => s.normalize("NFC").toLocaleLowerCase())
    .join("/");
}

/** Why a subfolder can't be made, or null when it can. */
export function subfolderError(subfolder: string, t: Translate = english): string | null {
  const segments = subfolderSegments(subfolder);
  if (segments.some((s) => s === "." || s === "..")) return t('A subfolder can\'t be "." or "..".');
  if (segments.some((s) => /[:*?"<>|\u0000-\u001f]/.test(s))) return t('A subfolder name can\'t contain : * ? " < > |.');
  if (segments.some((s) => s.endsWith("."))) return t("A subfolder name can't end with a dot.");
  return null;
}
