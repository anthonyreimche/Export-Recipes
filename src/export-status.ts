// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

import type { ExportResult } from "./safelight";

/** What an export fell short of: 8-bit fallbacks, reduced precision, effects
 *  left out, as core's `exportStatus` words them. */
export function shortfalls(r: Pick<ExportResult, "degradedTo8Bit" | "reducedPrecision" | "withoutStages">): string {
  let msg = "";
  if (r.degradedTo8Bit > 0) msg += ` ${r.degradedTo8Bit} exported as 8-bit (device can't render 16-bit).`;
  if (r.reducedPrecision > 0) {
    msg += ` ${r.reducedPrecision} exported at reduced 16-bit precision (device can't render full precision).`;
  }
  if (r.withoutStages) {
    msg += ` ${r.withoutStages} exported without an extension's effect (it couldn't run on this graphics card).`;
  }
  return msg;
}

/** One export's line, as the Export panel shows it: a copy of core's
 *  `exportStatus` (src/modules/export/export-image.ts) for a folder export. */
export function exportStatus(result: ExportResult): string {
  const photos = `${result.exported} photo${result.exported === 1 ? "" : "s"}`;
  const when = result.exported === 0 ? "before exporting any photos" : `after exporting ${photos}`;
  let msg: string;
  if (result.stopped) msg = `Stopped: ${result.stopped}, ${when}.`;
  else if (result.cancelled) msg = `Cancelled ${when}.`;
  else if (result.failed.length === 0) msg = `Exported ${photos}.`;
  else msg = `Exported ${result.exported}; ${result.failed.length} could not be exported.`;
  return msg + shortfalls(result);
}
