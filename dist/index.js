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
	grow: `${r}-grow`,
	fixed: `${r}-fixed`,
	recipeRow: `${r}-recipe-row`,
	nameChip: `${r}-name-chip`,
	tools: `${r}-tools`,
	warning: `${r}-warning`,
	note: `${r}-note`,
	hint: `${r}-hint`,
	hintClose: `${r}-hint-close`,
	code: `${r}-code`,
	dest: `${r}-dest`,
	empty: `${r}-empty`,
	fieldLabel: `${r}-field-label`,
	nameInput: `${r}-name-input`,
	footer: `${r}-footer`,
	summary: `${r}-summary`,
	actions: `${r}-actions`,
	nameForm: `${r}-name-form`,
	status: `${r}-status`,
	statusShown: `${r}-status-shown`,
	failures: `${r}-failures`,
	failure: `${r}-failure`
}, a = [i.note, i.empty], o = [
	i.fieldLabel,
	i.summary,
	i.status,
	i.failures
], s = (e) => `:where(.${e})`;
function c(e) {
	return `
${s(i.root)} { display: flex; flex-direction: column; }
${s(i.stack)} { display: flex; flex-direction: column; gap: 0.25rem; }
${s(i.grow)} { flex: 1; }
${s(i.nameChip)} { flex: 1; min-width: 0; }
${s(i.fixed)} { flex-shrink: 0; }
${s(i.recipeRow)} { display: flex; align-items: center; gap: 0.25rem; }
${s(i.tools)} { margin-top: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.25rem; }
${s(i.warning)} { margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
${s(i.note)} { font-size: 10px; line-height: 1.375; color: ${e.textMuted}; }
${s(i.hint)} { margin-top: 0.5rem; }
${s(i.hintClose)} { margin-top: 0.25rem; }
${s(i.code)} { font-family: ${e.fontCode}; }
${s(i.dest)} { color: ${e.textSecondary}; overflow-wrap: anywhere; }
${s(i.empty)} { font-size: 10px; color: ${e.textMuted}; }
${s(i.fieldLabel)} { font-size: 11px; color: ${e.textSecondary}; }
${s(i.nameInput)} { flex: 1; min-width: 0; }
${s(i.footer)} { padding: 0.75rem; }
${s(i.summary)} { font-size: 11px; color: ${e.textSecondary}; }
${s(i.actions)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${s(i.nameForm)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${s(i.status)} { font-size: 11px; color: ${e.textSecondary}; }
${s(i.statusShown)} { margin-top: 0.75rem; }
${s(i.failures)} { margin-top: 0.25rem; font-size: 11px; color: ${e.textSecondary}; }
${s(i.failure)} { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${a.map((e) => `html.sl-larger-text .${e}`).join(", ")} { font-size: 12px !important; }
${o.map((e) => `html.sl-larger-text .${e}`).join(", ")} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/FailureList.tsx
var l = 10;
function u({ failures: t }) {
	if (t.length === 0) return null;
	let n = t.length - l;
	return /* @__PURE__ */ e.createElement("ul", { className: i.failures }, t.slice(0, l).map(({ filename: t, reason: n }, r) => /* @__PURE__ */ e.createElement("li", {
		key: `${t}-${r}`,
		className: i.failure,
		title: `${t}: ${n}`
	}, t, ": ", n)), n > 0 && /* @__PURE__ */ e.createElement("li", null, "and ", n, " more."));
}
//#endregion
//#region src/naming.ts
var d = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
	"image/tiff": "tif"
}, f = [
	"filename",
	"ext",
	"year",
	"month",
	"day",
	"rating",
	"camera",
	"lens"
], p = /{(\w+)}/g, m = /[\\/:*?"<>|\u0000-\u001f]+/g;
function h(e) {
	let t = e.replace(m, "-").replace(/[. ]+$/, "");
	return t === "" ? "untitled" : t;
}
function g(e) {
	let t = e.filename.lastIndexOf("."), n = t > 0 ? e.filename.slice(0, t) : e.filename;
	return e.copyName ? `${n}_${e.copyName}` : n;
}
function _(e, t, n) {
	let r = d[n];
	if (e === "") return `${h(g(t))}.${r}`;
	let [i = "", a = "", o = ""] = (t.exif.dateTimeOriginal ?? "").replace(/:/g, "-").slice(0, 10).split("-"), s = {
		filename: g(t),
		ext: r,
		year: i,
		month: a,
		day: o,
		rating: String(t.rating),
		camera: t.exif.cameraModel ?? "",
		lens: t.exif.lens ?? ""
	}, c = e.replace(p, (e, t) => s[t] ?? e), l = `.${r}`;
	return `${h(c.endsWith(l) ? c.slice(0, -l.length) : c)}${l}`;
}
function v(e) {
	let t = new Set(f), n = [...e.matchAll(p)].map((e) => e[0]).filter((e) => !t.has(e.slice(1, -1)));
	return [...new Set(n)];
}
function y(e, t) {
	let n = (e) => e === "" ? "{filename}" : e;
	return n(e.filenameTemplate) === n(t.filenameTemplate) && d[e.format] === d[t.format];
}
function b(e) {
	return e.split(/[/\\]/).map((e) => e.trim()).filter((e) => e !== "");
}
function x(e) {
	return b(e).map((e) => e.normalize("NFC").toLocaleLowerCase()).join("/");
}
function S(e) {
	let t = b(e);
	return t.some((e) => e === "." || e === "..") ? "A subfolder can't be \".\" or \"..\"." : t.some((e) => /[:*?"<>|\u0000-\u001f]/.test(e)) ? "A subfolder name can't contain : * ? \" < > |." : t.some((e) => e.endsWith(".")) ? "A subfolder name can't end with a dot." : null;
}
//#endregion
//#region src/recipe.ts
var C = "recipes", w = [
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
], T = [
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
], E = {
	min: 1,
	max: 100,
	default: 90
}, D = {
	min: 0,
	max: 150,
	default: 0
}, O = {
	min: .3,
	max: 3,
	default: 1
};
function k() {
	return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}
function A(e, t, n) {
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
		sharpenAmount: D.default,
		sharpenRadius: O.default,
		processorSettings: {},
		folder: null,
		subfolder: "",
		filenameTemplate: ""
	};
}
var j = (e) => typeof e == "object" && !!e && !Array.isArray(e), M = (e, t, n) => Math.min(n, Math.max(t, e));
function N(e, t) {
	return typeof e == "number" && Number.isFinite(e) ? M(e, t.min, t.max) : t.default;
}
function P(e, t, n) {
	return t.find((t) => t === e) ?? n;
}
var F = (e, t) => P(e, [8, 16], t);
function I(e) {
	return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.round(e) : null;
}
function L(e) {
	if (!j(e)) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) j(r) && (t[n] = { ...r });
	return t;
}
function R(e) {
	return !j(e) || typeof e.name != "string" || e.name === "" ? null : {
		name: e.name,
		path: typeof e.path == "string" && e.path !== "" ? e.path : null,
		token: typeof e.token == "string" && e.token !== "" ? e.token : null
	};
}
function z(e, t, n) {
	return {
		id: t,
		name: n,
		ticked: e.ticked === !0,
		format: P(e.format, w.map((e) => e.value), "image/jpeg"),
		quality: Math.round(N(e.quality, E)),
		longEdge: I(e.longEdge),
		tiffBitDepth: F(e.tiffBitDepth, 16),
		pngBitDepth: F(e.pngBitDepth, 8),
		colorSpace: P(e.colorSpace, T.map((e) => e.value), "srgb"),
		sharpenAmount: N(e.sharpenAmount, D),
		sharpenRadius: N(e.sharpenRadius, O),
		processorSettings: L(e.processorSettings),
		folder: R(e.folder),
		subfolder: typeof e.subfolder == "string" ? e.subfolder : "",
		filenameTemplate: typeof e.filenameTemplate == "string" ? e.filenameTemplate : ""
	};
}
function B(e) {
	if (!Array.isArray(e)) return [];
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of e) {
		if (!j(r)) continue;
		let { id: e, name: i } = r;
		typeof e != "string" || e === "" || t.has(e) || typeof i == "string" && i.trim() !== "" && (t.add(e), n.push(z(r, e, i)));
	}
	return n;
}
var V = (e) => e.trim().toLocaleLowerCase();
function H(e, t, n) {
	let r = e.trim();
	return r === "" ? "Name the recipe." : t.some((e) => e.id !== n && V(e.name) === V(r)) ? `A recipe named "${r}" already exists.` : null;
}
function U(e, t) {
	let n = new Set(t.map((e) => V(e.name)));
	if (!n.has(V(e))) return e;
	let r = 2;
	for (; n.has(V(`${e} ${r}`));) r++;
	return `${e} ${r}`;
}
function W(e, t, n) {
	let r = e.findIndex((e) => e.id === t);
	if (r < 0) return e;
	let i = e[r], a = {
		...structuredClone(i),
		id: n,
		name: U(`${i.name} copy`, e)
	};
	return [
		...e.slice(0, r + 1),
		a,
		...e.slice(r + 1)
	];
}
function G(e, t, n) {
	let r = e.findIndex((e) => e.id === t), i = M(r + n, 0, e.length - 1);
	if (r < 0 || i === r) return e;
	let a = [...e], [o] = a.splice(r, 1);
	return a.splice(i, 0, o), a;
}
function K(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) n.folder?.token && t.add(n.folder.token);
	return t;
}
//#endregion
//#region src/folders.ts
async function q(e, t) {
	let n = [...K(e)], r = await Promise.all(n.map((e) => t(e).catch(() => ({ problem: "unopened" }))));
	return new Map(n.map((e, t) => [e, r[t]]));
}
function J(e, t) {
	if (!e.folder) return { kind: "none" };
	if (!e.folder.token) return { kind: "unknown" };
	let n = t.get(e.folder.token);
	return n ? "folder" in n ? {
		kind: "ready",
		folder: n.folder
	} : { kind: n.problem } : { kind: "checking" };
}
var Y = (e) => e.kind === "ready" || e.kind === "checking" || e.kind === "unopened";
function X(e, t) {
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
	for (let e of b(t)) n = await n.getDirectoryHandle(e, { create: !0 });
	return n;
}
var ne = (e) => e.replace(/[/\\]+/g, "/").replace(/\/$/, "").normalize("NFC").toLocaleLowerCase();
async function re(e, t, n) {
	let r = n(e.folder), i = n(t.folder), a = (e, t) => [ne(e), x(t)].filter((e) => e !== "").join("/");
	if (r !== null && i !== null) return a(r, e.subfolder) === a(i, t.subfolder);
	if (x(e.subfolder) !== x(t.subfolder)) return !1;
	if (e.folder === t.folder) return !0;
	try {
		return await e.folder.isSameEntry(t.folder);
	} catch {
		return !1;
	}
}
//#endregion
//#region src/ProcessorFieldRow.tsx
function Z({ field: n, value: r, onChange: a }) {
	let { Slider: o } = t.components, { Toggle: s, TextInput: c, SegmentedControl: l } = t.ui;
	if (n.type === "boolean") {
		let t = typeof r == "boolean" ? r : n.default;
		return /* @__PURE__ */ e.createElement(s, {
			label: n.label,
			checked: t,
			onChange: a
		});
	}
	if (n.type === "number") {
		let t = typeof r == "number" ? r : n.default;
		return /* @__PURE__ */ e.createElement(o, {
			label: n.label,
			value: t,
			min: n.min ?? 0,
			max: n.max ?? 100,
			step: n.step,
			defaultValue: n.default,
			onChange: (e) => a(e)
		});
	}
	if (n.type === "string") {
		let t = typeof r == "string" ? r : n.default;
		return /* @__PURE__ */ e.createElement("label", { className: i.stack }, /* @__PURE__ */ e.createElement("span", { className: i.fieldLabel }, n.label), /* @__PURE__ */ e.createElement(c, {
			value: t,
			placeholder: n.placeholder,
			onChange: a
		}));
	}
	let u = typeof r == "string" ? r : n.default;
	return /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement("span", { className: i.fieldLabel }, n.label), /* @__PURE__ */ e.createElement(l, {
		size: "sm",
		value: u,
		onChange: a,
		options: n.options
	}));
}
//#endregion
//#region src/RecipeEditor.tsx
var ie = [{
	value: "8",
	label: "8-bit",
	title: "8-bit is smaller and universally compatible."
}, {
	value: "16",
	label: "16-bit",
	title: "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only."
}], ae = {
	filename: "IMG_0001.RAF",
	rating: 0,
	exif: {}
}, oe = (e) => e.charAt(0).toLocaleUpperCase() + e.slice(1);
function se(e) {
	return e.length === 1 ? `${e[0]} isn't a variable, so it is written as it is.` : `${e.join(" and ")} aren't variables, so they are written as they are.`;
}
function ce({ recipe: n, change: r, folder: a, chooseFolder: o, example: s }) {
	let { Panel: c, Slider: l, ResolutionControl: u } = t.components, { Select: d, Button: p, TextInput: m, SegmentedControl: h } = t.ui, g = t.registry.use((e) => e.exportProcessors), y = t.registry.use((e) => e.filenameTemplates), b = e.useMemo(() => Object.values(g).sort((e, t) => e.order - t.order), [g]), x = e.useMemo(() => Object.values(y), [y]), { format: C, tiffBitDepth: k, pngBitDepth: A, colorSpace: j } = n, M = C === "image/jpeg" || C === "image/webp", N = C === "image/tiff", P = N || C === "image/png", F = N ? k : A, I = (e) => r(N ? { tiffBitDepth: e } : { pngBitDepth: e }), L = t.export.proPhotoAt8Bit({
		format: C,
		tiffBitDepth: k,
		pngBitDepth: A,
		colorSpace: j
	}), R = (e, t, i) => r({ processorSettings: {
		...n.processorSettings,
		[e]: {
			...n.processorSettings[e] ?? {},
			[t]: i
		}
	} }), z = S(n.subfolder), B = v(n.filenameTemplate), V = a.kind === "ready" || a.kind === "checking" ? n.folder : null, H = a.kind === "ready" ? t.project.pathOf(a.folder) : null, U = X(n, a);
	return /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(c, { title: "Format" }, /* @__PURE__ */ e.createElement(h, {
		value: C,
		onChange: (e) => r({ format: w.find((t) => t.value === e)?.value ?? C }),
		options: w
	}), L && /* @__PURE__ */ e.createElement("div", { className: i.warning }, /* @__PURE__ */ e.createElement("p", { className: `${i.grow} ${i.note}` }, "ProPhoto at 8 bits can band in smooth gradients."), /* @__PURE__ */ e.createElement(p, {
		size: "sm",
		onClick: () => r({
			format: "image/tiff",
			tiffBitDepth: 16
		})
	}, "Use 16-bit TIFF"))), P && /* @__PURE__ */ e.createElement(c, { title: "Bit Depth" }, /* @__PURE__ */ e.createElement(h, {
		value: String(F),
		onChange: (e) => I(e === "16" ? 16 : 8),
		options: ie
	})), M && /* @__PURE__ */ e.createElement(c, { title: "Quality" }, /* @__PURE__ */ e.createElement(l, {
		label: "",
		ariaLabel: "Quality",
		value: n.quality,
		min: E.min,
		max: E.max,
		defaultValue: E.default,
		onChange: (e) => r({ quality: e })
	})), /* @__PURE__ */ e.createElement(c, { title: "Resolution" }, /* @__PURE__ */ e.createElement("div", { title: "Long edge. Output is capped at the largest decodable size." }, /* @__PURE__ */ e.createElement(u, {
		variant: "panel",
		value: n.longEdge,
		onChange: (e) => r({ longEdge: e })
	}))), /* @__PURE__ */ e.createElement(c, { title: "Colour Space" }, /* @__PURE__ */ e.createElement(d, {
		value: j,
		onChange: (e) => {
			let t = T.find((t) => t.value === e)?.value;
			t && r({ colorSpace: t });
		},
		ariaLabel: "Colour space",
		className: "w-full",
		options: T,
		title: "sRGB suits the web; Adobe RGB and ProPhoto keep a wider gamut for print."
	})), /* @__PURE__ */ e.createElement(c, {
		title: "Output Sharpening",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(l, {
		label: "Amount",
		value: n.sharpenAmount,
		min: D.min,
		max: D.max,
		step: 1,
		defaultValue: D.default,
		onChange: (e) => r({ sharpenAmount: e })
	}), /* @__PURE__ */ e.createElement(l, {
		label: "Radius",
		value: n.sharpenRadius,
		min: O.min,
		max: O.max,
		step: .1,
		defaultValue: O.default,
		onChange: (e) => r({ sharpenRadius: e })
	})), /* @__PURE__ */ e.createElement(c, { title: "Destination" }, /* @__PURE__ */ e.createElement("p", { className: i.note }, V ? /* @__PURE__ */ e.createElement(e.Fragment, null, "Saving to ", /* @__PURE__ */ e.createElement("span", { className: i.dest }, V.name), ".", " ", /* @__PURE__ */ e.createElement(p, {
		variant: "ghost",
		size: "sm",
		onClick: o
	}, "Change...")) : /* @__PURE__ */ e.createElement(e.Fragment, null, a.kind === "none" ? "No folder chosen yet." : `${oe(U ?? "")}.`, " ", /* @__PURE__ */ e.createElement(p, {
		variant: "ghost",
		size: "sm",
		onClick: o
	}, "Choose..."))), /* @__PURE__ */ e.createElement("label", { className: `${i.stack} ${i.hint}` }, /* @__PURE__ */ e.createElement("span", { className: i.fieldLabel }, "Subfolder"), /* @__PURE__ */ e.createElement(m, {
		value: n.subfolder,
		placeholder: "None",
		title: "Made inside the folder if it isn't there. Use / for a folder inside another.",
		onChange: (e) => r({ subfolder: e })
	})), z && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, z), H && /* @__PURE__ */ e.createElement(p, {
		size: "sm",
		full: !0,
		onClick: () => void t.project.reveal(H)
	}, "Open Folder")), /* @__PURE__ */ e.createElement(c, {
		title: "Filename",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement(p, {
		full: !0,
		active: n.filenameTemplate === "",
		onClick: () => r({ filenameTemplate: "" })
	}, "Default"), x.map((t) => /* @__PURE__ */ e.createElement(p, {
		key: t.id,
		full: !0,
		active: n.filenameTemplate === t.template,
		title: t.template,
		onClick: () => r({ filenameTemplate: t.template })
	}, t.label)), /* @__PURE__ */ e.createElement(m, {
		value: n.filenameTemplate,
		placeholder: "{filename}",
		"aria-label": "Filename template",
		title: `Variables: ${f.map((e) => `{${e}}`).join(" ")}`,
		className: i.code,
		onChange: (e) => r({ filenameTemplate: e })
	})), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, "Example: ", /* @__PURE__ */ e.createElement("span", { className: `${i.dest} ${i.code}` }, _(n.filenameTemplate, s ?? ae, C))), B.length > 0 && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, se(B))), b.map((t) => {
		let r = t.settings ?? [], a = n.processorSettings[t.id] ?? {}, o = (e) => e.key === "enabled" && e.type === "boolean", s = r.find(o), l = r.filter((e) => !o(e));
		return /* @__PURE__ */ e.createElement(c, {
			key: t.id,
			title: t.label,
			defaultOpen: !1
		}, s && /* @__PURE__ */ e.createElement(Z, {
			field: s,
			value: a.enabled,
			onChange: (e) => R(t.id, "enabled", e)
		}), l.map((n) => /* @__PURE__ */ e.createElement(Z, {
			key: n.key,
			field: n,
			value: a[n.key],
			onChange: (e) => R(t.id, n.key, e)
		})), r.length === 0 && /* @__PURE__ */ e.createElement("p", { className: i.empty }, "No settings."));
	}));
}
//#endregion
//#region src/RecipeList.tsx
function le({ recipes: n, selected: r, onSelect: a, update: o }) {
	let { Panel: s } = t.components, { Button: c, TextInput: l, Toggle: u } = t.ui, [d, f] = e.useState(null), [p, m] = e.useState(""), h = d?.mode === "rename" ? d.id : void 0, g = d && p.trim() !== "" ? H(p, n, h) : null, _ = (e, t) => {
		f(e), m(t);
	}, v = () => {
		if (!d || H(p, n, h)) return;
		let e = p.trim();
		if (d.mode === "new") {
			let n = t.stores.useSettings.getState(), r = A(k(), e, n);
			o((e) => [...e, r]), a(r.id);
		} else o((t) => t.map((t) => t.id === d.id ? {
			...t,
			name: e
		} : t));
		f(null);
	}, y = (e) => {
		let t = k();
		o((n) => W(n, e.id, t)), a(t);
	}, b = async (e) => {
		await t.ui.confirmDialog({
			title: "Delete recipe",
			message: `Delete the recipe "${e.name}"? Files it exported stay where they are.`,
			confirmLabel: "Delete",
			variant: "danger"
		}) && o((t) => t.filter((t) => t.id !== e.id));
	}, x = (e, t) => o((n) => n.map((n) => n.id === e.id ? {
		...n,
		ticked: t
	} : n));
	return /* @__PURE__ */ e.createElement(s, { title: "Recipes" }, n.length === 0 ? /* @__PURE__ */ e.createElement("p", { className: i.note }, "No recipes yet. A recipe keeps a format, size, folder and file name; tick several to export the selection with each of them in one pass.") : /* @__PURE__ */ e.createElement("div", { className: i.stack }, n.map((t, s) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		className: i.recipeRow
	}, /* @__PURE__ */ e.createElement(u, {
		checked: t.ticked,
		onChange: (e) => x(t, e),
		ariaLabel: `Export with ${t.name}`
	}), /* @__PURE__ */ e.createElement("div", { className: i.nameChip }, /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		full: !0,
		active: r?.id === t.id,
		onClick: () => a(t.id)
	}, t.name)), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => o((e) => G(e, t.id, -1)),
		disabled: s === 0,
		"aria-label": `Move ${t.name} up`,
		title: "Move up"
	}, "↑"), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => o((e) => G(e, t.id, 1)),
		disabled: s === n.length - 1,
		"aria-label": `Move ${t.name} down`,
		title: "Move down"
	}, "↓"), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => void b(t),
		"aria-label": `Delete ${t.name}`,
		title: "Delete recipe"
	}, "×")))), d ? /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement("form", {
		className: i.nameForm,
		onSubmit: (e) => {
			e.preventDefault(), v();
		}
	}, /* @__PURE__ */ e.createElement("div", { className: i.nameInput }, /* @__PURE__ */ e.createElement(l, {
		value: p,
		onChange: m,
		placeholder: "Recipe name",
		"aria-label": "Recipe name",
		autoFocus: !0,
		onKeyDown: (e) => {
			e.key === "Escape" && f(null);
		}
	})), /* @__PURE__ */ e.createElement(c, {
		type: "submit",
		size: "sm",
		disabled: p.trim() === "" || g !== null
	}, "Save")), g && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, g)) : /* @__PURE__ */ e.createElement("div", { className: i.tools }, /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		onClick: () => _({ mode: "new" }, "")
	}, "New..."), /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		onClick: () => r && y(r),
		disabled: !r
	}, "Duplicate"), /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		onClick: () => r && _({
			mode: "rename",
			id: r.id
		}, r.name),
		disabled: !r
	}, "Rename...")));
}
//#endregion
//#region src/run.ts
function ue(e, t, n = !1) {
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
async function Q(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = t(i);
		if (!e) continue;
		let a;
		for (let t of r) {
			if (!y(t.recipe, i)) continue;
			let r = {
				folder: e,
				subfolder: i.subfolder
			};
			if (await re({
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
var de = "the graphics driver reset";
function fe(e) {
	return typeof e == "object" && e && "message" in e && typeof e.message == "string" && e.message !== "" ? e.message : String(e);
}
async function pe(e, t, n, r, i) {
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
		o[e] = s(t.recipe, `The subfolder ${t.recipe.subfolder.trim()} can't be made: ${fe(n)}`, !0);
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
			for (let { job: t, at: n } of c) o[n] = s(t.recipe, `Export failed: ${fe(e)}`, !1);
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
				line: `${r.recipe.name}: ${e.describeResult(c)}`,
				exported: c.exported,
				notExported: d,
				revealPath: c.exported > 0 ? e.pathOf(i) : null,
				needsFolder: c.stopped !== void 0 && c.stopped !== de
			}, a.exported += c.exported, a.failed += d, a.degradedTo8Bit += c.degradedTo8Bit, a.reducedPrecision += c.reducedPrecision, a.withoutStages += c.withoutStages ?? 0, c.cancelled && (a.cancelled = !0);
		}
	}
	return a.outcomes = o.filter((e) => e !== void 0), a;
}
function me(e, t) {
	return t({
		exported: e.exported,
		failed: Array.from({ length: e.failed }, () => ""),
		cancelled: e.cancelled ? !0 : void 0,
		degradedTo8Bit: e.degradedTo8Bit,
		reducedPrecision: e.reducedPrecision,
		withoutStages: e.withoutStages
	});
}
//#endregion
//#region src/use-recipes.ts
function he() {
	let [n, r] = e.useState(() => B(t.settings.get(C, []))), i = e.useRef(n);
	return e.useEffect(() => t.settings.onChange((e, t) => {
		e === "recipes" && (i.current = B(t), r(i.current));
	}), []), [n, e.useCallback((e) => {
		let n = i.current, a = e(n);
		if (a === n) return;
		i.current = a, r(a), t.settings.set(C, a);
		let o = K(a);
		for (let e of K(n)) o.has(e) || t.project.forgetKeptDirectory(e);
	}, [])];
}
//#endregion
//#region src/RecipesPanel.tsx
var $ = (e, t, n = `${t}s`) => `${e} ${e === 1 ? t : n}`;
function ge() {
	let { Panel: n } = t.components, { Button: r } = t.ui, { useSettings: a } = t.stores, o = t.catalog.useTargetPhotos(), s = a((e) => e.exportIncludeMetadata), c = a((e) => e.exportIncludeLocation), [l, d] = he(), [f, p] = e.useState(null), m = l.find((e) => e.id === f) ?? l[0], [h, g] = e.useState(() => /* @__PURE__ */ new Map()), _ = e.useRef(l);
	_.current = l;
	let v = [...K(l)].sort().join("\n");
	e.useEffect(() => {
		let e = !0;
		return q(_.current, t.project.openKeptDirectory).then((t) => {
			e && g(t);
		}), () => {
			e = !1;
		};
	}, [v]);
	let y = (e) => J(e, h), [b, x] = e.useState(!1), C = e.useRef(null), [w, T] = e.useState(!1), [E, D] = e.useState(null), [O, k] = e.useState(null), [A, j] = e.useState(null), M = e.useMemo(() => l.filter((e) => e.ticked), [l]), N = M.filter((e) => Y(y(e))), P = M.flatMap((e) => {
		let t = y(e), n = X(e, t);
		return n === null ? [] : [{
			recipe: e,
			reason: n,
			retried: Y(t)
		}];
	}), F = M.filter((e) => S(e.subfolder) !== null), [I, L] = e.useState([]);
	e.useEffect(() => {
		let e = !0;
		return Q(M, (e) => {
			let t = J(e, h);
			return t.kind === "ready" ? t.folder : void 0;
		}, t.project.pathOf).then((t) => {
			e && L(t);
		}), () => {
			e = !1;
		};
	}, [M, h]);
	let R = (e, t) => d((n) => n.map((n) => n.id === e ? {
		...n,
		...t
	} : n)), z = async (e) => {
		let n = await t.project.pickKeptDirectory(ee(e.id), e.folder?.token ?? null);
		n && (g((e) => new Map(e).set(n.token, { folder: n.folder })), R(e.id, { folder: {
			name: n.folder.name,
			path: t.project.pathOf(n.folder),
			token: n.token
		} }));
	}, B = o.length * N.length, V = !b && o.length > 0 && N.length > 0 && F.length === 0, H = async () => {
		if (!V || C.current) return;
		let e = new AbortController();
		C.current = e, x(!0), T(!1), k(null), j(null);
		try {
			let n = await q(M, t.project.openKeptDirectory);
			g((e) => new Map([...e, ...n]));
			let r = new Map((await Q(M, (e) => {
				let t = J(e, n);
				return t.kind === "ready" ? t.folder : void 0;
			}, t.project.pathOf)).map((e) => [e.recipe.id, e])), i = {
				includeMetadata: s,
				includeLocation: c
			}, a = M.map((e) => {
				let t = r.get(e.id);
				return t ? {
					recipe: e,
					folder: t.folder,
					settings: ue(e, i, t.numbered)
				} : {
					recipe: e,
					reason: X(e, J(e, n)) ?? "no folder chosen yet"
				};
			}), l = await pe({
				exportPhotos: t.export.exportPhotos,
				pathOf: t.project.pathOf,
				describeResult: t.export.describeResult
			}, o, a, D, e.signal);
			k(l), j(me(l, t.export.describeResult));
		} catch (e) {
			j(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
		} finally {
			C.current = null, x(!1), T(!1), D(null);
		}
	}, U = () => {
		C.current?.abort(), T(!0);
	}, W = o.length === 0 ? "Select one or more photos in the Library to export." : M.length === 0 ? "Tick one or more recipes to export with." : `${$(o.length, "photo")} with ${$(N.length, "recipe")}: ${$(B, "file")}.`, G = (t) => /* @__PURE__ */ e.createElement(r, {
		variant: "ghost",
		size: "sm",
		onClick: () => void z(t),
		"aria-label": `Choose the folder for ${t.name}`
	}, "Choose...");
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, /* @__PURE__ */ e.createElement(le, {
		recipes: l,
		selected: m,
		onSelect: p,
		update: d
	}), m && /* @__PURE__ */ e.createElement(ce, {
		key: m.id,
		recipe: m,
		change: (e) => R(m.id, e),
		folder: y(m),
		chooseFolder: () => void z(m),
		example: o[0]
	}), /* @__PURE__ */ e.createElement("div", { className: i.footer }, /* @__PURE__ */ e.createElement("p", { className: i.summary }, W), o.length > 0 && P.map(({ recipe: t, reason: n, retried: r }) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, `${t.name}: ${n}${r ? "; Export tries it again." : ", so it won't export."}`, " ", G(t))), F.map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, t.name, ": ", S(t.subfolder))), I.filter((e) => e.clashesWith).map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.recipe.id,
		className: `${i.note} ${i.hintClose}`
	}, `${t.recipe.name} writes the same names into the same folder as ${t.clashesWith?.name}, so its files get a number.`)), /* @__PURE__ */ e.createElement("div", { className: i.actions }, /* @__PURE__ */ e.createElement(r, {
		variant: "primary",
		full: !0,
		onClick: () => void H(),
		disabled: !V
	}, b && E ? `Exporting ${E.done}/${E.total}...` : B > 0 ? `Export ${B}` : "Export"), b && /* @__PURE__ */ e.createElement(r, {
		size: "sm",
		onClick: U,
		disabled: w
	}, "Cancel")), b && E && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, `Exporting with ${E.recipe} (${E.index} of ${E.count}).`), /* @__PURE__ */ e.createElement("p", {
		role: "status",
		"aria-live": "polite",
		className: A ? `${i.status} ${i.statusShown}` : i.status
	}, A), O && O.outcomes.length > 0 && /* @__PURE__ */ e.createElement("ul", { className: i.failures }, O.outcomes.map(({ recipeId: n, name: a, line: o, revealPath: s, needsFolder: c }) => {
		let u = l.find((e) => e.id === n);
		return /* @__PURE__ */ e.createElement("li", {
			key: n,
			className: i.recipeRow
		}, /* @__PURE__ */ e.createElement("span", { className: i.grow }, o), s && /* @__PURE__ */ e.createElement("span", { className: i.fixed }, /* @__PURE__ */ e.createElement(r, {
			variant: "ghost",
			size: "sm",
			onClick: () => void t.project.reveal(s),
			"aria-label": `Open the ${a} folder`
		}, "Open Folder")), c && u && /* @__PURE__ */ e.createElement("span", { className: i.fixed }, G(u)));
	})), O && /* @__PURE__ */ e.createElement(u, { failures: O.failures })), /* @__PURE__ */ e.createElement(n, {
		title: "Privacy",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("p", { className: i.note }, s ? c ? "Camera, exposure and GPS location tags are copied into exported files, as set in Preferences > Export." : "Camera and exposure tags are copied into exported files; GPS location is stripped. Configured in Preferences > Export." : "Exports carry no EXIF or location metadata. Metadata can be enabled in Preferences > Export.", " ", "Everything is rendered locally; nothing leaves your device.")));
}
//#endregion
//#region src/index.tsx
var _e = "export-recipes.panel", ve = "export-recipes.styles", ye = {
	module: "library",
	direction: "right",
	order: 2,
	width: 280
};
function be(e) {
	n(e), e.registerStylesheet({
		id: ve,
		css: c(e.ui.tokens)
	}), e.registerPanel({
		id: _e,
		title: "Export Recipes",
		component: ge,
		defaultDock: ye
	});
}
//#endregion
export { _e as PANEL_ID, ve as STYLESHEET_ID, be as activate };

//# sourceMappingURL=index.js.map