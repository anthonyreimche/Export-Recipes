// Export Recipes — a Safelight extension.
// Copyright (C) 2026 Anthony Reimche. Licensed under the GNU GPL v3 or later;
// see LICENSE.

// The Export Recipes panel: the recipe list, the settings of the recipe
// picked, and the run that exports the selection with every ticked recipe.

import { FailureList } from "./FailureList";
import { folderReason, folderStateOf, openFolders, pickerId, writable, type FolderState, type OpenedFolders } from "./folders";
import { subfolderError } from "./naming";
import { folderTokens, type Recipe } from "./recipe";
import { RecipeEditor } from "./RecipeEditor";
import { RecipeList } from "./RecipeList";
import { React, api } from "./rt";
import { exportSettingsFor, planJobs, runRecipes, runStatus, type PlannedJob, type RunProgress, type RunSummary } from "./run";
import { cls } from "./styles";
import { useRecipes } from "./use-recipes";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function RecipesPanel() {
  const { Panel } = api.components;
  const { Button } = api.ui;
  const { useCatalogStore, useSettings } = api.stores;
  const photos = useCatalogStore((s) => s.photos);
  const selectedIds = useCatalogStore((s) => s.selectedIds);
  const activePhotoId = useCatalogStore((s) => s.activePhotoId);
  // Metadata embedding is a Preferences-only opt-in, as for the Export panel.
  const includeMetadata = useSettings((s) => s.exportIncludeMetadata);
  const includeLocation = useSettings((s) => s.exportIncludeLocation);

  const [recipes, update] = useRecipes();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const selected = recipes.find((r) => r.id === selectedId) ?? recipes[0];

  // The recipes' kept folders, opened when the panel opens and as tokens change.
  const [opened, setOpened] = React.useState<OpenedFolders>(() => new Map());
  const latestRecipes = React.useRef(recipes);
  latestRecipes.current = recipes;
  const tokenKey = [...folderTokens(recipes)].sort().join("\n");
  React.useEffect(() => {
    let live = true;
    void openFolders(latestRecipes.current, api.project.openKeptDirectory).then((found) => {
      if (live) setOpened(found);
    });
    return () => {
      live = false;
    };
  }, [tokenKey]);
  const stateOf = (recipe: Recipe): FolderState => folderStateOf(recipe, opened);

  const [busy, setBusy] = React.useState(false);
  const runRef = React.useRef<AbortController | null>(null);
  const [cancelling, setCancelling] = React.useState(false);
  const [progress, setProgress] = React.useState<RunProgress | null>(null);
  const [summary, setSummary] = React.useState<RunSummary | null>(null);
  const [status, setStatus] = React.useState<string | null>(null);

  // The selection, else the single active photo.
  const targets = React.useMemo(() => {
    if (selectedIds.size > 0) return photos.filter((p) => selectedIds.has(p.id));
    if (activePhotoId) {
      const p = photos.find((ph) => ph.id === activePhotoId);
      return p ? [p] : [];
    }
    return [];
  }, [photos, selectedIds, activePhotoId]);

  const ticked = React.useMemo(() => recipes.filter((r) => r.ticked), [recipes]);
  const runnable = ticked.filter((r) => writable(stateOf(r)));
  const folderNotes = ticked.flatMap((recipe) => {
    const state = stateOf(recipe);
    const reason = folderReason(recipe, state);
    return reason === null ? [] : [{ recipe, reason, retried: writable(state) }];
  });
  const badSubfolder = ticked.filter((r) => subfolderError(r.subfolder) !== null);

  const [plan, setPlan] = React.useState<PlannedJob[]>([]);
  React.useEffect(() => {
    let live = true;
    const ready = (r: Recipe) => {
      const state = folderStateOf(r, opened);
      return state.kind === "ready" ? state.folder : undefined;
    };
    void planJobs(ticked, ready, api.project.pathOf).then((jobs) => {
      if (live) setPlan(jobs);
    });
    return () => {
      live = false;
    };
  }, [ticked, opened]);

  const change = (id: string, patch: Partial<Recipe>) =>
    update((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const chooseFolder = async (recipe: Recipe) => {
    const kept = await api.project.pickKeptDirectory(pickerId(recipe.id), recipe.folder?.token ?? null);
    if (!kept) return;
    setOpened((was) => new Map(was).set(kept.token, { folder: kept.folder }));
    change(recipe.id, { folder: { name: kept.folder.name, path: api.project.pathOf(kept.folder), token: kept.token } });
  };

  const files = targets.length * runnable.length;
  const canRun = !busy && targets.length > 0 && runnable.length > 0 && badSubfolder.length === 0;

  const handleRun = async () => {
    if (!canRun || runRef.current) return;
    const run = new AbortController();
    runRef.current = run;
    setBusy(true);
    setCancelling(false);
    setSummary(null);
    setStatus(null);
    try {
      // A folder may have gone since the panel opened it.
      const fresh = await openFolders(ticked, api.project.openKeptDirectory);
      setOpened((was) => new Map([...was, ...fresh]));
      const folderOf = (r: Recipe) => {
        const state = folderStateOf(r, fresh);
        return state.kind === "ready" ? state.folder : undefined;
      };
      const planned = new Map((await planJobs(ticked, folderOf, api.project.pathOf)).map((j) => [j.recipe.id, j]));
      const prefs = { includeMetadata, includeLocation };
      const entries = ticked.map((recipe) => {
        const job = planned.get(recipe.id);
        if (job) return { recipe, folder: job.folder, settings: exportSettingsFor(recipe, prefs, job.numbered) };
        return { recipe, reason: folderReason(recipe, folderStateOf(recipe, fresh)) ?? "no folder chosen yet" };
      });
      const done = await runRecipes(
        { exportPhotos: api.export.exportPhotos, pathOf: api.project.pathOf },
        targets,
        entries,
        setProgress,
        run.signal,
      );
      setSummary(done);
      setStatus(runStatus(done));
    } catch (e) {
      setStatus(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      runRef.current = null;
      setBusy(false);
      setCancelling(false);
      setProgress(null);
    }
  };

  const cancelRun = () => {
    runRef.current?.abort();
    setCancelling(true);
  };

  const summaryLine =
    targets.length === 0
      ? "Select one or more photos in the Library to export."
      : ticked.length === 0
        ? "Tick one or more recipes to export with."
        : `${plural(targets.length, "photo")} with ${plural(runnable.length, "recipe")}: ${plural(files, "file")}.`;

  const chooseLink = (recipe: Recipe) => (
    <button onClick={() => void chooseFolder(recipe)} aria-label={`Choose the folder for ${recipe.name}`} className={cls.link}>
      Choose...
    </button>
  );

  return (
    <div className={cls.root}>
      <RecipeList recipes={recipes} selected={selected} onSelect={setSelectedId} update={update} />

      {selected && (
        <RecipeEditor
          key={selected.id}
          recipe={selected}
          change={(patch) => change(selected.id, patch)}
          folder={stateOf(selected)}
          chooseFolder={() => void chooseFolder(selected)}
          example={targets[0]}
        />
      )}

      <div className={cls.footer}>
        <p className={cls.summary}>{summaryLine}</p>
        {targets.length > 0 &&
          folderNotes.map(({ recipe: r, reason, retried }) => (
            <p key={r.id} className={`${cls.note} ${cls.hintClose}`}>
              {`${r.name}: ${reason}${retried ? "; Export tries it again." : ", so it won't export."}`} {chooseLink(r)}
            </p>
          ))}
        {badSubfolder.map((r) => (
          <p key={r.id} className={`${cls.note} ${cls.hintClose}`}>
            {r.name}: {subfolderError(r.subfolder)}
          </p>
        ))}
        {plan
          .filter((j) => j.clashesWith)
          .map((j) => (
            <p key={j.recipe.id} className={`${cls.note} ${cls.hintClose}`}>
              {`${j.recipe.name} writes the same names into the same folder as ${j.clashesWith?.name}, so its files get a number.`}
            </p>
          ))}
        <div className={cls.actions}>
          <button onClick={() => void handleRun()} disabled={!canRun} className={cls.exportButton}>
            {busy && progress
              ? `Exporting ${progress.done}/${progress.total}...`
              : files > 0
                ? `Export ${files}`
                : "Export"}
          </button>
          {busy && (
            <Button size="sm" onClick={cancelRun} disabled={cancelling}>
              Cancel
            </Button>
          )}
        </div>
        {busy && progress && (
          <p className={`${cls.note} ${cls.hint}`}>{`Exporting with ${progress.recipe} (${progress.index} of ${progress.count}).`}</p>
        )}
        {/* Kept mounted so the live region announces the first result too. */}
        <p role="status" aria-live="polite" className={status ? `${cls.status} ${cls.statusShown}` : cls.status}>
          {status}
        </p>
        {summary && summary.outcomes.length > 0 && (
          <ul className={cls.failures}>
            {summary.outcomes.map(({ recipeId, name, line, revealPath, needsFolder }) => {
              const recipe = recipes.find((r) => r.id === recipeId);
              return (
                <li key={recipeId} className={cls.recipeRow}>
                  <span className={cls.grow}>{line}</span>
                  {revealPath && (
                    <button
                      onClick={() => void api.project.reveal(revealPath)}
                      aria-label={`Open the ${name} folder`}
                      className={`${cls.fixed} ${cls.link}`}
                    >
                      Open Folder
                    </button>
                  )}
                  {needsFolder && recipe && <span className={cls.fixed}>{chooseLink(recipe)}</span>}
                </li>
              );
            })}
          </ul>
        )}
        {summary && <FailureList failures={summary.failures} />}
      </div>

      <Panel title="Privacy" defaultOpen={false}>
        <p className={cls.note}>
          {includeMetadata
            ? includeLocation
              ? "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences > Export."
              : "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences > Export."
            : "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences > Export."}{" "}
          Everything is rendered locally; nothing leaves your device.
        </p>
      </Panel>
    </div>
  );
}
