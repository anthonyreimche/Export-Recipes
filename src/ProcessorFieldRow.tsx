// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

import { React, api } from "./rt";
import type { ExportProcessorField } from "./safelight";
import { cls } from "./styles";

/** One settings field of an export processor, drawn with the app's own
 *  controls (toggles, sliders, text inputs, segmented selects). */
export function ProcessorFieldRow({
  field,
  value,
  onChange,
}: {
  field: ExportProcessorField;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const { Slider } = api.components;
  const { Toggle, TextInput, SegmentedControl } = api.ui;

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
      <label className={cls.stack}>
        <span className={cls.fieldLabel}>{field.label}</span>
        <TextInput value={str} placeholder={field.placeholder} onChange={onChange} />
      </label>
    );
  }

  const sel = typeof value === "string" ? value : field.default;
  return (
    <div className={cls.stack}>
      <span className={cls.fieldLabel}>{field.label}</span>
      <SegmentedControl size="sm" value={sel} onChange={onChange} options={field.options} />
    </div>
  );
}
