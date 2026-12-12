// A stand-in Safelight API over real React and zustand, with only what this
// extension uses: reading any other member throws, naming it. The catalogue,
// Preferences and registry are real stores; Panel, Slider, ResolutionControl,
// Button, Select, Toggle, TextInput, SegmentedControl, Field and Stack are
// small accessible stand-ins for core's components (the segmented control marks
// its chosen option with aria-pressed so tests can read it); describeResult is core's
// wording of a finished export (src/modules/export/export-image.ts);
// `api.export`, `api.project` and the confirm dialogue record their calls and
// answer with what the test queued; kept folders live in `kept`, by token. `api.settings` is one in-memory record that
// notifies its listeners as core's does, in this window and from "another".

import * as React from "react";
import { create, type StoreApi, type UseBoundStore } from "zustand";
import type {
  AppSettings,
  ButtonProps,
  CatalogPhoto,
  CatalogState,
  ConfirmDialogOptions,
  ExportJob,
  ExportPhotosOptions,
  ExportProgress,
  ExportResult,
  ExportSettings,
  FieldProps,
  KeptDirectory,
  PanelContribution,
  PanelProps,
  ResolutionControlProps,
  RegistryState,
  SafelightAPI,
  SegmentedControlProps,
  SelectProps,
  SliderProps,
  StackProps,
  StylesheetContribution,
  TextInputProps,
  ToggleProps,
} from "../../src/safelight";
import en from "../../locales/en.json";

type FakeCatalog = Pick<CatalogState, "photos" | "selectedIds" | "activePhotoId">;
type FakeSettings = Pick<
  AppSettings,
  | "exportFormat"
  | "exportQuality"
  | "exportLongEdge"
  | "exportColorSpace"
  | "exportTiffBitDepth"
  | "exportPngBitDepth"
  | "exportIncludeMetadata"
  | "exportIncludeLocation"
>;

/** Core's Preferences ▸ Export defaults (src/state/settings-store.ts). */
export const DEFAULT_PREFS: FakeSettings = {
  exportFormat: "image/jpeg",
  exportQuality: 90,
  exportLongEdge: null,
  exportColorSpace: "srgb",
  exportTiffBitDepth: 16,
  exportPngBitDepth: 8,
  exportIncludeMetadata: false,
  exportIncludeLocation: false,
};

/** A folder handle as the picker hands one over. On the desktop it knows its
 *  path; `identity` stands in for the browser's isSameEntry. Subfolders it
 *  makes are recorded in `created`, and `failCreate` refuses to make any. */
export interface FakeDir extends FileSystemDirectoryHandle {
  readonly path: string | null;
  readonly created: string[];
}

export function fakeDir(name: string, path: string | null = null, identity: string[] = [], failCreate?: Error): FakeDir {
  const created: string[] = [];
  const dir = {
    name,
    kind: "directory" as const,
    path,
    created,
    identity,
    async getDirectoryHandle(child: string, opts?: { create?: boolean }) {
      if (failCreate) throw failCreate;
      if (opts?.create) created.push(child);
      return fakeDir(child, path === null ? null : `${path}/${child}`);
    },
    async isSameEntry(other: { identity?: string[] }) {
      return identity.length > 0 && other.identity?.[0] === identity[0];
    },
  };
  return dir as unknown as FakeDir;
}

export const photo = (id: string): CatalogPhoto => ({
  id,
  filename: `${id}.RAF`,
  relPath: `${id}.RAF`,
  folder: "",
  directoryHandle: null,
  fileHandle: null,
  thumbnailBlob: null,
  thumbnailUrl: null,
  width: 6000,
  height: 4000,
  fileSize: 1,
  mimeType: "image/x-fuji-raf",
  rating: 0,
  colorLabel: "none",
  flag: "none",
  rotation: 0,
  keywords: [],
  dateCreated: 0,
  dateImported: 0,
  exif: {},
});

/** Core's wording of a finished export, as `api.export.describeResult` gives it. */
export function describeResult(result: ExportResult): string {
  const photos = `${result.exported} photo${result.exported === 1 ? "" : "s"}`;
  const when = result.exported === 0 ? "before exporting any photos" : `after exporting ${photos}`;
  let msg: string;
  if (result.stopped) msg = `Stopped: ${result.stopped}, ${when}.`;
  else if (result.cancelled) msg = `Cancelled ${when}.`;
  else if (result.failed.length === 0) msg = `Exported ${photos}.`;
  else msg = `Exported ${result.exported}; ${result.failed.length} could not be exported.`;
  if (result.degradedTo8Bit > 0) msg += ` ${result.degradedTo8Bit} exported as 8-bit (device can't render 16-bit).`;
  if (result.reducedPrecision > 0) {
    msg += ` ${result.reducedPrecision} exported at reduced 16-bit precision (device can't render full precision).`;
  }
  if (result.withoutStages) {
    msg += ` ${result.withoutStages} exported without an extension's effect (it couldn't run on this graphics card).`;
  }
  if (result.zipFellBack) msg += " ZIP exceeded 4 GiB; delivered as individual files.";
  return msg;
}

