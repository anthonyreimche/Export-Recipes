//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/styles.ts
var r = "export-recipes", i = {
	root: r,
	stack: `${r}-stack`,
	segments: `${r}-segments`,
	choices: `${r}-choices`,
	opt: `${r}-opt`,
	optActive: `${r}-opt-active`,
	grow: `${r}-grow`,
	left: `${r}-left`,
	fixed: `${r}-fixed`,
	recipeRow: `${r}-recipe-row`,
	nameChip: `${r}-name-chip`,
	rowButton: `${r}-row-button`,
	tools: `${r}-tools`,
	warning: `${r}-warning`,
	note: `${r}-note`,
	hint: `${r}-hint`,
	hintClose: `${r}-hint-close`,
	code: `${r}-code`,
	dest: `${r}-dest`,
	link: `${r}-link`,
	empty: `${r}-empty`,
	toggleRow: `${r}-toggle-row`,
	toggleLabel: `${r}-toggle-label`,
	checkbox: `${r}-checkbox`,
	fieldLabel: `${r}-field-label`,
	textInput: `${r}-text-input`,
	nameInput: `${r}-name-input`,
	footer: `${r}-footer`,
	summary: `${r}-summary`,
	actions: `${r}-actions`,
	exportButton: `${r}-export-button`,
	nameForm: `${r}-name-form`,
	save: `${r}-save`,
	saveOpen: `${r}-save-open`,
	status: `${r}-status`,
	statusShown: `${r}-status-shown`,
	failures: `${r}-failures`,
	failure: `${r}-failure`,
	reveal: `${r}-reveal`
}, a = (e) => e ? `${i.opt} ${i.optActive}` : i.opt, o = [
	i.rowButton,
	i.note,
	i.empty
], s = [
	i.opt,
	i.toggleRow,
	i.fieldLabel,
	i.textInput,
	i.summary,
	i.save,
	i.saveOpen,
	i.status,
	i.failures,
	i.reveal
], c = (e) => `:where(.${e})`;
function l(e) {
	let t = `box-shadow: 0 0 0 1px ${e.sliderFill};`;
	return `
${c(i.root)} { display: flex; flex-direction: column; }
${c(i.stack)} { display: flex; flex-direction: column; gap: 0.25rem; }
${c(i.segments)} { display: flex; gap: 0.25rem; }
${c(i.choices)} { display: flex; flex-wrap: wrap; gap: 0.25rem; }
${c(i.opt)} { border-radius: 0.25rem; padding: 0.25rem 0.5rem; font-size: 11px; background-color: ${e.surface2}; color: ${e.textMuted}; }
${c(i.optActive)} { background-color: ${e.surface3}; color: ${e.textPrimary}; }
${c(i.grow)} { flex: 1; }
${c(i.nameChip)} { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
${c(i.left)} { text-align: left; }
${c(i.fixed)} { flex-shrink: 0; }
${c(i.recipeRow)} { display: flex; align-items: center; gap: 0.25rem; }
${c(i.rowButton)} { flex-shrink: 0; border-radius: 0.25rem; padding: 0.25rem 0.375rem; font-size: 10px; color: ${e.textMuted}; }
${c(`${i.rowButton}:disabled`)} { cursor: default; opacity: 0.4; }
${c(i.tools)} { margin-top: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.25rem; }
${c(i.warning)} { margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
${c(i.note)} { font-size: 10px; line-height: 1.375; color: ${e.textMuted}; }
${c(i.hint)} { margin-top: 0.5rem; }
${c(i.hintClose)} { margin-top: 0.25rem; }
${c(i.code)} { font-family: ${e.fontCode}; }
${c(i.dest)} { color: ${e.textSecondary}; overflow-wrap: anywhere; }
${c(i.link)} { text-decoration-line: underline; }
${c(i.empty)} { font-size: 10px; color: ${e.textMuted}; }
${c(i.toggleRow)} { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 11px; }
${c(i.toggleLabel)} { color: ${e.textSecondary}; }
${c(i.checkbox)} { flex-shrink: 0; accent-color: ${e.sliderFill}; }
${c(i.fieldLabel)} { font-size: 11px; color: ${e.textSecondary}; }
${c(i.textInput)} { border-radius: 0.25rem; background-color: ${e.surface2}; padding: 0.25rem 0.5rem; font-size: 11px; color: ${e.textPrimary}; outline-style: none; }
${c(`${i.textInput}:focus`)} { ${t} }
${c(i.nameInput)} { flex: 1; min-width: 0; }
${c(i.footer)} { padding: 0.75rem; }
${c(i.summary)} { font-size: 11px; color: ${e.textSecondary}; }
${c(i.actions)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${c(i.exportButton)} { flex: 1; border-radius: 0.25rem; background-color: ${e.sliderFill}; padding: 0.5rem 0.75rem; font-size: 0.75rem; line-height: calc(1 / 0.75); font-weight: 500; color: ${e.white}; }
${c(`${i.exportButton}:disabled`)} { cursor: not-allowed; opacity: 0.4; }
${c(i.nameForm)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${c(i.save)} { border-radius: 0.25rem; background-color: ${e.surface3}; padding: 0.25rem 0.5rem; font-size: 11px; color: ${e.textPrimary}; }
${c(`${i.save}:disabled`)} { opacity: 0.4; }
${c(i.saveOpen)} { border-radius: 0.25rem; background-color: ${e.surface2}; padding: 0.25rem 0.5rem; font-size: 11px; color: ${e.textMuted}; }
${c(`${i.saveOpen}:disabled`)} { cursor: default; opacity: 0.4; }
${c(i.status)} { font-size: 11px; color: ${e.textSecondary}; }
${c(i.statusShown)} { margin-top: 0.75rem; }
${c(i.failures)} { margin-top: 0.25rem; font-size: 11px; color: ${e.textSecondary}; }
${c(i.failure)} { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${c(i.reveal)} { margin-top: 0.5rem; width: 100%; border-radius: 0.25rem; background-color: ${e.surface2}; padding: 0.375rem 0.75rem; font-size: 11px; color: ${e.textSecondary}; }
@media (hover: hover) {
  ${c(`${i.opt}:hover`)}, ${c(`${i.rowButton}:enabled:hover`)}, ${c(`${i.link}:hover`)}, ${c(`${i.saveOpen}:enabled:hover`)} { color: ${e.textPrimary}; }
  ${c(`${i.exportButton}:hover`)}, ${c(`${i.save}:hover`)} { background-color: ${e.surface4}; }
  ${c(`${i.reveal}:hover`)} { background-color: ${e.surface3}; color: ${e.textPrimary}; }
}
${o.map((e) => `html.sl-larger-text .${e}`).join(", ")} { font-size: 12px !important; }
${s.map((e) => `html.sl-larger-text .${e}`).join(", ")} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/FailureList.tsx
var u = 10;
function d({ failures: t }) {
	if (t.length === 0) return null;
	let n = t.length - u;
	return /* @__PURE__ */ e.createElement("ul", { className: i.failures }, t.slice(0, u).map(({ filename: t, reason: n }, r) => /* @__PURE__ */ e.createElement("li", {
		key: `${t}-${r}`,
		className: i.failure,
		title: `${t}: ${n}`
	}, t, ": ", n)), n > 0 && /* @__PURE__ */ e.createElement("li", null, "and ", n, " more."));
}
//#endregion
//#region src/naming.ts
var f = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
	"image/tiff": "tif"
}, p = [
	"filename",
	"ext",
	"year",
	"month",
	"day",
	"rating",
	"camera",
	"lens"
], m = /{(\w+)}/g, h = /[\\/:*?"<>|\u0000-\u001f]+/g;
function g(e) {
	let t = e.replace(h, "-").replace(/[. ]+$/, "");
	return t === "" ? "untitled" : t;
}
function _(e) {
	let t = e.filename.lastIndexOf("."), n = t > 0 ? e.filename.slice(0, t) : e.filename;
	return e.copyName ? `${n}_${e.copyName}` : n;
}
function v(e, t, n) {
	let r = f[n];
	if (e === "") return `${g(_(t))}.${r}`;
	let [i = "", a = "", o = ""] = (t.exif.dateTimeOriginal ?? "").replace(/:/g, "-").slice(0, 10).split("-"), s = {
		filename: _(t),
		ext: r,
		year: i,
		month: a,
		day: o,
		rating: String(t.rating),
		camera: t.exif.cameraModel ?? "",
		lens: t.exif.lens ?? ""
	}, c = e.replace(m, (e, t) => s[t] ?? e), l = `.${r}`;
	return `${g(c.endsWith(l) ? c.slice(0, -l.length) : c)}${l}`;
}
function y(e) {
	let t = new Set(p), n = [...e.matchAll(m)].map((e) => e[0]).filter((e) => !t.has(e.slice(1, -1)));
	return [...new Set(n)];
}
function b(e, t) {
	let n = (e) => e === "" ? "{filename}" : e;
	return n(e.filenameTemplate) === n(t.filenameTemplate) && f[e.format] === f[t.format];
}
function x(e) {
	return e.split(/[/\\]/).map((e) => e.trim()).filter((e) => e !== "");
}
function S(e) {
	return x(e).map((e) => e.normalize("NFC").toLocaleLowerCase()).join("/");
}
function C(e) {
	let t = x(e);
	return t.some((e) => e === "." || e === "..") ? "A subfolder can't be \".\" or \"..\"." : t.some((e) => /[:*?"<>|\u0000-\u001f]/.test(e)) ? "A subfolder name can't contain : * ? \" < > |." : t.some((e) => e.endsWith(".")) ? "A subfolder name can't end with a dot." : null;
}
//#endregion
//#region src/recipe.ts
var w = "recipes", T = [
	{
		value: "image/jpeg",
		label: "JPEG"
	},
	{
		value: "image/png",
		label: "PNG"
	},
	{
		value: "image/webp",
		label: "WebP"
	},
	{
		value: "image/tiff",
		label: "TIFF"
	}
], E = [
	{
		value: "srgb",
		label: "sRGB"
	},
	{
		value: "display-p3",
		label: "Display P3"
	},
	{
		value: "adobe-rgb",
		label: "Adobe RGB"
	},
	{
		value: "prophoto-rgb",
		label: "ProPhoto RGB"
	}
], D = {
	min: 1,
	max: 100,
	default: 90
}, O = {
	min: 0,
	max: 150,
	default: 0
}, k = {
	min: .3,
	max: 3,
	default: 1
};
function A() {
	return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}
function j(e, t, n) {
	return {
		id: e,
		name: t,
		ticked: !0,
		format: n.exportFormat,
		quality: n.exportQuality,
		longEdge: n.exportLongEdge,
		tiffBitDepth: n.exportTiffBitDepth,
		pngBitDepth: n.exportPngBitDepth,
		colorSpace: n.exportColorSpace,
		sharpenAmount: O.default,
		sharpenRadius: k.default,
		processorSettings: {},
		folder: null,
		subfolder: "",
		filenameTemplate: ""
	};
}
var M = (e) => typeof e == "object" && !!e && !Array.isArray(e), N = (e, t, n) => Math.min(n, Math.max(t, e));
function P(e, t) {
	return typeof e == "number" && Number.isFinite(e) ? N(e, t.min, t.max) : t.default;
}
function F(e, t, n) {
	return t.find((t) => t === e) ?? n;
}
var I = (e, t) => F(e, [8, 16], t);
function L(e) {
	return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.round(e) : null;
}
function R(e) {
	if (!M(e)) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) M(r) && (t[n] = { ...r });
	return t;
}
function z(e) {
	return !M(e) || typeof e.name != "string" || e.name === "" ? null : {
		name: e.name,
		path: typeof e.path == "string" && e.path !== "" ? e.path : null,
		token: typeof e.token == "string" && e.token !== "" ? e.token : null
	};
}
function B(e, t, n) {
	return {
		id: t,
		name: n,
		ticked: e.ticked === !0,
		format: F(e.format, T.map((e) => e.value), "image/jpeg"),
		quality: Math.round(P(e.quality, D)),
		longEdge: L(e.longEdge),
		tiffBitDepth: I(e.tiffBitDepth, 16),
		pngBitDepth: I(e.pngBitDepth, 8),
		colorSpace: F(e.colorSpace, E.map((e) => e.value), "srgb"),
		sharpenAmount: P(e.sharpenAmount, O),
		sharpenRadius: P(e.sharpenRadius, k),
		processorSettings: R(e.processorSettings),
		folder: z(e.folder),
		subfolder: typeof e.subfolder == "string" ? e.subfolder : "",
		filenameTemplate: typeof e.filenameTemplate == "string" ? e.filenameTemplate : ""
	};
}
function V(e) {
	if (!Array.isArray(e)) return [];
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of e) {
		if (!M(r)) continue;
		let { id: e, name: i } = r;
		typeof e != "string" || e === "" || t.has(e) || typeof i == "string" && i.trim() !== "" && (t.add(e), n.push(B(r, e, i)));
	}
	return n;
}
var H = (e) => e.trim().toLocaleLowerCase();
function U(e, t, n) {
	let r = e.trim();
	return r === "" ? "Name the recipe." : t.some((e) => e.id !== n && H(e.name) === H(r)) ? `A recipe named "${r}" already exists.` : null;
}
function W(e, t) {
	let n = new Set(t.map((e) => H(e.name)));
	if (!n.has(H(e))) return e;
	let r = 2;
	for (; n.has(H(`${e} ${r}`));) r++;
	return `${e} ${r}`;
}
function G(e, t, n) {
	let r = e.findIndex((e) => e.id === t);
	if (r < 0) return e;
	let i = e[r], a = {
		...structuredClone(i),
		id: n,
		name: W(`${i.name} copy`, e)
	};
	return [
		...e.slice(0, r + 1),
		a,
		...e.slice(r + 1)
	];
}
function K(e, t, n) {
	let r = e.findIndex((e) => e.id === t), i = N(r + n, 0, e.length - 1);
	if (r < 0 || i === r) return e;
	let a = [...e], [o] = a.splice(r, 1);
	return a.splice(i, 0, o), a;
}
function q(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) n.folder?.token && t.add(n.folder.token);
	return t;
}
//#endregion
//#region src/folders.ts
async function J(e, t) {
	let n = [...q(e)], r = await Promise.all(n.map((e) => t(e).catch(() => ({ problem: "unopened" }))));
	return new Map(n.map((e, t) => [e, r[t]]));
}
function Y(e, t) {
	if (!e.folder) return { kind: "none" };
	if (!e.folder.token) return { kind: "unknown" };
	let n = t.get(e.folder.token);
	return n ? "folder" in n ? {
		kind: "ready",
		folder: n.folder
	} : { kind: n.problem } : { kind: "checking" };
}
var X = (e) => e.kind === "ready" || e.kind === "checking" || e.kind === "unopened";
function Z(e, t) {
	let n = e.folder?.path ?? e.folder?.name ?? "";
	switch (t.kind) {
		case "none": return "no folder chosen yet";
		case "gone": return `the folder ${n} isn't there any more, or its drive isn't connected`;
		case "unwritable": return `the folder ${n} can't be written to`;
		case "unknown": return `its folder ${n} needs choosing again`;
		case "unopened": return `its folder ${n} couldn't be opened just now`;
		default: return null;
	}
}
function ee(e) {
	return `recipe-${e}`.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
}
async function te(e, t) {
	let n = e;
	for (let e of x(t)) n = await n.getDirectoryHandle(e, { create: !0 });
	return n;
}
var ne = (e) => e.replace(/[/\\]+/g, "/").replace(/\/$/, "").normalize("NFC").toLocaleLowerCase();
async function Q(e, t, n) {
	let r = n(e.folder), i = n(t.folder), a = (e, t) => [ne(e), S(t)].filter((e) => e !== "").join("/");
	if (r !== null && i !== null) return a(r, e.subfolder) === a(i, t.subfolder);
	if (S(e.subfolder) !== S(t.subfolder)) return !1;
	if (e.folder === t.folder) return !0;
	try {
		return await e.folder.isSameEntry(t.folder);
	} catch {
		return !1;
	}
}
//#endregion
//#region src/ProcessorFieldRow.tsx
function re({ field: n, value: r, onChange: o }) {
	let { Slider: s } = t.components;
	if (n.type === "boolean") {
		let t = typeof r == "boolean" ? r : n.default;
		return /* @__PURE__ */ e.createElement("label", { className: i.toggleRow }, /* @__PURE__ */ e.createElement("span", { className: i.toggleLabel }, n.label), /* @__PURE__ */ e.createElement("input", {
			type: "checkbox",
			checked: t,
			onChange: (e) => o(e.target.checked),
			className: i.checkbox
		}));
	}
	if (n.type === "number") {
		let t = typeof r == "number" ? r : n.default;
		return /* @__PURE__ */ e.createElement(s, {
			label: n.label,
			value: t,
			min: n.min ?? 0,
			max: n.max ?? 100,
			step: n.step,
			defaultValue: n.default,
			onChange: (e) => o(e)
		});
	}
	if (n.type === "string") {
		let t = typeof r == "string" ? r : n.default;
		return /* @__PURE__ */ e.createElement("label", { className: i.stack }, /* @__PURE__ */ e.createElement("span", { className: i.fieldLabel }, n.label), /* @__PURE__ */ e.createElement("input", {
			type: "text",
			value: t,
			placeholder: n.placeholder,
			onChange: (e) => o(e.target.value),
			className: i.textInput
		}));
	}
	let c = typeof r == "string" ? r : n.default;
	return /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement("span", { className: i.fieldLabel }, n.label), /* @__PURE__ */ e.createElement("div", { className: i.choices }, n.options.map((t) => /* @__PURE__ */ e.createElement("button", {
		key: t.value,
		onClick: () => o(t.value),
		className: a(c === t.value)
	}, t.label))));
}
//#endregion
//#region src/RecipeEditor.tsx
var ie = [{
	value: 8,
	label: "8-bit"
}, {
	value: 16,
	label: "16-bit"
}], ae = {
	filename: "IMG_0001.RAF",
	rating: 0,
	exif: {}
}, oe = (e) => e.charAt(0).toLocaleUpperCase() + e.slice(1);
function se(e) {
	return e.length === 1 ? `${e[0]} isn't a variable, so it is written as it is.` : `${e.join(" and ")} aren't variables, so they are written as they are.`;
}
function ce({ recipe: n, change: r, folder: o, chooseFolder: s, example: c }) {
	let { Panel: l, Slider: u, ResolutionControl: d } = t.components, { Select: f } = t.ui, m = t.registry.use((e) => e.exportProcessors), h = t.registry.use((e) => e.filenameTemplates), g = e.useMemo(() => Object.values(m).sort((e, t) => e.order - t.order), [m]), _ = e.useMemo(() => Object.values(h), [h]), { format: b, tiffBitDepth: x, pngBitDepth: S, colorSpace: w } = n, A = b === "image/jpeg" || b === "image/webp", j = b === "image/tiff", M = j || b === "image/png", N = j ? x : S, P = (e) => r(j ? { tiffBitDepth: e } : { pngBitDepth: e }), F = t.export.proPhotoAt8Bit({
		format: b,
		tiffBitDepth: x,
		pngBitDepth: S,
		colorSpace: w
	}), I = (e, t, i) => r({ processorSettings: {
		...n.processorSettings,
		[e]: {
			...n.processorSettings[e] ?? {},
			[t]: i
		}
	} }), L = C(n.subfolder), R = y(n.filenameTemplate), z = o.kind === "ready" || o.kind === "checking" ? n.folder : null, B = o.kind === "ready" ? t.project.pathOf(o.folder) : null, V = Z(n, o);
	return /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(l, { title: "Format" }, /* @__PURE__ */ e.createElement("div", { className: i.segments }, T.map((t) => /* @__PURE__ */ e.createElement("button", {
		key: t.value,
		onClick: () => r({ format: t.value }),
		"aria-pressed": b === t.value,
		className: `${i.grow} ${a(b === t.value)}`
	}, t.label))), F && /* @__PURE__ */ e.createElement("div", { className: i.warning }, /* @__PURE__ */ e.createElement("p", { className: `${i.grow} ${i.note}` }, "ProPhoto at 8 bits can band in smooth gradients."), /* @__PURE__ */ e.createElement("button", {
		onClick: () => r({
			format: "image/tiff",
			tiffBitDepth: 16
		}),
		className: `${i.fixed} ${a(!1)}`
	}, "Use 16-bit TIFF"))), M && /* @__PURE__ */ e.createElement(l, { title: "Bit Depth" }, /* @__PURE__ */ e.createElement("div", { className: i.segments }, ie.map((t) => /* @__PURE__ */ e.createElement("button", {
		key: t.value,
		onClick: () => P(t.value),
		"aria-pressed": N === t.value,
		className: `${i.grow} ${a(N === t.value)}`
	}, t.label))), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, N === 16 ? "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only." : "8-bit is smaller and universally compatible.")), A && /* @__PURE__ */ e.createElement(l, { title: "Quality" }, /* @__PURE__ */ e.createElement(u, {
		label: "",
		ariaLabel: "Quality",
		value: n.quality,
		min: D.min,
		max: D.max,
		defaultValue: D.default,
		onChange: (e) => r({ quality: e })
	})), /* @__PURE__ */ e.createElement(l, { title: "Resolution" }, /* @__PURE__ */ e.createElement(d, {
		variant: "panel",
		value: n.longEdge,
		onChange: (e) => r({ longEdge: e })
	}), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, "Long edge. Output is capped at the largest decodable size.")), /* @__PURE__ */ e.createElement(l, { title: "Colour Space" }, /* @__PURE__ */ e.createElement(f, {
		value: w,
		onChange: (e) => {
			let t = E.find((t) => t.value === e)?.value;
			t && r({ colorSpace: t });
		},
		ariaLabel: "Colour space",
		className: "w-full",
		options: E
	}), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, "sRGB suits the web; Adobe RGB and ProPhoto keep a wider gamut for print.")), /* @__PURE__ */ e.createElement(l, {
		title: "Output Sharpening",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(u, {
		label: "Amount",
		value: n.sharpenAmount,
		min: O.min,
		max: O.max,
		step: 1,
		defaultValue: O.default,
		onChange: (e) => r({ sharpenAmount: e })
	}), /* @__PURE__ */ e.createElement(u, {
		label: "Radius",
		value: n.sharpenRadius,
		min: k.min,
		max: k.max,
		step: .1,
		defaultValue: k.default,
		onChange: (e) => r({ sharpenRadius: e })
	}), n.sharpenAmount === 0 && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, "Off. Increase amount to sharpen after resize.")), /* @__PURE__ */ e.createElement(l, { title: "Destination" }, /* @__PURE__ */ e.createElement("p", { className: i.note }, z ? /* @__PURE__ */ e.createElement(e.Fragment, null, "Saving to ", /* @__PURE__ */ e.createElement("span", { className: i.dest }, z.name), ".", " ", /* @__PURE__ */ e.createElement("button", {
		onClick: s,
		className: i.link
	}, "Change...")) : /* @__PURE__ */ e.createElement(e.Fragment, null, o.kind === "none" ? "No folder chosen yet." : `${oe(V ?? "")}.`, " ", /* @__PURE__ */ e.createElement("button", {
		onClick: s,
		className: i.link
	}, "Choose..."))), /* @__PURE__ */ e.createElement("label", { className: `${i.stack} ${i.hint}` }, /* @__PURE__ */ e.createElement("span", { className: i.fieldLabel }, "Subfolder"), /* @__PURE__ */ e.createElement("input", {
		type: "text",
		value: n.subfolder,
		placeholder: "None",
		onChange: (e) => r({ subfolder: e.target.value }),
		className: i.textInput
	})), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, L ?? "Made inside the folder if it isn't there. Use / for a folder inside another."), B && /* @__PURE__ */ e.createElement("button", {
		onClick: () => void t.project.reveal(B),
		className: i.reveal
	}, "Open Folder")), /* @__PURE__ */ e.createElement(l, {
		title: "Filename",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement("button", {
		onClick: () => r({ filenameTemplate: "" }),
		className: `${i.left} ${a(n.filenameTemplate === "")}`
	}, "Default"), _.map((t) => /* @__PURE__ */ e.createElement("button", {
		key: t.id,
		onClick: () => r({ filenameTemplate: t.template }),
		className: `${i.left} ${a(n.filenameTemplate === t.template)}`
	}, t.label)), /* @__PURE__ */ e.createElement("input", {
		type: "text",
		value: n.filenameTemplate,
		placeholder: "{filename}",
		"aria-label": "Filename template",
		onChange: (e) => r({ filenameTemplate: e.target.value }),
		className: `${i.textInput} ${i.code}`
	})), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, "Variables: ", /* @__PURE__ */ e.createElement("span", { className: i.code }, p.map((e) => `{${e}}`).join(" "))), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, "Example: ", /* @__PURE__ */ e.createElement("span", { className: `${i.dest} ${i.code}` }, v(n.filenameTemplate, c ?? ae, b))), R.length > 0 && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, se(R))), g.map((t) => {
		let r = t.settings ?? [], a = n.processorSettings[t.id] ?? {}, o = (e) => e.key === "enabled" && e.type === "boolean", s = r.find(o), c = r.filter((e) => !o(e));
		return /* @__PURE__ */ e.createElement(l, {
			key: t.id,
			title: t.label,
			defaultOpen: !1
		}, s && /* @__PURE__ */ e.createElement(re, {
			field: s,
			value: a.enabled,
			onChange: (e) => I(t.id, "enabled", e)
		}), c.map((n) => /* @__PURE__ */ e.createElement(re, {
			key: n.key,
			field: n,
			value: a[n.key],
			onChange: (e) => I(t.id, n.key, e)
		})), r.length === 0 && /* @__PURE__ */ e.createElement("p", { className: i.empty }, "No settings."));
	}));
}
//#endregion
//#region src/RecipeList.tsx
function le({ recipes: n, selected: r, onSelect: o, update: s }) {
	let { Panel: c } = t.components, [l, u] = e.useState(null), [d, f] = e.useState(""), p = l?.mode === "rename" ? l.id : void 0, m = l && d.trim() !== "" ? U(d, n, p) : null, h = (e, t) => {
		u(e), f(t);
	}, g = () => {
		if (!l || U(d, n, p)) return;
		let e = d.trim();
		if (l.mode === "new") {
			let n = t.stores.useSettings.getState(), r = j(A(), e, n);
			s((e) => [...e, r]), o(r.id);
		} else s((t) => t.map((t) => t.id === l.id ? {
			...t,
			name: e
		} : t));
		u(null);
	}, _ = (e) => {
		let t = A();
		s((n) => G(n, e.id, t)), o(t);
	}, v = async (e) => {
		await t.ui.confirmDialog({
			title: "Delete recipe",
			message: `Delete the recipe "${e.name}"? Files it exported stay where they are.`,
			confirmLabel: "Delete",
			variant: "danger"
		}) && s((t) => t.filter((t) => t.id !== e.id));
	}, y = (e, t) => s((n) => n.map((n) => n.id === e.id ? {
		...n,
		ticked: t
	} : n));
	return /* @__PURE__ */ e.createElement(c, { title: "Recipes" }, n.length === 0 ? /* @__PURE__ */ e.createElement("p", { className: i.note }, "No recipes yet. A recipe keeps a format, size, folder and file name; tick several to export the selection with each of them in one pass.") : /* @__PURE__ */ e.createElement("div", { className: i.stack }, n.map((t, c) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		className: i.recipeRow
	}, /* @__PURE__ */ e.createElement("input", {
		type: "checkbox",
		checked: t.ticked,
		onChange: (e) => y(t, e.target.checked),
		"aria-label": `Export with ${t.name}`,
		className: i.checkbox
	}), /* @__PURE__ */ e.createElement("button", {
		onClick: () => o(t.id),
		"aria-pressed": r?.id === t.id,
		className: `${i.nameChip} ${a(r?.id === t.id)}`
	}, t.name), /* @__PURE__ */ e.createElement("button", {
		onClick: () => s((e) => K(e, t.id, -1)),
		disabled: c === 0,
		"aria-label": `Move ${t.name} up`,
		title: "Move up",
		className: i.rowButton
	}, "↑"), /* @__PURE__ */ e.createElement("button", {
		onClick: () => s((e) => K(e, t.id, 1)),
		disabled: c === n.length - 1,
		"aria-label": `Move ${t.name} down`,
		title: "Move down",
		className: i.rowButton
	}, "↓"), /* @__PURE__ */ e.createElement("button", {
		onClick: () => void v(t),
		"aria-label": `Delete ${t.name}`,
		title: "Delete recipe",
		className: i.rowButton
	}, "×")))), l ? /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement("form", {
		className: i.nameForm,
		onSubmit: (e) => {
			e.preventDefault(), g();
		}
	}, /* @__PURE__ */ e.createElement("input", {
		type: "text",
		value: d,
		onChange: (e) => f(e.target.value),
		placeholder: "Recipe name",
		"aria-label": "Recipe name",
		autoFocus: !0,
		className: `${i.textInput} ${i.nameInput}`,
		onKeyDown: (e) => {
			e.key === "Escape" && u(null);
		}
	}), /* @__PURE__ */ e.createElement("button", {
		type: "submit",
		disabled: d.trim() === "" || m !== null,
		className: i.save
	}, "Save")), m && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, m)) : /* @__PURE__ */ e.createElement("div", { className: i.tools }, /* @__PURE__ */ e.createElement("button", {
		onClick: () => h({ mode: "new" }, ""),
		className: i.saveOpen
	}, "New..."), /* @__PURE__ */ e.createElement("button", {
		onClick: () => r && _(r),
		disabled: !r,
		className: i.saveOpen
	}, "Duplicate"), /* @__PURE__ */ e.createElement("button", {
		onClick: () => r && h({
			mode: "rename",
			id: r.id
		}, r.name),
		disabled: !r,
		className: i.saveOpen
	}, "Rename...")));
}
//#endregion
//#region src/export-status.ts
function ue(e) {
	let t = "";
	return e.degradedTo8Bit > 0 && (t += ` ${e.degradedTo8Bit} exported as 8-bit (device can't render 16-bit).`), e.reducedPrecision > 0 && (t += ` ${e.reducedPrecision} exported at reduced 16-bit precision (device can't render full precision).`), e.withoutStages && (t += ` ${e.withoutStages} exported without an extension's effect (it couldn't run on this graphics card).`), t;
}
function de(e) {
	let t = `${e.exported} photo${e.exported === 1 ? "" : "s"}`, n = e.exported === 0 ? "before exporting any photos" : `after exporting ${t}`, r;
	return r = e.stopped ? `Stopped: ${e.stopped}, ${n}.` : e.cancelled ? `Cancelled ${n}.` : e.failed.length === 0 ? `Exported ${t}.` : `Exported ${e.exported}; ${e.failed.length} could not be exported.`, r + ue(e);
}
//#endregion
//#region src/run.ts
function fe(e, t, n = !1) {
	return {
		format: e.format,
		quality: e.quality / 100,
		longEdge: e.longEdge,
		bundle: !1,
		delivery: "folder",
		colorSpace: e.colorSpace,
		processorSettings: e.processorSettings,
		filenameTemplate: e.filenameTemplate,
		sharpenAmount: e.sharpenAmount,
		sharpenRadius: e.sharpenRadius,
		tiffBitDepth: e.tiffBitDepth,
		pngBitDepth: e.pngBitDepth,
		includeMetadata: t.includeMetadata,
		includeLocation: t.includeLocation,
		...n ? { ifExists: "number" } : {}
	};
}
async function pe(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = t(i);
		if (!e) continue;
		let a;
		for (let t of r) {
			if (!b(t.recipe, i)) continue;
			let r = {
				folder: e,
				subfolder: i.subfolder
			};
			if (await Q({
				folder: t.folder,
				subfolder: t.recipe.subfolder
			}, r, n)) {
				a = t.recipe;
				break;
			}
		}
		r.push({
			recipe: i,
			folder: e,
			numbered: a !== void 0,
			...a ? { clashesWith: a } : {}
		});
	}
	return r;
}
var me = "the graphics driver reset";
function he(e) {
	return typeof e == "object" && e && "message" in e && typeof e.message == "string" && e.message !== "" ? e.message : String(e);
}
async function ge(e, t, n, r, i) {
	let a = {
		outcomes: [],
		failures: [],
		exported: 0,
		failed: 0,
		cancelled: !1,
		degradedTo8Bit: 0,
		reducedPrecision: 0,
		withoutStages: 0
	};
	if (i.aborted) return a.cancelled = !0, a;
	let o = n.map(() => void 0), s = (e, n, r) => (a.failed += t.length, {
		recipeId: e.id,
		name: e.name,
		line: `${e.name}: ${n}`,
		exported: 0,
		notExported: t.length,
		revealPath: null,
		needsFolder: r
	}), c = [];
	for (let [e, t] of n.entries()) if ("reason" in t) o[e] = s(t.recipe, `Not exported: ${t.reason}.`, !0);
	else try {
		c.push({
			job: t,
			dir: await te(t.folder, t.recipe.subfolder),
			at: e
		});
	} catch (n) {
		o[e] = s(t.recipe, `The subfolder ${t.recipe.subfolder.trim()} can't be made: ${he(n)}`, !0);
	}
	if (c.length > 0) {
		let n = t.length * c.length, l = (e, t) => r({
			done: e,
			total: n,
			recipe: c[t].job.recipe.name,
			index: t + 1,
			count: c.length
		});
		l(0, 0);
		let u = null;
		try {
			u = await e.exportPhotos(t, c.map(({ job: e, dir: t }) => ({
				settings: e.settings,
				destDir: t
			})), (e) => l(e.done, e.job ?? 0), { signal: i });
		} catch (e) {
			for (let { job: t, at: n } of c) o[n] = s(t.recipe, `Export failed: ${he(e)}`, !1);
		}
		for (let [n, { job: r, dir: i, at: s }] of c.entries()) {
			let c = u?.[n];
			if (!c) continue;
			let l = new Map((c.failures ?? []).map((e) => [e.filename, e.reason]));
			for (let e of c.failed) a.failures.push({
				filename: `${r.recipe.name}: ${e}`,
				reason: l.get(e) ?? "render failed"
			});
			let d = c.cancelled ? c.failed.length : t.length - c.exported;
			o[s] = {
				recipeId: r.recipe.id,
				name: r.recipe.name,
				line: `${r.recipe.name}: ${de(c)}`,
				exported: c.exported,
				notExported: d,
				revealPath: c.exported > 0 ? e.pathOf(i) : null,
				needsFolder: c.stopped !== void 0 && c.stopped !== me
			}, a.exported += c.exported, a.failed += d, a.degradedTo8Bit += c.degradedTo8Bit, a.reducedPrecision += c.reducedPrecision, a.withoutStages += c.withoutStages ?? 0, c.cancelled && (a.cancelled = !0);
		}
	}
	return a.outcomes = o.filter((e) => e !== void 0), a;
}
function _e(e) {
	let t = (e) => `${e} file${e === 1 ? "" : "s"}`, n;
	return n = e.cancelled ? e.exported === 0 ? "Cancelled before exporting any files." : `Cancelled after exporting ${t(e.exported)}.` : e.failed === 0 ? `Exported ${t(e.exported)}.` : `Exported ${e.exported}; ${e.failed} could not be exported.`, n + ue(e);
}
//#endregion
//#region src/use-recipes.ts
function ve() {
	let [n, r] = e.useState(() => V(t.settings.get(w, []))), i = e.useRef(n);
	return e.useEffect(() => t.settings.onChange((e, t) => {
		e === "recipes" && (i.current = V(t), r(i.current));
	}), []), [n, e.useCallback((e) => {
		let n = i.current, a = e(n);
		if (a === n) return;
		i.current = a, r(a), t.settings.set(w, a);
		let o = q(a);
		for (let e of q(n)) o.has(e) || t.project.forgetKeptDirectory(e);
	}, [])];
}
//#endregion
//#region src/RecipesPanel.tsx
var $ = (e, t, n = `${t}s`) => `${e} ${e === 1 ? t : n}`;
function ye() {
	let { Panel: n } = t.components, { Button: r } = t.ui, { useCatalogStore: a, useSettings: o } = t.stores, s = a((e) => e.photos), c = a((e) => e.selectedIds), l = a((e) => e.activePhotoId), u = o((e) => e.exportIncludeMetadata), f = o((e) => e.exportIncludeLocation), [p, m] = ve(), [h, g] = e.useState(null), _ = p.find((e) => e.id === h) ?? p[0], [v, y] = e.useState(() => /* @__PURE__ */ new Map()), b = e.useRef(p);
	b.current = p;
	let x = [...q(p)].sort().join("\n");
	e.useEffect(() => {
		let e = !0;
		return J(b.current, t.project.openKeptDirectory).then((t) => {
			e && y(t);
		}), () => {
			e = !1;
		};
	}, [x]);
	let S = (e) => Y(e, v), [w, T] = e.useState(!1), E = e.useRef(null), [D, O] = e.useState(!1), [k, A] = e.useState(null), [j, M] = e.useState(null), [N, P] = e.useState(null), F = e.useMemo(() => {
		if (c.size > 0) return s.filter((e) => c.has(e.id));
		if (l) {
			let e = s.find((e) => e.id === l);
			return e ? [e] : [];
		}
		return [];
	}, [
		s,
		c,
		l
	]), I = e.useMemo(() => p.filter((e) => e.ticked), [p]), L = I.filter((e) => X(S(e))), R = I.flatMap((e) => {
		let t = S(e), n = Z(e, t);
		return n === null ? [] : [{
			recipe: e,
			reason: n,
			retried: X(t)
		}];
	}), z = I.filter((e) => C(e.subfolder) !== null), [B, V] = e.useState([]);
	e.useEffect(() => {
		let e = !0;
		return pe(I, (e) => {
			let t = Y(e, v);
			return t.kind === "ready" ? t.folder : void 0;
		}, t.project.pathOf).then((t) => {
			e && V(t);
		}), () => {
			e = !1;
		};
	}, [I, v]);
	let H = (e, t) => m((n) => n.map((n) => n.id === e ? {
		...n,
		...t
	} : n)), U = async (e) => {
		let n = await t.project.pickKeptDirectory(ee(e.id), e.folder?.token ?? null);
		n && (y((e) => new Map(e).set(n.token, { folder: n.folder })), H(e.id, { folder: {
			name: n.folder.name,
			path: t.project.pathOf(n.folder),
			token: n.token
		} }));
	}, W = F.length * L.length, G = !w && F.length > 0 && L.length > 0 && z.length === 0, K = async () => {
		if (!G || E.current) return;
		let e = new AbortController();
		E.current = e, T(!0), O(!1), M(null), P(null);
		try {
			let n = await J(I, t.project.openKeptDirectory);
			y((e) => new Map([...e, ...n]));
			let r = new Map((await pe(I, (e) => {
				let t = Y(e, n);
				return t.kind === "ready" ? t.folder : void 0;
			}, t.project.pathOf)).map((e) => [e.recipe.id, e])), i = {
				includeMetadata: u,
				includeLocation: f
			}, a = I.map((e) => {
				let t = r.get(e.id);
				return t ? {
					recipe: e,
					folder: t.folder,
					settings: fe(e, i, t.numbered)
				} : {
					recipe: e,
					reason: Z(e, Y(e, n)) ?? "no folder chosen yet"
				};
			}), o = await ge({
				exportPhotos: t.export.exportPhotos,
				pathOf: t.project.pathOf
			}, F, a, A, e.signal);
			M(o), P(_e(o));
		} catch (e) {
			P(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
		} finally {
			E.current = null, T(!1), O(!1), A(null);
		}
	}, te = () => {
		E.current?.abort(), O(!0);
	}, ne = F.length === 0 ? "Select one or more photos in the Library to export." : I.length === 0 ? "Tick one or more recipes to export with." : `${$(F.length, "photo")} with ${$(L.length, "recipe")}: ${$(W, "file")}.`, Q = (t) => /* @__PURE__ */ e.createElement("button", {
		onClick: () => void U(t),
		"aria-label": `Choose the folder for ${t.name}`,
		className: i.link
	}, "Choose...");
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, /* @__PURE__ */ e.createElement(le, {
		recipes: p,
		selected: _,
		onSelect: g,
		update: m
	}), _ && /* @__PURE__ */ e.createElement(ce, {
		key: _.id,
		recipe: _,
		change: (e) => H(_.id, e),
		folder: S(_),
		chooseFolder: () => void U(_),
		example: F[0]
	}), /* @__PURE__ */ e.createElement("div", { className: i.footer }, /* @__PURE__ */ e.createElement("p", { className: i.summary }, ne), F.length > 0 && R.map(({ recipe: t, reason: n, retried: r }) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, `${t.name}: ${n}${r ? "; Export tries it again." : ", so it won't export."}`, " ", Q(t))), z.map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, t.name, ": ", C(t.subfolder))), B.filter((e) => e.clashesWith).map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.recipe.id,
		className: `${i.note} ${i.hintClose}`
	}, `${t.recipe.name} writes the same names into the same folder as ${t.clashesWith?.name}, so its files get a number.`)), /* @__PURE__ */ e.createElement("div", { className: i.actions }, /* @__PURE__ */ e.createElement("button", {
		onClick: () => void K(),
		disabled: !G,
		className: i.exportButton
	}, w && k ? `Exporting ${k.done}/${k.total}...` : W > 0 ? `Export ${W}` : "Export"), w && /* @__PURE__ */ e.createElement(r, {
		size: "sm",
		onClick: te,
		disabled: D
	}, "Cancel")), w && k && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, `Exporting with ${k.recipe} (${k.index} of ${k.count}).`), /* @__PURE__ */ e.createElement("p", {
		role: "status",
		"aria-live": "polite",
		className: N ? `${i.status} ${i.statusShown}` : i.status
	}, N), j && j.outcomes.length > 0 && /* @__PURE__ */ e.createElement("ul", { className: i.failures }, j.outcomes.map(({ recipeId: n, name: r, line: a, revealPath: o, needsFolder: s }) => {
		let c = p.find((e) => e.id === n);
		return /* @__PURE__ */ e.createElement("li", {
			key: n,
			className: i.recipeRow
		}, /* @__PURE__ */ e.createElement("span", { className: i.grow }, a), o && /* @__PURE__ */ e.createElement("button", {
			onClick: () => void t.project.reveal(o),
			"aria-label": `Open the ${r} folder`,
			className: `${i.fixed} ${i.link}`
		}, "Open Folder"), s && c && /* @__PURE__ */ e.createElement("span", { className: i.fixed }, Q(c)));
	})), j && /* @__PURE__ */ e.createElement(d, { failures: j.failures })), /* @__PURE__ */ e.createElement(n, {
		title: "Privacy",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("p", { className: i.note }, u ? f ? "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences > Export." : "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences > Export." : "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences > Export.", " ", "Everything is rendered locally; nothing leaves your device.")));
}
//#endregion
//#region src/index.tsx
var be = "export-recipes.panel", xe = "export-recipes.styles", Se = {
	module: "library",
	direction: "right",
	order: 2,
	width: 280
};
function Ce(e) {
	n(e), e.registerStylesheet({
		id: xe,
		css: l(e.ui.tokens)
	}), e.registerPanel({
		id: be,
		title: "Export Recipes",
		component: ye,
		defaultDock: Se
	});
}
//#endregion
export { be as PANEL_ID, xe as STYLESHEET_ID, Ce as activate };

//# sourceMappingURL=index.js.map