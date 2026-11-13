// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

import { React } from "./rt";
import { cls } from "./styles";

/** How many failed files are named before the rest are only counted. */
const NAMED = 10;

/** The files a run failed for, each named with its recipe and the reason, as
 *  the Export panel lists them: the first few, then how many more. */
export function FailureList({ failures }: { failures: { filename: string; reason: string }[] }) {
  if (failures.length === 0) return null;
  const more = failures.length - NAMED;
  return (
    <ul className={cls.failures}>
      {failures.slice(0, NAMED).map(({ filename, reason }, i) => (
        <li key={`${filename}-${i}`} className={cls.failure} title={`${filename}: ${reason}`}>
          {filename}: {reason}
        </li>
      ))}
      {more > 0 && <li>and {more} more.</li>}
    </ul>
  );
}