export const RESULT: ExportResult = { exported: 0, failed: [], degradedTo8Bit: 0, reducedPrecision: 0 };

/** One exportPhotos call with a list of jobs. */
export interface ExportRun {
  photos: CatalogPhoto[];
  jobs: ExportJob[];
  onProgress: ((p: ExportProgress) => void) | undefined;
  signal: AbortSignal | undefined;
}

/** What a kept folder's token opens to: the folder, why it can't be used, or
 *  an error core's call rejects with (its record couldn't be read). */
export type KeptEntry = FakeDir | "gone" | "unwritable" | Error;

export interface Rig {
  api: SafelightAPI;
  catalog: UseBoundStore<StoreApi<FakeCatalog>>;
  prefs: UseBoundStore<StoreApi<FakeSettings>>;
  registry: UseBoundStore<StoreApi<RegistryState>>;
  panels: PanelContribution[];
  stylesheets: StylesheetContribution[];
  /** The extension's stored settings. */
  stored: Record<string, unknown>;
  /** Writes a setting as another window would: stored, then the listeners told. */
  storeFromElsewhere(key: string, value: unknown): void;
  exports: ExportRun[];
  /** Answers to the exportPhotos calls, in turn; with none left every job exports every photo. */
  exportAnswers: (Error | ExportResult[] | Promise<ExportResult[]>)[];
  /** Folders the picker hands back, in order, each kept under a new token; an
   *  empty queue is a cancel. */
  pickQueue: (FakeDir | null)[];
  /** Each pick: the picker id, and the token of the folder it replaces. */
  picks: { id: string; replacing: string | null }[];
  /** The kept folders, by token. */
  kept: Map<string, KeptEntry>;
  /** Keeps `dir` under a new token, as a pick in an earlier session did. */
  keep(entry: KeptEntry): string;
  /** The tokens let go, in order. */
  forgotten: string[];
  reveals: string[];
  confirms: ConfirmDialogOptions[];
  /** What the next confirm dialogues answer, in turn; none left answers yes. */
  confirmAnswers: boolean[];
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** A locale file's message: text, or plural forms picked by `count`. */
export type Message = string | Readonly<{ other: string } & Partial<Record<string, string>>>;

/** Fills `{name}` placeholders and picks a plural form the way core does. */
function format(message: Message, values: Readonly<Record<string, string | number>> | undefined, language: string): string {
  const count = values?.count;
  const text =
    typeof message === "string"
      ? message
      : typeof count === "number"
        ? (message[`=${count}`] ?? message[new Intl.PluralRules(language).select(count)] ?? message.other)
        : message.other;
  return text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));
}

function emptyRegistry(): RegistryState {
  return {
    panels: {},
    themes: {},
    sliderIcons: {},
    layouts: {},
    settings: {},
    pipelines: {},
    exportProcessors: {},
    filenameTemplates: {},
    processingStages: {},
    catalogHooks: {},
    presetImporters: {},
    gridFilters: {},
    gridMenuItems: {},
    slots: {},
    panelHeaderAccessories: {},
    librarySorts: {},
    stylesheets: {},
    modules: {},
    thumbnailBadges: {},
    commands: {},
    topBarButtons: {},
    windows: {},
    layoutMenus: {},
  };
}

function FakePanel({ title, defaultOpen = true, children }: PanelProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  return React.createElement(
    "section",
    { "aria-label": title },
    React.createElement("button", { onClick: () => setOpen(!open), "aria-expanded": open }, title),
    open ? children : null,
  );
}

function FakeSlider({ label, ariaLabel, value, min, max, step, onChange }: SliderProps) {
  return React.createElement("input", {
    type: "range",
    "aria-label": label || ariaLabel || "value",
    value,
    min,
    max,
    step,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value)),
  });
}

