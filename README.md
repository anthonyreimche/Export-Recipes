# Export Recipes for Safelight

A Library panel for exporting the same photos several ways at once. A
recipe is one named export: a full-size 16-bit TIFF for the archive, a
2048 px sRGB JPEG for the web, a small JPEG for client proofs. Tick the
recipes you want and **Export**: every selected photo (or the photo you have
open) is written once per ticked recipe, each into its own folder.

## Recipes

Each recipe keeps what the **Export** panel sets, with the same controls:

- **Format** (JPEG, PNG, WebP, TIFF), **Bit Depth** for PNG and TIFF,
  **Quality** for JPEG and WebP, **Resolution** (long edge, or the original
  size), **Colour Space** and **Output Sharpening**. ProPhoto RGB at 8 bits
  shows the same banding warning, with **Use 16-bit TIFF**.
- The settings of any export processor another extension adds (a watermark,
  say), kept per recipe.
- **Destination:** a folder, and an optional subfolder inside it (`2026/Web`),
  made when it isn't there.
- **Filename:** a template such as `{year}-{month}-{filename}_web`, or
  **Default** for the photo's own name. A filename template another extension
  registers can be picked to fill it in. The panel shows an example name for
  the first selected photo.

**New...**, **Duplicate**, **Rename...**, the arrows and **×** add, copy,
rename, reorder and delete recipes. Recipes are saved as you change them and
are the same in every project and every window.

New recipes start from **Preferences ▸ Export**. Whether camera and location
metadata go into the files is set there too, for every export, as it is for
the Export panel.

## A run

All the ticked recipes run together, photo by photo, with one progress count
for the whole run and one **Cancel**. When a recipe can't run or fails (its
folder is gone or read-only, the disk is full, a photo can't be read) the other
recipes still run. At the end the panel says how each recipe went, with **Open
Folder** for each folder written to and **Choose...** for a recipe whose folder
let it down, and lists every file that failed, under its recipe, with the
reason.

Existing files are never written over silently. A file whose name is already
taken follows **Preferences ▸ Export ▸ If a file exists**, as Export does: a
number is added, or with **Replace** the old file is replaced (a photo's own
original never is). Two recipes of one run that write the same names into
the same folder are pointed out before the run, and the later one always adds
a number, so a run never replaces files it wrote itself.

A run is one batch: the develop pipeline is set up once, each photo is read
and decoded once, at the largest size any recipe asks for, and then drawn once
per recipe. Safelight decodes the next photo while it draws the current one.

### Folders

A recipe keeps the folder you choose for it, after a restart too. Safelight
keeps the record of it and only ever opens a folder you picked in its own
folder dialog. When the panel opens, and again when a run starts, each recipe's
folder is checked: if it was removed, its drive isn't connected or it can't be
written to, the panel says so with **Choose...** beside the recipe, and that
recipe is left out while the others run. In the browser build a folder is kept
until the page is loaded again.

## Not the same as Batch Tools' recipes

Batch Tools copies a photo's *develop* settings (its edit recipe) onto other
photos. Export Recipes don't touch edits: they only decide how photos are
written out.

## Languages

From 1.2.0, on Safelight 3.2.11 or newer, the panel follows Safelight's language: English, French, German, Simplified Chinese and Traditional Chinese. The translations are in `locales/`, keyed by the English text. An export processor's own settings show as its extension words them, and a recipe's name stays as you typed it.

## Needs

Safelight 3.2.11 or later.

## Development

```bash
npm install
npm run typecheck
npm run build    # dist/index.js, the file Safelight loads
npm test         # vitest; the bundle checks read dist/, so build first
npm run check    # all three, in that order
```

Safelight hands the extension its own React through `api.react`, so the
bundle never includes React. `src/safelight.d.ts` is Safelight's generated
extension API; `npm run update-types` refreshes it.

## Licence

GPL-3.0-or-later; see LICENSE. Copyright (C) 2026 Anthony Reimche.
