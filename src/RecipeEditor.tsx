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
import { cls } from "./styles";
import type { Translate } from "./text";

const BIT_DEPTHS = [
  { value: "8", label: "8-bit", title: "8-bit is smaller and universally compatible." },
  {
    value: "16",
    label: "16-bit",
    title: "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only.",
  },
];

/** The photo the example file name is shown for while none is selected. */
const SAMPLE: NamedPhoto = { filename: "IMG_0001.RAF", rating: 0, exif: {} };

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

function unknownNote(words: string[], t: Translate, language: string): string {
  return t("{words} aren't variables, so they are written as they are.", {
    count: words.length,
    words: new Intl.ListFormat(language, { type: "conjunction" }).format(words),
  });
}

/** `message` around its one `{placeholder}`: the text before it and after. */
const around = (message: string): [string, string] => {
  const [before, after = ""] = message.split(/\{\w+\}/);
  return [before, after];
};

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
  const { Select, Button, TextInput, SegmentedControl, Stack, Field } = api.ui;
  const t = api.i18n.useT();
  const language = api.i18n.useLanguage();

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

  const subError = subfolderError(recipe.subfolder, t);
  const unknown = unknownVariables(recipe.filenameTemplate);
  const writesTo = folder.kind === "ready" || folder.kind === "checking" ? recipe.folder : null;
  const folderPath = folder.kind === "ready" ? api.project.pathOf(folder.folder) : null;
  const problem = folderReason(recipe, folder, t);
  const [savingBefore, savingAfter] = around(t("Saving to {folder}."));
  const [exampleBefore, exampleAfter] = around(t("Example: {filename}"));

  return (
    <>
      <Panel id="Format" title={t("Format")}>
        <SegmentedControl
          value={format}
          onChange={(v) => change({ format: FORMATS.find((f) => f.value === v)?.value ?? format })}
          options={FORMATS}
        />
        {bandsAt8Bit && (
          <div className={cls.warning}>
            <p className={`${cls.grow} ${cls.note}`}>{t("ProPhoto at 8 bits can band in smooth gradients.")}</p>
            <Button size="sm" onClick={() => change({ format: "image/tiff", tiffBitDepth: 16 })}>
              {t("Use 16-bit TIFF")}
            </Button>
          </div>
        )}
      </Panel>

      {hasBitDepth && (
        <Panel id="Bit Depth" title={t("Bit Depth")}>
          <SegmentedControl
            value={String(bitDepth)}
            onChange={(v) => setBitDepth(v === "16" ? 16 : 8)}
            options={BIT_DEPTHS.map((d) => ({ ...d, label: t(d.label), title: t(d.title) }))}
          />
        </Panel>
      )}

      {hasQuality && (
        <Panel id="Quality" title={t("Quality")}>
          <Slider
            label=""
            ariaLabel={t("Quality")}
            value={recipe.quality}
            min={QUALITY.min}
            max={QUALITY.max}
            defaultValue={QUALITY.default}
            onChange={(quality) => change({ quality })}
          />
        </Panel>
      )}

      <Panel id="Resolution" title={t("Resolution")}>
        <ResolutionControl
          variant="panel"
          value={recipe.longEdge}
          title={t("Long edge. Output is capped at the largest decodable size.")}
          onChange={(longEdge) => change({ longEdge })}
        />
      </Panel>

      <Panel id="Colour Space" title={t("Colour Space")}>
        <Select
          value={colorSpace}
          onChange={(v) => {
            const next = COLOR_SPACES.find((c) => c.value === v)?.value;
            if (next) change({ colorSpace: next });
          }}
          ariaLabel={t("Colour space")}
          className="w-full"
          options={COLOR_SPACES}
          title={t("sRGB suits the web; Adobe RGB and ProPhoto keep a wider gamut for print.")}
        />
      </Panel>

      <Panel id="Output Sharpening" title={t("Output Sharpening")} defaultOpen={false}>
        <Stack gap={2}>
          <Slider
            label={t("Amount")}
            value={recipe.sharpenAmount}
            min={SHARPEN_AMOUNT.min}
            max={SHARPEN_AMOUNT.max}
            step={1}
            defaultValue={SHARPEN_AMOUNT.default}
            onChange={(sharpenAmount) => change({ sharpenAmount })}
          />
          <Slider
            label={t("Radius")}
            value={recipe.sharpenRadius}
            min={SHARPEN_RADIUS.min}
            max={SHARPEN_RADIUS.max}
            step={0.1}
            defaultValue={SHARPEN_RADIUS.default}
            onChange={(sharpenRadius) => change({ sharpenRadius })}
          />
        </Stack>
      </Panel>

      <Panel id="Destination" title={t("Destination")}>
        <p className={cls.note}>
          {writesTo ? (
            <>
              {savingBefore}
              <span className={cls.dest}>{writesTo.name}</span>
              {savingAfter}{" "}
              <Button variant="ghost" size="sm" onClick={chooseFolder}>
                {t("Change...")}
              </Button>
            </>
          ) : (
            <>
              {folder.kind === "none" ? t("No folder chosen yet.") : t("{reason}.", { reason: capitalize(problem ?? "") })}{" "}
              <Button variant="ghost" size="sm" onClick={chooseFolder}>
                {t("Choose...")}
              </Button>
            </>
          )}
        </p>
        <div className={cls.hint}>
          <Field label={t("Subfolder")}>
            <TextInput
              aria-label={t("Subfolder")}
              value={recipe.subfolder}
              placeholder={t("None")}
              title={t("Made inside the folder if it isn't there. Use / for a folder inside another.")}
              onChange={(subfolder) => change({ subfolder })}
            />
          </Field>
        </div>
        {subError && <p className={`${cls.note} ${cls.hintClose}`}>{subError}</p>}
        {folderPath && (
          <Button size="sm" full onClick={() => void api.project.reveal(folderPath)}>
            {t("Open Folder")}
          </Button>
        )}
      </Panel>

      <Panel id="Filename" title={t("Filename")} defaultOpen={false}>
        <div className={cls.stack}>
          <Button full active={recipe.filenameTemplate === ""} onClick={() => change({ filenameTemplate: "" })}>
            {t("Default")}
          </Button>
          {templates.map((template) => (
            <Button
              key={template.id}
              full
              active={recipe.filenameTemplate === template.template}
              title={template.template}
              onClick={() => change({ filenameTemplate: template.template })}
            >
              {template.label}
            </Button>
          ))}
          <TextInput
            value={recipe.filenameTemplate}
            placeholder="{filename}"
            aria-label={t("Filename template")}
            title={t("Variables: {list}", { list: TEMPLATE_VARIABLES.map((v) => `{${v}}`).join(" ") })}
            className={cls.code}
            onChange={(filenameTemplate) => change({ filenameTemplate })}
          />
        </div>
        <p className={`${cls.note} ${cls.hintClose}`}>
          {exampleBefore}
          <span className={`${cls.dest} ${cls.code}`}>{exampleFilename(recipe.filenameTemplate, example ?? SAMPLE, format)}</span>
          {exampleAfter}
        </p>
        {unknown.length > 0 && <p className={`${cls.note} ${cls.hintClose}`}>{unknownNote(unknown, t, language)}</p>}
      </Panel>

      {processors.map((proc) => {
        const fields = proc.settings ?? [];
        const values = recipe.processorSettings[proc.id] ?? {};
        const isEnabledField = (f: ExportProcessorField) => f.key === "enabled" && f.type === "boolean";
        const enabledField = fields.find(isEnabledField);
        const otherFields = fields.filter((f) => !isEnabledField(f));
        return (
          <Panel key={proc.id} id={proc.id} title={proc.label} defaultOpen={false}>
            <Stack gap={2}>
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
            </Stack>
            {fields.length === 0 && <p className={cls.empty}>{t("No settings.")}</p>}
          </Panel>
        );
      })}
    </>
  );
}
