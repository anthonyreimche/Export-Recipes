// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// Text in the language in use. The panel hands its helpers api.i18n's t; a
// helper called without one words its text in English, as Safelight shows a key
// no locale file has.

/** api.i18n.t's shape: the English text as the key, `{name}` placeholders filled. */
export type Translate = (key: string, values?: Readonly<Record<string, string | number>>) => string;

/** The English text, its placeholders filled. */
export const english: Translate = (key, values) =>
  key.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));
