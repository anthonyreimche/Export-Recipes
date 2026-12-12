// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

import { React, api } from "./rt";
import { cls } from "./styles";

/** How many failed files are named before the rest are only counted. */
const NAMED = 10;

/** The files a run failed for, each named with its recipe and the reason, as
 *  the Export panel lists them: the first few, then how many more. */
export function FailureList({ failures }: { failures: { filename: string; reason: string }[] }) {
  const t = api.i18n.useT();
  if (failures.length === 0) return null;
  const more = failures.length - NAMED;
  return (
    <ul className={cls.failures}>
      {failures.slice(0, NAMED).map(({ filename, reason }, i) => (
        <li key={`${filename}-${i}`} className={cls.failure} title={t("{filename}: {reason}", { filename, reason })}>
          {t("{filename}: {reason}", { filename, reason })}
        </li>
      ))}
      {more > 0 && <li>{t("and {count} more.", { count: more })}</li>}
    </ul>
  );
}
