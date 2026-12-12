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
function c({ failures: n }) {
	let r = t.i18n.useT();
	if (n.length === 0) return null;
	let a = n.length - s;
	return /* @__PURE__ */ e.createElement("ul", { className: i.failures }, n.slice(0, s).map(({ filename: t, reason: n }, a) => /* @__PURE__ */ e.createElement("li", {
		key: `${t}-${a}`,
		className: i.failure,
		title: r("{filename}: {reason}", {
			filename: t,
			reason: n
		})
	}, r("{filename}: {reason}", {
		filename: t,
		reason: n
	}))), a > 0 && /* @__PURE__ */ e.createElement("li", null, r("and {count} more.", { count: a })));
}
//#endregion
//#region src/text.ts
var l = (e, t) => e.replace(/\{(\w+)\}/g, (e, n) => t?.[n] === void 0 ? e : String(t[n])), u = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
	"image/tiff": "tif"
}, d = [
	"filename",
	"ext",
	"year",
	"month",
	"day",
	"rating",
	"camera",
	"lens"
], f = /{(\w+)}/g, p = /[\\/:*?"<>|\u0000-\u001f]+/g;
function m(e) {
	let t = e.replace(p, "-").replace(/[. ]+$/, "");
	return t === "" ? "untitled" : t;
}
function h(e) {
	let t = e.filename.lastIndexOf("."), n = t > 0 ? e.filename.slice(0, t) : e.filename;
	return e.copyName ? `${n}_${e.copyName}` : n;
}
function g(e, t, n) {
	let r = u[n];
	if (e === "") return `${m(h(t))}.${r}`;
	let [i = "", a = "", o = ""] = (t.exif.dateTimeOriginal ?? "").replace(/:/g, "-").slice(0, 10).split("-"), s = {
		filename: h(t),
		ext: r,
		year: i,
		month: a,
		day: o,
		rating: String(t.rating),
		camera: t.exif.cameraModel ?? "",
		lens: t.exif.lens ?? ""
	}, c = e.replace(f, (e, t) => s[t] ?? e), l = `.${r}`;
	return `${m(c.endsWith(l) ? c.slice(0, -l.length) : c)}${l}`;
}
function _(e) {
	let t = new Set(d), n = [...e.matchAll(f)].map((e) => e[0]).filter((e) => !t.has(e.slice(1, -1)));
	return [...new Set(n)];
}
function v(e, t) {
	let n = (e) => e === "" ? "{filename}" : e;
	return n(e.filenameTemplate) === n(t.filenameTemplate) && u[e.format] === u[t.format];
}
function y(e) {
	return e.split(/[/\\]/).map((e) => e.trim()).filter((e) => e !== "");
}
function b(e) {
	return y(e).map((e) => e.normalize("NFC").toLocaleLowerCase()).join("/");
}
function x(e, t = l) {
	let n = y(e);
	return n.some((e) => e === "." || e === "..") ? t("A subfolder can't be \".\" or \"..\".") : n.some((e) => /[:*?"<>|\u0000-\u001f]/.test(e)) ? t("A subfolder name can't contain : * ? \" < > |.") : n.some((e) => e.endsWith(".")) ? t("A subfolder name can't end with a dot.") : null;
}
//#endregion
//#region src/recipe.ts
var S = "recipes", C = [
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
], w = [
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
], T = {
	min: 1,
	max: 100,
	default: 90
}, E = {
	min: 0,
	max: 150,
	default: 0
}, D = {
	min: .3,
	max: 3,
	default: 1
};
function O() {
	return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}
function k(e, t, n) {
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
		sharpenAmount: E.default,
		sharpenRadius: D.default,
		processorSettings: {},
		folder: null,
		subfolder: "",
		filenameTemplate: ""
	};
}
var A = (e) => typeof e == "object" && !!e && !Array.isArray(e), j = (e, t, n) => Math.min(n, Math.max(t, e));
function M(e, t) {
	return typeof e == "number" && Number.isFinite(e) ? j(e, t.min, t.max) : t.default;
}
function N(e, t, n) {
	return t.find((t) => t === e) ?? n;
}
var P = (e, t) => N(e, [8, 16], t);
function F(e) {
	return typeof e == "number" && Number.isFinite(e) && e >= 1 ? Math.round(e) : null;
}
function I(e) {
	if (!A(e)) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) A(r) && (t[n] = { ...r });
	return t;
}
function L(e) {
	return !A(e) || typeof e.name != "string" || e.name === "" ? null : {
		name: e.name,
		path: typeof e.path == "string" && e.path !== "" ? e.path : null,
		token: typeof e.token == "string" && e.token !== "" ? e.token : null
	};
}
function R(e, t, n) {
	return {
		id: t,
		name: n,
		ticked: e.ticked === !0,
		format: N(e.format, C.map((e) => e.value), "image/jpeg"),
		quality: Math.round(M(e.quality, T)),
		longEdge: F(e.longEdge),
		tiffBitDepth: P(e.tiffBitDepth, 16),
		pngBitDepth: P(e.pngBitDepth, 8),
		colorSpace: N(e.colorSpace, w.map((e) => e.value), "srgb"),
		sharpenAmount: M(e.sharpenAmount, E),
		sharpenRadius: M(e.sharpenRadius, D),
		processorSettings: I(e.processorSettings),
		folder: L(e.folder),
		subfolder: typeof e.subfolder == "string" ? e.subfolder : "",
		filenameTemplate: typeof e.filenameTemplate == "string" ? e.filenameTemplate : ""
	};
}
function z(e) {
	if (!Array.isArray(e)) return [];
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of e) {
		if (!A(r)) continue;
		let { id: e, name: i } = r;
		typeof e != "string" || e === "" || t.has(e) || typeof i == "string" && i.trim() !== "" && (t.add(e), n.push(R(r, e, i)));
	}
	return n;
}
var B = (e) => e.trim().toLocaleLowerCase();
function V(e, t, n, r = l) {
	let i = e.trim();
	return i === "" ? r("Name the recipe.") : t.some((e) => e.id !== n && B(e.name) === B(i)) ? r("A recipe named \"{name}\" already exists.", { name: i }) : null;
}
function H(e, t) {
	let n = new Set(t.map((e) => B(e.name)));
	if (!n.has(B(e))) return e;
	let r = 2;
	for (; n.has(B(`${e} ${r}`));) r++;
	return `${e} ${r}`;
}
function U(e, t, n, r = l) {
	let i = e.findIndex((e) => e.id === t);
	if (i < 0) return e;
	let a = e[i], o = {
		...structuredClone(a),
		id: n,
		name: H(r("{name} copy", { name: a.name }), e)
	};
	return [
		...e.slice(0, i + 1),
		o,
		...e.slice(i + 1)
	];
}
function W(e, t, n) {
	let r = e.findIndex((e) => e.id === t), i = j(r + n, 0, e.length - 1);
	if (r < 0 || i === r) return e;
	let a = [...e], [o] = a.splice(r, 1);
	return a.splice(i, 0, o), a;
}
function G(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) n.folder?.token && t.add(n.folder.token);
	return t;
}
//#endregion
//#region src/folders.ts
async function K(e, t) {
	let n = [...G(e)], r = await Promise.all(n.map((e) => t(e).catch(() => ({ problem: "unopened" }))));
	return new Map(n.map((e, t) => [e, r[t]]));
}
function q(e, t) {
	if (!e.folder) return { kind: "none" };
	if (!e.folder.token) return { kind: "unknown" };
	let n = t.get(e.folder.token);
	return n ? "folder" in n ? {
		kind: "ready",
		folder: n.folder
	} : { kind: n.problem } : { kind: "checking" };
}
var J = (e) => e.kind === "ready" || e.kind === "checking" || e.kind === "unopened";
function Y(e, t, n = l) {
	let r = e.folder?.path ?? e.folder?.name ?? "";
	switch (t.kind) {
		case "none": return n("no folder chosen yet");
		case "gone": return n("the folder {folder} isn't there any more, or its drive isn't connected", { folder: r });
		case "unwritable": return n("the folder {folder} can't be written to", { folder: r });
		case "unknown": return n("its folder {folder} needs choosing again", { folder: r });
		case "unopened": return n("its folder {folder} couldn't be opened just now", { folder: r });
		default: return null;
	}
}
function X(e) {
	return `recipe-${e}`.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
}
async function Z(e, t) {
	let n = e;
	for (let e of y(t)) n = await n.getDirectoryHandle(e, { create: !0 });
	return n;
}
var Q = (e) => e.replace(/[/\\]+/g, "/").replace(/\/$/, "").normalize("NFC").toLocaleLowerCase();
async function ee(e, t, n) {
	let r = n(e.folder), i = n(t.folder), a = (e, t) => [Q(e), b(t)].filter((e) => e !== "").join("/");
	if (r !== null && i !== null) return a(r, e.subfolder) === a(i, t.subfolder);
	if (b(e.subfolder) !== b(t.subfolder)) return !1;
	if (e.folder === t.folder) return !0;
	try {
		return await e.folder.isSameEntry(t.folder);
	} catch {
		return !1;
	}
}
//#endregion
//#region src/ProcessorFieldRow.tsx
function $({ field: n, value: r, onChange: i }) {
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
var te = [{
	value: "8",
	label: "8-bit",
	title: "8-bit is smaller and universally compatible."
}, {
	value: "16",
	label: "16-bit",
	title: "16-bit keeps the full editing precision for further work. Output sharpening is applied at 8-bit only."
}], ne = {
	filename: "IMG_0001.RAF",
	rating: 0,
	exif: {}
}, re = (e) => e.charAt(0).toLocaleUpperCase() + e.slice(1);
function ie(e, t, n) {
	return t("{words} aren't variables, so they are written as they are.", {
		count: e.length,
		words: new Intl.ListFormat(n, { type: "conjunction" }).format(e)
	});
}
var ae = (e) => {
	let [t, n = ""] = e.split(/\{\w+\}/);
	return [t, n];
};
function oe({ recipe: n, change: r, folder: a, chooseFolder: o, example: s }) {
	let { Panel: c, Slider: l, ResolutionControl: u } = t.components, { Select: f, Button: p, TextInput: m, SegmentedControl: h, Stack: v, Field: y } = t.ui, b = t.i18n.useT(), S = t.i18n.useLanguage(), O = t.registry.use((e) => e.exportProcessors), k = t.registry.use((e) => e.filenameTemplates), A = e.useMemo(() => Object.values(O).sort((e, t) => e.order - t.order), [O]), j = e.useMemo(() => Object.values(k), [k]), { format: M, tiffBitDepth: N, pngBitDepth: P, colorSpace: F } = n, I = M === "image/jpeg" || M === "image/webp", L = M === "image/tiff", R = L || M === "image/png", z = L ? N : P, B = (e) => r(L ? { tiffBitDepth: e } : { pngBitDepth: e }), V = t.export.proPhotoAt8Bit({
		format: M,
		tiffBitDepth: N,
		pngBitDepth: P,
		colorSpace: F
	}), H = (e, t, i) => r({ processorSettings: {
		...n.processorSettings,
		[e]: {
			...n.processorSettings[e] ?? {},
			[t]: i
		}
	} }), U = x(n.subfolder, b), W = _(n.filenameTemplate), G = a.kind === "ready" || a.kind === "checking" ? n.folder : null, K = a.kind === "ready" ? t.project.pathOf(a.folder) : null, q = Y(n, a, b), [J, X] = ae(b("Saving to {folder}.")), [Z, Q] = ae(b("Example: {filename}"));
	return /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement(c, {
		id: "Format",
		title: b("Format")
	}, /* @__PURE__ */ e.createElement(h, {
		value: M,
		onChange: (e) => r({ format: C.find((t) => t.value === e)?.value ?? M }),
		options: C
	}), V && /* @__PURE__ */ e.createElement("div", { className: i.warning }, /* @__PURE__ */ e.createElement("p", { className: `${i.grow} ${i.note}` }, b("ProPhoto at 8 bits can band in smooth gradients.")), /* @__PURE__ */ e.createElement(p, {
		size: "sm",
		onClick: () => r({
			format: "image/tiff",
			tiffBitDepth: 16
		})
	}, b("Use 16-bit TIFF")))), R && /* @__PURE__ */ e.createElement(c, {
		id: "Bit Depth",
		title: b("Bit Depth")
	}, /* @__PURE__ */ e.createElement(h, {
		value: String(z),
		onChange: (e) => B(e === "16" ? 16 : 8),
		options: te.map((e) => ({
			...e,
			label: b(e.label),
			title: b(e.title)
		}))
	})), I && /* @__PURE__ */ e.createElement(c, {
		id: "Quality",
		title: b("Quality")
	}, /* @__PURE__ */ e.createElement(l, {
		label: "",
		ariaLabel: b("Quality"),
		value: n.quality,
		min: T.min,
		max: T.max,
		defaultValue: T.default,
		onChange: (e) => r({ quality: e })
	})), /* @__PURE__ */ e.createElement(c, {
		id: "Resolution",
		title: b("Resolution")
	}, /* @__PURE__ */ e.createElement(u, {
		variant: "panel",
		value: n.longEdge,
		title: b("Long edge. Output is capped at the largest decodable size."),
		onChange: (e) => r({ longEdge: e })
	})), /* @__PURE__ */ e.createElement(c, {
		id: "Colour Space",
		title: b("Colour Space")
	}, /* @__PURE__ */ e.createElement(f, {
		value: F,
		onChange: (e) => {
			let t = w.find((t) => t.value === e)?.value;
			t && r({ colorSpace: t });
		},
		ariaLabel: b("Colour space"),
		className: "w-full",
		options: w,
		title: b("sRGB suits the web; Adobe RGB and ProPhoto keep a wider gamut for print.")
	})), /* @__PURE__ */ e.createElement(c, {
		id: "Output Sharpening",
		title: b("Output Sharpening"),
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(v, { gap: 2 }, /* @__PURE__ */ e.createElement(l, {
		label: b("Amount"),
		value: n.sharpenAmount,
		min: E.min,
		max: E.max,
		step: 1,
		defaultValue: E.default,
		onChange: (e) => r({ sharpenAmount: e })
	}), /* @__PURE__ */ e.createElement(l, {
		label: b("Radius"),
		value: n.sharpenRadius,
		min: D.min,
		max: D.max,
		step: .1,
		defaultValue: D.default,
		onChange: (e) => r({ sharpenRadius: e })
	}))), /* @__PURE__ */ e.createElement(c, {
		id: "Destination",
		title: b("Destination")
	}, /* @__PURE__ */ e.createElement("p", { className: i.note }, G ? /* @__PURE__ */ e.createElement(e.Fragment, null, J, /* @__PURE__ */ e.createElement("span", { className: i.dest }, G.name), X, " ", /* @__PURE__ */ e.createElement(p, {
		variant: "ghost",
		size: "sm",
		onClick: o
	}, b("Change..."))) : /* @__PURE__ */ e.createElement(e.Fragment, null, a.kind === "none" ? b("No folder chosen yet.") : b("{reason}.", { reason: re(q ?? "") }), " ", /* @__PURE__ */ e.createElement(p, {
		variant: "ghost",
		size: "sm",
		onClick: o
	}, b("Choose...")))), /* @__PURE__ */ e.createElement("div", { className: i.hint }, /* @__PURE__ */ e.createElement(y, { label: b("Subfolder") }, /* @__PURE__ */ e.createElement(m, {
		"aria-label": b("Subfolder"),
		value: n.subfolder,
		placeholder: b("None"),
		title: b("Made inside the folder if it isn't there. Use / for a folder inside another."),
		onChange: (e) => r({ subfolder: e })
	}))), U && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, U), K && /* @__PURE__ */ e.createElement(p, {
		size: "sm",
		full: !0,
		onClick: () => void t.project.reveal(K)
	}, b("Open Folder"))), /* @__PURE__ */ e.createElement(c, {
		id: "Filename",
		title: b("Filename"),
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement("div", { className: i.stack }, /* @__PURE__ */ e.createElement(p, {
		full: !0,
		active: n.filenameTemplate === "",
		onClick: () => r({ filenameTemplate: "" })
	}, b("Default")), j.map((t) => /* @__PURE__ */ e.createElement(p, {
		key: t.id,
		full: !0,
		active: n.filenameTemplate === t.template,
		title: t.template,
		onClick: () => r({ filenameTemplate: t.template })
	}, t.label)), /* @__PURE__ */ e.createElement(m, {
		value: n.filenameTemplate,
		placeholder: "{filename}",
		"aria-label": b("Filename template"),
		title: b("Variables: {list}", { list: d.map((e) => `{${e}}`).join(" ") }),
		className: i.code,
		onChange: (e) => r({ filenameTemplate: e })
	})), /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, Z, /* @__PURE__ */ e.createElement("span", { className: `${i.dest} ${i.code}` }, g(n.filenameTemplate, s ?? ne, M)), Q), W.length > 0 && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, ie(W, b, S))), A.map((t) => {
		let r = t.settings ?? [], a = n.processorSettings[t.id] ?? {}, o = (e) => e.key === "enabled" && e.type === "boolean", s = r.find(o), l = r.filter((e) => !o(e));
		return /* @__PURE__ */ e.createElement(c, {
			key: t.id,
			id: t.id,
			title: t.label,
			defaultOpen: !1
		}, /* @__PURE__ */ e.createElement(v, { gap: 2 }, s && /* @__PURE__ */ e.createElement($, {
			field: s,
			value: a.enabled,
			onChange: (e) => H(t.id, "enabled", e)
		}), l.map((n) => /* @__PURE__ */ e.createElement($, {
			key: n.key,
			field: n,
			value: a[n.key],
			onChange: (e) => H(t.id, n.key, e)
		}))), r.length === 0 && /* @__PURE__ */ e.createElement("p", { className: i.empty }, b("No settings.")));
	}));
}
//#endregion
//#region src/RecipeList.tsx
function se({ recipes: n, selected: r, onSelect: a, update: o }) {
	let { Panel: s } = t.components, { Button: c, TextInput: l, Toggle: u } = t.ui, d = t.i18n.useT(), [f, p] = e.useState(null), [m, h] = e.useState(""), g = f?.mode === "rename" ? f.id : void 0, _ = f && m.trim() !== "" ? V(m, n, g, d) : null, v = (e, t) => {
		p(e), h(t);
	}, y = () => {
		if (!f || V(m, n, g)) return;
		let e = m.trim();
		if (f.mode === "new") {
			let n = t.stores.useSettings.getState(), r = k(O(), e, n);
			o((e) => [...e, r]), a(r.id);
		} else o((t) => t.map((t) => t.id === f.id ? {
			...t,
			name: e
		} : t));
		p(null);
	}, b = (e) => {
		let t = O();
		o((n) => U(n, e.id, t, d)), a(t);
	}, x = async (e) => {
		await t.ui.confirmDialog({
			title: d("Delete recipe"),
			message: d("Delete the recipe \"{name}\"? Files it exported stay where they are.", { name: e.name }),
			confirmLabel: d("Delete"),
			variant: "danger"
		}) && o((t) => t.filter((t) => t.id !== e.id));
	}, S = (e, t) => o((n) => n.map((n) => n.id === e.id ? {
		...n,
		ticked: t
	} : n));
	return /* @__PURE__ */ e.createElement(s, {
		id: "Recipes",
		title: d("Recipes")
	}, n.length === 0 ? /* @__PURE__ */ e.createElement("p", { className: i.note }, d("No recipes yet.")) : /* @__PURE__ */ e.createElement("div", { className: i.stack }, n.map((t, s) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		className: i.recipeRow
	}, /* @__PURE__ */ e.createElement(u, {
		checked: t.ticked,
		onChange: (e) => S(t, e),
		ariaLabel: d("Export with {recipe}", { recipe: t.name })
	}), /* @__PURE__ */ e.createElement("div", { className: i.nameChip }, /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		full: !0,
		active: r?.id === t.id,
		onClick: () => a(t.id)
	}, t.name)), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => o((e) => W(e, t.id, -1)),
		disabled: s === 0,
		"aria-label": d("Move {recipe} up", { recipe: t.name }),
		title: d("Move up")
	}, "↑"), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => o((e) => W(e, t.id, 1)),
		disabled: s === n.length - 1,
		"aria-label": d("Move {recipe} down", { recipe: t.name }),
		title: d("Move down")
	}, "↓"), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => void x(t),
		"aria-label": d("Delete {recipe}", { recipe: t.name }),
		title: d("Delete recipe")
	}, "×")))), f ? /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement("form", {
		className: i.nameForm,
		onSubmit: (e) => {
			e.preventDefault(), y();
		}
	}, /* @__PURE__ */ e.createElement("div", { className: i.nameInput }, /* @__PURE__ */ e.createElement(l, {
		value: m,
		onChange: h,
		placeholder: d("Recipe name"),
		"aria-label": d("Recipe name"),
		autoFocus: !0,
		onKeyDown: (e) => {
			e.key === "Escape" && p(null);
		}
	})), /* @__PURE__ */ e.createElement(c, {
		type: "submit",
		size: "sm",
		disabled: m.trim() === "" || _ !== null
	}, d("Save")), /* @__PURE__ */ e.createElement(c, {
		variant: "ghost",
		size: "sm",
		onClick: () => p(null),
		"aria-label": d("Cancel naming"),
		title: d("Cancel")
	}, "×")), _ && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hintClose}` }, _)) : /* @__PURE__ */ e.createElement("div", { className: i.tools }, /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		onClick: () => v({ mode: "new" }, ""),
		title: d("A recipe keeps a format, size, folder and file name. Tick several to export the selection with each of them in one pass.")
	}, d("New...")), /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		onClick: () => r && b(r),
		disabled: !r
	}, d("Duplicate")), /* @__PURE__ */ e.createElement(c, {
		size: "sm",
		onClick: () => r && v({
			mode: "rename",
			id: r.id
		}, r.name),
		disabled: !r
	}, d("Rename..."))));
}
//#endregion
//#region src/run.ts
function ce(e, t, n = !1) {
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
async function le(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = t(i);
		if (!e) continue;
		let a;
		for (let t of r) {
			if (!v(t.recipe, i)) continue;
			let r = {
				folder: e,
				subfolder: i.subfolder
			};
			if (await ee({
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
function de(e) {
	return typeof e == "object" && e && "message" in e && typeof e.message == "string" && e.message !== "" ? e.message : String(e);
}
async function fe(e, t, n, r, i) {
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
	let o = n.map(() => void 0), s = e.t ?? l, c = (e, n, r) => (a.failed += t.length, {
		recipeId: e.id,
		name: e.name,
		line: s("{recipe}: {text}", {
			recipe: e.name,
			text: n
		}),
		exported: 0,
		notExported: t.length,
		revealPath: null,
		needsFolder: r
	}), u = [];
	for (let [e, t] of n.entries()) if ("reason" in t) o[e] = c(t.recipe, s("Not exported: {reason}.", { reason: t.reason }), !0);
	else try {
		u.push({
			job: t,
			dir: await Z(t.folder, t.recipe.subfolder),
			at: e
		});
	} catch (n) {
		o[e] = c(t.recipe, s("The subfolder {subfolder} can't be made: {message}", {
			subfolder: t.recipe.subfolder.trim(),
			message: de(n)
		}), !0);
	}
	if (u.length > 0) {
		let n = t.length * u.length, l = (e, t) => r({
			done: e,
			total: n,
			recipe: u[t].job.recipe.name,
			index: t + 1,
			count: u.length
		});
		l(0, 0);
		let d = null;
		try {
			d = await e.exportPhotos(t, u.map(({ job: e, dir: t }) => ({
				settings: e.settings,
				destDir: t
			})), (e) => l(e.done, e.job ?? 0), { signal: i });
		} catch (e) {
			for (let { job: t, at: n } of u) o[n] = c(t.recipe, s("Export failed: {message}", { message: de(e) }), !1);
		}
		for (let [n, { job: r, dir: i, at: c }] of u.entries()) {
			let l = d?.[n];
			if (!l) continue;
			let u = new Map((l.failures ?? []).map((e) => [e.filename, e.reason]));
			for (let e of l.failed) a.failures.push({
				filename: `${r.recipe.name}: ${e}`,
				reason: u.get(e) ?? s("render failed")
			});
			let f = l.cancelled ? l.failed.length : t.length - l.exported;
			o[c] = {
				recipeId: r.recipe.id,
				name: r.recipe.name,
				line: s("{recipe}: {text}", {
					recipe: r.recipe.name,
					text: e.describeResult(l)
				}),
				exported: l.exported,
				notExported: f,
				revealPath: l.exported > 0 ? e.pathOf(i) : null,
				needsFolder: l.stopped !== void 0 && l.stopped !== ue
			}, a.exported += l.exported, a.failed += f, a.degradedTo8Bit += l.degradedTo8Bit, a.reducedPrecision += l.reducedPrecision, a.withoutStages += l.withoutStages ?? 0, l.cancelled && (a.cancelled = !0);
		}
	}
	return a.outcomes = o.filter((e) => e !== void 0), a;
}
function pe(e, t) {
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
function me() {
	let [n, r] = e.useState(() => z(t.settings.get(S, []))), i = e.useRef(n);
	return e.useEffect(() => t.settings.onChange((e, t) => {
		e === "recipes" && (i.current = z(t), r(i.current));
	}), []), [n, e.useCallback((e) => {
		let n = i.current, a = e(n);
		if (a === n) return;
		i.current = a, r(a), t.settings.set(S, a);
		let o = G(a);
		for (let e of G(n)) o.has(e) || t.project.forgetKeptDirectory(e);
	}, [])];
}
//#endregion
//#region src/RecipesPanel.tsx
function he() {
	let { Button: n } = t.ui, { useSettings: r } = t.stores, a = t.i18n.useT(), o = t.catalog.useTargetPhotos(), s = r((e) => e.exportIncludeMetadata), l = r((e) => e.exportIncludeLocation), [u, d] = me(), [f, p] = e.useState(null), m = u.find((e) => e.id === f) ?? u[0], [h, g] = e.useState(() => /* @__PURE__ */ new Map()), _ = e.useRef(u);
	_.current = u;
	let v = [...G(u)].sort().join("\n");
	e.useEffect(() => {
		let e = !0;
		return K(_.current, t.project.openKeptDirectory).then((t) => {
			e && g(t);
		}), () => {
			e = !1;
		};
	}, [v]);
	let y = (e) => q(e, h), [b, S] = e.useState(!1), C = e.useRef(null), [w, T] = e.useState(!1), [E, D] = e.useState(null), [O, k] = e.useState(null), [A, j] = e.useState(null), M = e.useMemo(() => u.filter((e) => e.ticked), [u]), N = M.filter((e) => J(y(e))), P = M.flatMap((e) => {
		let t = y(e), n = Y(e, t, a);
		return n === null ? [] : [{
			recipe: e,
			reason: n,
			retried: J(t)
		}];
	}), F = M.filter((e) => x(e.subfolder) !== null), [I, L] = e.useState([]);
	e.useEffect(() => {
		let e = !0;
		return le(M, (e) => {
			let t = q(e, h);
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
		let n = await t.project.pickKeptDirectory(X(e.id), e.folder?.token ?? null);
		n && (g((e) => new Map(e).set(n.token, { folder: n.folder })), R(e.id, { folder: {
			name: n.folder.name,
			path: t.project.pathOf(n.folder),
			token: n.token
		} }));
	}, B = o.length * N.length, V = !b && o.length > 0 && N.length > 0 && F.length === 0, H = async () => {
		if (!V || C.current) return;
		let e = new AbortController();
		C.current = e, S(!0), T(!1), k(null), j(null);
		try {
			let n = await K(M, t.project.openKeptDirectory);
			g((e) => new Map([...e, ...n]));
			let r = new Map((await le(M, (e) => {
				let t = q(e, n);
				return t.kind === "ready" ? t.folder : void 0;
			}, t.project.pathOf)).map((e) => [e.recipe.id, e])), i = {
				includeMetadata: s,
				includeLocation: l
			}, a = M.map((e) => {
				let a = r.get(e.id);
				return a ? {
					recipe: e,
					folder: a.folder,
					settings: ce(e, i, a.numbered)
				} : {
					recipe: e,
					reason: Y(e, q(e, n), t.i18n.t) ?? t.i18n.t("no folder chosen yet")
				};
			}), c = await fe({
				exportPhotos: t.export.exportPhotos,
				pathOf: t.project.pathOf,
				describeResult: t.export.describeResult,
				t: t.i18n.t
			}, o, a, D, e.signal);
			k(c), j(pe(c, t.export.describeResult));
		} catch (e) {
			j(t.i18n.t("Export failed: {message}", { message: e instanceof Error ? e.message : String(e) }));
		} finally {
			C.current = null, S(!1), T(!1), D(null);
		}
	}, U = () => {
		C.current?.abort(), T(!0);
	}, W = o.length === 0 ? a("Select one or more photos in the Library to export.") : M.length === 0 ? a("Tick one or more recipes to export with.") : a("{photos} with {recipes}: {files}.", {
		photos: a("{count} photos", { count: o.length }),
		recipes: a("{count} recipes", { count: N.length }),
		files: a("{count} files", { count: B })
	}), Z = (t) => /* @__PURE__ */ e.createElement(n, {
		variant: "ghost",
		size: "sm",
		onClick: () => void z(t),
		"aria-label": a("Choose the folder for {recipe}", { recipe: t.name })
	}, a("Choose..."));
	return /* @__PURE__ */ e.createElement("div", { className: i.root }, /* @__PURE__ */ e.createElement(se, {
		recipes: u,
		selected: m,
		onSelect: p,
		update: d
	}), m && /* @__PURE__ */ e.createElement(oe, {
		key: m.id,
		recipe: m,
		change: (e) => R(m.id, e),
		folder: y(m),
		chooseFolder: () => void z(m),
		example: o[0]
	}), /* @__PURE__ */ e.createElement("div", { className: i.footer }, /* @__PURE__ */ e.createElement("p", { className: i.summary }, W), o.length > 0 && P.map(({ recipe: t, reason: n, retried: r }) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, a(r ? "{recipe}: {reason}; Export tries it again." : "{recipe}: {reason}, so it won't export.", {
		recipe: t.name,
		reason: n
	}), " ", Z(t))), F.map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.id,
		className: `${i.note} ${i.hintClose}`
	}, a("{recipe}: {text}", {
		recipe: t.name,
		text: x(t.subfolder, a) ?? ""
	}))), I.filter((e) => e.clashesWith).map((t) => /* @__PURE__ */ e.createElement("p", {
		key: t.recipe.id,
		className: `${i.note} ${i.hintClose}`
	}, a("{recipe} writes the same names into the same folder as {other}, so its files get a number.", {
		recipe: t.recipe.name,
		other: t.clashesWith?.name ?? ""
	}))), /* @__PURE__ */ e.createElement("div", { className: i.actions }, /* @__PURE__ */ e.createElement(n, {
		variant: "primary",
		full: !0,
		onClick: () => void H(),
		disabled: !V
	}, b && E ? a("Exporting {done}/{total}...", {
		done: E.done,
		total: E.total
	}) : B > 0 ? a("Export {count}", { count: B }) : a("Export")), b && /* @__PURE__ */ e.createElement(n, {
		size: "sm",
		onClick: U,
		disabled: w
	}, a("Cancel"))), b && E && /* @__PURE__ */ e.createElement("p", { className: `${i.note} ${i.hint}` }, a("Exporting with {recipe} ({index} of {count}).", {
		recipe: E.recipe,
		index: E.index,
		count: E.count
	})), /* @__PURE__ */ e.createElement("p", {
		role: "status",
		"aria-live": "polite",
		className: A ? `${i.status} ${i.statusShown}` : i.status
	}, A), O && O.outcomes.length > 0 && /* @__PURE__ */ e.createElement("ul", { className: i.failures }, O.outcomes.map(({ recipeId: r, name: o, line: s, revealPath: c, needsFolder: l }) => {
		let d = u.find((e) => e.id === r);
		return /* @__PURE__ */ e.createElement("li", {
			key: r,
			className: i.recipeRow
		}, /* @__PURE__ */ e.createElement("span", { className: i.grow }, s), c && /* @__PURE__ */ e.createElement("span", { className: i.fixed }, /* @__PURE__ */ e.createElement(n, {
			variant: "ghost",
			size: "sm",
			onClick: () => void t.project.reveal(c),
			"aria-label": a("Open the {recipe} folder", { recipe: o })
		}, a("Open Folder"))), l && d && /* @__PURE__ */ e.createElement("span", { className: i.fixed }, Z(d)));
	})), O && /* @__PURE__ */ e.createElement(c, { failures: O.failures })));
}
//#endregion
//#region src/index.tsx
var ge = "export-recipes.panel", _e = "export-recipes.styles", ve = {
	module: "library",
	direction: "right",
	order: 2,
	width: 280
};
function ye(e) {
	n(e), e.registerStylesheet({
		id: _e,
		css: o(e.ui.tokens)
	}), e.registerPanel({
		id: ge,
		title: "Export Recipes",
		component: he,
		defaultDock: ve
	});
}
//#endregion
export { ge as PANEL_ID, _e as STYLESHEET_ID, ye as activate };

//# sourceMappingURL=index.js.map