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
	nameInput: `${r}-name-input`,
	footer: `${r}-footer`,
	summary: `${r}-summary`,
	actions: `${r}-actions`,
	nameForm: `${r}-name-form`,
	status: `${r}-status`,
	statusShown: `${r}-status-shown`,
	failures: `${r}-failures`,
	failure: `${r}-failure`
}, a = (e) => `:where(.${e})`;
function o(e) {
	return `
${a(i.root)} { display: flex; flex-direction: column; }
${a(i.stack)} { display: flex; flex-direction: column; gap: 0.25rem; }
${a(i.grow)} { flex: 1; min-width: 0; overflow-wrap: anywhere; }
${a(i.nameChip)} { flex: 1; min-width: 0; }
${a(i.fixed)} { flex-shrink: 0; }
${a(i.recipeRow)} { display: flex; align-items: center; gap: 0.25rem; }
${a(i.tools)} { margin-top: 0.5rem; display: flex; flex-wrap: wrap; gap: 0.25rem; }
${a(i.warning)} { margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem; }
${a(i.note)} { font-size: ${e.textXs}; line-height: 1.375; color: ${e.textMuted}; overflow-wrap: anywhere; }
${a(i.hint)} { margin-top: 0.5rem; }
${a(i.hintClose)} { margin-top: 0.25rem; }
${a(i.code)} { font-family: ${e.fontCode}; }
${a(i.dest)} { color: ${e.textSecondary}; overflow-wrap: anywhere; }
${a(i.empty)} { font-size: ${e.textXs}; color: ${e.textMuted}; }
${a(i.nameInput)} { flex: 1; min-width: 0; }
${a(i.footer)} { padding: 0.75rem; }
${a(i.summary)} { font-size: ${e.textSm}; color: ${e.textSecondary}; }
${a(i.actions)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${a(i.nameForm)} { margin-top: 0.5rem; display: flex; gap: 0.25rem; }
${a(i.status)} { font-size: ${e.textSm}; color: ${e.textSecondary}; overflow-wrap: anywhere; }
${a(i.statusShown)} { margin-top: 0.75rem; }
${a(i.failures)} { margin-top: 0.25rem; font-size: ${e.textSm}; color: ${e.textSecondary}; }
${a(i.failure)} { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;
}
//#endregion
//#region src/FailureList.tsx
var s = 10;
function c({ failures: t }) {
	if (t.length === 0) return null;
	let n = t.length - s;
	return /* @__PURE__ */ e.createElement("ul", { className: i.failures }, t.slice(0, s).map(({ filename: t, reason: n }, r) => /* @__PURE__ */ e.createElement("li", {
		key: `${t}-${r}`,
		className: i.failure,
		title: `${t}: ${n}`
	}, t, ": ", n)), n > 0 && /* @__PURE__ */ e.createElement("li", null, "and ", n, " more."));
}
//#endregion
//#region src/naming.ts
var l = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
	"image/tiff": "tif"
}, u = [
	"filename",
	"ext",
	"year",
	"month",
	"day",
	"rating",
	"camera",
	"lens"
], d = /{(\w+)}/g, f = /[\\/:*?"<>|\u0000-\u001f]+/g;
function p(e) {
	let t = e.replace(f, "-").replace(/[. ]+$/, "");
	return t === "" ? "untitled" : t;
}
function m(e) {
	let t = e.filename.lastIndexOf("."), n = t > 0 ? e.filename.slice(0, t) : e.filename;
	return e.copyName ? `${n}_${e.copyName}` : n;
}
function h(e, t, n) {
	let r = l[n];
	if (e === "") return `${p(m(t))}.${r}`;
	let [i = "", a = "", o = ""] = (t.exif.dateTimeOriginal ?? "").replace(/:/g, "-").slice(0, 10).split("-"), s = {
		filename: m(t),
		ext: r,
		year: i,
		month: a,
		day: o,
		rating: String(t.rating),
		camera: t.exif.cameraModel ?? "",
		lens: t.exif.lens ?? ""
	}, c = e.replace(d, (e, t) => s[t] ?? e), u = `.${r}`;
	return `${p(c.endsWith(u) ? c.slice(0, -u.length) : c)}${u}`;
}
function g(e) {
	let t = new Set(u), n = [...e.matchAll(d)].map((e) => e[0]).filter((e) => !t.has(e.slice(1, -1)));
	return [...new Set(n)];
}
function _(e, t) {
	let n = (e) => e === "" ? "{filename}" : e;
	return n(e.filenameTemplate) === n(t.filenameTemplate) && l[e.format] === l[t.format];
}
function v(e) {
	return e.split(/[/\\]/).map((e) => e.trim()).filter((e) => e !== "");
}
function y(e) {
	return v(e).map((e) => e.normalize("NFC").toLocaleLowerCase()).join("/");
}
function b(e) {
	let t = v(e);
	return t.some((e) => e === "." || e === "..") ? "A subfolder can't be \".\" or \"..\"." : t.some((e) => /[:*?"<>|\u0000-\u001f]/.test(e)) ? "A subfolder name can't contain : * ? \" < > |." : t.some((e) => e.endsWith(".")) ? "A subfolder name can't end with a dot." : null;
}
//#endregion
//#region src/recipe.ts
var x = "recipes", S = [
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
], C = [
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
], w = {
	min: 1,
	max: 100,
	default: 90
}, T = {
	min: 0,
	max: 150,
	default: 0
}, E = {
	min: .3,
	max: 3,
	default: 1
};
function D() {
	return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}
function O(e, t, n) {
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
		sharpenAmount: T.default,
		sharpenRadius: E.default,
		processorSettings: {},
		folder: null,
		subfolder: "",
		filenameTemplate: ""
	};
}
var k = (e) => typeof e == "object" && !!e && !Array.isArray(e), A = (e, t, n) => Math.min(n, Math.max(t, e));
function j(e, t) {
	return typeof e == "number" && Number.isFinite(e) ? A(e, t.min, t.max) : t.default;
}
function M(e, t, n) {
	return t.find((t) => t === e) ?? n;
}
var N = (e, t) => M(e, [8, 16], t);
function P(e) {
	return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.round(e) : null;
}
function F(e) {
	if (!k(e)) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) k(r) && (t[n] = { ...r });
	return t;
}
function I(e) {
	return !k(e) || typeof e.name != "string" || e.name === "" ? null : {
		name: e.name,
		path: typeof e.path == "string" && e.path !== "" ? e.path : null,
		token: typeof e.token == "string" && e.token !== "" ? e.token : null
	};
}
function L(e, t, n) {
	return {
		id: t,
		name: n,
		ticked: e.ticked === !0,
		format: M(e.format, S.map((e) => e.value), "image/jpeg"),
		quality: Math.round(j(e.quality, w)),
		longEdge: P(e.longEdge),
		tiffBitDepth: N(e.tiffBitDepth, 16),
		pngBitDepth: N(e.pngBitDepth, 8),
		colorSpace: M(e.colorSpace, C.map((e) => e.value), "srgb"),
		sharpenAmount: j(e.sharpenAmount, T),
		sharpenRadius: j(e.sharpenRadius, E),
		processorSettings: F(e.processorSettings),
		folder: I(e.folder),
		subfolder: typeof e.subfolder == "string" ? e.subfolder : "",
		filenameTemplate: typeof e.filenameTemplate == "string" ? e.filenameTemplate : ""
	};
}
function R(e) {
	if (!Array.isArray(e)) return [];
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of e) {
		if (!k(r)) continue;
		let { id: e, name: i } = r;
		typeof e != "string" || e === "" || t.has(e) || typeof i == "string" && i.trim() !== "" && (t.add(e), n.push(L(r, e, i)));
	}
	return n;
}
var z = (e) => e.trim().toLocaleLowerCase();
function B(e, t, n) {
	let r = e.trim();
	return r === "" ? "Name the recipe." : t.some((e) => e.id !== n && z(e.name) === z(r)) ? `A recipe named "${r}" already exists.` : null;
}
function V(e, t) {
	let n = new Set(t.map((e) => z(e.name)));
	if (!n.has(z(e))) return e;
	let r = 2;
	for (; n.has(z(`${e} ${r}`));) r++;
	return `${e} ${r}`;
}
function H(e, t, n) {
	let r = e.findIndex((e) => e.id === t);
	if (r < 0) return e;
	let i = e[r], a = {
		...structuredClone(i),
		id: n,
		name: V(`${i.name} copy`, e)
	};
	return [
		...e.slice(0, r + 1),
		a,
		...e.slice(r + 1)
	];
}
function U(e, t, n) {
	let r = e.findIndex((e) => e.id === t), i = A(r + n, 0, e.length - 1);
	if (r < 0 || i === r) return e;
	let a = [...e], [o] = a.splice(r, 1);
	return a.splice(i, 0, o), a;
}
function W(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) n.folder?.token && t.add(n.folder.token);
	return t;
}
//#endregion
//#region src/folders.ts
async function G(e, t) {
	let n = [...W(e)], r = await Promise.all(n.map((e) => t(e).catch(() => ({ problem: "unopened" }))));
	return new Map(n.map((e, t) => [e, r[t]]));
}
function K(e, t) {
	if (!e.folder) return { kind: "none" };
	if (!e.folder.token) return { kind: "unknown" };
	let n = t.get(e.folder.token);
	return n ? "folder" in n ? {
		kind: "ready",
		folder: n.folder
	} : { kind: n.problem } : { kind: "checking" };
}
var q = (e) => e.kind === "ready" || e.kind === "checking" || e.kind === "unopened";
function J(e, t) {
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
async function Y(e, t) {
	let n = e;
	for (let e of v(t)) n = await n.getDirectoryHandle(e, { create: !0 });
	return n;
}
var te = (e) => e.replace(/[/\\]+/g, "/").replace(/\/$/, "").normalize("NFC").toLocaleLowerCase();
async function ne(e, t, n) {
	let r = n(e.folder), i = n(t.folder), a = (e, t) => [te(e), y(t)].filter((e) => e !== "").join("/");
	if (r !== null && i !== null) return a(r, e.subfolder) === a(i, t.subfolder);
	if (y(e.subfolder) !== y(t.subfolder)) return !1;
	if (e.folder === t.folder) return !0;
	try {
		return await e.folder.isSameEntry(t.folder);
	} catch {
		return !1;
	}
}
//#endregion
//#region src/ProcessorFieldRow.tsx
function X({ field: n, value: r, onChange: i }) {
	let { Slider: a } = t.components, { Toggle: o, TextInput: s, SegmentedControl: c, Field: l } = t.ui;
	if (n.type === "boolean") {
		let t = typeof r == "boolean" ? r : n.default;
		return /* @__PURE__ */ e.createElement(o, {
			label: n.label,
			checked: t,
			onChange: i
		});
	}
	if (n.type === "number") {
		let t = typeof r == "number" ? r : n.default;
		return /* @__PURE__ */ e.createElement(a, {
			label: n.label,
			value: t,
			min: n.min ?? 0,
			max: n.max ?? 100,
			step: n.step,
			defaultValue: n.default,
			onChange: (e) => i(e)
		});
	}
	if (n.type === "string") {
		let t = typeof r == "string" ? r : n.default;
		return /* @__PURE__ */ e.createElement(l, { label: n.label }, /* @__PURE__ */ e.createElement(s, {
			"aria-label": n.label,
			value: t,
			placeholder: n.placeholder,
			onChange: i
		}));
	}
	let u = typeof r == "string" ? r : n.default;
	return /* @__PURE__ */ e.createElement(l, { label: n.label }, /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		value: u,
		onChange: i,
		options: n.options
	}));
}
//#endregion
//#region src/RecipeEditor.tsx
var re = [{
	value: "8",
	label: "8-bit",
	title: "8-bit is smaller and universally compatible."
}, {
	value: "16",
	label: "16-bit",
	title: "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only."
}], ie = {
	filename: "IMG_0001.RAF",
	rating: 0,
	exif: {}
}, ae = (e) => e.charAt(0).toLocaleUpperCase() + e.slice(1);
function oe(e) {
	return e.length === 1 ? `${e[0]} isn't a variable, so it is written as it is.` : `${e.join(" and ")} aren't variables, so they are written as they are.`;
}
function se({ recipe: n, change: r, folder: a, chooseFolder: o, example: s }) {
	let { Panel: c, Slider: l, ResolutionControl: d } = t.components, { Select: f, Button: p, TextInput: m, SegmentedControl: _, Stack: v, Field: y } = t.ui, x = t.registry.use((e) => e.exportProcessors), D = t.registry.use((e) => e.filenameTemplates), O = e.useMemo(() => Object.values(x).sort((e, t) => e.order - t.order), [x]), k = e.useMemo(() => Object.values(D), [D]), { format: A, tiffBitDepth: j, pngBitDepth: M, colorSpace: N } = n, P = A === "image/jpeg" || A === "image/webp", F = A === "image/tiff", I = F || A === "image/png", L = F ? j : M, R = (e) => r(F ? { tiffBitDepth: e } : { pngBitDepth: e }), z = t.export.proPhotoAt8Bit({
		format: A,
		tiffBitDepth: j,
		pngBitDepth: M,
		colorSpace: N
	}), B = (e, t, i) => r({ processorSettings: {
		...n.processorSettings,
		[e]: {
			...n.processorSettings[e] ?? {},
			[t]: i
		}
	} }), V = b(n.subfolder), H = g(n.filenameTemplate), U = a.kind === "ready" || a.kind === "checking" ? n.folder : null, W = a.kind === "ready" ? t.project.pathOf(a.folder) : null, G = J(n, a);
	return /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(c, { title: "Format" }, /* @__PURE__ */ e.createElement(_, {
		value: A,
		onChange: (e) => r({ format: S.find((t) => t.value === e)?.value ?? A }),
		options: S
	}), z && /* @__PURE__ */ e.createElement("div", { className: i.warning }, /* @__PURE__ */ e.createElement("p", { className: `${i.grow} ${i.note}` }, "ProPhoto at 8 bits can band in smooth gradients."), /* @__PURE__ */ e.createElement(p, {
		size: "sm",
		onClick: () => r({
			format: "image/tiff",
			tiffBitDepth: 16
		})
	}, "Use 16-bit TIFF"))), I && /* @__PURE__ */ e.createElement(c, { title: "Bit Depth" }, /* @__PURE__ */ e.createElement(_, {
		value: String(L),
		onChange: (e) => R(e === "16" ? 16 : 8),
		options: re
	})), P && /* @__PURE__ */ e.createElement(c, { title: "Quality" }, /* @__PURE__ */ e.createElement(l, {
		label: "",
		ariaLabel: "Quality",
		value: n.quality,
		min: w.min,
		max: w.max,
		defaultValue: w.default,
		onChange: (e) => r({ quality: e })
	})), /* @__PURE__ */ e.createElement(c, { title: "Resolution" }, /* @__PURE__ */ e.createElement(d, {
		variant: "panel",
		value: n.longEdge,
		title: "Long edge. Output is capped at the largest decodable size.",
		onChange: (e) => r({ longEdge: e })
	})), /* @__PURE__ */ e.createElement(c, { title: "Colour Space" }, /* @__PURE__ */ e.createElement(f, {
		value: N,
		onChange: (e) => {
			let t = C.find((t) => t.value === e)?.value;
			t && r({ colorSpace: t });
		},
		ariaLabel: "Colour space",
		className: "w-full",
		options: C,
		title: "sRGB suits the web; Adobe RGB and ProPhoto keep a wider gamut for print."
	})), /* @__PURE__ */ e.createElement(c, {
		title: "Output Sharpening",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(v, { gap: 2 }, /* @__PURE__ */ e.createElement(l, {
		label: "Amount",
		value: n.sharpenAmount,
		min: T.min,
		max: T.max,
		step: 1,
		defaultValue: T.default,
		onChange: (e) => r({ sharpenAmount: e })
	}), /* @__PURE__ */ e.createElement(l, {
		label: "Radius",
		value: n.sharpenRadius,
		min: E.min,
		max: E.max,
		step: .1,
		defaultValue: E.default,
		onChange: (e) => r({ sharpenRadius: e })
	}))), /* @__PURE__ */ e.createElement(c, { title: "Destination" }, /* @__PURE__ */ e.createElement("p", { className: i.note }, U ? /* @__PURE__ */ e.createElement(e.Fragment, null, "Saving to ", /* @__PURE__ */ e.createElement("span", { className: i.dest }, U.name), ".", " ", /* @__PURE__ */ e.createElement(p, {
		variant: "ghost",
		size: "sm",
		onClick: o
	}, "Change...")) : /* @__PURE__ */ e.createElement(e.Fragment, null, a.kind === "none" ? "No folder chosen yet." : `${ae(G ?? "")}.`, " ", /* @__PURE__ */ e.createElement(p, {
		variant: "ghost",
		size: "sm",
		onClick: o
	}, "Choose..."))), /* @__PURE__ */ e.createElement("div", { className: i.hint }, /* @__PURE__ */ e.createElement(y, { label: "Subfolder" }, /* @__PURE__ */ e.createElement(m, {
		"aria-label": "Subfolder",
		value: n.subfolder,
		placeholder: "None",
		title: "Made inside the folder if it isn't there. Use / for a folder inside another.",
		onChange: (e) => r({ subfolder: e })
	}))), V && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, V), W && /* @__PURE__ */ e.createElement(p, {
		size: "sm",
		full: !0,
		onClick: () => void t.project.reveal(W)
	}, "Open Folder")), /* @__PURE__ */ e.createElement(c, {
		title: "Filename",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement(p, {
		full: !0,
		active: n.filenameTemplate === "",
		onClick: () => r({ filenameTemplate: "" })
	}, "Default"), k.map((t) => /* @__PURE__ */ e.createElement(p, {
		key: t.id,
		full: !0,
		active: n.filenameTemplate === t.template,
		title: t.template,
		onClick: () => r({ filenameTemplate: t.template })
	}, t.label)), /* @__PURE__ */ e.createElement(m, {
		value: n.filenameTemplate,
		placeholder: "{filename}",
		"aria-label": "Filename template",
		title: `Variables: ${u.map((e) => `{${e}}`).join(" ")}`,
		className: i.code,
		onChange: (e) => r({ filenameTemplate: e })
	})), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, "Example: ", /* @__PURE__ */ e.createElement("span", { className: `${i.dest} ${i.code}` }, h(n.filenameTemplate, s ?? ie, A))), H.length > 0 && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, oe(H))), O.map((t) => {
		let r = t.settings ?? [], a = n.processorSettings[t.id] ?? {}, o = (e) => e.key === "enabled" && e.type === "boolean", s = r.find(o), l = r.filter((e) => !o(e));
		return /* @__PURE__ */ e.createElement(c, {
			key: t.id,
			title: t.label,
			defaultOpen: !1
		}, /* @__PURE__ */ e.createElement(v, { gap: 2 }, s && /* @__PURE__ */ e.createElement(X, {
			field: s,
			value: a.enabled,
			onChange: (e) => B(t.id, "enabled", e)
		}), l.map((n) => /* @__PURE__ */ e.createElement(X, {
			key: n.key,
			field: n,
			value: a[n.key],
			onChange: (e) => B(t.id, n.key, e)
		}))), r.length === 0 && /* @__PURE__ */ e.createElement("p", { className: i.empty }, "No settings."));
	}));
}
//#endregion
//#region src/RecipeList.tsx
function ce({ recipes: n, selected: r, onSelect: a, update: o }) {
	let { Panel: s } = t.components, { Button: c, TextInput: l, Toggle: u } = t.ui, [d, f] = e.useState(null), [p, m] = e.useState(""), h = d?.mode === "rename" ? d.id : void 0, g = d && p.trim() !== "" ? B(p, n, h) : null, _ = (e, t) => {
		f(e), m(t);
	}, v = () => {
		if (!d || B(p, n, h)) return;
		let e = p.trim();
		if (d.mode === "new") {
			let n = t.stores.useSettings.getState(), r = O(D(), e, n);
			o((e) => [...e, r]), a(r.id);
		} else o((t) => t.map((t) => t.id === d.id ? {
			...t,
			name: e
		} : t));
		f(null);
	}, y = (e) => {
		let t = D();
		o((n) => H(n, e.id, t)), a(t);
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
	return /* @__PURE__ */ e.createElement(s, { title: "Recipes" }, n.length === 0 ? /* @__PURE__ */ e.createElement("p", { className: i.note }, "No recipes yet.") : /* @__PURE__ */ e.createElement("div", { className: i.stack }, n.map((t, s) => /* @__PURE__ */ e.createElement("div", {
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
		onClick: () => o((e) => U(e, t.id, -1)),
		disabled: s === 0,
		"aria-label": `Move ${t.name} up`,
		title: "Move up"
	}, "↑"), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => o((e) => U(e, t.id, 1)),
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
	}, "Save"), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => f(null),
		"aria-label": "Cancel naming",
		title: "Cancel"
	}, "×")), g && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, g)) : /* @__PURE__ */ e.createElement("div", { className: i.tools }, /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		onClick: () => _({ mode: "new" }, ""),
		title: "A recipe keeps a format, size, folder and file name. Tick several to export the selection with each of them in one pass."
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
function le(e, t, n = !1) {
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
async function Z(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = t(i);
		if (!e) continue;
		let a;
		for (let t of r) {
			if (!_(t.recipe, i)) continue;
			let r = {
				folder: e,
				subfolder: i.subfolder
			};
			if (await ne({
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
var ue = "the graphics driver reset";
function Q(e) {
	return typeof e == "object" && e && "message" in e && typeof e.message == "string" && e.message !== "" ? e.message : String(e);
}
async function de(e, t, n, r, i) {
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
			dir: await Y(t.folder, t.recipe.subfolder),
			at: e
		});
	} catch (n) {
		o[e] = s(t.recipe, `The subfolder ${t.recipe.subfolder.trim()} can't be made: ${Q(n)}`, !0);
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
			for (let { job: t, at: n } of c) o[n] = s(t.recipe, `Export failed: ${Q(e)}`, !1);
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
				needsFolder: c.stopped !== void 0 && c.stopped !== ue
			}, a.exported += c.exported, a.failed += d, a.degradedTo8Bit += c.degradedTo8Bit, a.reducedPrecision += c.reducedPrecision, a.withoutStages += c.withoutStages ?? 0, c.cancelled && (a.cancelled = !0);
		}
	}
	return a.outcomes = o.filter((e) => e !== void 0), a;
}
function fe(e, t) {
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
function pe() {
	let [n, r] = e.useState(() => R(t.settings.get(x, []))), i = e.useRef(n);
	return e.useEffect(() => t.settings.onChange((e, t) => {
		e === "recipes" && (i.current = R(t), r(i.current));
	}), []), [n, e.useCallback((e) => {
		let n = i.current, a = e(n);
		if (a === n) return;
		i.current = a, r(a), t.settings.set(x, a);
		let o = W(a);
		for (let e of W(n)) o.has(e) || t.project.forgetKeptDirectory(e);
	}, [])];
}
//#endregion
//#region src/RecipesPanel.tsx
var $ = (e, t, n = `${t}s`) => `${e} ${e === 1 ? t : n}`;
function me() {
	let { Button: n } = t.ui, { useSettings: r } = t.stores, a = t.catalog.useTargetPhotos(), o = r((e) => e.exportIncludeMetadata), s = r((e) => e.exportIncludeLocation), [l, u] = pe(), [d, f] = e.useState(null), p = l.find((e) => e.id === d) ?? l[0], [m, h] = e.useState(() => /* @__PURE__ */ new Map()), g = e.useRef(l);
	g.current = l;
	let _ = [...W(l)].sort().join("\n");
	e.useEffect(() => {
		let e = !0;
		return G(g.current, t.project.openKeptDirectory).then((t) => {
			e && h(t);
		}), () => {
			e = !1;
		};
	}, [_]);
	let v = (e) => K(e, m), [y, x] = e.useState(!1), S = e.useRef(null), [C, w] = e.useState(!1), [T, E] = e.useState(null), [D, O] = e.useState(null), [k, A] = e.useState(null), j = e.useMemo(() => l.filter((e) => e.ticked), [l]), M = j.filter((e) => q(v(e))), N = j.flatMap((e) => {
		let t = v(e), n = J(e, t);
		return n === null ? [] : [{
			recipe: e,
			reason: n,
			retried: q(t)
		}];
	}), P = j.filter((e) => b(e.subfolder) !== null), [F, I] = e.useState([]);
	e.useEffect(() => {
		let e = !0;
		return Z(j, (e) => {
			let t = K(e, m);
			return t.kind === "ready" ? t.folder : void 0;
		}, t.project.pathOf).then((t) => {
			e && I(t);
		}), () => {
			e = !1;
		};
	}, [j, m]);
	let L = (e, t) => u((n) => n.map((n) => n.id === e ? {
		...n,
		...t
	} : n)), R = async (e) => {
		let n = await t.project.pickKeptDirectory(ee(e.id), e.folder?.token ?? null);
		n && (h((e) => new Map(e).set(n.token, { folder: n.folder })), L(e.id, { folder: {
			name: n.folder.name,
			path: t.project.pathOf(n.folder),
			token: n.token
		} }));
	}, z = a.length * M.length, B = !y && a.length > 0 && M.length > 0 && P.length === 0, V = async () => {
		if (!B || S.current) return;
		let e = new AbortController();
		S.current = e, x(!0), w(!1), O(null), A(null);
		try {
			let n = await G(j, t.project.openKeptDirectory);
			h((e) => new Map([...e, ...n]));
			let r = new Map((await Z(j, (e) => {
				let t = K(e, n);
				return t.kind === "ready" ? t.folder : void 0;
			}, t.project.pathOf)).map((e) => [e.recipe.id, e])), i = {
				includeMetadata: o,
				includeLocation: s
			}, c = j.map((e) => {
				let t = r.get(e.id);
				return t ? {
					recipe: e,
					folder: t.folder,
					settings: le(e, i, t.numbered)
				} : {
					recipe: e,
					reason: J(e, K(e, n)) ?? "no folder chosen yet"
				};
			}), l = await de({
				exportPhotos: t.export.exportPhotos,
				pathOf: t.project.pathOf,
				describeResult: t.export.describeResult
			}, a, c, E, e.signal);
			O(l), A(fe(l, t.export.describeResult));
		} catch (e) {
			A(`Export failed: ${e instanceof Error ? e.message : String(e)}`);
		} finally {
			S.current = null, x(!1), w(!1), E(null);
		}
	}, H = () => {
		S.current?.abort(), w(!0);
	}, U = a.length === 0 ? "Select one or more photos in the Library to export." : j.length === 0 ? "Tick one or more recipes to export with." : `${$(a.length, "photo")} with ${$(M.length, "recipe")}: ${$(z, "file")}.`, Y = (t) => /* @__PURE__ */ e.createElement(n, {
		variant: "ghost",
		size: "sm",
		onClick: () => void R(t),
		"aria-label": `Choose the folder for ${t.name}`
	}, "Choose...");
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, /* @__PURE__ */ e.createElement(ce, {
		recipes: l,
		selected: p,
		onSelect: f,
		update: u
	}), p && /* @__PURE__ */ e.createElement(se, {
		key: p.id,
		recipe: p,
		change: (e) => L(p.id, e),
		folder: v(p),
		chooseFolder: () => void R(p),
		example: a[0]
	}), /* @__PURE__ */ e.createElement("div", { className: i.footer }, /* @__PURE__ */ e.createElement("p", { className: i.summary }, U), a.length > 0 && N.map(({ recipe: t, reason: n, retried: r }) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, `${t.name}: ${n}${r ? "; Export tries it again." : ", so it won't export."}`, " ", Y(t))), P.map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, t.name, ": ", b(t.subfolder))), F.filter((e) => e.clashesWith).map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.recipe.id,
		className: `${i.note} ${i.hintClose}`
	}, `${t.recipe.name} writes the same names into the same folder as ${t.clashesWith?.name}, so its files get a number.`)), /* @__PURE__ */ e.createElement("div", { className: i.actions }, /* @__PURE__ */ e.createElement(n, {
		variant: "primary",
		full: !0,
		onClick: () => void V(),
		disabled: !B
	}, y && T ? `Exporting ${T.done}/${T.total}...` : z > 0 ? `Export ${z}` : "Export"), y && /* @__PURE__ */ e.createElement(n, {
		size: "sm",
		onClick: H,
		disabled: C
	}, "Cancel")), y && T && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, `Exporting with ${T.recipe} (${T.index} of ${T.count}).`), /* @__PURE__ */ e.createElement("p", {
		role: "status",
		"aria-live": "polite",
		className: k ? `${i.status} ${i.statusShown}` : i.status
	}, k), D && D.outcomes.length > 0 && /* @__PURE__ */ e.createElement("ul", { className: i.failures }, D.outcomes.map(({ recipeId: r, name: a, line: o, revealPath: s, needsFolder: c }) => {
		let u = l.find((e) => e.id === r);
		return /* @__PURE__ */ e.createElement("li", {
			key: r,
			className: i.recipeRow
		}, /* @__PURE__ */ e.createElement("span", { className: i.grow }, o), s && /* @__PURE__ */ e.createElement("span", { className: i.fixed }, /* @__PURE__ */ e.createElement(n, {
			variant: "ghost",
			size: "sm",
			onClick: () => void t.project.reveal(s),
			"aria-label": `Open the ${a} folder`
		}, "Open Folder")), c && u && /* @__PURE__ */ e.createElement("span", { className: i.fixed }, Y(u)));
	})), D && /* @__PURE__ */ e.createElement(c, { failures: D.failures })));
}
//#endregion
//#region src/index.tsx
var he = "export-recipes.panel", ge = "export-recipes.styles", _e = {
	module: "library",
	direction: "right",
	order: 2,
	width: 280
};
function ve(e) {
	n(e), e.registerStylesheet({
		id: ge,
		css: o(e.ui.tokens)
	}), e.registerPanel({
		id: he,
		title: "Export Recipes",
		component: me,
		defaultDock: _e
	});
}
//#endregion
export { he as PANEL_ID, ge as STYLESHEET_ID, ve as activate };

//# sourceMappingURL=index.js.map