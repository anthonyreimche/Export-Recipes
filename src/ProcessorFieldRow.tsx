// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

import { React, api } from "./rt";
import type { ExportProcessorField } from "./safelight";

/** One settings field of an export processor, drawn with the app's own
 *  controls (toggles, sliders, text inputs, segmented selects). */
export function ProcessorFieldRow({
  field,
  value,
  onChange,
}: {
  field: ExportProcessorField;
  // Core's ProcessorSettings values are unknown: another extension declares
  // these fields, and each branch below narrows by field.type before use.
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const { Slider } = api.components;
  const { Toggle, TextInput, SegmentedControl, Field } = api.ui;
  // The field's text is the processor's own extension's, so it shows as that
  // extension registered it.

  if (field.type === "boolean") {
    const checked = typeof value === "boolean" ? value : field.default;
    return <Toggle label={field.label} checked={checked} onChange={onChange} />;
  }

  if (field.type === "number") {
    const num = typeof value === "number" ? value : field.default;
    return (
      <Slider
        label={field.label}
        value={num}
        min={field.min ?? 0}
        max={field.max ?? 100}
        step={field.step}
        defaultValue={field.default}
        onChange={(v) => onChange(v)}
      />
    );
  }

  if (field.type === "string") {
    const str = typeof value === "string" ? value : field.default;
    return (
      <Field label={field.label}>
        <TextInput aria-label={field.label} value={str} placeholder={field.placeholder} onChange={onChange} />
      </Field>
    );
  }

  const sel = typeof value === "string" ? value : field.default;
  return (
    <Field label={field.label}>
      <SegmentedControl size="sm" value={sel} onChange={onChange} options={field.options} />
    </Field>
  );
}
