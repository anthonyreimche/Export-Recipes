// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// The folders recipes write into. Safelight keeps a folder the person picks
// across sessions (api.project.pickKeptDirectory) and the recipe stores the
// token it hands back, with the folder's name and path for the panel. The
// folder is opened by its token when the panel opens and again when a run
// starts: it may have been removed, its drive unplugged, or made read-only.

import { subfolderKey, subfolderSegments } from "./naming";
import { folderTokens, type Recipe } from "./recipe";
import { english, type Translate } from "./text";
import type { KeptDirectory } from "./safelight";

/** Where a recipe stands with its folder: one to write into, one still being
 *  opened, or why it has none. */
export type FolderState =
  | { kind: "ready"; folder: FileSystemDirectoryHandle }
  | { kind: "checking" }
  | { kind: "none" | "gone" | "unwritable" | "unknown" | "unopened" };

/** A kept folder opened by its token, or "unopened" when Safelight couldn't
 *  answer just now (its record was busy): asked again at the next run. */
export type OpenedFolder = KeptDirectory | { problem: "unopened" };

/** The kept folders the recipes write into, opened by their tokens. */
export type OpenedFolders = ReadonlyMap<string, OpenedFolder>;

export async function openFolders(recipes: Recipe[], open: (token: string) => Promise<KeptDirectory>): Promise<Map<string, OpenedFolder>> {
  const tokens = [...folderTokens(recipes)];
  const opened = await Promise.all(tokens.map((token) => open(token).catch((): OpenedFolder => ({ problem: "unopened" }))));
  return new Map(tokens.map((token, i) => [token, opened[i]]));
}

export function folderStateOf(recipe: Recipe, opened: OpenedFolders): FolderState {
  if (!recipe.folder) return { kind: "none" };
  if (!recipe.folder.token) return { kind: "unknown" };
  const kept = opened.get(recipe.folder.token);
  if (!kept) return { kind: "checking" };
  return "folder" in kept ? { kind: "ready", folder: kept.folder } : { kind: kept.problem };
}

/** Whether a run would try the recipe: its folder is open, being opened, or
 *  couldn't be opened just now (a run opens it again). */
export const writable = (state: FolderState): boolean =>
  state.kind === "ready" || state.kind === "checking" || state.kind === "unopened";

/** Why the recipe has no folder to write into, as a clause ("the folder D:\Out
 *  can't be written to"), or null when it has one. */
export function folderReason(recipe: Recipe, state: FolderState, t: Translate = english): string | null {
  const folder = recipe.folder?.path ?? recipe.folder?.name ?? "";
  switch (state.kind) {
    case "none":
      return t("no folder chosen yet");
    case "gone":
      return t("the folder {folder} isn't there any more, or its drive isn't connected", { folder });
    case "unwritable":
      return t("the folder {folder} can't be written to", { folder });
    case "unknown":
      return t("its folder {folder} needs choosing again", { folder });
    case "unopened":
      return t("its folder {folder} couldn't be opened just now", { folder });
    default:
      return null;
  }
}

/** The picker id a recipe's folder is chosen under, so the browser's picker
 *  opens where that recipe's folder was (at most 32 letters, digits, - or _). */
export function pickerId(recipeId: string): string {
  return `recipe-${recipeId}`.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
}

/** The subfolder `subfolder` of `base`, made where it isn't there. */
export async function openSubfolder(base: FileSystemDirectoryHandle, subfolder: string): Promise<FileSystemDirectoryHandle> {
  let dir = base;
  for (const segment of subfolderSegments(subfolder)) dir = await dir.getDirectoryHandle(segment, { create: true });
  return dir;
}

const pathKey = (path: string) => path.replace(/[/\\]+/g, "/").replace(/\/$/, "").normalize("NFC").toLocaleLowerCase();

/** A folder, and the subfolder of it the files go into. */
export interface Destination {
  folder: FileSystemDirectoryHandle;
  subfolder: string;
}

/** Whether two destinations are one folder on disk: by path on the desktop, so
 *  a folder and a subfolder of its parent match, else by asking the browser. */
export async function sameDestination(a: Destination, b: Destination, pathOf: (handle: unknown) => string | null): Promise<boolean> {
  const pa = pathOf(a.folder);
  const pb = pathOf(b.folder);
  const key = (path: string, subfolder: string) => [pathKey(path), subfolderKey(subfolder)].filter((s) => s !== "").join("/");
  if (pa !== null && pb !== null) return key(pa, a.subfolder) === key(pb, b.subfolder);
  if (subfolderKey(a.subfolder) !== subfolderKey(b.subfolder)) return false;
  if (a.folder === b.folder) return true;
  try {
    return await a.folder.isSameEntry(b.folder);
  } catch {
    return false;
  }
}
