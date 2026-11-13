// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// The settings of the recipe picked: the Export panel's sections with its
// labels and look, then where the files go and how they are named.

import { folderReason, type FolderState } from "./folders";
import { exampleFilename, subfolderError, TEMPLATE_VARIABLES, unknownVariables, type NamedPhoto } from "./naming";
import { COLOR_SPACES, FORMATS, QUALITY, SHARPEN_AMOUNT, SHARPEN_RADIUS, type Recipe } from "./recipe";
import { ProcessorFieldRow } from "./ProcessorFieldRow";
import { React, api } from "./rt";
import type { ExportProcessorField } from "./safelight";
import { cls, optClass } from "./styles";

const BIT_DEPTHS: { value: 8 | 16; label: string }[] = [
  { value: 8, label: "8-bit" },
  { value: 16, label: "16-bit" },
];

/** The photo the example file name is shown for while none is selected. */
const SAMPLE: NamedPhoto = { filename: "IMG_0001.RAF", rating: 0, exif: {} };

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

function unknownNote(words: string[]): string {
  return words.length === 1
    ? `${words[0]} isn't a variable, so it is written as it is.`
    : `${words.join(" and ")} aren't variables, so they are written as they are.`;
}

export function RecipeEditor({
  recipe,
  change,
  folder,
  chooseFolder,
  example,
}: {
  recipe: Recipe;
  change: (patch: Partial<Recipe>) => void;
  /** Where the recipe stands with its kept folder. */
  folder: FolderState;
  chooseFolder: () => void;
  /** The photo whose file name is shown as the example. */
  example: NamedPhoto | undefined;
}) {
  const { Panel, Slider, ResolutionControl } = api.components;
  const { Select } = api.ui;

  const rawProcessors = api.registry.use((s) => s.exportProcessors);
  const rawTemplates = api.registry.use((s) => s.filenameTemplates);
  const processors = React.useMemo(() => Object.values(rawProcessors).sort((a, b) => a.order - b.order), [rawProcessors]);
  const templates = React.useMemo(() => Object.values(rawTemplates), [rawTemplates]);

  const { format, tiffBitDepth, pngBitDepth, colorSpace } = recipe;
  const hasQuality = format === "image/jpeg" || format === "image/webp";
  const isTiff = format === "image/tiff";
  const hasBitDepth = isTiff || format === "image/png";
  const bitDepth = isTiff ? tiffBitDepth : pngBitDepth;
  const setBitDepth = (d: 8 | 16) => change(isTiff ? { tiffBitDepth: d } : { pngBitDepth: d });
  const bandsAt8Bit = api.export.proPhotoAt8Bit({ format, tiffBitDepth, pngBitDepth, colorSpace });

  const setProcField = (procId: string, key: string, value: unknown) =>
    change({
      processorSettings: {
        ...recipe.processorSettings,
        [procId]: { ...(recipe.processorSettings[procId] ?? {}), [key]: value },
      },
    });

  const subError = subfolderError(recipe.subfolder);
  const unknown = unknownVariables(recipe.filenameTemplate);
  const writesTo = folder.kind === "ready" || folder.kind === "checking" ? recipe.folder : null;
  const folderPath = folder.kind === "ready" ? api.project.pathOf(folder.folder) : null;
  const problem = folderReason(recipe, folder);

  return (
    <>
      <Panel title="Format">
        <div className={cls.segments}>
          {FORMATS.map((f) => (
            <button
              key={f.value}
              onClick={() => change({ format: f.value })}
              aria-pressed={format === f.value}
              className={`${cls.grow} ${optClass(format === f.value)}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {bandsAt8Bit && (
          <div className={cls.warning}>
            <p className={`${cls.grow} ${cls.note}`}>ProPhoto at 8 bits can band in smooth gradients.</p>
            <button onClick={() => change({ format: "image/tiff", tiffBitDepth: 16 })} className={`${cls.fixed} ${optClass(false)}`}>
              Use 16-bit TIFF
            </button>
          </div>
        )}
      </Panel>

      {hasBitDepth && (
        <Panel title="Bit Depth">
          <div className={cls.segments}>
            {BIT_DEPTHS.map((d) => (
              <button
                key={d.value}
                onClick={() => setBitDepth(d.value)}
                aria-pressed={bitDepth === d.value}
                className={`${cls.grow} ${optClass(bitDepth === d.value)}`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <p className={`${cls.note} ${cls.hint}`}>
            {bitDepth === 16
              ? "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only."
              : "8-bit is smaller and universally compatible."}
          </p>
        </Panel>
      )}

      {hasQuality && (
        <Panel title="Quality">
          <Slider
            label=""
            ariaLabel="Quality"
            value={recipe.quality}
            min={QUALITY.min}
            max={QUALITY.max}
            defaultValue={QUALITY.default}
            onChange={(quality) => change({ quality })}
          />
        </Panel>
      )}

      <Panel title="Resolution">
        <ResolutionControl variant="panel" value={recipe.longEdge} onChange={(longEdge) => change({ longEdge })} />
        <p className={`${cls.note} ${cls.hint}`}>Long edge. Output is capped at the largest decodable size.</p>
      </Panel>

      <Panel title="Colour Space">
        <Select
          value={colorSpace}
          onChange={(v) => {
            const next = COLOR_SPACES.find((c) => c.value === v)?.value;
            if (next) change({ colorSpace: next });
          }}
          ariaLabel="Colour space"
          className="w-full"
          options={COLOR_SPACES}
        />
        <p className={`${cls.note} ${cls.hint}`}>sRGB suits the web; Adobe RGB and ProPhoto keep a wider gamut for print.</p>
      </Panel>

      <Panel title="Output Sharpening" defaultOpen={false}>
        <Slider
          label="Amount"
          value={recipe.sharpenAmount}
          min={SHARPEN_AMOUNT.min}
          max={SHARPEN_AMOUNT.max}
          step={1}
          defaultValue={SHARPEN_AMOUNT.default}
          onChange={(sharpenAmount) => change({ sharpenAmount })}
        />
        <Slider
          label="Radius"
          value={recipe.sharpenRadius}
          min={SHARPEN_RADIUS.min}
          max={SHARPEN_RADIUS.max}
          step={0.1}
          defaultValue={SHARPEN_RADIUS.default}
          onChange={(sharpenRadius) => change({ sharpenRadius })}
        />
        {recipe.sharpenAmount === 0 && (
          <p className={`${cls.note} ${cls.hintClose}`}>Off. Increase amount to sharpen after resize.</p>
        )}
      </Panel>

      <Panel title="Destination">
        <p className={cls.note}>
          {writesTo ? (
            <>
              Saving to <span className={cls.dest}>{writesTo.name}</span>.{" "}
              <button onClick={chooseFolder} className={cls.link}>
                Change...
              </button>
            </>
          ) : (
            <>
              {folder.kind === "none" ? "No folder chosen yet." : `${capitalize(problem ?? "")}.`}{" "}
              <button onClick={chooseFolder} className={cls.link}>
                Choose...
              </button>
            </>
          )}
        </p>
        <label className={`${cls.stack} ${cls.hint}`}>
          <span className={cls.fieldLabel}>Subfolder</span>
          <input
            type="text"
            value={recipe.subfolder}
            placeholder="None"
            onChange={(e) => change({ subfolder: e.target.value })}
            className={cls.textInput}
          />
        </label>
        <p className={`${cls.note} ${cls.hintClose}`}>
          {subError ?? "Made inside the folder if it isn't there. Use / for a folder inside another."}
        </p>
        {folderPath && (
          <button onClick={() => void api.project.reveal(folderPath)} className={cls.reveal}>
            Open Folder
          </button>
        )}
      </Panel>

      <Panel title="Filename" defaultOpen={false}>
        <div className={cls.stack}>
          <button
            onClick={() => change({ filenameTemplate: "" })}
            className={`${cls.left} ${optClass(recipe.filenameTemplate === "")}`}
          >
            Default
          </button>
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => change({ filenameTemplate: t.template })}
              className={`${cls.left} ${optClass(recipe.filenameTemplate === t.template)}`}
            >
              {t.label}
            </button>
          ))}
          <input
            type="text"
            value={recipe.filenameTemplate}
            placeholder="{filename}"
            aria-label="Filename template"
            onChange={(e) => change({ filenameTemplate: e.target.value })}
            className={`${cls.textInput} ${cls.code}`}
          />
        </div>
        <p className={`${cls.note} ${cls.hint}`}>
          Variables: <span className={cls.code}>{TEMPLATE_VARIABLES.map((v) => `{${v}}`).join(" ")}</span>
        </p>
        <p className={`${cls.note} ${cls.hintClose}`}>
          Example: <span className={`${cls.dest} ${cls.code}`}>{exampleFilename(recipe.filenameTemplate, example ?? SAMPLE, format)}</span>
        </p>
        {unknown.length > 0 && <p className={`${cls.note} ${cls.hintClose}`}>{unknownNote(unknown)}</p>}
      </Panel>

      {processors.map((proc) => {
        const fields = proc.settings ?? [];
        const values = recipe.processorSettings[proc.id] ?? {};
        const isEnabledField = (f: ExportProcessorField) => f.key === "enabled" && f.type === "boolean";
        const enabledField = fields.find(isEnabledField);
        const otherFields = fields.filter((f) => !isEnabledField(f));
        return (
          <Panel key={proc.id} title={proc.label} defaultOpen={false}>
            {enabledField && (
              <ProcessorFieldRow
                field={enabledField}
                value={values.enabled}
                onChange={(v) => setProcField(proc.id, "enabled", v)}
              />
            )}
            {otherFields.map((field) => (
              <ProcessorFieldRow
                key={field.key}
                field={field}
                value={values[field.key]}
                onChange={(v) => setProcField(proc.id, field.key, v)}
              />
            ))}
            {fields.length === 0 && <p className={cls.empty}>No settings.</p>}
          </Panel>
        );
      })}
    </>
  );
}