function FakeResolutionControl({ value, onChange, title }: ResolutionControlProps) {
  const option = (v: number | null, label: string) =>
    React.createElement("button", { key: label, "aria-pressed": value === v, onClick: () => onChange(v) }, label);
  return React.createElement("div", { title }, option(null, "Original"), option(2048, "2048 px"));
}

function FakeButton({ variant: _variant, size: _size, active, full: _full, type = "button", ...rest }: ButtonProps) {
  return React.createElement("button", { type, "aria-pressed": active, ...rest });
}

function FakeToggle({ checked, onChange, label, ariaLabel }: ToggleProps) {
  return React.createElement(
    "label",
    null,
    label != null ? React.createElement("span", null, label) : null,
    React.createElement("button", {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": ariaLabel ?? (typeof label === "string" ? label : undefined),
      onClick: () => onChange(!checked),
    }),
  );
}

function FakeTextInput({ value, onChange, ...rest }: TextInputProps) {
  return React.createElement("input", {
    type: "text",
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
    ...rest,
  });
}

function FakeSegmentedControl({ value, onChange, options }: SegmentedControlProps) {
  return React.createElement(
    "div",
    null,
    options.map((o) =>
      React.createElement(
        "button",
        { key: o.value, type: "button", title: o.title, "aria-pressed": value === o.value, onClick: () => onChange(o.value) },
        o.label,
      ),
    ),
  );
}

function FakeField({ label, children }: FieldProps) {
  return React.createElement("div", null, label != null ? React.createElement("span", null, label) : null, children);
}

function FakeStack({ children, gap, style }: StackProps) {
  return React.createElement("div", { style: { display: "flex", flexDirection: "column", gap, ...style } }, children);
}

function FakeSelect({ value, onChange, options = [], ariaLabel }: SelectProps) {
  return React.createElement(
    "select",
    { value, "aria-label": ariaLabel, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value) },
    options.map((o) => React.createElement("option", { key: o.value, value: o.value }, o.label)),
  );
}

