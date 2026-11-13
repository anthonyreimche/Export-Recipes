// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

import { React, api } from "./rt";
import type { ExportProcessorField } from "./safelight";
import { cls, optClass } from "./styles";

/** One settings field of an export processor, drawn as the Export panel draws
 *  it (toggles, sliders, text inputs, button-group selects). */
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

  if (field.type === "boolean") {
    const checked = typeof value === "boolean" ? value : field.default;
    return (
      <label className={cls.toggleRow}>
        <span className={cls.toggleLabel}>{field.label}</span>
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className={cls.checkbox} />
      </label>
    );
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
        <input
          type="text"
          value={str}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={cls.textInput}
        />
      </label>
    );
  }

  const sel = typeof value === "string" ? value : field.default;
  return (
    <div className={cls.stack}>
      <span className={cls.fieldLabel}>{field.label}</span>
      <div className={cls.choices}>
        {field.options.map((opt) => (
          <button key={opt.value} onClick={() => onChange(opt.value)} className={optClass(sel === opt.value)}>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