export function fakeApi({
  photos = [],
  selected = [],
  active = null,
  prefs = {},
  stored = {},
  kept: keptBefore = {},
  language = "en",
  messages = {},
}: {
  photos?: CatalogPhoto[];
  selected?: string[];
  active?: string | null;
  prefs?: Partial<FakeSettings>;
  stored?: Record<string, unknown>;
  /** Folders kept in an earlier session, by token. */
  kept?: Record<string, KeptEntry>;
  language?: string;
  /** The language's locale file; a key it lacks falls back to en.json, then to the key. */
  messages?: Readonly<Record<string, Message>>;
} = {}): Rig {
  const asked = new Set<string>();
  const english: Readonly<Record<string, Message>> = en;
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return format(messages[key] ?? english[key] ?? key, values, language);
  };
  const panels: PanelContribution[] = [];
  const stylesheets: StylesheetContribution[] = [];
  const exports: ExportRun[] = [];
  const exportAnswers: Rig["exportAnswers"] = [];
  const pickQueue: (FakeDir | null)[] = [];
  const picks: Rig["picks"] = [];
  const kept = new Map<string, KeptEntry>(Object.entries(keptBefore));
  const forgotten: string[] = [];
  let tokens = 0;
  const keep = (entry: KeptEntry) => {
    const token = `kept-${++tokens}`;
    kept.set(token, entry);
    return token;
  };
  const reveals: string[] = [];
  const confirms: ConfirmDialogOptions[] = [];
  const confirmAnswers: boolean[] = [];
  const values: Record<string, unknown> = { ...stored };
  const listeners = new Set<(key: string, value: unknown) => void>();

  const catalog = create<FakeCatalog>()(() => ({ photos, selectedIds: new Set(selected), activePhotoId: active }));
  const prefsStore = create<FakeSettings>()(() => ({ ...DEFAULT_PREFS, ...prefs }));
  const registry = create<RegistryState>()(emptyRegistry);

  const write = (key: string, value: unknown) => {
    values[key] = JSON.parse(JSON.stringify(value));
    for (const cb of listeners) cb(key, values[key]);
  };

  const members = {
    version: 1 as const,
    extensionId: "export-recipes",
    react: React,
    registerPanel: (c: PanelContribution) => void panels.push(c),
    registerStylesheet: (c: StylesheetContribution) => void stylesheets.push(c),
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => {},
    },
    ui: {
      tokens: {
        surface2: "var(--color-surface-2)",
        surface3: "var(--color-surface-3)",
        surface4: "var(--color-surface-4)",
        textPrimary: "var(--color-text-primary)",
        textSecondary: "var(--color-text-secondary)",
        textMuted: "var(--color-text-muted)",
        sliderFill: "var(--color-slider-fill)",
        white: "var(--color-white)",
        fontCode: "var(--font-code)",
        textXs: "var(--sl-text-xs)",
        textSm: "var(--sl-text-sm)",
      },
      Button: FakeButton,
      Select: FakeSelect,
      Toggle: FakeToggle,
      TextInput: FakeTextInput,
      SegmentedControl: FakeSegmentedControl,
      Field: FakeField,
      Stack: FakeStack,
      confirmDialog: async (options: ConfirmDialogOptions) => {
        confirms.push(options);
        return confirmAnswers.shift() ?? true;
      },
    },
    components: { Panel: FakePanel, Slider: FakeSlider, ResolutionControl: FakeResolutionControl },
    stores: { useSettings: prefsStore },
    catalog: {
      useTargetPhotos: (): CatalogPhoto[] => {
        const all = catalog((s) => s.photos);
        const ids = catalog((s) => s.selectedIds);
        const activeId = catalog((s) => s.activePhotoId);
        return React.useMemo(
          () => (ids.size > 0 ? all.filter((p) => ids.has(p.id)) : all.filter((p) => p.id === activeId)),
          [all, ids, activeId],
        );
      },
    },
    registry: { use: <T>(selector: (s: RegistryState) => T): T => registry(selector) },
    settings: {
      get: <T>(key: string, fallback: T): T => (key in values ? (values[key] as T) : fallback),
      set: write,
      onChange: (cb: (key: string, value: unknown) => void) => {
        listeners.add(cb);
        return () => void listeners.delete(cb);
      },
    },
    export: {
      // The extension calls only the form with a list of jobs.
      exportPhotos: (
        targets: CatalogPhoto[],
        jobs: ExportJob[],
        onProgress?: (p: ExportProgress) => void,
        options?: ExportPhotosOptions,
      ): Promise<ExportResult[]> => {
        exports.push({ photos: targets, jobs, onProgress, signal: options?.signal });
        const answer = exportAnswers.shift();
        if (answer instanceof Error) return Promise.reject(answer);
        return Promise.resolve(answer ?? jobs.map(() => ({ ...RESULT, exported: targets.length })));
      },
      describeResult,
      proPhotoAt8Bit: (s: Pick<ExportSettings, "format" | "tiffBitDepth" | "pngBitDepth" | "colorSpace">): boolean => {
        const asks16 = (s.format === "image/tiff" && s.tiffBitDepth === 16) || (s.format === "image/png" && s.pngBitDepth === 16);
        return s.colorSpace === "prophoto-rgb" && !asks16;
      },
    },
    project: {
      pickKeptDirectory: async (id: string, replacing?: string | null) => {
        picks.push({ id, replacing: replacing ?? null });
        const folder = pickQueue.shift();
        return folder ? { token: keep(folder), folder } : null;
      },
      openKeptDirectory: async (token: string): Promise<KeptDirectory> => {
        const entry = kept.get(token);
        if (entry === undefined) return { problem: "unknown" };
        if (entry instanceof Error) throw entry;
        return typeof entry === "string" ? { problem: entry } : { folder: entry };
      },
      forgetKeptDirectory: async (token: string) => {
        forgotten.push(token);
        kept.delete(token);
      },
      pathOf: (handle: unknown) => (handle as Partial<FakeDir> | null)?.path ?? null,
      reveal: async (path: string) => {
        reveals.push(path);
        return true;
      },
    },
  };

  return {
    // The fake covers the members this extension reads; strict() throws on any other.
    api: strict(members, "api") as unknown as SafelightAPI,
    catalog,
    prefs: prefsStore,
    registry,
    panels,
    stylesheets,
    stored: values,
    storeFromElsewhere: write,
    exports,
    exportAnswers,
    pickQueue,
    picks,
    kept,
    keep,
    forgotten,
    reveals,
    confirms,
    confirmAnswers,
    asked,
  };
}

/** Wraps a plain object so reading a member it lacks throws, naming the member. */
function strict<T extends object>(target: T, path: string): T {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (typeof key === "symbol" || key === "then" || key === "toJSON") return Reflect.get(obj, key, receiver);
      if (!(key in obj)) throw new Error(`The fake API has no ${path}.${key}. Add it to test/support/fake-api.ts.`);
      const value: unknown = Reflect.get(obj, key, receiver);
      const isPlainObject = typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;
      return isPlainObject && key !== "react" && key !== "tokens" ? strict(value, `${path}.${key}`) : value;
    },
  });
}
