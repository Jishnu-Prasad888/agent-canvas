var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => AgentCanvasPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian7 = require("obsidian");

// src/settings.ts
var import_obsidian3 = require("obsidian");

// src/ui.ts
var import_obsidian2 = require("obsidian");
var fs = __toESM(require("fs"));

// src/icons.ts
var import_obsidian = require("obsidian");
var BUILTIN_ICONS = {
  claude: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g fill="#D97757">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30 + i % 2 * 7} 12 12)" d="M11.1 12 L12 1.6 L12.9 12 Z"/>`).join("")}<circle cx="12" cy="12" r="2.4"/></g></svg>`,
  codex: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor" stroke-width="1.6">${Array.from({ length: 6 }, (_, i) => `<ellipse transform="rotate(${i * 60} 12 12)" cx="12" cy="7.5" rx="3.2" ry="5"/>`).join("")}</g></svg>`,
  gemini: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="acg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4796E3"/><stop offset="1" stop-color="#9168C0"/></linearGradient></defs><path fill="url(#acg)" d="M12 1.5C12.6 7.2 16.8 11.4 22.5 12 16.8 12.6 12.6 16.8 12 22.5 11.4 16.8 7.2 12.6 1.5 12 7.2 11.4 11.4 7.2 12 1.5Z"/></svg>`
};
function renderIcon(el, spec, fallback = "bot") {
  el.empty();
  const s = (spec ?? "").trim();
  const svg = BUILTIN_ICONS[s] ?? (s.startsWith("<svg") ? s : null);
  if (svg) {
    el.appendChild((0, import_obsidian.sanitizeHTMLToDom)(svg));
    return;
  }
  (0, import_obsidian.setIcon)(el, s || fallback);
  if (!el.firstChild) (0, import_obsidian.setIcon)(el, fallback);
}

// src/canvasModel.ts
var KINDS = [
  { kind: "plan", label: "Plan", color: "5", icon: "map", prefixes: ["plan"], description: "A plan or step in a plan" },
  { kind: "todo", label: "To do", color: "", icon: "circle", prefixes: ["todo", "task"], description: "Work not started" },
  { kind: "doing", label: "In progress", color: "3", icon: "loader", prefixes: ["doing", "wip"], description: "Work in progress" },
  { kind: "done", label: "Done", color: "4", icon: "check-circle-2", prefixes: ["done"], description: "Finished work" },
  { kind: "decision", label: "Decision", color: "6", icon: "gavel", prefixes: ["decision", "decided"], description: "A decision that was made" },
  { kind: "question", label: "Question", color: "3", icon: "help-circle", prefixes: ["question", "q"], description: "An open question" },
  { kind: "idea", label: "Idea", color: "2", icon: "lightbulb", prefixes: ["idea"], description: "An idea or proposal" },
  { kind: "risk", label: "Risk / bug", color: "1", icon: "alert-triangle", prefixes: ["risk", "bug", "issue"], description: "A risk, bug or blocker" },
  { kind: "note", label: "Note", color: "", icon: "sticky-note", prefixes: ["note"], description: "General note" }
];
/** Looks a text card can have besides its colour. Stored as extra fields on the node in the .canvas file. */
var SHAPES = [
  { id: "rectangle", label: "Rectangle" },
  { id: "pill", label: "Pill" },
  { id: "ellipse", label: "Ellipse" },
  { id: "diamond", label: "Diamond" },
  { id: "hexagon", label: "Hexagon" },
  { id: "cylinder", label: "Cylinder" },
  { id: "note", label: "Note" }
];
var STYLE_VALUES = {
  shape: SHAPES.map((x) => x.id),
  fillStyle: ["solid", "hachure", "cross-hatch"],
  strokeStyle: ["solid", "dashed", "dotted"],
  strokeWidth: ["thin", "bold", "extra"],
  sloppiness: ["hand-drawn"]
};
var STYLE_FIELDS = ["shape", "fill", "fillStyle", "strokeStyle", "strokeWidth", "sloppiness"];
var isColor = (v) => /^[1-6]$/.test(v) || /^#[0-9a-f]{6}$/i.test(v);
/** The valid style fields of a node; anything unknown (another plugin's or a newer version's value) is ignored. */
function readStyle(d) {
  const out = {};
  if (d.type !== "text") return out;
  for (const k of STYLE_FIELDS) {
    const v = d[k];
    if (typeof v !== "string") continue;
    if (k === "fill" ? v === "none" || isColor(v) : STYLE_VALUES[k].includes(v)) out[k] = v;
  }
  return out;
}
/** Set style fields from a tool call. "" clears a field. Throws on values that would silently do nothing. */
function assignStyle(node, spec) {
  for (const k of STYLE_FIELDS) {
    const v = spec[k];
    if (v === void 0) continue;
    if (node.type !== "text") throw new Error(`${k} only works on text cards`);
    if (v === "") {
      delete node[k];
      continue;
    }
    if (readStyle({ type: "text", [k]: v })[k] === void 0) throw new Error(`Invalid ${k} "${v}". Use ${k === "fill" ? '"1"-"6", #rrggbb or none' : STYLE_VALUES[k].join(", ")}`);
    node[k] = v;
  }
}
/** Check a tool call's styles before anything is changed. */
function checkStyle(spec) {
  assignStyle({ type: spec.type ?? (spec.file ? "file" : spec.url ? "link" : "text") }, spec);
}
/** Space between a shape's bounding box and the largest text box that fits in it. */
function shapeInsets(shape, w, h) {
  switch (shape) {
    case "ellipse":
      return { x: w * 0.147, y: h * 0.147 };
    case "diamond":
      return { x: w * 0.25, y: h * 0.25 };
    case "hexagon":
      return { x: Math.min(w * 0.18, h * 0.5) * 0.8, y: 0 };
    case "pill":
      return { x: Math.min(w, h) * 0.2, y: 0 };
    case "cylinder":
      return { x: 0, y: Math.min(h * 0.2, w * 0.14) };
    default:
      return { x: 0, y: 0 };
  }
}
function kindDef(kind) {
  if (!kind) return void 0;
  return KINDS.find((k) => k.kind === kind.toLowerCase());
}
function detectKind(text) {
  if (!text) return void 0;
  const m = /^\s*(?:#{1,6}\s*)?([a-z]+)\s*:/i.exec(text);
  if (!m) return void 0;
  const word = m[1].toLowerCase();
  return KINDS.find((k) => k.prefixes.includes(word));
}
var EDGE_KINDS = [
  { words: ["blocks", "blocked by", "breaks", "conflicts"], color: "1", style: "solid" },
  { words: ["depends", "depends on", "needs", "requires"], color: "2", style: "dashed" },
  { words: ["question", "asks", "unclear"], color: "3", style: "dotted" },
  { words: ["implements", "done", "fixes", "resolves"], color: "4", style: "solid" },
  { words: ["then", "next", "step", "leads to"], color: "5", style: "solid" },
  { words: ["decided", "decision", "chose", "because"], color: "6", style: "solid" },
  { words: ["comments on", "comment", "discusses", "about"], color: "", style: "dashed" }
];
function edgeKindForLabel(label) {
  if (!label) return void 0;
  const l = label.trim().toLowerCase();
  return EDGE_KINDS.find((k) => k.words.some((w) => l === w || l.startsWith(w + " ")));
}
var COMM_RE = /^\s*comm(?:\s*[@(]\s*([\w.-]+)\s*\)?)?\s*:\s*/i;
function parseComm(text) {
  if (!text) return null;
  const m = COMM_RE.exec(text);
  if (!m) return null;
  return { agent: m[1]?.toLowerCase(), body: text.slice(m[0].length).trim() };
}
function genId() {
  let s = "";
  for (let i = 0; i < 16; i++) s += Math.floor(Math.random() * 16).toString(16);
  return s;
}
function emptyData() {
  return { nodes: [], edges: [] };
}
function parseCanvas(raw) {
  if (!raw || !raw.trim()) return emptyData();
  const d = JSON.parse(raw);
  return { ...d, nodes: Array.isArray(d.nodes) ? d.nodes : [], edges: Array.isArray(d.edges) ? d.edges : [] };
}
function serializeCanvas(d) {
  return JSON.stringify(d, null, "	");
}
function getNode(d, id) {
  return d.nodes.find((n) => n.id === id);
}
function edgesOf(d, id) {
  return d.edges.filter((e) => e.fromNode === id || e.toNode === id);
}
function neighbours(d, id) {
  const ids = /* @__PURE__ */ new Set();
  for (const e of edgesOf(d, id)) ids.add(e.fromNode === id ? e.toNode : e.fromNode);
  ids.delete(id);
  return d.nodes.filter((n) => ids.has(n.id));
}
function overlaps(a, b, pad) {
  return a.x < b.x + b.width + pad && a.x + a.width + pad > b.x && a.y < b.y + b.height + pad && a.y + a.height + pad > b.y;
}
function bbox(nodes) {
  if (!nodes.length) return void 0;
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const n of nodes) {
    x1 = Math.min(x1, n.x);
    y1 = Math.min(y1, n.y);
    x2 = Math.max(x2, n.x + n.width);
    y2 = Math.max(y2, n.y + n.height);
  }
  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}
function findFreeSpot(d, w, h, anchor, side = "right", gap = 80) {
  const obstacles = d.nodes.filter((n) => n.type !== "group");
  const box = anchor ?? bbox(obstacles);
  if (!box) return { x: 0, y: 0 };
  let x, y, dx = 0, dy = 0;
  switch (side) {
    case "left":
      x = box.x - gap - w;
      y = box.y;
      dy = 40;
      break;
    case "below":
      x = box.x;
      y = box.y + box.height + gap;
      dx = 40;
      break;
    case "above":
      x = box.x;
      y = box.y - gap - h;
      dx = 40;
      break;
    default:
      x = box.x + box.width + gap;
      y = box.y;
      dy = 40;
  }
  for (let i = 0; i < 400; i++) {
    const r = { x, y, width: w, height: h };
    const hit = obstacles.find((n) => overlaps(r, n, 20));
    if (!hit) return { x: Math.round(x), y: Math.round(y) };
    if (dy) y = hit.y + hit.height + dy;
    else x = hit.x + hit.width + dx;
  }
  return { x: Math.round(x), y: Math.round(y) };
}
function autoSides(a, b) {
  const ax = a.x + a.width / 2, ay = a.y + a.height / 2;
  const bx = b.x + b.width / 2, by = b.y + b.height / 2;
  const dx = bx - ax, dy = by - ay;
  if (Math.abs(dx) * 0.75 >= Math.abs(dy)) return dx >= 0 ? { fromSide: "right", toSide: "left" } : { fromSide: "left", toSide: "right" };
  return dy >= 0 ? { fromSide: "bottom", toSide: "top" } : { fromSide: "top", toSide: "bottom" };
}
function defaultSize(spec) {
  const type = spec.type ?? (spec.file ? "file" : spec.url ? "link" : "text");
  if (type === "file") return { w: 420, h: 320 };
  if (type === "link") return { w: 400, h: 260 };
  if (type === "group") return { w: 600, h: 400 };
  const t = spec.text ?? "";
  const lines = t.split("\n").reduce((acc, l) => acc + Math.max(1, Math.ceil(l.length / 38)), 0);
  const h = Math.min(520, Math.max(80, 30 + lines * 26));
  // Same text area as a plain card, plus what the shape cuts off.
  if (spec.shape === "diamond") return { w: 440, h: Math.max(180, Math.round(h * 2 / 20) * 20) };
  if (spec.shape === "ellipse") return { w: 360, h: Math.max(120, Math.round(h * 1.45 / 20) * 20) };
  if (spec.shape === "cylinder") return { w: 300, h: h + 60 };
  return { w: 300, h };
}
function addItems(d, nodes = [], edges = []) {
  const ids = {};
  const created = [];
  const resolve = (r) => ids[r] ?? r;
  let lastPlaced;
  for (const spec of nodes) {
    const type = spec.type ?? (spec.file ? "file" : spec.url ? "link" : "text");
    const size = defaultSize({ ...spec, type });
    const w = spec.width ?? size.w, h = spec.height ?? size.h;
    let x = spec.x, y = spec.y;
    if (x === void 0 || y === void 0) {
      const anchor = spec.near ? getNode(d, resolve(spec.near)) : lastPlaced;
      const pos = findFreeSpot(d, w, h, anchor, spec.side ?? (spec.near ? "right" : "below"));
      x = x ?? pos.x;
      y = y ?? pos.y;
    }
    const kd = kindDef(spec.kind) ?? (type === "text" ? detectKind(spec.text) : void 0);
    let text = spec.text;
    if (type === "text" && spec.kind && kd && !detectKind(text)) text = `${kd.kind}: ${text ?? ""}`;
    const node = { id: spec.id && !getNode(d, spec.id) ? spec.id : genId(), type, x, y, width: w, height: h };
    if (type === "text") node.text = text ?? "";
    if (type === "file") node.file = spec.file;
    if (type === "link") node.url = spec.url;
    if (type === "group" && spec.label) node.label = spec.label;
    const color = spec.color ?? (kd?.color || void 0);
    if (color) node.color = color;
    assignStyle(node, spec);
    d.nodes.push(node);
    created.push(node);
    if (spec.ref) ids[spec.ref] = node.id;
    if (type !== "group") lastPlaced = node;
  }
  const edgeIds = [];
  for (const e of edges) {
    const edge = addEdge(d, { ...e, from: resolve(e.from), to: resolve(e.to) });
    if (edge) edgeIds.push(edge.id);
  }
  return { ids, created, edgeIds };
}
function addEdge(d, e) {
  const a = getNode(d, e.from), b = getNode(d, e.to);
  if (!a || !b) return void 0;
  const sides = autoSides(a, b);
  const edge = { id: genId(), fromNode: a.id, fromSide: e.fromSide ?? sides.fromSide, toNode: b.id, toSide: e.toSide ?? sides.toSide };
  if (e.label) edge.label = e.label;
  const color = e.color ?? (edgeKindForLabel(e.label)?.color || void 0);
  if (color) edge.color = color;
  d.edges.push(edge);
  return edge;
}
function removeItems(d, ids) {
  const set = new Set(ids);
  const before = d.nodes.length + d.edges.length;
  d.nodes = d.nodes.filter((n) => !set.has(n.id));
  d.edges = d.edges.filter((e) => !set.has(e.id) && !set.has(e.fromNode) && !set.has(e.toNode));
  return before - d.nodes.length - d.edges.length;
}
function addPlan(d, title, steps, opts = {}) {
  const dir = opts.direction ?? "down";
  const cardW = 320, gap = 60, pad = 40, header = 40;
  const heights = steps.map((s) => defaultSize({ text: `${s.text}
${s.detail ?? ""}` }).h);
  const innerW = dir === "down" ? cardW : steps.length * cardW + (steps.length - 1) * gap;
  const innerH = dir === "down" ? heights.reduce((a, b) => a + b, 0) + (steps.length - 1) * gap : Math.max(80, ...heights);
  const gw = innerW + pad * 2, gh = innerH + pad * 2 + header;
  const anchor = opts.near ? getNode(d, opts.near) : void 0;
  const pos = findFreeSpot(d, gw, gh, anchor, "right");
  const group = { id: genId(), type: "group", label: `Plan: ${title}`, x: pos.x, y: pos.y, width: gw, height: gh, color: "5" };
  d.nodes.push(group);
  const stepIds = [];
  let cx = pos.x + pad, cy = pos.y + pad + header;
  steps.forEach((s, i) => {
    const status = s.status ?? "todo";
    const kd = kindDef(status);
    const body = `${status}: **${i + 1}. ${s.text}**${s.detail ? `

${s.detail}` : ""}`;
    const node = { id: genId(), type: "text", text: body, x: cx, y: cy, width: cardW, height: heights[i] };
    if (kd?.color) node.color = kd.color;
    d.nodes.push(node);
    stepIds.push(node.id);
    if (dir === "down") cy += heights[i] + gap;
    else cx += cardW + gap;
  });
  for (let i = 1; i < stepIds.length; i++) addEdge(d, { from: stepIds[i - 1], to: stepIds[i], label: "then" });
  for (const f of opts.linkFrom ?? []) addEdge(d, { from: f, to: group.id, label: "plan" });
  return { groupId: group.id, stepIds };
}
function oneLine(s, max) {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1) + "\u2026" : t;
}
function describeNode(n, max = 160) {
  const kd = n.type === "text" ? detectKind(n.text) : void 0;
  const color = (n.color ? ` color=${n.color}` : "") + Object.entries(readStyle(n)).map(([k, v]) => ` ${k}=${v}`).join("");
  const pos = ` @(${Math.round(n.x)},${Math.round(n.y)} ${Math.round(n.width)}\xD7${Math.round(n.height)})`;
  switch (n.type) {
    case "text":
      return `[${n.id}] text${kd ? `/${kd.kind}` : ""}${color}${pos}: ${oneLine(n.text ?? "", max)}`;
    case "file":
      return `[${n.id}] file${color}${pos}: ${n.file}`;
    case "link":
      return `[${n.id}] link${color}${pos}: ${n.url}`;
    case "group":
      return `[${n.id}] group${color}${pos}: ${n.label ?? "(unlabelled)"}`;
    default:
      return `[${n.id}] ${n.type}${color}${pos}`;
  }
}
function summarize(d, maxText = 160) {
  const lines = [`${d.nodes.length} nodes, ${d.edges.length} edges`, "", "Nodes:"];
  for (const n of d.nodes) lines.push("- " + describeNode(n, maxText));
  if (d.edges.length) {
    lines.push("", "Edges:");
    for (const e of d.edges) lines.push(`- [${e.id}] ${e.fromNode} -> ${e.toNode}${e.label ? ` "${e.label}"` : ""}${e.color ? ` color=${e.color}` : ""}`);
  }
  return lines.join("\n");
}
function applySemanticColors(d) {
  let changed = 0;
  for (const n of d.nodes) {
    if (n.color || n.type !== "text") continue;
    if (parseComm(n.text)) continue;
    const kd = detectKind(n.text);
    if (kd?.color) {
      n.color = kd.color;
      changed++;
    }
  }
  for (const e of d.edges) {
    if (e.color) continue;
    const ek = edgeKindForLabel(e.label);
    if (ek?.color) {
      e.color = ek.color;
      changed++;
    }
  }
  return changed;
}
function slugify(s, max = 48) {
  const slug = s.toLowerCase().replace(/[`*_#>\[\]()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug.slice(0, max).replace(/-+$/, "") || "thread";
}
function titleFrom(s, words = 8) {
  const t = s.replace(/[#*_`>\[\]]/g, "").replace(/\s+/g, " ").trim();
  const w = t.split(" ").slice(0, words).join(" ");
  return (w.length < t.length ? w + "\u2026" : w) || "Conversation";
}

// src/liveCanvas.ts
function canvasLeaves(app) {
  return app.workspace.getLeavesOfType("canvas");
}
function liveCanvasFor(app, path2) {
  for (const leaf of canvasLeaves(app)) {
    const v = leaf.view;
    if (v?.file?.path === path2 && v.canvas) return v.canvas;
  }
  return null;
}
function usable(c) {
  return c && typeof c.getData === "function" && typeof c.setData === "function";
}
async function readCanvas(app, file) {
  const c = liveCanvasFor(app, file.path);
  if (usable(c)) {
    try {
      const data = structuredClone(c.getData());
      syncEditingText(c, data);
      return data;
    } catch (e) {
      console.warn("[agent-canvas] live getData failed, reading file", e);
    }
  }
  return parseCanvas(await app.vault.read(file));
}
function liveEditorText(node) {
  if (!node?.isEditing) return null;
  try {
    const ed = node.child?.editor;
    if (ed?.cm?.state?.doc) return ed.cm.state.doc.toString();
    if (typeof ed?.getValue === "function") return ed.getValue();
  } catch {
  }
  return null;
}
function syncEditingText(c, data) {
  const nodes = c?.nodes;
  if (!nodes?.values) return;
  for (const node of nodes.values()) {
    const t = liveEditorText(node);
    if (t === null) continue;
    const n = data.nodes.find((x) => x.id === node.id);
    if (n && n.type === "text") n.text = t;
  }
}
function isEditingNode(app, path2, id) {
  const c = liveCanvasFor(app, path2);
  const node = c?.nodes?.get?.(id);
  return !!node?.isEditing;
}
var queues = /* @__PURE__ */ new Map();
function mutateCanvas(app, file, fn) {
  const prev = queues.get(file.path) ?? Promise.resolve();
  const next = prev.catch(() => void 0).then(() => doMutate(app, file, fn));
  queues.set(file.path, next);
  return next;
}
async function doMutate(app, file, fn) {
  const c = liveCanvasFor(app, file.path);
  if (usable(c)) {
    try {
      const data = structuredClone(c.getData());
      syncEditingText(c, data);
      const result2 = fn(data);
      if (result2 !== false) {
        // Flush the user's pending undo step first; setData adds ours, so requestSave must not add it again.
        c.requestPushHistory?.run?.();
        c.setData(data);
        c.requestSave?.(false);
      }
      return result2;
    } catch (e) {
      console.warn("[agent-canvas] live mutation failed, editing file instead", e);
    }
  }
  let result;
  await app.vault.process(file, (raw) => {
    const data = parseCanvas(raw);
    result = fn(data);
    return result === false ? raw : serializeCanvas(data);
  });
  return result;
}
async function focusNode(app, file, id) {
  let leaf = canvasLeaves(app).find((l) => l.view?.file?.path === file.path);
  if (!leaf) {
    leaf = app.workspace.getLeaf(false);
    await leaf.openFile(file);
  }
  app.workspace.setActiveLeaf(leaf, { focus: true });
  for (let i = 0; i < 20; i++) {
    const c = leaf.view?.canvas;
    const node = c?.nodes?.get?.(id);
    if (node) {
      try {
        c.selectOnly?.(node);
        c.zoomToSelection?.();
        return true;
      } catch {
        return false;
      }
    }
    await new Promise((r) => window.setTimeout(r, 100));
  }
  return false;
}
function selectedNodeIds(canvas) {
  const sel = canvas?.selection;
  if (!sel) return [];
  return Array.from(sel).filter((n) => n && n.nodeEl).map((n) => n.id).filter(Boolean);
}

// src/ui.ts
var PANEL_VIEW = "agent-canvas-threads";
var GROUPS = [
  { status: ["waiting-user", "error"], title: "Your turn", icon: "message-circle" },
  { status: ["agent-working"], title: "Agent working", icon: "loader" },
  { status: ["resolved"], title: "Resolved", icon: "check" }
];
var ThreadsPanel = class extends import_obsidian2.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return PANEL_VIEW;
  }
  getDisplayText() {
    return "Agent threads";
  }
  getIcon() {
    return "messages-square";
  }
  async onOpen() {
    this.render();
  }
  render() {
    const root = this.contentEl;
    root.empty();
    root.addClass("ac-panel");
    const activeCanvas = this.app.workspace.getActiveFile();
    const onlyCanvas = activeCanvas?.extension === "canvas" ? activeCanvas.path : "";
    const all = this.plugin.threads.allThreads();
    const threads = onlyCanvas ? all.filter((t) => t.canvas === onlyCanvas) : all;
    const head = root.createDiv({ cls: "ac-panel-head" });
    head.createEl("div", { cls: "ac-panel-title", text: onlyCanvas ? `Threads \xB7 ${activeCanvas.basename}` : "All agent threads" });
    if (!threads.length) {
      root.createDiv({ cls: "ac-empty", text: "No threads yet. On a canvas, write a card starting with \u201Ccomm:\u201D and connect it to the card or note you want to talk about." });
      return;
    }
    for (const g of GROUPS) {
      const items = threads.filter((t) => g.status.includes(t.status));
      if (!items.length) continue;
      const sec = root.createDiv({ cls: "ac-panel-group" });
      const h = sec.createDiv({ cls: "ac-panel-group-title" });
      (0, import_obsidian2.setIcon)(h.createSpan(), g.icon);
      h.createSpan({ text: `${g.title} (${items.length})` });
      for (const t of items) this.item(sec, t);
    }
  }
  item(parent, t) {
    const agent = this.plugin.threads.agent(t.agent);
    const row = parent.createDiv({ cls: `ac-panel-item ac-status-${t.status}` });
    renderIcon(row.createSpan({ cls: "ac-logo" }), agent.icon);
    const body = row.createDiv({ cls: "ac-panel-item-body" });
    body.createDiv({ cls: "ac-panel-item-title", text: t.title });
    body.createDiv({ cls: "ac-panel-item-sub", text: `${agent.name} \xB7 ${t.canvas.split("/").pop()?.replace(/\.canvas$/, "")} \xB7 ${t.status === "error" ? "failed" : new Date(t.file.stat.mtime).toLocaleString()}` });
    row.addEventListener("click", async () => {
      const c = this.app.vault.getAbstractFileByPath(t.canvas);
      if (c instanceof import_obsidian2.TFile && t.node) await focusNode(this.app, c, t.node);
      else await this.app.workspace.getLeaf(false).openFile(t.file);
    });
    const open = row.createEl("button", { cls: "clickable-icon", attr: { "aria-label": "Open note" } });
    (0, import_obsidian2.setIcon)(open, "file-text");
    open.addEventListener("click", (e) => {
      e.stopPropagation();
      void this.app.workspace.getLeaf("tab").openFile(t.file);
    });
  }
};
var AskModal = class extends import_obsidian2.Modal {
  constructor(app, plugin, count, onSubmit) {
    super(app);
    this.plugin = plugin;
    this.count = count;
    this.onSubmit = onSubmit;
    this.text = "";
    this.agentId = plugin.settings.defaultAgent;
  }
  onOpen() {
    const { contentEl } = this;
    this.titleEl.setText(this.count ? `Ask an agent about ${this.count} selected card${this.count > 1 ? "s" : ""}` : "Ask an agent about this canvas");
    const ta = contentEl.createEl("textarea", { cls: "ac-ask-input", attr: { rows: "6", placeholder: "What should the agent look at, plan or answer?" } });
    ta.addEventListener("input", () => this.text = ta.value);
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        this.submit();
      }
    });
    new import_obsidian2.Setting(contentEl).setName("Agent").addDropdown((d) => {
      for (const a of this.plugin.settings.agents.filter((x) => x.enabled)) d.addOption(a.id, a.name);
      d.setValue(this.agentId).onChange((v) => this.agentId = v);
    }).addButton((b) => b.setButtonText("Send").setCta().onClick(() => this.submit()));
    window.setTimeout(() => ta.focus(), 10);
  }
  submit() {
    if (!this.text.trim()) return;
    this.close();
    this.onSubmit(this.text.trim(), this.agentId);
  }
  onClose() {
    this.contentEl.empty();
  }
};
var AccessSettingsModal = class extends import_obsidian2.Modal {
  /** scope "canvas": settings of one file. scope "folder": settings every canvas in the folder and its sub-folders inherits. */
  constructor(app, plugin, path2, scope = "canvas") {
    super(app);
    this.plugin = plugin;
    this.path = path2;
    this.isFolder = scope === "folder";
    this.map = this.isFolder ? plugin.settings.folderConfig : plugin.settings.canvasConfig;
    this.cfg = structuredClone(this.map[path2] ?? {});
  }
  onOpen() {
    const s = this.plugin.settings;
    const inh = inheritedAccess(s, this.path);
    const { contentEl } = this;
    const permLabel = (id) => PERMISSIONS.find((p) => p.id === id)?.label ?? id;
    /** "value (from folder X)" for what applies when a field is left empty. */
    const inherited = (field, value) => `${value} (${inh.from[field] ? `from folder \u201C${inh.from[field]}\u201D` : "plugin default"})`;
    const name = this.path.split("/").pop()?.replace(/\.canvas$/, "");
    this.titleEl.setText(`Agent access \xB7 ${this.isFolder ? "folder " : ""}${name}`);
    contentEl.addClass("ac-canvas-settings");
    contentEl.createEl("p", {
      cls: "setting-item-description",
      text: this.isFolder ? "Used by every canvas in this folder and its sub-folders. A sub-folder or a canvas with its own settings overrides them for itself. Empty fields are inherited from the folder above, then from the plugin settings." : "Only for this file. Empty fields are inherited from its folder, then from the plugin settings."
    });
    const status = contentEl.createDiv({ cls: "ac-path-status" });
    const check = () => {
      status.empty();
      const bad = [this.cfg.cwd, ...this.cfg.dirs ?? []].filter((p) => !!p && !fs.existsSync(p));
      if (bad.length) status.createDiv({ cls: "ac-path-bad", text: `Not found: ${bad.join(", ")}` });
    };
    let showUrl = () => {
    };
    new import_obsidian2.Setting(contentEl).setName("Project folder").setDesc(`Where the agent runs, e.g. your code repository. It reads code and the repo's CLAUDE.md from here. Inherited: ${inherited("cwd", inh.cwd || s.defaultCwd || "the vault folder")}`).addText((t) => {
      t.setPlaceholder(inh.cwd || s.defaultCwd || "/home/me/code/my-app").setValue(this.cfg.cwd ?? "").onChange((v) => {
        this.cfg.cwd = v.trim() || void 0;
        check();
        showUrl();
      });
      t.inputEl.addClass("ac-wide-input");
    });
    const urlSetting = new import_obsidian2.Setting(contentEl).setName("Repository URL").addText((t) => {
      t.setPlaceholder("https://github.com/me/my-app").setValue(this.cfg.repoUrl ?? "").onChange((v) => {
        this.cfg.repoUrl = v.trim() || void 0;
      });
      t.inputEl.addClass("ac-wide-input");
    });
    showUrl = () => {
      const url = mergeAccess(inh, { cwd: this.cfg.cwd }).repoUrl;
      urlSetting.setDesc(`Optional. Told to the agent so it can refer to the repository; nothing is cloned. Inherited: ${url ? inherited("repoUrl", url) : "none"}`);
    };
    showUrl();
    let dirsArea;
    const parseDirs = () => dirsArea.getValue().split("\n").map((x) => x.trim()).filter(Boolean);
    new import_obsidian2.Setting(contentEl).setName("Extra folders and repositories").setDesc(`One absolute path per line: other repos, docs or data folders the agent may also use. Inherited: ${inherited("dirs", inh.dirs?.join(", ") || "none")}`).addDropdown((d) => {
      d.addOption("", "Inherit").addOption("own", "Own list").setValue(this.cfg.dirs ? "own" : "").onChange((v) => {
        this.cfg.dirs = v ? this.cfg.dirs ?? parseDirs() : void 0;
        dirsArea.setDisabled(!v);
        check();
      });
    }).addTextArea((t) => {
      dirsArea = t;
      t.inputEl.rows = 4;
      t.inputEl.addClass("ac-wide-input");
      t.setPlaceholder("/home/me/code/shared-lib\n/home/me/docs/api-specs").setValue((this.cfg.dirs ?? inh.dirs ?? []).join("\n")).setDisabled(!this.cfg.dirs).onChange(() => {
        this.cfg.dirs = parseDirs();
        check();
      });
    });
    new import_obsidian2.Setting(contentEl).setName("Let agents read this vault's notes").setDesc(`Adds the vault folder to the allowed folders. Inherited: ${inherited("includeVault", inh.includeVault ?? s.defaultIncludeVault ? "on" : "off")}`).addDropdown((d) => d.addOption("", "Inherit").addOption("yes", "Yes").addOption("no", "No").setValue(this.cfg.includeVault === void 0 ? "" : this.cfg.includeVault ? "yes" : "no").onChange((v) => {
      this.cfg.includeVault = v === "" ? void 0 : v === "yes";
    }));
    const permDesc = contentEl.createDiv();
    const inhPerm = inh.permission ?? s.defaultPermission;
    new import_obsidian2.Setting(contentEl).setName("Permission").setDesc(`What the agent may do in these folders. Inherited: ${inherited("permission", permLabel(inhPerm))}`).addDropdown((d) => {
      d.addOption("", `Inherit (${permLabel(inhPerm)})`);
      for (const p of PERMISSIONS) d.addOption(p.id, p.label);
      d.setValue(this.cfg.permission ?? "").onChange((v) => {
        this.cfg.permission = v || void 0;
        showPerm();
      });
    });
    const showPerm = () => {
      permDesc.empty();
      const id = this.cfg.permission ?? inhPerm;
      const p = PERMISSIONS.find((x) => x.id === id);
      permDesc.createDiv({ cls: `ac-perm-desc ${id === "full" ? "ac-perm-danger" : ""}`, text: `${p.label}: ${p.desc}` });
    };
    contentEl.appendChild(permDesc);
    showPerm();
    contentEl.appendChild(status);
    check();
    const what = this.isFolder ? "Canvases in this folder" : "This canvas";
    new import_obsidian2.Setting(contentEl).addButton((b) => b.setButtonText("Clear (inherit everything)").onClick(async () => {
      delete this.map[this.path];
      await this.plugin.saveSettings();
      this.close();
      new import_obsidian2.Notice(`${what} now ${this.isFolder ? "use" : "uses"} the inherited agent access.`);
      this.plugin.updateEyeActions();
    })).addButton((b) => b.setButtonText("Save").setCta().onClick(async () => {
      const clean = Object.fromEntries(Object.entries(this.cfg).filter(([, v]) => v !== void 0));
      if (Object.keys(clean).length) this.map[this.path] = clean;
      else delete this.map[this.path];
      await this.plugin.saveSettings();
      this.close();
      const a = this.plugin.threads.accessFor(this.path);
      new import_obsidian2.Notice(`${what}: ${permLabel(a.permission).toLowerCase()} in ${a.cwd}${a.dirs.length ? ` (+${a.dirs.length} folder${a.dirs.length > 1 ? "s" : ""})` : ""}`);
      this.plugin.onThreadsChanged();
      this.plugin.updateEyeActions();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/settings.ts
var PERMISSIONS = [
  { id: "read", label: "Read only", desc: "Read and search files, use the canvas tools. No file edits, no commands." },
  { id: "plan", label: "Plan only", desc: "Explore and propose plans; no changes." },
  { id: "edit", label: "Can edit files", desc: "May edit and create files in the allowed folders (no shell commands)." },
  { id: "full", label: "Full access", desc: "Edits and shell commands without asking. Only for folders you trust." }
];
var ACCESS_FIELDS = ["cwd", "repoUrl", "dirs", "includeVault", "permission"];
/** Apply one level's own settings over what it inherits. `from` says which folder each field came from. */
function mergeAccess(base, own, source) {
  const out = { ...base, from: { ...base.from } };
  // Another project folder is another repository: don't keep the parent's URL for it.
  const bare = (p) => p?.replace(/[\\/]+$/, "");
  if (own?.cwd && bare(own.cwd) !== bare(base.cwd)) {
    delete out.repoUrl;
    delete out.from.repoUrl;
  }
  for (const k of ACCESS_FIELDS) if (own?.[k] !== void 0) {
    out[k] = own[k];
    out.from[k] = source;
  }
  return out;
}
/** What a canvas or folder gets from the folders above it, nearest folder winning per field. Its own settings are not included. */
function inheritedAccess(settings, path2) {
  const parts = path2.split("/");
  let out = { from: {} };
  for (let i = 1; i < parts.length; i++) {
    const folder = parts.slice(0, i).join("/");
    out = mergeAccess(out, settings.folderConfig[folder], folder);
  }
  return out;
}
/** Move settings along when a file or folder (with everything in it) is renamed. Returns true if anything moved. */
function renameAccess(map, from, to) {
  let moved = false;
  for (const key of Object.keys(map)) {
    if (key !== from && !key.startsWith(from + "/")) continue;
    map[to + key.slice(from.length)] = map[key];
    delete map[key];
    moved = true;
  }
  return moved;
}
var DEFAULT_AGENTS = [
  {
    id: "claude",
    name: "Claude",
    enabled: true,
    command: "claude",
    args: ["-p", "--output-format", "json", "--mcp-config", "{mcpConfig}", "--allowedTools", "mcp__agent-canvas", "--append-system-prompt", "{systemPrompt}"].join("\n"),
    resumeArgs: ["--resume", "{session}"].join("\n"),
    output: "claude-json",
    icon: "claude",
    emoji: "\u{1F980}",
    dirArg: "--add-dir",
    permissionArgs: { read: "", plan: "--permission-mode\nplan", edit: "--permission-mode\nacceptEdits", full: "--dangerously-skip-permissions" },
    color: "2"
  },
  {
    id: "codex",
    name: "Codex",
    enabled: true,
    command: "codex",
    args: ["exec", "--skip-git-repo-check", "-"].join("\n"),
    resumeArgs: "",
    output: "text",
    icon: "codex",
    emoji: "\u{1F916}",
    dirArg: "--add-dir",
    permissionArgs: { read: "--sandbox\nread-only", plan: "--sandbox\nread-only", edit: "--sandbox\nworkspace-write", full: "--dangerously-bypass-approvals-and-sandbox" },
    color: ""
  },
  {
    id: "gemini",
    name: "Gemini",
    enabled: true,
    command: "gemini",
    args: ["-p", "{prompt}"].join("\n"),
    resumeArgs: "",
    output: "text",
    icon: "gemini",
    emoji: "\u2728",
    dirArg: "--include-directories",
    permissionArgs: { read: "", plan: "", edit: "--approval-mode\nauto_edit", full: "--approval-mode\nyolo" },
    color: "5"
  }
];
function randomToken() {
  const a = new Uint8Array(24);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}
function defaultSettings() {
  return {
    defaultAgent: "claude",
    agents: DEFAULT_AGENTS.map((a) => ({ ...a })),
    userName: "You",
    threadsFolder: "Agent Canvas/Threads",
    decisionsFolder: "Agent Canvas/Decisions",
    notesFolder: "Agent Canvas/Notes",
    sendMode: "button",
    chatMode: "card",
    cardChats: {},
    hideThreads: "none",
    autoColor: true,
    decorate: true,
    mcpEnabled: true,
    mcpPort: 27183,
    mcpToken: randomToken(),
    defaultCwd: "",
    defaultPermission: "read",
    defaultIncludeVault: true,
    canvasConfig: {},
    folderConfig: {},
    timeoutMinutes: 15,
    extraPath: "",
    maxContextChars: 6e3
  };
}
var AgentCanvasSettingTab = class extends import_obsidian3.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();
    containerEl.empty();
    new import_obsidian3.Setting(containerEl).setName("Conversations").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Default agent").setDesc("Used by plain \u201Ccomm:\u201D cards. Pick another per card with \u201Ccomm@codex:\u201D or \u201Ccomm(gemini):\u201D.").addDropdown((d) => {
      for (const a of s.agents) d.addOption(a.id, a.name);
      d.setValue(s.defaultAgent).onChange(async (v) => {
        s.defaultAgent = v;
        await save();
      });
    });
    new import_obsidian3.Setting(containerEl).setName("Your name in threads").addText((t) => t.setValue(s.userName).onChange(async (v) => {
      s.userName = v || "You";
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Conversation style").setDesc("In the card: the agent answers with short replies right inside your comm: card; each new line you write is your next message. Thread note: the card becomes a separate note with longer replies.").addDropdown((d) => d.addOption("card", "Chat in the card").addOption("note", "Thread note").setValue(s.chatMode).onChange(async (v) => {
      s.chatMode = v;
      await save();
      this.plugin.decorator.refreshAll(true);
    }));
    new import_obsidian3.Setting(containerEl).setName("How comm: cards are sent").setDesc("Send button: connect the card to cards or notes for context, then press \u2709 above it or Ctrl+Enter (Cmd+Enter) while typing. Connecting sends: drawing an edge also sends the first message.").addDropdown((d) => d.addOption("button", "Send button (\u2709)").addOption("connect", "Connecting sends").setValue(s.sendMode).onChange(async (v) => {
      s.sendMode = v;
      await save();
      this.plugin.decorator.refreshAll(true);
    }));
    new import_obsidian3.Setting(containerEl).setName("Conversation cards").setDesc("Hide agent thread cards (and their edges) on canvases. Also available from the eye icon in the canvas header.").addDropdown((d) => d.addOption("none", "Show all").addOption("resolved", "Hide resolved").addOption("all", "Hide all").setValue(s.hideThreads).onChange(async (v) => {
      await this.plugin.setHideThreads(v);
    }));
    new import_obsidian3.Setting(containerEl).setName("Threads folder").addText((t) => t.setValue(s.threadsFolder).onChange(async (v) => {
      s.threadsFolder = v.trim() || "Agent Canvas/Threads";
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Decisions folder").addText((t) => t.setValue(s.decisionsFolder).onChange(async (v) => {
      s.decisionsFolder = v.trim() || "Agent Canvas/Decisions";
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Agent notes folder").setDesc("Default folder for notes agents create.").addText((t) => t.setValue(s.notesFolder).onChange(async (v) => {
      s.notesFolder = v.trim() || "Agent Canvas/Notes";
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Visuals").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Semantic colours").setDesc("Colour cards that start with plan:, todo:, doing:, done:, decision:, question:, idea:, risk:/bug: and edges labelled blocks, depends on, then, implements, decided\u2026").addToggle((t) => t.setValue(s.autoColor).onChange(async (v) => {
      s.autoColor = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Badges and live status").setDesc("Show agent logos, thread status and kind badges on canvas cards, and animate edges while an agent works.").addToggle((t) => t.setValue(s.decorate).onChange(async (v) => {
      s.decorate = v;
      await save();
      this.plugin.decorator.refreshAll(true);
    }));
    new import_obsidian3.Setting(containerEl).setName("What agents can use").setHeading();
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "Defaults for every canvas. Override them for a folder and everything in it (right-click the folder \u2192 \u201CAgent access for this folder\u201D), or for one canvas with the folder-gear icon in its header."
    });
    new import_obsidian3.Setting(containerEl).setName("Default project folder").setDesc("Absolute path agents run in, e.g. your code repository. Empty = the vault folder.").addText((t) => t.setPlaceholder("/home/me/code/my-app").setValue(s.defaultCwd).onChange(async (v) => {
      s.defaultCwd = v.trim();
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Let agents read the vault's notes").setDesc("Adds the vault folder to the folders agents may read when they run in another folder.").addToggle((t) => t.setValue(s.defaultIncludeVault).onChange(async (v) => {
      s.defaultIncludeVault = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Default permission").setDesc(PERMISSIONS.map((p) => `${p.label}: ${p.desc}`).join("  \xB7  ")).addDropdown((d) => {
      for (const p of PERMISSIONS) d.addOption(p.id, p.label);
      d.setValue(s.defaultPermission).onChange(async (v) => {
        s.defaultPermission = v;
        await save();
      });
    });
    for (const [heading, map, scope] of [["Folders with their own access", s.folderConfig, "folder"], ["Canvases with their own access", s.canvasConfig, "canvas"]]) {
      const configured = Object.keys(map).sort();
      if (!configured.length) continue;
      new import_obsidian3.Setting(containerEl).setName(heading).setHeading();
      for (const path2 of configured) {
        const a = this.plugin.threads.accessFor(path2);
        const perm = PERMISSIONS.find((p) => p.id === a.permission)?.label ?? a.permission;
        const desc = `${perm} \xB7 ${a.cwd}${a.dirs.length ? ` \xB7 +${a.dirs.join(", ")}` : ""}${a.missing.length ? ` \xB7 \u26A0 not found: ${a.missing.join(", ")}` : ""}`;
        new import_obsidian3.Setting(containerEl).setName(path2).setDesc(desc).addExtraButton((b) => b.setIcon("pencil").setTooltip("Edit").onClick(() => {
          const m = new AccessSettingsModal(this.app, this.plugin, path2, scope);
          m.onClose = () => {
            m.contentEl.empty();
            this.display();
          };
          m.open();
        })).addExtraButton((b) => b.setIcon("trash").setTooltip("Clear (inherit everything)").onClick(async () => {
          delete map[path2];
          await save();
          this.plugin.updateEyeActions();
          this.display();
        }));
      }
    }
    new import_obsidian3.Setting(containerEl).setName("Running agents").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Timeout (minutes)").addText((t) => t.setValue(String(s.timeoutMinutes)).onChange(async (v) => {
      s.timeoutMinutes = Math.max(1, Number(v) || 15);
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Extra PATH entries").setDesc("Colon/semicolon-separated folders to search for agent CLIs (Obsidian launched from a desktop icon often has a short PATH). ~/.local/bin, /usr/local/bin, /opt/homebrew/bin, ~/.bun/bin and ~/.npm-global/bin are always added.").addText((t) => t.setValue(s.extraPath).onChange(async (v) => {
      s.extraPath = v.trim();
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Context size").setDesc("Max characters of each connected note sent to the agent.").addText((t) => t.setValue(String(s.maxContextChars)).onChange(async (v) => {
      s.maxContextChars = Math.max(500, Number(v) || 6e3);
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Canvas tools for agents (MCP)").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Local MCP server").setDesc("Lets agents read and draw on canvases while they are open, without clobbering your edits. Listens on 127.0.0.1 only and needs the token.").addToggle((t) => t.setValue(s.mcpEnabled).onChange(async (v) => {
      s.mcpEnabled = v;
      await save();
      await this.plugin.restartServer();
    }));
    new import_obsidian3.Setting(containerEl).setName("Port").addText((t) => t.setValue(String(s.mcpPort)).onChange(async (v) => {
      s.mcpPort = Number(v) || 27183;
      await save();
    })).addButton((b) => b.setButtonText("Restart").onClick(async () => {
      await this.plugin.restartServer();
      new import_obsidian3.Notice(`Agent Canvas MCP on port ${s.mcpPort}`);
    }));
    new import_obsidian3.Setting(containerEl).setName("Use from your own terminal sessions").setDesc("Copies a `claude mcp add \u2026` command so Claude Code sessions you start yourself can draw on your canvases too.").addButton((b) => b.setButtonText("Copy setup command").onClick(() => this.plugin.copyMcpSetup())).addButton((b) => b.setButtonText("New token").setWarning().onClick(async () => {
      s.mcpToken = randomToken();
      await save();
      await this.plugin.restartServer();
      new import_obsidian3.Notice("New token generated. Re-run the setup command in your terminals.");
    }));
    new import_obsidian3.Setting(containerEl).setName("Agents").setHeading();
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: "Each agent is a command-line program. Arguments go one per line (no shell quoting). Placeholders: {prompt} {systemPrompt} {mcpConfig} {mcpUrl} {mcpToken} {cwd} {thread} {canvas}. Without {prompt}, the prompt is sent on stdin. Icon: claude / codex / gemini, a Lucide icon name, or <svg> markup."
    });
    s.agents.forEach((a, idx) => this.agentBlock(containerEl, a, idx));
    new import_obsidian3.Setting(containerEl).addButton(
      (b) => b.setButtonText("Add agent").onClick(async () => {
        s.agents.push({ id: `agent${s.agents.length + 1}`, name: "My agent", enabled: true, command: "", args: "{prompt}", resumeArgs: "", output: "text", icon: "bot", emoji: "\u{1F4AC}", color: "", dirArg: "", permissionArgs: emptyPermissionArgs() });
        await save();
        this.display();
      })
    );
  }
  agentBlock(containerEl, a, idx) {
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();
    const box = containerEl.createDiv({ cls: "ac-settings-agent" });
    new import_obsidian3.Setting(box).setName(a.name).setDesc(`id: ${a.id} \u2014 use \u201Ccomm@${a.id}:\u201D`).addToggle((t) => t.setTooltip("Enabled").setValue(a.enabled).onChange(async (v) => {
      a.enabled = v;
      await save();
    })).addExtraButton((b) => b.setIcon("trash").setTooltip("Remove").onClick(async () => {
      s.agents.splice(idx, 1);
      await save();
      this.display();
    }));
    new import_obsidian3.Setting(box).setName("Id / name").addText((t) => t.setValue(a.id).onChange(async (v) => {
      a.id = v.trim().toLowerCase();
      await save();
    })).addText((t) => t.setValue(a.name).onChange(async (v) => {
      a.name = v;
      await save();
    }));
    new import_obsidian3.Setting(box).setName("Command").addText((t) => t.setValue(a.command).onChange(async (v) => {
      a.command = v.trim();
      await save();
    }));
    new import_obsidian3.Setting(box).setName("Arguments").addTextArea((t) => {
      t.inputEl.rows = 5;
      t.setValue(a.args).onChange(async (v) => {
        a.args = v;
        await save();
      });
    });
    new import_obsidian3.Setting(box).setName("Resume arguments").setDesc("Added when the thread has a session id ({session}).").addTextArea((t) => {
      t.inputEl.rows = 2;
      t.setValue(a.resumeArgs).onChange(async (v) => {
        a.resumeArgs = v;
        await save();
      });
    });
    new import_obsidian3.Setting(box).setName("Output").addDropdown((d) => d.addOption("text", "Plain text").addOption("claude-json", "Claude Code JSON (keeps session)").setValue(a.output).onChange(async (v) => {
      a.output = v;
      await save();
    }));
    const dup = s.agents.some((o) => o !== a && o.emoji && o.emoji.trim() === a.emoji.trim());
    new import_obsidian3.Setting(box).setName("Reply emoji").setDesc(dup ? "\u26A0 Another agent uses this emoji too \u2014 replies would be ambiguous." : `Replies in comm: cards look like \u201C${a.emoji || "@" + a.id}: \u2026\u201D. Empty = \u201C@${a.id}\u201D.`).addText((t) => t.setValue(a.emoji).onChange(async (v) => {
      a.emoji = v.trim();
      await save();
    }));
    new import_obsidian3.Setting(box).setName("Extra-folder flag").setDesc("Passed once per allowed folder, e.g. --add-dir. Empty if the agent doesn't support it.").addText((t) => t.setValue(a.dirArg).onChange(async (v) => {
      a.dirArg = v.trim();
      await save();
    }));
    for (const p of PERMISSIONS) {
      new import_obsidian3.Setting(box).setName(`Arguments for \u201C${p.label}\u201D`).addTextArea((t) => {
        t.inputEl.rows = 2;
        t.setValue(a.permissionArgs[p.id] ?? "").onChange(async (v) => {
          a.permissionArgs[p.id] = v;
          await save();
        });
      });
    }
    new import_obsidian3.Setting(box).setName("Icon / colour").addText((t) => t.setPlaceholder("claude | bot | <svg\u2026>").setValue(a.icon).onChange(async (v) => {
      a.icon = v.trim();
      await save();
    })).addDropdown((d) => {
      const colors = { "": "Default", "1": "Red", "2": "Orange", "3": "Yellow", "4": "Green", "5": "Cyan", "6": "Purple" };
      for (const [k, v] of Object.entries(colors)) d.addOption(k, v);
      if (!(a.color in colors)) d.addOption(a.color, a.color);
      d.setValue(a.color).onChange(async (v) => {
        a.color = v;
        await save();
      });
    });
  }
};
function emptyPermissionArgs() {
  return { read: "", plan: "", edit: "", full: "" };
}

// src/threads.ts
var import_obsidian4 = require("obsidian");

// src/threadFormat.ts
var CALLOUT_RE = /^>\s*\[!(you|agent)(?:\|([\w.-]+))?\][+-]?\s*(.*)$/i;
var COMMENT_LINE_RE = /^\s*%%.*%%\s*$/;
var REPLY_HINT = "%% Write your reply below, then click \u2709 on the card or run \u201CAgent Canvas: Send reply\u201D (Ctrl/Cmd+Enter). %%";
function stamp(d = /* @__PURE__ */ new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function quote(body) {
  return body.replace(/\s+$/, "").split("\n").map((l) => l.length ? `> ${l}` : ">").join("\n");
}
function formatMessage(role, name, body, agentId, when = /* @__PURE__ */ new Date()) {
  const tag = role === "you" ? "[!you]" : `[!agent|${agentId ?? "agent"}]`;
  return `> ${tag} ${name} \xB7 ${stamp(when)}
${quote(body || "_(empty)_")}`;
}
function frontmatterEnd(lines) {
  if (lines[0]?.trim() !== "---") return 0;
  for (let i = 1; i < lines.length; i++) if (lines[i].trim() === "---") return i + 1;
  return 0;
}
function parseThread(md) {
  const lines = md.split("\n");
  const fmEnd = frontmatterEnd(lines);
  const messages = [];
  let insertAt = -1;
  let i = fmEnd;
  while (i < lines.length) {
    const m = CALLOUT_RE.exec(lines[i]);
    if (!m) {
      i++;
      continue;
    }
    const body = [];
    let j = i + 1;
    while (j < lines.length && lines[j].startsWith(">")) {
      body.push(lines[j].replace(/^> ?/, ""));
      j++;
    }
    messages.push({ role: m[1].toLowerCase(), agent: m[2]?.toLowerCase(), header: m[3].trim(), body: body.join("\n").trim() });
    insertAt = j;
    i = j;
  }
  if (insertAt < 0) {
    insertAt = fmEnd;
    while (insertAt < lines.length && (lines[insertAt].startsWith("#") || lines[insertAt].trim() === "")) insertAt++;
  }
  const pending = lines.slice(insertAt).filter((l) => !COMMENT_LINE_RE.test(l)).join("\n").trim();
  return { frontmatterEnd: fmEnd, messages, insertAt, pending };
}
function insertMessage(md, message) {
  const p = parseThread(md);
  const lines = md.split("\n");
  const before = lines.slice(0, p.insertAt).join("\n").replace(/\s+$/, "");
  const after = lines.slice(p.insertAt).join("\n").replace(/^\s+/, "");
  return `${before}

${message}

${after || REPLY_HINT + "\n"}`;
}
function commitPending(md, userName = "You", when = /* @__PURE__ */ new Date()) {
  const p = parseThread(md);
  if (!p.pending) return null;
  const lines = md.split("\n");
  const before = lines.slice(0, p.insertAt).join("\n").replace(/\s+$/, "");
  const msg = formatMessage("you", userName, p.pending, void 0, when);
  return { md: `${before}

${msg}

${REPLY_HINT}
`, text: p.pending };
}
function yamlStr(s) {
  return JSON.stringify(s);
}
function buildThread(t) {
  const when = t.when ?? /* @__PURE__ */ new Date();
  const fm = [
    "---",
    "agent-canvas: thread",
    `agent: ${t.agentId}`,
    `canvas: ${yamlStr(t.canvas)}`,
    `node: ${yamlStr(t.node)}`,
    `context: [${t.context.map(yamlStr).join(", ")}]`,
    "status: agent-working",
    `created: ${yamlStr(stamp(when))}`,
    "---"
  ].join("\n");
  return `${fm}
# \u{1F4AC} ${t.title}

${formatMessage("you", t.userName ?? "You", t.userText, void 0, when)}

${REPLY_HINT}
`;
}
function transcript(messages, agentName) {
  return messages.map((m) => `### ${m.role === "you" ? "User" : agentName(m.agent)} (${m.header.split("\xB7").pop()?.trim() ?? ""})
${m.body}`).join("\n\n");
}

// src/agentRunner.ts
var import_child_process = require("child_process");
var os = __toESM(require("os"));
var path = __toESM(require("path"));
function fill(arg, vars) {
  return arg.replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
}
function splitArgs(s) {
  return s.split("\n").map((l) => l.trim()).filter(Boolean);
}
function buildPath(extra) {
  const home = os.homedir();
  const sep = process.platform === "win32" ? ";" : ":";
  const dirs = [
    ...extra.split(/[;:]/).filter(Boolean),
    path.join(home, ".local", "bin"),
    path.join(home, ".npm-global", "bin"),
    path.join(home, ".bun", "bin"),
    path.join(home, ".volta", "bin"),
    "/usr/local/bin",
    "/opt/homebrew/bin"
  ].map((d) => d.replace(/^~(?=$|\/)/, home));
  return [...dirs, process.env.PATH ?? ""].join(sep);
}
function parseOutput(output, stdout) {
  const out = stdout.trim();
  if (output !== "claude-json") return { reply: out };
  const start = out.indexOf("{");
  try {
    const j = JSON.parse(start >= 0 ? out.slice(start) : out);
    const reply = typeof j.result === "string" ? j.result : "";
    return { reply, session: j.session_id, error: j.is_error ? reply || j.subtype || "agent error" : void 0 };
  } catch {
    return { reply: out };
  }
}
/** Agent CLIs keep sessions per project folder, so a session can't be resumed after the folder setting changed. */
function sessionLost(res) {
  return !res.ok && !res.cancelled && /no conversation found|session.*not found/i.test(res.error ?? "");
}
function runAgent(input) {
  const { agent } = input;
  const vars = { ...input.vars, prompt: input.prompt, systemPrompt: input.systemPrompt, cwd: input.cwd, session: input.session ?? "" };
  const rawArgs = splitArgs(agent.args);
  const usesPromptArg = rawArgs.some((a) => a.includes("{prompt}"));
  const args = rawArgs.map((a) => fill(a, vars));
  if (input.session && agent.resumeArgs.trim()) args.push(...splitArgs(agent.resumeArgs).map((a) => fill(a, vars)));
  if (input.permission) args.push(...splitArgs(agent.permissionArgs?.[input.permission] ?? "").map((a) => fill(a, vars)));
  if (agent.dirArg) for (const d of input.addDirs ?? []) args.push(agent.dirArg, d);
  const child = (0, import_child_process.spawn)(agent.command, args, {
    cwd: input.cwd,
    env: { ...process.env, ...input.env, PATH: buildPath(input.extraPath) },
    shell: process.platform === "win32",
    windowsHide: true
  });
  let stdout = "", stderr = "", cancelled = false;
  child.stdout?.on("data", (b) => stdout += b.toString());
  child.stderr?.on("data", (b) => stderr += b.toString());
  if (!usesPromptArg) child.stdin?.end(input.prompt);
  else child.stdin?.end();
  const timer = window.setTimeout(() => {
    stderr += `
[agent-canvas] timed out after ${Math.round(input.timeoutMs / 6e4)} min`;
    child.kill("SIGTERM");
  }, input.timeoutMs);
  const done = new Promise((resolve) => {
    child.on("error", (err) => {
      window.clearTimeout(timer);
      const hint = err.code === "ENOENT" ? ` \u2014 \u201C${agent.command}\u201D not found. Set an absolute path or Extra PATH in Agent Canvas settings.` : "";
      resolve({ ok: false, reply: "", error: `${err.message}${hint}` });
    });
    child.on("close", (code) => {
      window.clearTimeout(timer);
      if (cancelled) return resolve({ ok: false, reply: "", cancelled: true, error: "Stopped by user" });
      const parsed = parseOutput(agent.output, stdout);
      const ok = code === 0 && !parsed.error && !!parsed.reply;
      const error = ok ? void 0 : parsed.error || stderr.trim().slice(-2e3) || `exited with code ${code} and no output`;
      resolve({ ok, reply: parsed.reply, session: parsed.session, error });
    });
  });
  return {
    child,
    done,
    cancel() {
      cancelled = true;
      child.kill("SIGTERM");
    }
  };
}

// src/prompt.ts
function canvasGuide(opts) {
  const kinds = KINDS.map((k) => `  - \`${k.prefixes[0]}:\` ${k.description}${k.color ? ` (colour ${k.color})` : ""}`).join("\n");
  const edges = EDGE_KINDS.filter((e) => e.color).map((e) => `  - "${e.words[0]}" \u2192 colour ${e.color}`).join("\n");
  return `# Agent Canvas conventions

The user plans and discusses work with you on an Obsidian Canvas (JSON Canvas). Use the canvas as a shared whiteboard:
draw plans, write notes, record decisions, and connect related things with labelled edges so the work is easy to follow visually.

## Tools (MCP server "agent-canvas")
- canvas_read: see nodes (ids, kinds, positions) and edges. Read before you change things.
- canvas_add: add text/file/link/group cards and edges in one call. Give nodes a \`ref\` to wire edges to them in the same call,
  and \`near\` (an existing id or ref) to place them next to something. Positions are optional; free space is found for you.
- canvas_update / canvas_remove: change or delete cards and edges (don't delete the user's cards unless asked).
- canvas_add_plan: draw a plan as a group of step cards chained with "then" edges. Update step status later with canvas_update (kind todo/doing/done).
- note_write: write a Markdown note (default folder "${opts.notesFolder}") and optionally put it on the canvas, linked to other cards.
- decision_record: when a decision is reached, save the decision-making process (context, options, choice, rationale, consequences)
  as a note in "${opts.decisionsFolder}", shown on the canvas as a purple card linked to what it decides.
- canvas_focus: zoom the user's view to a card you want them to look at.

## Colours (Obsidian presets: 1 red, 2 orange, 3 yellow, 4 green, 5 cyan, 6 purple)
Set \`kind\` on a node (or start a text card with the prefix) and the colour follows:
${kinds}
Edge labels pick colours too:
${edges}

## Shapes and styles (text cards only)
Set these on canvas_add nodes or with canvas_update; "" resets one. They are for you to use wherever they make a canvas easier to read, not only in diagrams.
- \`shape\`: ${SHAPES.map((x) => x.id).join(", ")}. Leave it out for a normal card.
- \`color\` is the outline, \`fill\` the background ("1"-"6", #rrggbb or "none"). Without \`fill\` a card gets a light tint of its colour; set it to make key cards stand out.
- \`fillStyle\`: solid, hachure, cross-hatch. \`strokeStyle\`: solid, dashed, dotted. \`strokeWidth\`: thin, bold, extra. \`sloppiness\`: hand-drawn.
- Give each style one meaning and keep to it: for example dashed = proposed, optional or outside the system; hachure = planned, not built yet;
  bold = the main path or the card to read first; hand-drawn = a rough idea. Two or three styles per canvas is enough. Explain them in the legend.
- Keep plan steps, comm: cards and cards with long text as normal cards. When you restyle the user's cards, change only what they asked for.

## Diagrams
Draw a diagram on the canvas when the user asks for one, or when the answer is best explained as one even if they didn't ask:
system designs and architecture, request paths, data flows, pipelines, sequences, state machines, dependencies, data models, decision trees.
Skip it for simple facts, short answers and small edits. If the user asked for a specific format, use that instead.
- Build it from real cards joined by edges, never as ASCII art or one big text card. Use Mermaid in a note only if the user asks for it
  or cards can't show it clearly; then make the note's card large enough to read the diagram.
- One card per component, step or state: a **bold name** plus one to three short lines on what it does. Name real files, services or endpoints when you know them.
- Connect every card. Point each edge the way the request or data moves and label it with what happens ("POST /login", "reads", "on cache miss").
  Number the labels ("1. ...", "2. ...") when order matters.
- Colour every card and every edge by role, using \`color\` and not \`kind\` (\`kind\` adds a prefix like "todo:" to the text):
  5 cyan = clients, users, entry points; 4 green = services, application logic; 6 purple = databases, caches, storage;
  2 orange = queues, jobs, async work; 3 yellow = external or third-party systems, decision points; 1 red = errors, failure paths, security boundaries.
  Give an edge the colour of the flow it belongs to: 5 for the main request path, 4 for responses and success, 2 for async, 1 for errors, 6 for data access.
  If these roles don't fit the subject, choose others, and use each colour for one meaning only.
- Give text cards a \`shape\` by role: cylinder = databases and storage, diamond = decisions, ellipse or pill = start and end points,
  hexagon = external systems, note = remarks; leave ordinary components without one. Text gets half the width and height in a diamond
  and about 70% in an ellipse, so make those cards larger or leave the size out.
- Add a small legend card saying what the colours, shapes and line styles mean, placed beside the diagram. It is the only card that needs no edge.
- Lay it out in one direction (left to right for request paths, top to bottom for hierarchies) with explicit x, y, width and height, in free space
  next to the card it answers. Size cards so all text shows without scrolling (usually 260-360 wide). Leave at least 160 px between connected cards,
  and more for long labels (about 8 px per character plus 80), so labels and arrows stay readable. Cards must not overlap and edges should not cross cards.
- Put related parts (e.g. "Backend", "Data layer") inside labelled group cards, listed before the cards they contain and large enough to leave 40 px around them.
- Add all cards and edges in one canvas_add call, link the diagram to the card it answers, then check it with canvas_read and fix overlaps.
- Over about 15 cards, draw an overview first and put detail in separate groups.

## Style
- Keep cards short (a title line in **bold** plus a few bullets). Put long content in notes (note_write) and link them.
- Connect every new card to something: what it answers, implements, blocks or depends on.
- Prefer updating existing cards over piling up duplicates.
- Cards starting with "comm:" are the user's comments to an agent; leave them alone, the plugin turns them into threads.`;
}
function systemPrompt(guide, p) {
  const fallback = p.mcpAvailable ? "" : `

The agent-canvas MCP tools are NOT available in this run. If you need to change the canvas, edit the JSON Canvas file directly at ${p.canvasAbs} (keep existing ids; add nodes with unique 16-hex ids).`;
  return `You are replying inside an Obsidian Agent Canvas thread.
Your final message is posted automatically into the thread note as your reply: write it in Markdown, conversational and concise,
and do not call thread_reply for this thread. If the answer is best shown as a diagram, draw it on the canvas as connected, colour-coded cards (see "Diagrams" below)
and keep the reply to a short summary of it. Mention what you changed on the canvas (by card title) so the user can find it.

${guide}${fallback}`;
}
function userPrompt(p) {
  const where = `Canvas: ${p.canvasPath}
Thread note: ${p.threadPath}
Vault folder: ${p.vaultPath}

${p.access}`;
  if (p.resumed) {
    return `${where}

The user replied in the thread:

${p.latest}

## Cards the thread is connected to (current state)
${p.contextBlocks || "(none)"}

## Canvas overview (current state)
${p.canvasSummary}`;
  }
  return `${where}

The user left a comment on the canvas, which started this thread with you (${p.agentName}).

## Conversation so far
${p.transcript}

## Cards the comment is connected to
${p.contextBlocks || "(none \u2014 the comment is about the canvas as a whole)"}

## Canvas overview
${p.canvasSummary}

Reply to the user's latest message. Use the canvas tools when drawing, planning or recording something helps.`;
}
function cardSystemPrompt(guide, p) {
  const fallback = p.mcpAvailable ? "" : `

The agent-canvas MCP tools are NOT available in this run. If you must change the canvas, edit ${p.canvasAbs} directly.`;
  return `You are chatting with the user inside a single Obsidian Canvas card (id ${p.cardId}).
Your final message is inserted into that card as ONE line after your name, so keep it SHORT: 1\u20132 sentences, under ~300 characters,
plain text or inline Markdown only (no headings, lists, tables or line breaks). Never start your reply with an emoji followed by ":" (the plugin adds your marker).
If the user asks for a diagram, or the answer is best explained by one (system design, request path, data flow...), draw it on the canvas as connected,
colour-coded cards linked to card ${p.cardId} (see "Diagrams" below); the length limit is only for your reply, not for the diagram.
If you need more room (plans, details, code), put it on the canvas instead \u2014 canvas_add / canvas_add_plan / note_write linked to card ${p.cardId} \u2014
and say in your short reply what you added. Record decisions with decision_record (link_from: ["${p.cardId}"]).

${guide}${fallback}`;
}
function cardUserPrompt(p) {
  const where = `Canvas: ${p.canvasPath}
Card: ${p.cardId}
Vault folder: ${p.vaultPath}

${p.access}`;
  const ctx = `## Cards linked to the chat card (context)
${p.contextBlocks || "(none \u2014 the message is about the canvas as a whole)"}

## Canvas overview
${p.canvasSummary}`;
  if (p.resumed) return `${where}

The user's next message in the card:

${p.latest}

${ctx}`;
  return `${where}

## Chat so far (in the card)
${p.transcript || "(this is the first message)"}

## User's new message
${p.latest}

${ctx}

Reply briefly.`;
}

// src/cardChat.ts
var PLACEHOLDER = "\u23F3 thinking\u2026";
var COMM_PREFIX = /^\s*comm(?:\s*[@(]\s*([\w.-]+)\s*\)?)?\s*:\s*/i;
var VS16 = /\uFE0F/g;
function makeMatcher(agents) {
  const byEmoji = agents.filter((a) => a.emoji && a.emoji.trim()).map((a) => ({ id: a.id, emoji: a.emoji.trim().replace(VS16, "") })).sort((x, y) => y.emoji.length - x.emoji.length);
  const ids = new Set(agents.map((a) => a.id.toLowerCase()));
  return (line) => {
    const legacy = /^@([\w.-]+):\s?/.exec(line);
    if (legacy && ids.has(legacy[1].toLowerCase())) return { agent: legacy[1].toLowerCase(), prefixLength: legacy[0].length, text: line.slice(legacy[0].length) };
    const plain = line.replace(VS16, "");
    for (const a of byEmoji) {
      if (!plain.startsWith(a.emoji)) continue;
      const rest = /^\s*:\s?/.exec(plain.slice(a.emoji.length));
      if (!rest) continue;
      let consumed = 0, i = 0;
      const want = a.emoji.length + rest[0].length;
      while (consumed < want && i < line.length) {
        if (line[i] !== "\uFE0F") consumed++;
        i++;
      }
      while (line[i] === "\uFE0F") i++;
      return { agent: a.id, prefixLength: i, text: line.slice(i) };
    }
    return null;
  };
}
function markerFor(a) {
  return a.emoji && a.emoji.trim() ? a.emoji.trim() : `@${a.id}`;
}
function parseCardChat(text, match) {
  const m = COMM_PREFIX.exec(text);
  if (!m) return null;
  const lines = text.slice(m[0].length).split("\n");
  const messages = [];
  let buf = [];
  let busy = false;
  const flush = () => {
    const t = buf.join("\n").trim();
    if (t) messages.push({ role: "you", text: t });
    buf = [];
  };
  for (const line of lines) {
    const a = match(line);
    if (a) {
      flush();
      busy = a.text.startsWith("\u23F3");
      messages.push({ role: "agent", agent: a.agent, text: a.text.trim() });
    } else {
      buf.push(line);
      if (line.trim()) busy = false;
    }
  }
  const pending = buf.join("\n").trim();
  return { agent: m[1]?.toLowerCase(), messages, pending, busy: busy && !pending, replies: messages.filter((x) => x.role === "agent" && !x.text.startsWith("\u23F3")).length };
}
function appendPlaceholder(text, marker) {
  return `${text.replace(/\s+$/, "")}
${marker}: ${PLACEHOLDER}`;
}
function flattenReply(reply) {
  return reply.split("\n").map((l) => l.trim().replace(/^[-*+]\s+/, "\u2022 ").replace(/^#{1,6}\s+/, "")).filter(Boolean).join(" ").replace(/\s{2,}/g, " ").trim();
}
function replaceAgentLine(text, match, line, startsWith = "\u23F3") {
  const lines = text.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const a = match(lines[i]);
    if (a && a.text.startsWith(startsWith)) {
      lines[i] = line;
      return lines.join("\n");
    }
  }
  return null;
}
function fillPlaceholder(text, marker, reply, match) {
  const line = `${marker}: ${flattenReply(reply) || "_(no reply)_"}`;
  return replaceAgentLine(text, match, line) ?? `${text.replace(/\s+$/, "")}
${line}`;
}
function estimateHeight(text, width) {
  const perLine = Math.max(20, Math.floor((width - 40) / 8.5));
  const rows = text.split("\n").reduce((acc, l) => acc + Math.max(1, Math.ceil(l.length / perLine)), 0);
  return Math.min(900, Math.max(80, 40 + rows * 26));
}
function minimalChange(a, b) {
  if (a === b) return null;
  let s = 0;
  while (s < a.length && s < b.length && a[s] === b[s]) s++;
  let ea = a.length, eb = b.length;
  while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) {
    ea--;
    eb--;
  }
  return { from: s, to: ea, insert: b.slice(s, eb) };
}

// src/threads.ts
var import_view = require("@codemirror/view");
var fs2 = __toESM(require("fs"));
var ThreadController = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.running = /* @__PURE__ */ new Map();
    this.inFlight = /* @__PURE__ */ new Set();
    // "canvasPath#nodeId" being converted
    this.scanTimers = /* @__PURE__ */ new Map();
    this.failed = /* @__PURE__ */ new Map();
    // key → card text that failed; retried once the text changes or on Send now
    this.forced = /* @__PURE__ */ new Set();
    this.isKnownAgent = (id) => this.settings.agents.some((a) => a.id === id);
  }
  get app() {
    return this.plugin.app;
  }
  get settings() {
    return this.plugin.settings;
  }
  vaultPath() {
    const a = this.app.vault.adapter;
    return a instanceof import_obsidian4.FileSystemAdapter ? a.getBasePath() : "";
  }
  agent(id) {
    const s = this.settings;
    return s.agents.find((a) => a.id === id && a.enabled) ?? s.agents.find((a) => a.id === s.defaultAgent) ?? s.agents[0];
  }
  agentName(id) {
    return this.settings.agents.find((a) => a.id === id)?.name ?? id ?? "Agent";
  }
  // ---------- thread metadata ----------
  meta(file) {
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    if (!fm || fm["agent-canvas"] !== "thread") return null;
    return {
      file,
      agent: String(fm.agent ?? this.settings.defaultAgent),
      canvas: String(fm.canvas ?? ""),
      node: String(fm.node ?? ""),
      status: this.running.has(file.path) ? "agent-working" : fm.status ?? "waiting-user",
      session: fm.session ? String(fm.session) : void 0,
      title: file.basename
    };
  }
  isThread(file) {
    return !!file && file.extension === "md" && !!this.meta(file);
  }
  allThreads() {
    return this.app.vault.getMarkdownFiles().map((f) => this.meta(f)).filter((m) => !!m).sort((a, b) => b.file.stat.mtime - a.file.stat.mtime);
  }
  /** Card chats and threads on a canvas; for a note, the thread it is, and the chats connected to it on any canvas. Newest first. */
  async conversationsFor(path2) {
    const file = this.app.vault.getAbstractFileByPath(path2);
    if (!(file instanceof import_obsidian4.TFile)) return [];
    const out = /* @__PURE__ */ new Map();
    const threads = this.allThreads();
    const match = this.lineMatcher();
    const addThread = (t) => out.set(t.file.path, { key: t.file.path, kind: "thread", file: t.file, canvas: t.canvas, node: t.node, title: t.title, agent: this.agent(t.agent), status: t.status, when: stamp(new Date(t.file.stat.mtime)) });
    const addCard = (canvas, n) => {
      const chat = n.type === "text" ? parseCardChat(n.text ?? "", match) : null;
      if (!chat || !chat.messages.length && !chat.pending) return;
      const key = this.cardKey(canvas.path, n.id);
      const st = this.cardState(canvas.path, n.id);
      const last = chat.messages[chat.messages.length - 1];
      let status = st?.status ?? (chat.replies ? "waiting-user" : "unsent");
      if (status !== "agent-working" && (chat.busy || last?.text.startsWith("\u26A0\uFE0F"))) status = "error";
      out.set(key, {
        key,
        kind: "card",
        canvas: canvas.path,
        node: n.id,
        title: titleFrom(chat.messages.find((m) => m.role === "you")?.text ?? chat.pending, 14),
        agent: this.agent(chat.agent ?? st?.agent),
        status,
        when: this.settings.cardChats[key]?.updated ?? "",
        messages: chat.messages,
        pending: chat.pending
      });
    };
    if (file.extension === "canvas") {
      const data = await readCanvas(this.app, file);
      const onCanvas = new Set(data.nodes.filter((n) => n.type === "file").map((n) => n.file));
      for (const t of threads) if (t.canvas === path2 || onCanvas.has(t.file.path)) addThread(t);
      for (const n of data.nodes) addCard(file, n);
    } else {
      for (const t of threads) if (t.file.path === path2) addThread(t);
      const quoted = JSON.stringify(path2);
      for (const c of this.app.vault.getFiles().filter((f) => f.extension === "canvas")) {
        try {
          if (!liveCanvasFor(this.app, c.path) && !(await this.app.vault.cachedRead(c)).includes(quoted)) continue;
          const data = await readCanvas(this.app, c);
          for (const own of data.nodes.filter((n) => n.type === "file" && n.file === path2)) {
            for (const n of neighbours(data, own.id)) {
              addCard(c, n);
              const t = n.type === "file" && threads.find((x) => x.file.path === n.file);
              if (t) addThread(t);
            }
          }
        } catch (e) {
          console.warn(`[agent-canvas] could not read ${c.path}`, e);
        }
      }
    }
    return Array.from(out.values()).sort((a, b) => b.when.localeCompare(a.when));
  }
  /** Continue a conversation from the side panel. Without text: send its draft or retry. Returns false when nothing was sent. */
  async sendToConversation(c, text) {
    if (this.running.has(c.key)) {
      new import_obsidian4.Notice(`${c.agent.name} is still answering in this chat.`);
      return false;
    }
    const { missing } = this.accessFor(c.canvas);
    if (missing.length) {
      new import_obsidian4.Notice(`Agent Canvas: folder not found: ${missing.join(", ")}. Fix it with the folder icon in the panel.`, 1e4);
      return false;
    }
    if (c.kind === "thread") {
      if (text) {
        await this.app.vault.process(c.file, (md) => insertMessage(md, formatMessage("you", this.settings.userName, text)));
        void this.dispatch(c.file);
      } else void this.sendReply(c.file);
      return true;
    }
    const file = this.app.vault.getAbstractFileByPath(c.canvas);
    if (!(file instanceof import_obsidian4.TFile) || await this.cardText(file, c.node) === null) {
      new import_obsidian4.Notice("This card is no longer on the canvas.");
      return false;
    }
    if (text && !await this.updateCardText(file, c.node, (t) => `${t.replace(/\s+$/, "")}
${text}`)) return false;
    if (this.settings.chatMode === "note" && !c.messages.some((m) => m.role === "agent")) this.sendCommNow(file, c.node);
    else void this.sendCardChat(file, c.node);
    return true;
  }
  /** Keep card chats and threads attached to a canvas that was renamed or moved. */
  async canvasRenamed(path2, old) {
    const chats = this.settings.cardChats;
    let moved = false;
    for (const key of Object.keys(chats)) {
      if (!key.startsWith(`${old}#`)) continue;
      chats[path2 + key.slice(old.length)] = chats[key];
      delete chats[key];
      moved = true;
    }
    if (moved) await this.plugin.saveSettings();
    for (const t of this.allThreads()) if (t.canvas === old) await this.app.fileManager.processFrontMatter(t.file, (fm) => {
      fm.canvas = path2;
    });
  }
  async setStatus(file, status, extra = {}) {
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      fm.status = status;
      fm.updated = stamp();
      for (const [k, v] of Object.entries(extra)) fm[k] = v;
    });
    this.plugin.onThreadsChanged();
  }
  // ---------- canvas scanning ----------
  scheduleScan(file, delay = 700) {
    const prev = this.scanTimers.get(file.path);
    if (prev) window.clearTimeout(prev);
    this.scanTimers.set(file.path, window.setTimeout(() => {
      this.scanTimers.delete(file.path);
      this.scan(file).catch((e) => console.error("[agent-canvas] scan failed", e));
    }, delay));
  }
  // "canvasPath#nodeId" the user asked to send without a connection
  isSending(nodeId) {
    const has = (set) => Array.from(set).some((k) => k.endsWith(`#${nodeId}`));
    return has(this.inFlight) || has(this.forced);
  }
  /** Send a comm: card now, with whatever it is connected to as context (none = the whole canvas). */
  sendCommNow(file, nodeId) {
    if (this.settings.chatMode === "card") return void this.sendCardChat(file, nodeId);
    this.forced.add(`${file.path}#${nodeId}`);
    this.scheduleScan(file, 0);
  }
  // ---------- chat inside the comm: card ----------
  cardKey(canvasPath, nodeId) {
    return `${canvasPath}#${nodeId}`;
  }
  /** Recognises agent reply lines ("🦀: …", or the older "@claude: …") in comm: cards. */
  lineMatcher() {
    return makeMatcher(this.settings.agents);
  }
  cardState(canvasPath, nodeId) {
    const key = this.cardKey(canvasPath, nodeId);
    if (this.running.has(key)) return { status: "agent-working", agent: this.running.get(key).agent.id };
    const st = this.settings.cardChats[key];
    return st ? { status: st.status, agent: st.agent } : null;
  }
  /**
   * A handle on the editor of a card the user is currently typing in, if any. Tries Obsidian's editor object first
   * (its .cm is the CodeMirror view), then CodeMirror's DOM lookup, then Obsidian's Editor API.
   */
  cardEditor(canvasPath, nodeId) {
    const node = liveCanvasFor(this.app, canvasPath)?.nodes?.get?.(nodeId);
    if (!node?.isEditing) return null;
    const isView = (v) => !!v && typeof v.dispatch === "function" && !!v.state?.doc;
    const fromView = (v) => ({ get: () => v.state.doc.toString(), change: (c) => v.dispatch({ changes: c }) });
    const ed = node.child?.editor;
    if (isView(ed?.cm)) return fromView(ed.cm);
    const cmEl = node.nodeEl?.querySelector(".cm-editor") ?? null;
    if (cmEl) {
      try {
        const v = import_view.EditorView.findFromDOM(cmEl);
        if (isView(v)) return fromView(v);
      } catch {
      }
    }
    if (ed && typeof ed.getValue === "function" && typeof ed.replaceRange === "function" && typeof ed.offsetToPos === "function") {
      return { get: () => ed.getValue(), change: (c) => ed.replaceRange(c.insert, ed.offsetToPos(c.from), ed.offsetToPos(c.to)) };
    }
    return null;
  }
  async cardText(file, nodeId) {
    const ed = this.cardEditor(file.path, nodeId);
    if (ed) return ed.get();
    const n = getNode(await readCanvas(this.app, file), nodeId);
    return n?.type === "text" ? n.text ?? "" : null;
  }
  /**
   * Change a card's text. If the user is typing in it, edit through their editor (keeps their text and cursor).
   * Never rewrites a card that is being edited from the canvas copy (that copy lags behind the editor and would
   * erase what they just typed): if no editor handle is available, wait until they click away.
   */
  async updateCardText(file, nodeId, fn) {
    for (let i = 0; ; i++) {
      const ed = this.cardEditor(file.path, nodeId);
      if (ed) {
        const cur = ed.get();
        const ch = minimalChange(cur, fn(cur));
        if (ch) ed.change(ch);
        return true;
      }
      if (!isEditingNode(this.app, file.path, nodeId)) break;
      if (i === 0) console.info("[agent-canvas] card is being edited and its editor isn't reachable; will update it when you click away");
      if (i > 1200) return false;
      await new Promise((r) => window.setTimeout(r, 500));
    }
    await mutateCanvas(this.app, file, (d) => {
      const n = getNode(d, nodeId);
      if (!n || n.type !== "text") return false;
      n.text = fn(n.text ?? "");
      n.height = Math.max(n.height, estimateHeight(n.text, n.width));
    });
    return true;
  }
  async sendCardChat(file, nodeId, liveText) {
    const key = this.cardKey(file.path, nodeId);
    if (this.running.has(key)) return void new import_obsidian4.Notice("The agent is still answering in this card.");
    const text = liveText ?? await this.cardText(file, nodeId);
    const chat = text ? parseCardChat(text, this.lineMatcher()) : null;
    if (!chat) return;
    const pre = this.accessFor(file.path);
    if (pre.missing.length) return void new import_obsidian4.Notice(`Agent Canvas: folder not found: ${pre.missing.join(", ")}. Fix it in the agent access settings of this canvas (gear icon) or its folder (right-click).`, 1e4);
    const st = this.settings.cardChats[key];
    const agent = this.agent(chat.agent ?? st?.agent);
    const lastAgent = [...chat.messages].reverse().find((m) => m.role === "agent");
    const retry = !chat.pending && !!lastAgent?.text.startsWith("\u26A0\uFE0F");
    if (!chat.pending && !retry) return void new import_obsidian4.Notice("Write your message on a new line in the card first.");
    let retryPlaced = Promise.resolve(true);
    if (retry) {
      chat.messages.pop();
      const lastYou = [...chat.messages].reverse().find((m) => m.role === "you");
      if (!lastYou) return void new import_obsidian4.Notice("Nothing to retry.");
      chat.pending = lastYou.text;
      chat.messages = chat.messages.slice(0, chat.messages.lastIndexOf(lastYou));
      retryPlaced = this.updateCardText(file, nodeId, (t) => replaceAgentLine(t, this.lineMatcher(), `${markerFor(agent)}: \u23F3 thinking\u2026`, "\u26A0\uFE0F") ?? appendPlaceholder(t, markerFor(agent)));
    }
    const placed = retry ? retryPlaced : this.updateCardText(file, nodeId, (t) => appendPlaceholder(t, markerFor(agent)));
    const data = await readCanvas(this.app, file);
    const vaultPath = this.vaultPath();
    const access = this.accessFor(file.path);
    const cwd = access.cwd;
    const mcp = this.plugin.server?.running ?? false;
    const resumed = !!st?.session && st.agent === agent.id && !!agent.resumeArgs.trim();
    const transcriptText = chat.messages.map((m) => `${m.role === "you" ? "User" : this.agentName(m.agent)}: ${m.text}`).join("\n");
    const parts = {
      agentName: agent.name,
      canvasPath: file.path,
      canvasAbs: vaultPath ? `${vaultPath}/${file.path}` : file.path,
      cwd,
      vaultPath,
      mcpAvailable: mcp,
      transcript: transcriptText,
      latest: chat.pending,
      contextBlocks: await this.contextBlocks(data, nodeId, []),
      canvasSummary: summarize(data),
      resumed,
      cardId: nodeId,
      access: this.accessText(access)
    };
    const start = () => runAgent({
      agent,
      prompt: cardUserPrompt(parts),
      systemPrompt: cardSystemPrompt(canvasGuide(this.settings), { ...parts, notesFolder: this.settings.notesFolder }),
      cwd,
      addDirs: access.dirs,
      permission: access.permission,
      session: parts.resumed ? st.session : void 0,
      timeoutMs: this.settings.timeoutMinutes * 6e4,
      extraPath: this.settings.extraPath,
      vars: { mcpConfig: this.plugin.mcpConfigPath(), mcpUrl: this.plugin.mcpUrl(), mcpToken: this.settings.mcpToken, thread: "", canvas: file.path },
      env: { AGENT_CANVAS_URL: this.plugin.mcpUrl(), AGENT_CANVAS_TOKEN: this.settings.mcpToken, AGENT_CANVAS_CANVAS: file.path, AGENT_CANVAS_CARD: nodeId }
    });
    const run = { handle: start(), repliedViaTool: false, agent };
    this.running.set(key, run);
    this.plugin.onThreadsChanged();
    let res = await run.handle.done;
    if (parts.resumed && sessionLost(res)) {
      parts.resumed = false;
      run.handle = start();
      res = await run.handle.done;
    }
    this.running.delete(key);
    const reply = res.ok || res.reply ? res.reply : res.cancelled ? "\u23F9 stopped" : `\u26A0\uFE0F failed: ${res.error?.split("\n")[0].slice(0, 200)} \u2014 fix it and press \u2709 to retry`;
    await placed;
    await this.updateCardText(file, nodeId, (t) => fillPlaceholder(t, markerFor(agent), reply, this.lineMatcher()));
    this.settings.cardChats[key] = {
      agent: agent.id,
      session: res.session ?? st?.session,
      status: res.ok || res.cancelled ? "waiting-user" : "error",
      updated: stamp()
    };
    await this.plugin.saveSettings();
    this.plugin.onThreadsChanged();
    if (!res.ok && !res.cancelled) new import_obsidian4.Notice(`${agent.name} failed: ${res.error?.slice(0, 200)}`, 8e3);
  }
  stopCard(canvasPath, nodeId) {
    this.running.get(this.cardKey(canvasPath, nodeId))?.handle.cancel();
  }
  async resolveCard(canvasPath, nodeId) {
    const key = this.cardKey(canvasPath, nodeId);
    this.running.get(key)?.handle.cancel();
    const st = this.settings.cardChats[key] ?? { agent: this.settings.defaultAgent, status: "resolved", updated: stamp() };
    this.settings.cardChats[key] = { ...st, status: "resolved", updated: stamp() };
    await this.plugin.saveSettings();
    this.plugin.onThreadsChanged();
  }
  async reopenCard(canvasPath, nodeId) {
    const st = this.settings.cardChats[this.cardKey(canvasPath, nodeId)];
    if (st) {
      st.status = "waiting-user";
      await this.plugin.saveSettings();
      this.plugin.onThreadsChanged();
    }
  }
  async scan(file) {
    const data = await readCanvas(this.app, file);
    let retry = false;
    for (const n of data.nodes) {
      if (n.type !== "text") continue;
      const comm = parseComm(n.text);
      if (!comm || !comm.body) continue;
      const key = `${file.path}#${n.id}`;
      if (this.inFlight.has(key)) continue;
      if (isEditingNode(this.app, file.path, n.id)) {
        retry = true;
        continue;
      }
      const links = neighbours(data, n.id);
      const forced = this.forced.delete(key);
      if (!forced && this.failed.get(key) === n.text) continue;
      if (!forced && !(this.settings.sendMode === "connect" && links.length > 0)) continue;
      if (this.settings.chatMode === "card") {
        const chat = parseCardChat(n.text ?? "", this.lineMatcher());
        if (chat && chat.replies === 0 && !chat.busy && !this.running.has(key)) void this.sendCardChat(file, n.id, n.text);
        continue;
      }
      this.inFlight.add(key);
      try {
        const threadNode = links.find((l) => l.type === "file" && l.file && this.isThread(this.app.vault.getAbstractFileByPath(l.file)));
        if (threadNode) await this.replyFromCard(file, n, threadNode, comm.body);
        else await this.createThread(file, { text: comm.body, agentId: comm.agent, contextIds: links.map((l) => l.id), replaceNodeId: n.id });
      } catch (e) {
        console.error("[agent-canvas]", e);
        this.failed.set(key, n.text ?? "");
        new import_obsidian4.Notice(`Agent Canvas: could not start thread \u2014 ${e.message}`);
      } finally {
        this.inFlight.delete(key);
      }
    }
    if (this.settings.autoColor) {
      const changed = applySemanticColors(structuredClone(data));
      if (changed) await mutateCanvas(this.app, file, (d) => applySemanticColors(d) > 0 && void 0);
    }
    if (retry) this.scheduleScan(file, 2e3);
  }
  // ---------- creating threads ----------
  async ensureFolder(path2) {
    const parts = (0, import_obsidian4.normalizePath)(path2).split("/");
    let cur = "";
    for (const p of parts) {
      cur = cur ? `${cur}/${p}` : p;
      if (!this.app.vault.getAbstractFileByPath(cur)) await this.app.vault.createFolder(cur).catch(() => void 0);
    }
  }
  async uniquePath(folder, base, ext = "md") {
    await this.ensureFolder(folder);
    let p = (0, import_obsidian4.normalizePath)(`${folder}/${base}.${ext}`);
    for (let i = 2; this.app.vault.getAbstractFileByPath(p); i++) p = (0, import_obsidian4.normalizePath)(`${folder}/${base} ${i}.${ext}`);
    return p;
  }
  async createThread(canvasFile, opts) {
    const agent = this.agent(opts.agentId);
    const title = titleFrom(opts.text);
    const folder = `${this.settings.threadsFolder}/${canvasFile.basename}`;
    const path2 = await this.uniquePath(folder, slugify(title));
    let nodeId = opts.replaceNodeId ?? "";
    const placeholder = await mutateCanvas(this.app, canvasFile, (d) => {
      if (opts.replaceNodeId) {
        const n = getNode(d, opts.replaceNodeId);
        if (!n) throw new Error("comment card disappeared");
        const keepX = n.x, keepY = n.y;
        for (const k of Object.keys(n)) if (!["id"].includes(k)) delete n[k];
        Object.assign(n, { type: "file", file: path2, x: keepX, y: keepY, width: 440, height: 360 });
        if (agent.color) n.color = agent.color;
        for (const e of edgesOf(d, n.id)) {
          if (!e.label) e.label = "comments on";
        }
        return n.id;
      }
      const ctx = opts.contextIds.map((id) => getNode(d, id)).filter((n) => !!n);
      const pos = findFreeSpot(d, 440, 360, bbox(ctx), "right");
      const node = { id: genId(), type: "file", file: path2, x: pos.x, y: pos.y, width: 440, height: 360 };
      if (agent.color) node.color = agent.color;
      d.nodes.push(node);
      for (const c of ctx) addEdge(d, { from: node.id, to: c.id, label: "comments on" });
      return node.id;
    });
    nodeId = placeholder;
    const md = buildThread({ title, agentId: agent.id, canvas: canvasFile.path, node: nodeId, context: opts.contextIds, userText: opts.text, userName: this.settings.userName });
    const file = await this.app.vault.create(path2, md);
    this.plugin.onThreadsChanged();
    void this.dispatch(file, agent.id);
    return file;
  }
  /** A comm: card connected to an existing thread card becomes a reply in that thread. */
  async replyFromCard(canvasFile, card, threadNode, text) {
    const file = this.app.vault.getAbstractFileByPath(threadNode.file);
    const m = this.meta(file);
    if (m && this.running.has(file.path)) {
      new import_obsidian4.Notice(`${this.agentName(m.agent)} is still working on \u201C${file.basename}\u201D. Your card will be sent when you connect it again.`);
      return;
    }
    await this.app.vault.process(file, (md) => insertMessage(md, formatMessage("you", this.settings.userName, text)));
    await mutateCanvas(this.app, canvasFile, (d) => {
      d.nodes = d.nodes.filter((n) => n.id !== card.id);
      d.edges = d.edges.filter((e) => e.fromNode !== card.id && e.toNode !== card.id);
    });
    void this.dispatch(file, parseComm(card.text)?.agent);
  }
  // ---------- replies ----------
  async sendReply(file) {
    if (!this.isThread(file)) return void new import_obsidian4.Notice("This note isn't an Agent Canvas thread.");
    if (this.running.has(file.path)) return void new import_obsidian4.Notice("The agent is still working on this thread.");
    let sent = false;
    await this.app.vault.process(file, (md) => {
      const c = commitPending(md, this.settings.userName);
      if (!c) return md;
      sent = true;
      return c.md;
    });
    if (!sent) {
      const m = this.meta(file);
      if (m?.status === "error") return void this.dispatch(file);
      return void new import_obsidian4.Notice("Write your reply at the bottom of the thread note first.");
    }
    await this.dispatch(file);
  }
  async resolve(file) {
    this.stop(file);
    await this.setStatus(file, "resolved");
    new import_obsidian4.Notice(`Resolved \u201C${file.basename}\u201D`);
  }
  stop(file) {
    this.running.get(file.path)?.handle.cancel();
  }
  /** Called by the MCP thread_reply tool. */
  async appendAgentReply(file, message, status) {
    const m = this.meta(file);
    const agentId = m?.agent ?? this.settings.defaultAgent;
    await this.app.vault.process(file, (md) => insertMessage(md, formatMessage("agent", this.agentName(agentId), message, agentId)));
    const run = this.running.get(file.path);
    if (run) run.repliedViaTool = true;
    else await this.setStatus(file, status ?? "waiting-user");
  }
  cwdFor(canvasPath) {
    return this.accessFor(canvasPath).cwd;
  }
  /** What agents get for a canvas or folder: its own settings, over its parent folders' (nearest first), over the global defaults. */
  accessFor(path2) {
    const own = this.settings.canvasConfig[path2] ?? this.settings.folderConfig[path2];
    const c = mergeAccess(inheritedAccess(this.settings, path2), own);
    const vault = this.vaultPath();
    const cwd = c.cwd || this.settings.defaultCwd || vault || process.cwd();
    const includeVault = c.includeVault ?? this.settings.defaultIncludeVault;
    const dirs = [...c.dirs ?? []];
    if (includeVault && vault && vault !== cwd) dirs.push(vault);
    const unique = Array.from(new Set(dirs.map((d) => d.trim()).filter((d) => d && d !== cwd)));
    const permission = c.permission ?? this.settings.defaultPermission;
    const missing = [cwd, ...unique].filter((d) => !fs2.existsSync(d));
    return { cwd, repoUrl: c.repoUrl, dirs: unique, permission, missing, inheritedFrom: c.from.cwd };
  }
  /** One paragraph telling the agent where it may look and what it may do. */
  accessText(a) {
    const what = {
      read: "READ ONLY: you may read and search files and use the canvas tools, but you cannot edit files or run commands. Suggest changes instead (or put them in a note on the canvas).",
      plan: "PLAN ONLY: explore and propose plans; do not change files.",
      edit: "You MAY edit and create files in these folders. You cannot run shell commands.",
      full: "FULL ACCESS: you may edit files and run commands. Be careful and say what you changed."
    };
    const dirs = a.dirs.length ? `
You may also read${a.permission === "edit" || a.permission === "full" ? "/edit" : ""} these folders:
${a.dirs.map((d) => `- ${d}`).join("\n")}` : "";
    return `## Files you can use
Working folder (project): ${a.cwd}${a.repoUrl ? `
Repository URL: ${a.repoUrl}` : ""}${dirs}
${what[a.permission]}
Use these files to answer the user \u2014 read the relevant code or notes instead of guessing, and say which files you looked at.`;
  }
  async contextBlocks(data, threadNodeId, fallbackIds) {
    const max = this.settings.maxContextChars;
    let nodes = neighbours(data, threadNodeId);
    if (!nodes.length) nodes = fallbackIds.map((id) => getNode(data, id)).filter((n) => !!n);
    const out = [];
    for (const n of nodes) {
      const edge = data.edges.find((e) => e.fromNode === n.id && e.toNode === threadNodeId || e.toNode === n.id && e.fromNode === threadNodeId);
      const head = `### ${describeNode(n, 80)}${edge?.label ? ` \u2014 edge "${edge.label}"` : ""}`;
      let body = "";
      if (n.type === "text") body = n.text ?? "";
      else if (n.type === "file" && n.file) {
        const f = this.app.vault.getAbstractFileByPath(n.file);
        if (f instanceof import_obsidian4.TFile && ["md", "txt", "ts", "js", "py", "json", "canvas", "css", "html", "go", "rs", "java", "yaml", "yml", "toml"].includes(f.extension)) {
          body = await this.app.vault.cachedRead(f);
        } else body = "(binary or missing file)";
      } else if (n.type === "group") {
        const inside = data.nodes.filter((c) => c.id !== n.id && c.x >= n.x && c.y >= n.y && c.x + c.width <= n.x + n.width && c.y + c.height <= n.y + n.height);
        body = inside.map((c) => "- " + describeNode(c, 120)).join("\n");
      } else if (n.type === "link") body = n.url ?? "";
      if (body.length > max) body = body.slice(0, max) + "\n\u2026(truncated)";
      out.push(`${head}
${body}`);
    }
    return out.join("\n\n");
  }
  async dispatch(file, agentOverride) {
    if (this.running.has(file.path)) return;
    const m = this.meta(file) ?? await this.waitForMeta(file);
    if (!m) return void new import_obsidian4.Notice("Thread metadata missing.");
    const agent = this.agent(agentOverride ?? m.agent);
    const pre = this.accessFor(m.canvas);
    if (pre.missing.length) return void new import_obsidian4.Notice(`Agent Canvas: folder not found: ${pre.missing.join(", ")}. Fix it in the agent access settings of this canvas (gear icon) or its folder (right-click).`, 1e4);
    const canvasFile = this.app.vault.getAbstractFileByPath(m.canvas);
    const md = await this.app.vault.read(file);
    const parsed = parseThread(md);
    const latest = [...parsed.messages].reverse().find((x) => x.role === "you");
    let data = { nodes: [], edges: [] };
    if (canvasFile instanceof import_obsidian4.TFile) data = await readCanvas(this.app, canvasFile);
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    const ctxIds = Array.isArray(fm?.context) ? fm.context.map(String) : [];
    const vaultPath = this.vaultPath();
    const access = this.accessFor(m.canvas);
    const cwd = access.cwd;
    const mcp = this.plugin.server?.running ?? false;
    const resumed = !!m.session && agent.id === m.agent && !!agent.resumeArgs.trim();
    const parts = {
      agentName: agent.name,
      canvasPath: m.canvas,
      canvasAbs: vaultPath ? `${vaultPath}/${m.canvas}` : m.canvas,
      threadPath: file.path,
      cwd,
      vaultPath,
      mcpAvailable: mcp,
      transcript: transcript(parsed.messages, (id) => this.agentName(id)),
      latest: latest?.body ?? "",
      contextBlocks: await this.contextBlocks(data, m.node, ctxIds),
      canvasSummary: summarize(data),
      resumed,
      access: this.accessText(access)
    };
    const guide = canvasGuide(this.settings);
    await this.setStatus(file, "agent-working", agent.id !== m.agent ? { agent: agent.id } : {});
    const start = () => runAgent({
      agent,
      prompt: userPrompt(parts),
      systemPrompt: systemPrompt(guide, parts),
      cwd,
      addDirs: access.dirs,
      permission: access.permission,
      session: parts.resumed ? m.session : void 0,
      timeoutMs: this.settings.timeoutMinutes * 6e4,
      extraPath: this.settings.extraPath,
      vars: {
        mcpConfig: this.plugin.mcpConfigPath(),
        mcpUrl: this.plugin.mcpUrl(),
        mcpToken: this.settings.mcpToken,
        thread: file.path,
        canvas: m.canvas
      },
      env: {
        AGENT_CANVAS_URL: this.plugin.mcpUrl(),
        AGENT_CANVAS_TOKEN: this.settings.mcpToken,
        AGENT_CANVAS_THREAD: file.path,
        AGENT_CANVAS_CANVAS: m.canvas
      }
    });
    const run = { handle: start(), repliedViaTool: false, agent };
    this.running.set(file.path, run);
    this.plugin.onThreadsChanged();
    let res = await run.handle.done;
    if (parts.resumed && sessionLost(res)) {
      parts.resumed = false;
      run.handle = start();
      res = await run.handle.done;
    }
    this.running.delete(file.path);
    const extra = {};
    if (res.session) extra.session = res.session;
    if (res.reply && !run.repliedViaTool) {
      await this.app.vault.process(file, (x) => insertMessage(x, formatMessage("agent", agent.name, res.reply, agent.id)));
    }
    if (!res.ok && !run.repliedViaTool) {
      const msg = res.cancelled ? "\u23F9 Stopped." : `\u26A0\uFE0F **Run failed:** ${res.error}

Fix the problem, then press \u2709 (Send) to retry.`;
      if (!res.reply || res.cancelled) await this.app.vault.process(file, (x) => insertMessage(x, formatMessage("agent", agent.name, msg, agent.id)));
      await this.setStatus(file, res.cancelled ? "waiting-user" : "error", extra);
      if (!res.cancelled) new import_obsidian4.Notice(`${agent.name} failed: ${res.error?.slice(0, 200)}`, 8e3);
      return;
    }
    const cur = this.app.metadataCache.getFileCache(file)?.frontmatter?.status;
    await this.setStatus(file, cur === "resolved" ? "resolved" : "waiting-user", extra);
    new import_obsidian4.Notice(`${agent.name} replied in \u201C${file.basename}\u201D`);
  }
  async waitForMeta(file) {
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => window.setTimeout(r, 100));
      const m = this.meta(file);
      if (m) return m;
    }
    return null;
  }
};

// src/mcpServer.ts
var http = __toESM(require("http"));
var import_crypto = require("crypto");
var import_obsidian5 = require("obsidian");
var PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
var styleSchema = {
  shape: { type: "string", enum: ["", ...STYLE_VALUES.shape], description: "Shape of a text card. Default: a normal rounded card" },
  fill: { type: "string", description: 'Background of a text card: "1"-"6", #rrggbb or "none". Default: a light tint of its colour' },
  fillStyle: { type: "string", enum: ["", ...STYLE_VALUES.fillStyle] },
  strokeStyle: { type: "string", enum: ["", ...STYLE_VALUES.strokeStyle] },
  strokeWidth: { type: "string", enum: ["", ...STYLE_VALUES.strokeWidth] },
  sloppiness: { type: "string", enum: ["", ...STYLE_VALUES.sloppiness], description: "hand-drawn gives a sketched outline" }
};
var nodeSchema = {
  type: "object",
  properties: {
    ref: { type: "string", description: "Temporary handle to reference this node in edges/near within the same call" },
    type: { type: "string", enum: ["text", "file", "link", "group"], description: "Defaults to text (or file/link if file/url given)" },
    text: { type: "string", description: "Markdown for text cards. Start with a bold title line." },
    file: { type: "string", description: "Vault-relative path for file cards (notes, images, \u2026)" },
    url: { type: "string" },
    label: { type: "string", description: "Group label" },
    kind: { type: "string", enum: ["plan", "todo", "doing", "done", "decision", "question", "idea", "risk", "note"], description: "Semantic kind; sets colour and prefix" },
    color: { type: "string", description: '"1"-"6" (red, orange, yellow, green, cyan, purple) or #hex; overrides kind colour' },
    ...styleSchema,
    near: { type: "string", description: "Existing node id or ref to place this next to" },
    side: { type: "string", enum: ["right", "left", "below", "above"] },
    x: { type: "number" },
    y: { type: "number" },
    width: { type: "number" },
    height: { type: "number" }
  }
};
var edgeSchema = {
  type: "object",
  properties: {
    from: { type: "string", description: "Node id or ref" },
    to: { type: "string", description: "Node id or ref" },
    label: { type: "string", description: "e.g. then, depends on, blocks, implements, decided, comments on" },
    color: { type: "string", description: '"1"-"6" or #hex; overrides the colour picked from the label' }
  },
  required: ["from", "to"]
};
var McpServer = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.server = null;
    this.running = false;
    this.tools = this.defineTools();
  }
  get app() {
    return this.plugin.app;
  }
  async start() {
    await this.stop();
    const { mcpPort } = this.plugin.settings;
    this.server = http.createServer((req, res) => {
      this.handle(req, res).catch((e) => {
        console.error("[agent-canvas] mcp", e);
        if (!res.headersSent) res.writeHead(500);
        res.end();
      });
    });
    await new Promise((resolve) => {
      this.server.once("error", (e) => {
        console.error("[agent-canvas] MCP server failed to start", e);
        this.running = false;
        resolve();
      });
      this.server.listen(mcpPort, "127.0.0.1", () => {
        this.running = true;
        resolve();
      });
    });
  }
  async stop() {
    this.running = false;
    if (!this.server) return;
    const s = this.server;
    this.server = null;
    await new Promise((r) => s.close(() => r()));
  }
  async handle(req, res) {
    const origin = req.headers.origin;
    if (origin && !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
      res.writeHead(403).end();
      return;
    }
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (url.pathname !== "/mcp") {
      res.writeHead(404, { "content-type": "text/plain" }).end("Agent Canvas MCP: POST /mcp");
      return;
    }
    const token = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "") || url.searchParams.get("token");
    if (token !== this.plugin.settings.mcpToken) {
      res.writeHead(401, { "content-type": "application/json" }).end(JSON.stringify({ error: "unauthorized" }));
      return;
    }
    if (req.method === "DELETE") {
      res.writeHead(200).end();
      return;
    }
    if (req.method !== "POST") {
      res.writeHead(405, { allow: "POST" }).end();
      return;
    }
    const body = await new Promise((resolve, reject) => {
      let b = "";
      req.on("data", (c) => {
        b += c;
        if (b.length > 5e6) req.destroy();
      });
      req.on("end", () => resolve(b));
      req.on("error", reject);
    });
    let msg;
    try {
      msg = JSON.parse(body);
    } catch {
      res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }));
      return;
    }
    const batch = Array.isArray(msg) ? msg : [msg];
    const responses = (await Promise.all(batch.map((m) => this.rpc(m)))).filter((r) => r !== null);
    const headers = { "content-type": "application/json" };
    if (batch.some((m) => m?.method === "initialize")) headers["mcp-session-id"] = (0, import_crypto.randomUUID)();
    if (!responses.length) {
      res.writeHead(202, headers).end();
      return;
    }
    res.writeHead(200, headers).end(JSON.stringify(Array.isArray(msg) ? responses : responses[0]));
  }
  async rpc(m) {
    if (!m || typeof m !== "object") return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } };
    const isNotification = m.id === void 0 || m.id === null;
    const ok = (result) => ({ jsonrpc: "2.0", id: m.id, result });
    const fail = (code, message) => ({ jsonrpc: "2.0", id: m.id, error: { code, message } });
    switch (m.method) {
      case "initialize": {
        const v = m.params?.protocolVersion;
        return ok({
          protocolVersion: PROTOCOL_VERSIONS.includes(v) ? v : PROTOCOL_VERSIONS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: "agent-canvas", version: this.plugin.manifest.version },
          instructions: "Tools to read and draw on the user's Obsidian canvases. Call canvas_guide first for conventions."
        });
      }
      case "ping":
        return ok({});
      case "tools/list":
        return ok({ tools: this.tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
      case "tools/call": {
        const tool = this.tools.find((t) => t.name === m.params?.name);
        if (!tool) return fail(-32602, `Unknown tool ${m.params?.name}`);
        try {
          const text = await tool.handler(m.params?.arguments ?? {});
          return ok({ content: [{ type: "text", text }] });
        } catch (e) {
          return ok({ content: [{ type: "text", text: `Error: ${e.message}` }], isError: true });
        }
      }
      default:
        if (isNotification) return null;
        return fail(-32601, `Method not found: ${m.method}`);
    }
  }
  // ---------- helpers ----------
  toVaultPath(p) {
    let s = String(p ?? "").trim();
    const base = this.plugin.threads.vaultPath();
    if (base && s.startsWith(base)) s = s.slice(base.length);
    return (0, import_obsidian5.normalizePath)(s.replace(/^\/+/, ""));
  }
  canvasFile(p) {
    let path2 = this.toVaultPath(p);
    if (!path2.endsWith(".canvas")) path2 += ".canvas";
    const f = this.app.vault.getAbstractFileByPath(path2);
    if (!(f instanceof import_obsidian5.TFile)) throw new Error(`Canvas not found: ${path2}. Use canvas_list to see canvases.`);
    return f;
  }
  mdFile(p) {
    const path2 = this.toVaultPath(p);
    const f = this.app.vault.getAbstractFileByPath(path2) ?? this.app.vault.getAbstractFileByPath(path2 + ".md");
    if (!(f instanceof import_obsidian5.TFile)) throw new Error(`Note not found: ${path2}`);
    return f;
  }
  async writeNote(path2, content, mode) {
    let p = this.toVaultPath(path2);
    if (!/\.\w+$/.test(p)) p += ".md";
    const folder = p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "";
    const existing = this.app.vault.getAbstractFileByPath(p);
    if (existing instanceof import_obsidian5.TFile) {
      if (mode === "create") throw new Error(`${p} already exists (use mode overwrite or append)`);
      if (mode === "append") await this.app.vault.process(existing, (s) => s.replace(/\s*$/, "\n\n") + content + "\n");
      else await this.app.vault.modify(existing, content);
      return existing;
    }
    if (folder) {
      let cur = "";
      for (const part of folder.split("/")) {
        cur = cur ? `${cur}/${part}` : part;
        if (!this.app.vault.getAbstractFileByPath(cur)) await this.app.vault.createFolder(cur).catch(() => void 0);
      }
    }
    return this.app.vault.create(p, content);
  }
  async placeFile(canvas, file, kind, near, linkFrom, edgeLabel) {
    const cf = this.canvasFile(canvas);
    return mutateCanvas(this.app, cf, (d) => {
      const existing = d.nodes.find((n) => n.type === "file" && n.file === file.path);
      if (existing) return `${existing.id} (already on canvas)`;
      const anchor = near ?? linkFrom?.[0];
      const r = addItems(d, [{ ref: "n", type: "file", file: file.path, kind, color: kindDef(kind)?.color || void 0, near: anchor && getNode(d, anchor) ? anchor : void 0 }]);
      const id = r.ids.n;
      for (const f of linkFrom ?? []) addEdge(d, { from: f, to: id, label: edgeLabel });
      return id;
    });
  }
  // ---------- tools ----------
  defineTools() {
    const s = () => this.plugin.settings;
    return [
      {
        name: "canvas_guide",
        description: "Conventions for drawing on Agent Canvas: colours, kinds, shapes and styles, edge labels, diagrams. Read once before editing canvases.",
        inputSchema: { type: "object", properties: {} },
        handler: async () => canvasGuide(s())
      },
      {
        name: "canvas_list",
        description: "List .canvas files in the vault (most recently modified first), with open ones marked.",
        inputSchema: { type: "object", properties: {} },
        handler: async () => {
          const open = new Set(this.app.workspace.getLeavesOfType("canvas").map((l) => l.view?.file?.path));
          const files = this.app.vault.getFiles().filter((f) => f.extension === "canvas").sort((a, b) => b.stat.mtime - a.stat.mtime);
          return files.map((f) => `${f.path}${open.has(f.path) ? "  (open)" : ""}`).join("\n") || "(no canvases)";
        }
      },
      {
        name: "canvas_read",
        description: "Read a canvas: every node (id, type, kind, colour, position, text) and edge. Use ids from here for updates and edges.",
        inputSchema: { type: "object", properties: { canvas: { type: "string", description: "Vault-relative .canvas path" }, full_text: { type: "boolean", description: "Include full card text instead of one-line previews" } }, required: ["canvas"] },
        handler: async (a) => {
          const d = await readCanvas(this.app, this.canvasFile(a.canvas));
          return summarize(d, a.full_text ? 1e5 : 160);
        }
      },
      {
        name: "canvas_add",
        description: "Add cards (text, file, link, group) and edges to a canvas in one call. Positions are optional: use `near` to place cards next to an existing node. Returns the new ids (ref \u2192 id).",
        inputSchema: { type: "object", properties: { canvas: { type: "string" }, nodes: { type: "array", items: nodeSchema }, edges: { type: "array", items: edgeSchema } }, required: ["canvas"] },
        handler: async (a) => {
          (a.nodes ?? []).forEach(checkStyle);
          const r = await mutateCanvas(this.app, this.canvasFile(a.canvas), (d) => addItems(d, a.nodes ?? [], a.edges ?? []));
          return JSON.stringify({ nodes: r.created.map((n) => ({ id: n.id, type: n.type, x: n.x, y: n.y })), refs: r.ids, edges: r.edgeIds });
        }
      },
      {
        name: "canvas_update",
        description: "Update a node (text, kind, colour, shape and style, position, size, label, file) or an edge (label, colour) by id.",
        inputSchema: {
          type: "object",
          properties: {
            canvas: { type: "string" },
            id: { type: "string" },
            text: { type: "string" },
            kind: { type: "string" },
            color: { type: "string", description: '"" clears the colour' },
            ...styleSchema,
            label: { type: "string" },
            file: { type: "string" },
            x: { type: "number" },
            y: { type: "number" },
            width: { type: "number" },
            height: { type: "number" }
          },
          required: ["canvas", "id"]
        },
        handler: async (a) => {
          checkStyle({ ...a, type: "text" });
          return mutateCanvas(this.app, this.canvasFile(a.canvas), (d) => {
            const n = getNode(d, a.id);
            if (n) {
              if (a.text !== void 0) n.text = a.text;
              if (a.kind) {
                const kd = kindDef(a.kind);
                if (kd && n.type === "text") n.text = `${kd.kind}: ${(n.text ?? "").replace(/^\s*[a-z]+\s*:\s*/i, "")}`;
                if (kd && a.color === void 0) {
                  if (kd.color) n.color = kd.color;
                  else delete n.color;
                }
              }
              assignStyle(n, a);
              for (const k of ["x", "y", "width", "height", "label", "file"]) if (a[k] !== void 0) n[k] = a[k];
              if (a.color !== void 0) {
                if (a.color) n.color = a.color;
                else delete n.color;
              }
              return `updated node ${n.id}`;
            }
            const e = d.edges.find((x) => x.id === a.id);
            if (!e) throw new Error(`No node or edge with id ${a.id}`);
            if (a.label !== void 0) e.label = a.label;
            if (a.color !== void 0) {
              if (a.color) e.color = a.color;
              else delete e.color;
            }
            return `updated edge ${e.id}`;
          });
        }
      },
      {
        name: "canvas_remove",
        description: "Remove nodes and/or edges by id (edges attached to removed nodes go too). Don't remove the user's cards unless asked.",
        inputSchema: { type: "object", properties: { canvas: { type: "string" }, ids: { type: "array", items: { type: "string" } } }, required: ["canvas", "ids"] },
        handler: async (a) => {
          const n = await mutateCanvas(this.app, this.canvasFile(a.canvas), (d) => removeItems(d, a.ids ?? []));
          return `removed ${n} items`;
        }
      },
      {
        name: "canvas_add_plan",
        description: "Draw a plan: a cyan group with one card per step, chained by 'then' edges. Step status todo/doing/done sets colour.",
        inputSchema: {
          type: "object",
          properties: {
            canvas: { type: "string" },
            title: { type: "string" },
            steps: { type: "array", items: { type: "object", properties: { text: { type: "string" }, detail: { type: "string" }, status: { type: "string", enum: ["todo", "doing", "done"] } }, required: ["text"] } },
            direction: { type: "string", enum: ["down", "right"] },
            near: { type: "string", description: "Node id to place the plan next to" },
            link_from: { type: "array", items: { type: "string" }, description: "Node ids to connect to the plan with a 'plan' edge" }
          },
          required: ["canvas", "title", "steps"]
        },
        handler: async (a) => {
          const r = await mutateCanvas(this.app, this.canvasFile(a.canvas), (d) => addPlan(d, a.title, a.steps, { near: a.near, direction: a.direction, linkFrom: a.link_from }));
          return JSON.stringify(r);
        }
      },
      {
        name: "note_write",
        description: `Create, overwrite or append to a Markdown note in the vault (relative paths without a folder go to "${s().notesFolder}"). Optionally put it on a canvas as a card linked from other cards.`,
        inputSchema: {
          type: "object",
          properties: {
            path: { type: "string" },
            content: { type: "string" },
            mode: { type: "string", enum: ["create", "overwrite", "append"], description: "Default create" },
            canvas: { type: "string", description: "Canvas to add the note card to" },
            kind: { type: "string" },
            near: { type: "string" },
            link_from: { type: "array", items: { type: "string" } },
            edge_label: { type: "string" }
          },
          required: ["path", "content"]
        },
        handler: async (a) => {
          const p = String(a.path).includes("/") ? a.path : `${s().notesFolder}/${a.path}`;
          const f = await this.writeNote(p, a.content, a.mode ?? "create");
          let out = `wrote ${f.path}`;
          if (a.canvas) out += `; card ${await this.placeFile(a.canvas, f, a.kind, a.near, a.link_from, a.edge_label ?? "details")}`;
          return out;
        }
      },
      {
        name: "decision_record",
        description: "Record a decision and how it was reached (context, options considered, decision, rationale, consequences) as a note, shown on the canvas as a purple decision card linked to related cards.",
        inputSchema: {
          type: "object",
          properties: {
            canvas: { type: "string" },
            title: { type: "string" },
            context: { type: "string" },
            options: { type: "array", items: { type: "object", properties: { name: { type: "string" }, pros: { type: "string" }, cons: { type: "string" } }, required: ["name"] } },
            decision: { type: "string" },
            rationale: { type: "string" },
            consequences: { type: "string" },
            link_from: { type: "array", items: { type: "string" }, description: "Node ids this decision is about" },
            thread: { type: "string", description: "Thread note path the decision came from" }
          },
          required: ["canvas", "title", "decision"]
        },
        handler: async (a) => {
          const opts = a.options ?? [];
          const thread = a.thread ? this.toVaultPath(a.thread) : "";
          const md = [
            "---",
            "agent-canvas: decision",
            `status: accepted`,
            `date: ${JSON.stringify(stamp())}`,
            `canvas: ${JSON.stringify(this.toVaultPath(a.canvas))}`,
            ...thread ? [`thread: ${JSON.stringify(`[[${thread.replace(/\.md$/, "")}]]`)}`] : [],
            "---",
            `# \u2696\uFE0F ${a.title}`,
            "",
            "## Context",
            a.context ?? "",
            "",
            ...opts.length ? ["## Options considered", ...opts.map((o) => `### ${o.name}
${o.pros ? `- \u2705 ${o.pros}
` : ""}${o.cons ? `- \u274C ${o.cons}
` : ""}`), ""] : [],
            "## Decision",
            a.decision,
            "",
            ...a.rationale ? ["## Rationale", a.rationale, ""] : [],
            ...a.consequences ? ["## Consequences", a.consequences, ""] : []
          ].join("\n");
          const path2 = await this.plugin.threads.uniquePath(s().decisionsFolder, slugify(a.title));
          const f = await this.app.vault.create(path2, md);
          const links = [...a.link_from ?? []];
          if (thread) {
            const tm = this.plugin.threads.meta(this.mdFile(thread));
            if (tm?.node) links.push(tm.node);
          }
          const id = await this.placeFile(a.canvas, f, "decision", links[0], links, "decided");
          return `recorded ${f.path}; card ${id}`;
        }
      },
      {
        name: "canvas_focus",
        description: "Open the canvas in Obsidian and zoom to a node, to point the user at something.",
        inputSchema: { type: "object", properties: { canvas: { type: "string" }, id: { type: "string" } }, required: ["canvas", "id"] },
        handler: async (a) => await focusNode(this.app, this.canvasFile(a.canvas), a.id) ? "focused" : "node not found in view"
      },
      {
        name: "thread_list",
        description: "List Agent Canvas conversation threads with status (waiting-user, agent-working, resolved, error).",
        inputSchema: { type: "object", properties: { canvas: { type: "string" } } },
        handler: async (a) => {
          const want = a.canvas ? this.toVaultPath(a.canvas) : "";
          return this.plugin.threads.allThreads().filter((t) => !want || t.canvas === want).map((t) => `${t.file.path} [${t.status}] agent=${t.agent} canvas=${t.canvas} node=${t.node}`).join("\n") || "(no threads)";
        }
      },
      {
        name: "thread_read",
        description: "Read a thread note (the conversation between the user and an agent).",
        inputSchema: { type: "object", properties: { thread: { type: "string" } }, required: ["thread"] },
        handler: async (a) => this.app.vault.read(this.mdFile(a.thread))
      },
      {
        name: "thread_reply",
        description: "Post a reply into a thread note as the thread's agent. Only for sessions NOT launched by the plugin (launched agents reply via their final message).",
        inputSchema: { type: "object", properties: { thread: { type: "string" }, message: { type: "string" }, status: { type: "string", enum: ["waiting-user", "resolved"] } }, required: ["thread", "message"] },
        handler: async (a) => {
          await this.plugin.threads.appendAgentReply(this.mdFile(a.thread), a.message, a.status);
          return "posted";
        }
      }
    ];
  }
};

// src/decorate.ts
var import_obsidian6 = require("obsidian");
var HIDDEN = "agent-canvas-hidden";
var SEND_KEY = import_obsidian6.Platform.isMacOS ? "\u2318\u21B5" : "Ctrl+\u21B5";
var SEND_KEY_LONG = import_obsidian6.Platform.isMacOS ? "Cmd+Enter" : "Ctrl+Enter";
var STATUS_LABEL = {
  "agent-working": "thinking\u2026",
  "waiting-user": "your turn",
  resolved: "resolved",
  error: "failed \u2014 retry"
};
var Decorator = class {
  constructor(plugin) {
    this.plugin = plugin;
  }
  /** How many thread cards are on open canvases (for notices). */
  countThreads() {
    return document.querySelectorAll(".canvas-node.ac-kind-thread").length;
  }
  refreshAll(force = false) {
    for (const leaf of canvasLeaves(this.plugin.app)) {
      const canvas = leaf.view?.canvas;
      if (canvas) {
        try {
          this.decorateCanvas(canvas, leaf.view.file, force);
        } catch (e) {
          console.warn("[agent-canvas] decorate failed", e);
        }
        try {
          this.plugin.shapes.drawAll(canvas);
        } catch (e) {
          console.warn("[agent-canvas] shapes failed", e);
        }
      }
    }
  }
  decorateCanvas(canvas, file, force) {
    const enabled = this.plugin.settings.decorate;
    const activeNodes = /* @__PURE__ */ new Set();
    const hiddenNodes = /* @__PURE__ */ new Set();
    const nodes = canvas.nodes;
    if (!nodes) return;
    for (const node of nodes.values()) {
      const el = node.nodeEl;
      if (!el) continue;
      const data = node.getData?.() ?? {};
      const spec = enabled ? this.specFor(data, canvas, node, file) : null;
      if (spec?.kind === "comm" && file) {
        spec.canvas = file.path;
        spec.node = data.id;
        if (spec.commState === "sending" && this.plugin.settings.sendMode === "connect") this.plugin.threads.scheduleScan(file, 800);
      }
      if (spec?.working) activeNodes.add(data.id);
      const hide = this.plugin.settings.hideThreads;
      const isConversation = spec?.kind === "thread" || spec?.kind === "comm" && (spec.replies ?? 0) > 0;
      const hidden = isConversation && !spec?.working && (hide === "all" || hide === "resolved" && spec?.status === "resolved");
      el.classList.toggle(HIDDEN, hidden);
      if (hidden) hiddenNodes.add(data.id);
      const sig = spec ? JSON.stringify(spec) : "";
      if (!force && el.dataset.acSig === sig) continue;
      el.dataset.acSig = sig;
      this.clear(el);
      if (spec) this.apply(el, spec);
    }
    const edges = canvas.edges;
    if (!edges) return;
    for (const edge of edges.values()) {
      const g = edge.lineGroupEl;
      if (!g) continue;
      const data = edge.getData?.() ?? {};
      const from = data.fromNode ?? edge.from?.node?.id;
      const to = data.toNode ?? edge.to?.node?.id;
      const style = enabled ? edgeKindForLabel(data.label)?.style : void 0;
      g.classList.toggle("ac-edge-dashed", style === "dashed");
      g.classList.toggle("ac-edge-dotted", style === "dotted");
      g.classList.toggle("ac-edge-active", enabled && (activeNodes.has(from) || activeNodes.has(to)));
      const hideEdge = hiddenNodes.has(from) || hiddenNodes.has(to);
      for (const x of [g, edge.lineEndGroupEl, edge.labelElement?.wrapperEl]) x?.classList?.toggle(HIDDEN, hideEdge);
    }
  }
  specFor(data, canvas, node, file) {
    const t = this.plugin.threads;
    if (data.type === "file" && data.file) {
      const f = this.plugin.app.vault.getAbstractFileByPath(data.file);
      if (f instanceof import_obsidian6.TFile) {
        const m = t.meta(f);
        if (m) return { kind: "thread", agent: m.agent, status: m.status, file: f.path, working: m.status === "agent-working" };
        const fm = this.plugin.app.metadataCache.getFileCache(f)?.frontmatter;
        if (fm?.["agent-canvas"] === "decision") return { kind: "decision" };
      }
      return null;
    }
    if (data.type === "text") {
      const comm = parseComm(data.text);
      if (comm) {
        let links = 0;
        for (const e of canvas.edges?.values?.() ?? []) {
          const d = e.getData?.() ?? {};
          if (d.fromNode === data.id || d.toNode === data.id) links++;
        }
        const auto = this.plugin.settings.sendMode === "connect" && links > 0;
        if (this.plugin.settings.chatMode === "card") {
          const chat = parseCardChat(data.text ?? "", t.lineMatcher());
          const st = file ? t.cardState(file.path, data.id) : null;
          const working = st?.status === "agent-working";
          const replies = chat?.replies ?? 0;
          const pending = !!chat?.pending && !working;
          const state2 = working ? "working" : !chat?.pending && replies === 0 ? "empty" : pending ? "draft" : st?.status === "resolved" ? "resolved" : st?.status === "error" ? "error" : "your-turn";
          return { kind: "comm", agent: t.agent(chat?.agent ?? st?.agent).id, commState: state2, links, replies, status: st?.status, working };
        }
        const state = !comm.body ? "empty" : t.isSending(data.id) || auto && !node.isEditing ? "sending" : "draft";
        return { kind: "comm", agent: t.agent(comm.agent).id, commState: state, links };
      }
      const kd = detectKind(data.text);
      if (kd) return { kind: kd.kind };
    }
    return null;
  }
  clear(el) {
    el.querySelectorAll(":scope > .ac-badge").forEach((b) => b.remove());
    for (const c of Array.from(el.classList)) if (c.startsWith("ac-")) el.classList.remove(c);
  }
  apply(el, spec) {
    const t = this.plugin.threads;
    el.classList.add("ac-node", `ac-kind-${spec.kind}`);
    const badge = el.createDiv({ cls: "ac-badge" });
    badge.addEventListener("pointerdown", (e) => e.stopPropagation());
    badge.addEventListener("dblclick", (e) => e.stopPropagation());
    if (spec.kind === "thread" || spec.kind === "comm") {
      const agent = t.agent(spec.agent);
      badge.addClass("ac-badge-agent");
      const logo = badge.createSpan({ cls: "ac-logo" });
      renderIcon(logo, agent.icon);
      badge.createSpan({ cls: "ac-agent-name", text: agent.name });
      if (spec.kind === "comm") {
        const n = spec.links ?? 0;
        const st = spec.commState;
        badge.addClass("ac-badge-bottom");
        const f = this.plugin.app.vault.getAbstractFileByPath(spec.canvas ?? "");
        const canvasFile = f instanceof import_obsidian6.TFile ? f : null;
        if (st === "working") el.classList.add("ac-status-agent-working");
        if (st === "resolved") el.classList.add("ac-status-resolved");
        const ctx = n ? `${n} linked` : "no context";
        const text = {
          empty: "write your comment",
          draft: (spec.replies ?? 0) > 0 ? `${SEND_KEY} to send` : `${ctx} \xB7 ${SEND_KEY} to send`,
          sending: "sending\u2026",
          working: "thinking\u2026",
          "your-turn": "your turn \u2014 write on a new line",
          resolved: "resolved",
          error: "failed \u2014 \u2709 to retry"
        };
        const pill = badge.createSpan({ cls: `ac-pill ac-pill-comm-${st}` });
        if (st === "working") (0, import_obsidian6.setIcon)(pill.createSpan({ cls: "ac-spin" }), "loader-2");
        pill.createSpan({ text: text[st] });
        const btn2 = (icon, title, fn, cls = "") => {
          const b = badge.createEl("button", { cls: `ac-btn clickable-icon ${cls}`, attr: { "aria-label": title } });
          (0, import_obsidian6.setIcon)(b, icon);
          b.addEventListener("click", (e) => {
            e.stopPropagation();
            fn();
          });
          return b;
        };
        if (st === "working") btn2("square", "Stop", () => canvasFile && t.stopCard(canvasFile.path, spec.node));
        if (st === "draft" || st === "error") {
          const b = btn2("send", n ? `Send to ${agent.name} with ${n} linked card${n > 1 ? "s" : ""} as context (${SEND_KEY_LONG})` : `Send to ${agent.name} (${SEND_KEY_LONG})`, () => {
            if (canvasFile) t.sendCommNow(canvasFile, spec.node);
            pill.setText("sending\u2026");
          }, "ac-send");
          b.toggleClass("is-retry", st === "error");
        }
        if ((spec.replies ?? 0) > 0 && canvasFile) {
          if (st === "resolved") btn2("rotate-ccw", "Reopen", () => void t.reopenCard(canvasFile.path, spec.node));
          else if (st !== "working") btn2("check", "Resolve", () => void t.resolveCard(canvasFile.path, spec.node));
        }
        return;
      }
      el.classList.add(`ac-status-${spec.status}`);
      badge.createSpan({ cls: `ac-pill ac-pill-${spec.status}`, text: STATUS_LABEL[spec.status ?? ""] ?? spec.status ?? "" });
      const file = this.plugin.app.vault.getAbstractFileByPath(spec.file);
      const btn = (icon, title, fn) => {
        const b = badge.createEl("button", { cls: "ac-btn clickable-icon", attr: { "aria-label": title } });
        (0, import_obsidian6.setIcon)(b, icon);
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          fn();
        });
      };
      if (spec.status === "agent-working") btn("square", "Stop agent", () => t.stop(file));
      else {
        btn("send", "Send reply (text written at the bottom of the note)", () => void t.sendReply(file));
        if (spec.status !== "resolved") btn("check", "Resolve thread", () => void t.resolve(file));
      }
      btn("external-link", "Open thread in a tab", () => void this.plugin.app.workspace.getLeaf("tab").openFile(file));
      return;
    }
    const icons = { decision: "gavel", plan: "map", todo: "circle", doing: "loader", done: "check-circle-2", question: "help-circle", idea: "lightbulb", risk: "alert-triangle", note: "sticky-note" };
    badge.addClass("ac-badge-kind");
    const i = badge.createSpan({ cls: "ac-kind-icon" });
    (0, import_obsidian6.setIcon)(i, icons[spec.kind] ?? "tag");
    badge.createSpan({ text: spec.kind });
  }
};

// src/shapes.ts
var SVG_NS = "http://www.w3.org/2000/svg";
var STROKE_PX = { thin: 1.5, bold: 4, extra: 6 };
function svgEl(parent, tag, attrs = {}) {
  const el = parent.ownerDocument.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  parent.appendChild(el);
  return el;
}
/** Outline of a shape in a w \xD7 h box, with its stroke kept inside by p. `detail` is drawn on top, unfilled. */
function shapePath(shape, w, h, p) {
  const r = w - p, b = h - p, cx = w / 2, cy = h / 2;
  const round = (q) => `M${p + q} ${p}H${r - q}A${q} ${q} 0 0 1 ${r} ${p + q}V${b - q}A${q} ${q} 0 0 1 ${r - q} ${b}H${p + q}A${q} ${q} 0 0 1 ${p} ${b - q}V${p + q}A${q} ${q} 0 0 1 ${p + q} ${p}Z`;
  switch (shape) {
    case "rectangle":
      return { outline: `M${p} ${p}H${r}V${b}H${p}Z` };
    case "pill":
      return { outline: round(Math.min(r - p, b - p) / 2) };
    case "ellipse":
      return { outline: `M${p} ${cy}A${cx - p} ${cy - p} 0 0 1 ${r} ${cy}A${cx - p} ${cy - p} 0 0 1 ${p} ${cy}Z` };
    case "diamond":
      return { outline: `M${cx} ${p}L${r} ${cy}L${cx} ${b}L${p} ${cy}Z` };
    case "hexagon": {
      const q = Math.min(w * 0.18, h * 0.5);
      return { outline: `M${p + q} ${p}H${r - q}L${r} ${cy}L${r - q} ${b}H${p + q}L${p} ${cy}Z` };
    }
    case "cylinder": {
      const ry = Math.min(h * 0.2, w * 0.14) / 2, rx = cx - p;
      return {
        outline: `M${p} ${p + ry}A${rx} ${ry} 0 0 1 ${r} ${p + ry}V${b - ry}A${rx} ${ry} 0 0 1 ${p} ${b - ry}Z`,
        detail: `M${p} ${p + ry}A${rx} ${ry} 0 0 0 ${r} ${p + ry}`
      };
    }
    case "note": {
      const q = Math.min(28, w * 0.2, h * 0.3);
      return { outline: `M${p} ${p}H${r - q}L${r} ${p + q}V${b}H${p}Z`, detail: `M${r - q} ${p}V${p + q}H${r}` };
    }
    default:
      return { outline: round(Math.min(8, (r - p) / 2, (b - p) / 2)) };
  }
}
function cssColor(c, fallback) {
  const preset = ["red", "orange", "yellow", "green", "cyan", "purple"][Number(c) - 1];
  if (preset) return `rgb(var(--color-${preset}-rgb))`;
  return c && isColor(c) ? c : fallback;
}
var Shapes = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.unpatch = [];
    this.patched = /* @__PURE__ */ new Map();
    this.panel = null;
  }
  /** Hook into a canvas. Obsidian has no API for this, so each hook is optional: without it the 1 s refresh still draws shapes. */
  install(canvas) {
    const self = this;
    const node = canvas.nodes?.values?.().next().value;
    if (node) {
      // The topmost class with a method is shared by all card types.
      const owner = (name) => {
        let found = null;
        for (let p = Object.getPrototypeOf(node); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) if (Object.prototype.hasOwnProperty.call(p, name)) found = p;
        return found;
      };
      this.patch(owner("render"), "render", (n) => self.draw(n));
      this.patch(owner("setIsEditing"), "setIsEditing", (n) => self.styleEditor(n));
    }
    if (canvas.menu) this.patch(Object.getPrototypeOf(canvas.menu), "render", (menu) => self.onMenu(menu));
    const bar = canvas.cardMenuEl;
    if (bar && !bar.querySelector(".ac-shape-add")) {
      const b = bar.createDiv({ cls: "canvas-card-menu-button ac-shape-add", attr: { "aria-label": "Add a shape", "data-tooltip-position": "top", role: "button", tabindex: "0" } });
      (0, import_obsidian6.setIcon)(b, "shapes");
      const open = (e) => {
        e.stopPropagation();
        const r = b.getBoundingClientRect();
        const menu = new import_obsidian6.Menu();
        for (const s of SHAPES) menu.addItem((i) => {
          i.setTitle(s.label).onClick(() => self.add(canvas, s.id));
          if (i.iconEl) i.setIcon("square"), self.icon(i.iconEl, s.id);
        });
        menu.showAtPosition({ x: r.left, y: r.top }, b.ownerDocument);
      };
      b.addEventListener("click", open);
      b.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open(e)));
    }
  }
  patch(proto, name, after) {
    if (!proto || this.patched.get(proto)?.has(name) || typeof proto[name] !== "function") return;
    this.patched.set(proto, (this.patched.get(proto) ?? /* @__PURE__ */ new Set()).add(name));
    const original = proto[name];
    const active = { on: true };
    const wrapped = function(...args) {
      const result = original.apply(this, args);
      if (active.on) {
        try {
          after(this);
        } catch (e) {
          console.warn("[agent-canvas] shapes", e);
        }
      }
      return result;
    };
    proto[name] = wrapped;
    this.unpatch.push(() => {
      active.on = false;
      // Another plugin may have wrapped ours since: then leave it in place, switched off.
      if (proto[name] === wrapped) proto[name] = original;
    });
  }
  uninstall() {
    for (const f of this.unpatch) f();
    this.closePanel();
    for (const leaf of canvasLeaves(this.plugin.app)) {
      const canvas = leaf.view?.canvas;
      canvas?.cardMenuEl?.querySelector(".ac-shape-add")?.remove();
      canvas?.menu?.menuEl?.querySelector(".ac-style-btn")?.remove();
      for (const n of canvas?.nodes?.values?.() ?? []) this.erase(n);
    }
  }
  erase(node) {
    const el = node.nodeEl;
    if (!el?.dataset.acShape) return;
    delete el.dataset.acShape;
    delete el.dataset.acShapeSig;
    el.querySelector(":scope > .ac-shape-svg")?.remove();
  }
  /** The editor of a card is an iframe, where our selectors on the card don't reach: mark its body instead. */
  styleEditor(node) {
    const el = node.nodeEl;
    const body = el?.querySelector("iframe.embed-iframe")?.contentDocument?.body;
    if (!body || !node.isEditing) return;
    const shape = el.dataset.acShape;
    if (!shape) delete body.dataset.acEditor;
    else body.dataset.acEditor = shape === "card" || parseComm(node.text) ? "card" : "centered";
  }
  drawAll(canvas) {
    this.install(canvas);
    for (const n of canvas.nodes?.values?.() ?? []) this.draw(n);
  }
  draw(node) {
    const el = node.nodeEl;
    if (!el || typeof node.text !== "string") return;
    const data = node.getData();
    const style = readStyle(data);
    if (!Object.keys(style).length) return this.erase(node);
    const w = Math.round(data.width), h = Math.round(data.height);
    const sig = JSON.stringify([style, data.color, w, h]);
    if (el.dataset.acShapeSig === sig && el.querySelector(":scope > .ac-shape-svg")) return;
    el.dataset.acShapeSig = sig;
    el.dataset.acShape = style.shape ?? "card";
    const inset = shapeInsets(style.shape, w, h);
    el.style.setProperty("--ac-inset-x", `${Math.round(inset.x)}px`);
    el.style.setProperty("--ac-inset-y", `${Math.round(inset.y)}px`);
    el.querySelector(":scope > .ac-shape-svg")?.remove();
    const svg = svgEl(el, "svg", { class: "ac-shape-svg", viewBox: `0 0 ${w} ${h}`, "aria-hidden": "true" });
    el.prepend(svg);
    this.paint(svg, style, data.color, w, h, node.id);
    this.styleEditor(node);
  }
  paint(svg, style, color, w, h, id) {
    const width = STROKE_PX[style.strokeWidth] ?? 2.5;
    const { outline, detail } = shapePath(style.shape, w, h, width / 2);
    const stroke = cssColor(color, "var(--ac-shape-stroke, var(--text-faint))");
    const tint = cssColor(style.fill, style.fill ? null : cssColor(color, null));
    const defs = svgEl(svg, "defs");
    const g = svgEl(svg, "g");
    if (style.sloppiness) {
      const f = svgEl(defs, "filter", { id: `ac-rough-${id}`, filterUnits: "userSpaceOnUse", x: -12, y: -12, width: w + 24, height: h + 24 });
      svgEl(f, "feTurbulence", { type: "fractalNoise", baseFrequency: 0.018, numOctaves: 2, seed: parseInt(id.slice(0, 4), 16) || 1, result: "n" });
      svgEl(f, "feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: 9, xChannelSelector: "R", yChannelSelector: "G" });
      g.setAttribute("filter", `url(#ac-rough-${id})`);
    }
    svgEl(g, "path", { class: "ac-shape-halo", d: outline, "stroke-width": width + 6 });
    if (style.fill !== "none") {
      const base = svgEl(g, "path", { d: outline });
      const solid = !style.fillStyle || style.fillStyle === "solid";
      base.style.fill = solid && tint ? `color-mix(in srgb, ${tint} ${style.fill ? 30 : 10}%, var(--background-primary))` : "var(--background-primary)";
      if (!solid) {
        const p = svgEl(defs, "pattern", { id: `ac-fill-${id}`, width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)" });
        const line = svgEl(p, "path", { d: style.fillStyle === "hachure" ? "M0 4.5H9" : "M0 4.5H9M4.5 0V9", "stroke-width": 1.4, fill: "none" });
        line.style.stroke = `color-mix(in srgb, ${tint ?? stroke} 45%, var(--background-primary))`;
        svgEl(g, "path", { d: outline, fill: `url(#ac-fill-${id})` });
      }
    }
    for (const d of [outline, detail]) {
      if (!d) continue;
      const line = svgEl(g, "path", { d, fill: "none", "stroke-width": width, "stroke-linejoin": "round" });
      line.style.stroke = stroke;
      if (style.strokeStyle === "dashed") line.setAttribute("stroke-dasharray", `${width * 4} ${width * 3}`);
      if (style.strokeStyle === "dotted") {
        line.setAttribute("stroke-dasharray", `0.1 ${width * 2.6}`);
        line.setAttribute("stroke-linecap", "round");
      }
    }
  }
  /** A small drawing of a shape, for menus and buttons. */
  icon(el, shape) {
    el.empty();
    const svg = svgEl(el, "svg", { class: "svg-icon ac-shape-icon", viewBox: "0 0 24 18" });
    const { outline, detail } = shape ? shapePath(shape, 24, 18, 1.5) : { outline: "M5 1.5H19A3 3 0 0 1 22 4.5V13.5A3 3 0 0 1 19 16.5H5A3 3 0 0 1 2 13.5V4.5A3 3 0 0 1 5 1.5Z" };
    for (const d of [outline, detail]) if (d) svgEl(svg, "path", { d, fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linejoin": "round" });
  }
  // ---------- adding ----------
  add(canvas, shape) {
    if (canvas.readonly) return;
    const s = { ...defaultSize({ type: "text", text: "", shape }) };
    const c = canvas.posCenter();
    const size = { width: s.w, height: s.h };
    const pos = { x: Math.round(c.x - s.w / 2), y: Math.round(c.y - s.h / 2) };
    const node = canvas.createTextNode({ pos, size, text: "", save: false, focus: false });
    node.setData({ ...node.getData(), shape });
    this.install(canvas);
    this.draw(node);
    canvas.requestSave();
    canvas.selectOnly(node);
    window.setTimeout(() => node.startEditing?.(), 50);
  }
  // ---------- style panel ----------
  selected(canvas) {
    return Array.from(canvas?.selection ?? []).filter((n) => n?.nodeEl && typeof n.text === "string" && n.getData().type === "text");
  }
  onMenu(menu) {
    const canvas = menu.canvas;
    const nodes = canvas.readonly ? [] : this.selected(canvas);
    if (!nodes.length) {
      if (this.panel?.canvas === canvas && !canvas.isDragging) this.closePanel();
      return;
    }
    if (this.panel?.canvas === canvas) this.fillPanel();
    if (!menu.menuEl.childElementCount || menu.menuEl.querySelector(":scope > .ac-style-btn")) return;
    const b = menu.menuEl.createEl("button", { cls: "clickable-icon ac-style-btn", attr: { "aria-label": "Shape and style", "data-tooltip-position": "top" } });
    (0, import_obsidian6.setIcon)(b, "shapes");
    b.toggleClass("is-active", this.panel?.canvas === canvas);
    b.addEventListener("click", () => {
      const open = this.panel?.canvas !== canvas;
      this.closePanel();
      if (open) this.openPanel(canvas);
      b.toggleClass("is-active", open);
    });
  }
  openPanel(canvas) {
    const el = canvas.wrapperEl.createDiv({ cls: "ac-style-panel", attr: { role: "group", "aria-label": "Shape and style" } });
    // The canvas pans, zooms, deselects and creates cards on these.
    for (const t of ["pointerdown", "dblclick", "contextmenu"]) el.addEventListener(t, (e) => e.stopPropagation());
    el.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
    this.panel = { canvas, el, sig: "" };
    this.fillPanel();
  }
  closePanel() {
    this.panel?.el.remove();
    this.panel = null;
  }
  fillPanel() {
    const { canvas, el } = this.panel;
    const nodes = this.selected(canvas);
    const datas = nodes.map((n) => n.getData());
    /** The value all selected cards share, or null if they differ. */
    const common = (k) => {
      const vals = new Set(datas.map((d) => (k === "color" ? d.color : readStyle(d)[k]) || ""));
      return vals.size === 1 ? [...vals][0] : null;
    };
    const sig = JSON.stringify([nodes.map((n) => n.id), ["color", ...STYLE_FIELDS].map(common)]);
    if (sig === this.panel.sig) return;
    // Redrawing would close the colour picker the user is dragging in.
    const ids = nodes.map((n) => n.id).join();
    if (ids === this.panel.ids && el.contains(el.ownerDocument.activeElement) && el.ownerDocument.activeElement.type === "color") return;
    this.panel.ids = ids;
    this.panel.sig = sig;
    const focused = el.contains(el.ownerDocument.activeElement) ? el.ownerDocument.activeElement.dataset.acKey : null;
    el.empty();
    const section = (title) => {
      el.createDiv({ cls: "ac-style-title", text: title });
      return el.createDiv({ cls: "ac-style-row", attr: { role: "group", "aria-label": title } });
    };
    const option = (row, field, value, label, cls) => {
      const on = common(field) === value;
      const b = row.createEl("button", { cls: `ac-style-opt ${cls ?? ""}`, attr: { "aria-label": label, "aria-pressed": String(on), "data-ac-key": `${field}:${value}` } });
      b.toggleClass("is-active", on);
      b.addEventListener("click", () => this.set(canvas, field, value));
      return b;
    };
    const shapes = section("Shape");
    for (const s of [{ id: "", label: "Card" }, ...SHAPES]) this.icon(option(shapes, "shape", s.id, s.label), s.id);
    const colors = (title, field, first) => {
      const row = section(title);
      for (const [v, label] of first) option(row, field, v, label, v === "none" ? "ac-swatch ac-swatch-none" : "ac-swatch ac-swatch-auto");
      ["Red", "Orange", "Yellow", "Green", "Cyan", "Purple"].forEach((name, i) => {
        option(row, field, String(i + 1), name, "ac-swatch").style.setProperty("--ac-swatch", cssColor(String(i + 1)));
      });
      const cur = common(field);
      const custom = row.createEl("input", { cls: "ac-swatch ac-swatch-custom", type: "color", attr: { "aria-label": `Custom ${title.toLowerCase()} colour`, "data-ac-key": `${field}:custom` } });
      custom.value = cur?.startsWith("#") ? cur : "#888888";
      custom.toggleClass("is-active", !!cur?.startsWith("#"));
      custom.addEventListener("input", () => this.set(canvas, field, custom.value, false));
      custom.addEventListener("change", () => canvas.requestSave());
    };
    colors("Stroke", "color", [["", "Default"]]);
    colors("Background", "fill", [["", "Match the stroke"], ["none", "Transparent"]]);
    const choices = (title, field, list) => {
      const row = section(title);
      for (const [v, label] of list) option(row, field, v, label, "ac-style-text").setText(label);
    };
    choices("Fill", "fillStyle", [["", "Solid"], ["hachure", "Hachure"], ["cross-hatch", "Cross-hatch"]]);
    choices("Stroke width", "strokeWidth", [["thin", "Thin"], ["", "Normal"], ["bold", "Bold"], ["extra", "Extra"]]);
    choices("Stroke style", "strokeStyle", [["", "Solid"], ["dashed", "Dashed"], ["dotted", "Dotted"]]);
    choices("Line", "sloppiness", [["", "Neat"], ["hand-drawn", "Hand-drawn"]]);
    if (focused) el.querySelector(`[data-ac-key="${focused}"]`)?.focus();
  }
  set(canvas, field, value, save = true) {
    const nodes = this.selected(canvas);
    for (const n of nodes) {
      if (field === "color") n.setColor(value);
      else {
        const d = n.getData();
        if (value) d[field] = value;
        else delete d[field];
        n.setData(d);
      }
      this.draw(n);
      if (field === "shape") this.fit(n);
    }
    if (save) canvas.requestSave();
    if (this.panel) this.fillPanel();
  }
  /** Grow a card whose text no longer fits in its new shape, as Excalidraw does. */
  fit(node) {
    const view = node.nodeEl.querySelector(".markdown-preview-view");
    if (!view?.clientHeight || !readStyle(node.getData()).shape) return;
    for (let i = 0; i < 6; i++) {
      const over = view.scrollHeight - view.clientHeight;
      if (over <= 1) return;
      const { x, y, width, height } = node.getData();
      const inner = 1 - 2 * shapeInsets(readStyle(node.getData()).shape, width, height).y / height;
      node.moveAndResize({ x, y, width, height: Math.ceil((height + over / inner) / 10) * 10 });
      node.nodeEl.style.height = `${node.height}px`;
      this.draw(node);
    }
  }
};

// src/inline.ts
// Prompt an agent from anywhere: a selection, the cursor, a canvas card or an empty spot on a canvas.
// The agent returns its edit as text (see inlineSystemPrompt); the plugin applies it, so it works with any CLI agent
// and under read-only permission, and it never overwrites text that changed while the agent was working.
var import_obsidian8 = require("obsidian");
var import_view3 = require("@codemirror/view");
var import_state2 = require("@codemirror/state");
var PROMPT_VIEW = "agent-canvas-prompt";
var HISTORY_LIMIT = 50;
var DOC_CONTEXT_CHARS = 4e4;
var SEL_START = "⟦SELECTION START⟧";
var SEL_END = "⟦SELECTION END⟧";
var CURSOR = "⟦CURSOR⟧";
// ---------- reply protocol ----------
function trimTagBody(s) {
  return s.replace(/^\r?\n/, "").replace(/\r?\n$/, "");
}
/** Split an agent's final message into edits and the message for the user. */
function parseInlineReply(reply) {
  let rest = reply;
  let write = null;
  const open = rest.indexOf("<write>");
  const close = rest.lastIndexOf("</write>");
  if (open >= 0 && close > open) {
    write = trimTagBody(rest.slice(open + 7, close));
    rest = rest.slice(0, open) + rest.slice(close + 8);
  }
  const changes = [], cards = [], removed = [];
  rest = rest.replace(/<change>\s*<old>([\s\S]*?)<\/old>\s*<new>([\s\S]*?)<\/new>\s*<\/change>/g, (_, a, b) => {
    changes.push({ old: trimTagBody(a), new: trimTagBody(b) });
    return "";
  });
  rest = rest.replace(/<card id="([^"]+)">([\s\S]*?)<\/card>/g, (_, id, text) => {
    cards.push({ id, text: trimTagBody(text) });
    return "";
  });
  rest = rest.replace(/<delete_card id="([^"]+)"\s*\/?>(?:\s*<\/delete_card>)?/g, (_, id) => {
    removed.push(id);
    return "";
  });
  const message = rest.replace(/```\w*\s*```/g, "").replace(/\n{3,}/g, "\n\n").trim();
  return { write, changes, cards, removed, message, hasEdits: write !== null || !!changes.length || !!cards.length || !!removed.length };
}
/**
 * Where the target range is now. `doc` is the text when the prompt was sent, `text` the text now, `mark` the range
 * CodeMirror tracked through the user's edits. Returns null when the target itself was changed.
 */
function locateRange(doc, from, to, text, mark) {
  const ch = minimalChange(doc, text);
  if (!ch) return { from, to };
  if (to <= ch.from) return { from, to };
  if (from >= ch.to) {
    const shift = ch.insert.length - (ch.to - ch.from);
    return { from: from + shift, to: to + shift };
  }
  const original = doc.slice(from, to);
  if (mark && text.slice(mark.from, mark.to) === original) return mark;
  if (original.trim().length > 3) {
    const i = text.indexOf(original);
    if (i >= 0 && text.indexOf(original, i + 1) < 0) return { from: i, to: i + original.length };
  }
  return null;
}
/** Turn a parsed reply into non-overlapping changes against `text`. */
function planChanges(text, range, parsed) {
  const changes = [], problems = [];
  if (parsed.write !== null) {
    if (range) changes.push({ from: range.from, to: range.to, insert: parsed.write });
    else problems.push("the text it was meant for changed while the agent was working");
  }
  for (const c of parsed.changes) {
    const label = `“${oneLine(c.old, 40)}”`;
    if (!c.old) {
      problems.push("an edit did not say what to replace");
      continue;
    }
    const hits = [];
    for (let i = text.indexOf(c.old); i >= 0; i = text.indexOf(c.old, i + 1)) hits.push(i);
    const inside = range ? hits.filter((i) => i >= range.from && i + c.old.length <= range.to) : [];
    const at = hits.length === 1 ? hits[0] : inside.length === 1 ? inside[0] : -1;
    if (at < 0) {
      problems.push(hits.length ? `${label} appears more than once` : `${label} was not found`);
      continue;
    }
    const next = { from: at, to: at + c.old.length, insert: c.new };
    if (changes.some((x) => next.from < x.to && x.from < next.to)) {
      problems.push(`${label} overlaps another edit`);
      continue;
    }
    changes.push(next);
  }
  changes.sort((a, b) => a.from - b.from || a.to - b.to);
  return { changes, problems };
}
function applyChanges(text, changes) {
  let out = "", pos = 0;
  for (const c of changes) {
    out += text.slice(pos, c.from) + c.insert;
    pos = c.to;
  }
  return out + text.slice(pos);
}
/** Find text selected in rendered Markdown inside its source, ignoring markup and whitespace differences. */
function findRendered(source, selected) {
  const squash = (s) => {
    let out = "";
    const map = [];
    for (let i = 0; i < s.length; i++) {
      if (/[\s*_`~=#>\[\]\\|-]/.test(s[i])) continue;
      out += s[i];
      map.push(i);
    }
    return { out, map };
  };
  const exact = source.indexOf(selected);
  if (exact >= 0 && source.indexOf(selected, exact + 1) < 0) return { from: exact, to: exact + selected.length };
  const a = squash(source), b = squash(selected);
  if (!b.out) return null;
  const i = a.out.indexOf(b.out);
  if (i < 0 || a.out.indexOf(b.out, i + 1) >= 0) return null;
  return { from: a.map[i], to: a.map[i + b.out.length - 1] + 1 };
}
// ---------- prompts ----------
function markedDoc(doc, from, to) {
  const half = DOC_CONTEXT_CHARS / 2;
  const a = Math.max(0, from - half), b = Math.min(doc.length, to + half);
  const sel = from === to ? CURSOR : `${SEL_START}${doc.slice(from, to)}${SEL_END}`;
  return `${a > 0 ? "…(earlier text left out)\n" : ""}${doc.slice(a, from)}${sel}${doc.slice(to, b)}${b < doc.length ? "\n…(later text left out)" : ""}`;
}
function inlineSystemPrompt(guide, p) {
  const common = `You are editing inside the user's Obsidian vault. The user pressed a shortcut, typed one instruction, and wants it carried out where they are working.
The plugin applies your edit from your FINAL message. Do not edit the target file yourself with file or canvas tools: the user has it open.
Anything in the final message outside the tags below is shown to the user as your reply; keep that to one or two short sentences, or answer there if they only asked a question.
If they only asked a question, use no tags and nothing is changed. Never ask for confirmation; make a sensible choice.`;
  if (p.canvasTarget) {
    return `${common}

## How to edit
- <write>Markdown</write>: create ONE new text card at the place the user pointed to.
- <card id="NODE_ID">full new text</card>: replace the text of an existing text card. Repeat for several cards.
- <delete_card id="NODE_ID"/>: delete a card. Only when asked.
${p.mcpAvailable ? "- For anything else (diagrams, several new cards, edges, plans, moving, colours, shapes and styles) use the agent-canvas MCP tools directly, and don't repeat that work in tags." : "Other canvas changes are not possible in this run; say so if they are needed."}

${guide}`;
  }
  return `${common}

## How to edit
The document is given with ${CURSOR} at the user's cursor, or ${SEL_START} … ${SEL_END} around what they selected. Those markers are not in the file; never output them.
- <write>text</write>: ${p.hasSelection ? "replaces exactly the selected text. An empty <write></write> deletes it." : "is inserted exactly at the cursor."} Use it at most once.
- <change><old>exact existing text</old><new>replacement</new></change>: edits any other place in the same document. <old> must be copied exactly and be long enough to occur only once; an empty <new></new> deletes it. Repeat for several edits.
${p.hasSelection ? "For a small fix inside a long selection, <change> is better than rewriting everything." : "To edit or delete existing text near the cursor, use <change>."}
Write raw Markdown inside the tags, not wrapped in a code fence. Whitespace matters: one line break right after an opening tag and one right before a closing tag are ignored, all others are kept. Separate new paragraphs, lists, tables and headings from surrounding text with a blank line: with the cursor at the end of a line of text, leave two empty lines after <write> before the new block.
Match the document's language, tone, heading levels and indentation.`;
}
function inlineUserPrompt(p) {
  return `${p.where}

${p.access}
These limits are about your own tools. Edits you return in tags are applied by the plugin and are always allowed.

${p.history ? `## Earlier prompts for this file
${p.history}

` : ""}## Current content
${p.content}

## The user's instruction
${p.prompt}`;
}
// ---------- highlight of the text an agent is working on ----------
var addMark = import_state2.StateEffect.define();
var dropMark = import_state2.StateEffect.define();
var CursorDot = class extends import_view3.WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    return createSpan({ cls: "ac-inline-cursor" });
  }
};
var markField = import_state2.StateField.define({
  create: () => [],
  update(marks, tr) {
    let next = marks;
    if (tr.docChanged && marks.length) {
      next = marks.map((m) => {
        if (m.from === m.to) {
          const pos = tr.changes.mapPos(m.from, -1);
          return { ...m, from: pos, to: pos };
        }
        const from = tr.changes.mapPos(m.from, 1);
        return { ...m, from, to: Math.max(from, tr.changes.mapPos(m.to, -1)) };
      });
    }
    for (const e of tr.effects) {
      if (e.is(addMark)) next = [...next.filter((m) => m.id !== e.value.id), e.value];
      if (e.is(dropMark)) next = next.filter((m) => m.id !== e.value);
    }
    return next;
  },
  provide: (f) => import_view3.EditorView.decorations.from(f, (marks) => import_view3.Decoration.set(
    marks.map((m) => m.from === m.to ? import_view3.Decoration.widget({ widget: new CursorDot(), side: 1 }).range(m.from) : import_view3.Decoration.mark({ class: "ac-inline-mark" }).range(m.from, m.to)),
    true
  ))
});
function setMark(target, id) {
  const cm = target.cm;
  if (!cm?.dom?.isConnected || !cm.state.field(markField, false) || cm.state.doc.toString() !== target.doc) return;
  cm.dispatch({ effects: addMark.of({ id, from: target.from, to: target.to }) });
}
function clearMark(target, id) {
  const cm = target.cm;
  if (cm?.dom?.isConnected && cm.state.field(markField, false)) cm.dispatch({ effects: dropMark.of(id) });
}
// ---------- controller ----------
var InlineController = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.runs = /* @__PURE__ */ new Map();
    this.undos = /* @__PURE__ */ new Map();
    this.data = { files: {} };
    this.popup = null;
    this.pointer = null;
    this.saveQueue = Promise.resolve();
  }
  get app() {
    return this.plugin.app;
  }
  get settings() {
    return this.plugin.settings;
  }
  // ---------- history, kept per file outside data.json ----------
  historyPath() {
    return `${this.plugin.manifest.dir}/prompt-history.json`;
  }
  async load() {
    const a = this.app.vault.adapter;
    try {
      if (await a.exists(this.historyPath())) {
        const d = JSON.parse(await a.read(this.historyPath()));
        if (d && typeof d.files === "object") this.data = d;
      }
    } catch (e) {
      console.error("[agent-canvas] could not read prompt history; keeping a copy", e);
      await a.copy(this.historyPath(), `${this.historyPath()}.${Date.now()}.bak`).catch(() => void 0);
    }
    for (const f of Object.values(this.data.files)) {
      for (const e of f.entries) if (e.status === "working") Object.assign(e, { status: "error", reply: "Interrupted: Obsidian or the plugin was closed while the agent was working." });
    }
  }
  save() {
    this.saveQueue = this.saveQueue.then(() => this.app.vault.adapter.write(this.historyPath(), JSON.stringify(this.data, null, 1))).catch((e) => console.error("[agent-canvas] could not save prompt history", e));
    return this.saveQueue;
  }
  record(path2) {
    if (!Object.hasOwn(this.data.files, path2)) this.data.files[path2] = { entries: [], sessions: {} };
    return this.data.files[path2];
  }
  entries(path2) {
    return Object.hasOwn(this.data.files, path2) ? this.data.files[path2].entries : [];
  }
  /** A file's own prompts, plus prompts given on a canvas about that note. */
  relatedEntries(path2) {
    const out = [...this.entries(path2)];
    for (const [host, f] of Object.entries(this.data.files)) if (host !== path2) out.push(...f.entries.filter((e) => e.path === path2));
    return out.sort((a, b) => a.when.localeCompare(b.when));
  }
  renamed(path2, old) {
    let touched = false;
    for (const f of Object.values(this.data.files)) for (const e of f.entries) if (e.path === old) {
      e.path = path2;
      touched = true;
    }
    if (Object.hasOwn(this.data.files, old)) {
      this.data.files[path2] = this.data.files[old];
      delete this.data.files[old];
      touched = true;
    }
    if (!touched) return;
    void this.save();
    this.refresh();
  }
  async clear(path2) {
    for (const e of this.entries(path2)) this.runs.get(e.id)?.cancel();
    delete this.data.files[path2];
    await this.save();
    this.refresh();
  }
  async newConversation(path2) {
    this.record(path2).sessions = {};
    await this.save();
    new import_obsidian8.Notice("The next prompt for this file starts a fresh conversation.");
  }
  // ---------- what the user is pointing at ----------
  agents() {
    return this.settings.agents.filter((a) => a.enabled);
  }
  agentId() {
    const list = this.agents();
    return (list.find((a) => a.id === this.settings.inlineAgent) ?? list.find((a) => a.id === this.settings.defaultAgent) ?? list[0])?.id ?? "";
  }
  async setAgent(id) {
    this.settings.inlineAgent = id;
    await this.plugin.saveSettings();
  }
  /** The note or canvas the user was last in, ignoring side panels. */
  currentView() {
    const ok = (v) => v instanceof import_obsidian8.MarkdownView || !!v?.canvas && v.file instanceof import_obsidian8.TFile;
    const active = this.app.workspace.getActiveViewOfType(import_obsidian8.ItemView);
    if (ok(active)) return active;
    const recent = this.app.workspace.getMostRecentLeaf()?.view;
    return ok(recent) ? recent : null;
  }
  currentPath() {
    return this.currentView()?.file?.path ?? "";
  }
  async capture() {
    const view = this.currentView();
    if (!view?.file) return null;
    return view.canvas ? this.captureCanvas(view) : this.captureNote(view);
  }
  fromEditor(cm, base) {
    const { from, to } = cm.state.selection.main;
    const dom = cm.dom;
    return {
      ...base,
      cm,
      doc: cm.state.doc.toString(),
      from,
      to,
      anchor: () => {
        if (!dom.isConnected) return null;
        // Canvas cards are edited inside an iframe that is scaled with the zoom level.
        const frame = dom.ownerDocument.defaultView?.frameElement;
        const f = frame?.getBoundingClientRect();
        const scale = f && frame.offsetWidth ? f.width / frame.offsetWidth : 1;
        const out = (r) => r && { left: r.left * scale + (f?.left ?? 0), top: r.top * scale + (f?.top ?? 0), bottom: r.bottom * scale + (f?.top ?? 0) };
        const box = out(dom.getBoundingClientRect());
        const a = out(cm.coordsAtPos(Math.min(from, cm.state.doc.length))), b = out(cm.coordsAtPos(Math.min(to, cm.state.doc.length)));
        const clamp = (y) => Math.min(Math.max(y, box.top), box.bottom);
        return { left: a?.left ?? box.left, top: clamp(a?.top ?? box.top), bottom: clamp(b?.bottom ?? a?.bottom ?? box.bottom) };
      }
    };
  }
  domSelection(container) {
    const sel = container.ownerDocument.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount || !container.contains(sel.getRangeAt(0).commonAncestorContainer)) return null;
    const range = sel.getRangeAt(0).cloneRange();
    const text = sel.toString().trim();
    return text ? { text, node: range.commonAncestorContainer, anchor: () => {
      const r = range.getBoundingClientRect();
      return { left: r.left, top: r.top, bottom: r.bottom };
    } } : null;
  }
  async captureNote(view) {
    const base = { kind: "note", host: view.file.path, path: view.file.path };
    if (view.getMode() === "source" && view.editor?.cm) return this.fromEditor(view.editor.cm, base);
    const doc = (await this.app.vault.read(view.file)).replace(/\r\n/g, "\n");
    const picked = this.domSelection(view.containerEl);
    if (!picked) return { ...base, doc, from: doc.length, to: doc.length, atEnd: true };
    return { ...base, doc, ...this.fromRendered(doc, picked) };
  }
  fromRendered(doc, picked) {
    const r = findRendered(doc, picked.text);
    if (!r) throw new Error("Couldn't match this selection to one place in the text (it may appear twice). Select it in editing view instead.");
    return { ...r, anchor: picked.anchor };
  }
  async captureCanvas(view) {
    const canvas = view.canvas;
    const host = view.file.path;
    const nodes = Array.from(canvas.nodes?.values?.() ?? []);
    const nodeAnchor = (node) => () => {
      const r = node.nodeEl?.isConnected ? node.nodeEl.getBoundingClientRect() : null;
      return r && { left: r.left, top: r.top, bottom: r.bottom };
    };
    const fileOf = (d) => {
      const f = d.type === "file" ? this.app.vault.getAbstractFileByPath(d.file ?? "") : null;
      return f instanceof import_obsidian8.TFile && f.extension === "md" ? f : null;
    };
    const baseFor = (node) => {
      const d = node.getData();
      if (d.type === "text") return { kind: "card", host, path: host, nodeId: node.id };
      const f = fileOf(d);
      return f ? { kind: "note", host, path: f.path } : null;
    };
    const textOf = async (node) => {
      const d = node.getData();
      const f = fileOf(d);
      return f ? (await this.app.vault.read(f)).replace(/\r\n/g, "\n") : d.text ?? "";
    };
    const editing = nodes.find((n) => n.isEditing);
    const cm = editing?.child?.editor?.cm;
    if (editing && cm?.state?.doc && baseFor(editing)) return this.fromEditor(cm, baseFor(editing));
    const picked = this.domSelection(canvas.wrapperEl ?? view.containerEl);
    const within = picked && nodes.find((n) => n.nodeEl?.contains(picked.node));
    if (within && baseFor(within)) {
      const doc = await textOf(within);
      return { ...baseFor(within), doc, ...this.fromRendered(doc, picked) };
    }
    const ids = selectedNodeIds(canvas);
    const only = ids.length === 1 ? canvas.nodes.get(ids[0]) : null;
    if (only && baseFor(only)) {
      const doc = await textOf(only);
      return { ...baseFor(only), doc, from: 0, to: doc.length, whole: true, anchor: nodeAnchor(only) };
    }
    if (ids.length) return { kind: "canvas", host, path: host, ids, anchor: nodeAnchor(canvas.nodes.get(ids[0])) };
    const p = this.pointer?.view === view ? this.pointer : null;
    const pos = p ? canvas.posFromClient({ x: p.x, y: p.y }) : canvas.posCenter();
    return { kind: "canvas", host, path: host, ids, pos: { x: Math.round(pos.x), y: Math.round(pos.y) } };
  }
  onPointer(e) {
    const wrap = e.target?.closest?.(".canvas-wrapper");
    if (!wrap) return;
    const leaf = canvasLeaves(this.app).find((l) => l.view?.containerEl?.contains(wrap));
    if (leaf) this.pointer = { view: leaf.view, x: e.clientX, y: e.clientY };
  }
  hasSelection(t) {
    return t.kind === "canvas" ? t.ids.length > 0 : t.from !== t.to || !!t.whole;
  }
  describe(t) {
    if (t.kind === "canvas") return t.ids.length ? `${t.ids.length} selected item${t.ids.length > 1 ? "s" : ""}` : "Canvas \xB7 at the pointer";
    const name = t.kind === "card" ? "Card" : t.path !== t.host ? t.path.split("/").pop().replace(/\.md$/, "") : "";
    const pre = name ? `${name} \xB7 ` : "";
    if (t.whole) return `${pre}${oneLine(t.doc, 60) || "empty"}`;
    if (t.from !== t.to) return `${pre}“${oneLine(t.doc.slice(t.from, t.to), 60)}”`;
    if (t.atEnd) return `${pre}end of note`;
    return `${pre}cursor on line ${t.doc.slice(0, t.from).split("\n").length}`;
  }
  // ---------- shortcut ----------
  async trigger() {
    let target;
    try {
      target = await this.capture();
    } catch (e) {
      return void new import_obsidian8.Notice(e.message, 7e3);
    }
    if (!target) return void new import_obsidian8.Notice("Open a note or a canvas first.");
    if (this.hasSelection(target) && target.anchor?.()) {
      this.popup?.close();
      this.popup = new InlinePopup(this.plugin, target);
      return;
    }
    await this.openSidebar(target);
  }
  /** Show the panel with the chats of the current note or canvas. */
  async openChats() {
    const ws = this.app.workspace;
    let leaf = ws.getLeavesOfType(PROMPT_VIEW)[0];
    if (!leaf) {
      leaf = ws.getRightLeaf(false);
      await leaf.setViewState({ type: PROMPT_VIEW, active: true });
    }
    await ws.revealLeaf(leaf);
    return leaf;
  }
  async openSidebar(target, draft) {
    const leaf = await this.openChats();
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    if (leaf.view instanceof PromptPanel) leaf.view.focusPrompt(target, draft);
  }
  refresh() {
    for (const l of this.app.workspace.getLeavesOfType(PROMPT_VIEW)) if (l.view instanceof PromptPanel) l.view.render();
  }
  // ---------- running ----------
  async buildPrompt(target, prompt, agent, resumed, access) {
    const mcp = this.plugin.server?.running ?? false;
    const vault = this.plugin.threads.vaultPath();
    const canvasTarget = target.kind === "canvas";
    let content;
    let where = `Vault folder: ${vault}
Target file: ${target.path}`;
    if (target.kind !== "note") {
      const data = await readCanvas(this.app, this.app.vault.getAbstractFileByPath(target.host));
      const overview = summarize(data);
      if (canvasTarget) {
        const picked = target.ids.map((id) => getNode(data, id)).filter(Boolean);
        const max = this.settings.maxContextChars;
        content = `${picked.length ? `### Selected by the user
${picked.map((n) => `${describeNode(n, 80)}${n.type === "text" ? `
${(n.text ?? "").slice(0, max)}` : ""}`).join("\n\n")}` : `Nothing is selected. The user points at canvas position x=${target.pos.x}, y=${target.pos.y}; place new things there.`}

### Canvas overview
${overview}`;
      } else {
        where += `
Target card: ${target.nodeId}`;
        const linked = await this.plugin.threads.contextBlocks(data, target.nodeId, []);
        content = `### The card's text
${markedDoc(target.doc, target.from, target.to)}

### Cards linked to it (context only)
${linked || "(none)"}`;
      }
    } else content = markedDoc(target.doc, target.from, target.to);
    const history = resumed ? "" : this.entries(target.host).filter((e) => e.status === "done").slice(-5).map((e) => `- User: ${oneLine(e.prompt, 300)}
  Result: ${oneLine(e.write || e.reply || "", 300)}`).join("\n");
    const system = inlineSystemPrompt(canvasTarget ? canvasGuide(this.settings) : "", { canvasTarget, mcpAvailable: mcp, hasSelection: this.hasSelection(target) });
    const user = inlineUserPrompt({ where, access: this.plugin.threads.accessText(access), history, content, prompt });
    return agent.args.includes("{systemPrompt}") ? { system, user } : { system, user: `${system}

---

${user}` };
  }
  async run(target, prompt, agentId) {
    const threads = this.plugin.threads;
    const agent = this.agents().find((a) => a.id === agentId);
    if (!agent) return void new import_obsidian8.Notice("No agent is enabled. Add one in Agent Canvas settings.");
    const access = threads.accessFor(target.host);
    if (access.missing.length) return void new import_obsidian8.Notice(`Agent Canvas: folder not found: ${access.missing.join(", ")}. Fix it with the folder icon in the prompt panel.`, 1e4);
    const rec = this.record(target.host);
    const busy = rec.entries.some((e) => e.status === "working");
    let session = !busy && agent.resumeArgs.trim() ? rec.sessions[agent.id] : void 0;
    const entry = { id: genId(), prompt, agent: agent.id, target: this.describe(target), path: target.path, when: stamp(), status: "working", reply: "" };
    rec.entries.push(entry);
    if (rec.entries.length > HISTORY_LIMIT) rec.entries.splice(0, rec.entries.length - HISTORY_LIMIT);
    setMark(target, entry.id);
    void this.save();
    this.refresh();
    let stopped = false, handle = null;
    const cancel = () => {
      stopped = true;
      handle?.cancel();
    };
    this.runs.set(entry.id, { cancel });
    const notice = this.progressNotice(agent, cancel);
    try {
      const attempt = async () => {
        const p = await this.buildPrompt(target, prompt, agent, !!session, access);
        if (stopped) return { ok: false, reply: "", cancelled: true };
        handle = runAgent({
          agent,
          prompt: p.user,
          systemPrompt: p.system,
          cwd: access.cwd,
          addDirs: access.dirs,
          permission: access.permission,
          session,
          timeoutMs: this.settings.timeoutMinutes * 6e4,
          extraPath: this.settings.extraPath,
          vars: { mcpConfig: this.plugin.mcpConfigPath(), mcpUrl: this.plugin.mcpUrl(), mcpToken: this.settings.mcpToken, thread: "", canvas: target.kind === "note" ? "" : target.host },
          env: { AGENT_CANVAS_URL: this.plugin.mcpUrl(), AGENT_CANVAS_TOKEN: this.settings.mcpToken }
        });
        return handle.done;
      };
      let res = await attempt();
      if (session && sessionLost(res)) {
        session = void 0;
        res = await attempt();
      }
      if (res.cancelled) Object.assign(entry, { status: "stopped", reply: "Stopped. Nothing was changed." });
      else if (!res.ok) Object.assign(entry, { status: "error", reply: res.error || "The agent returned nothing." });
      else {
        if (res.session) rec.sessions[agent.id] = res.session;
        const parsed = parseInlineReply(res.reply);
        if (parsed.write !== null) entry.write = parsed.write;
        const problems = parsed.hasEdits ? await this.apply(target, parsed, entry.id) : [];
        entry.status = problems.length ? "unplaced" : "done";
        entry.reply = parsed.message || (parsed.hasEdits ? "Done." : "");
        if (problems.length) entry.problem = `Not applied: ${problems.join("; ")}.`;
        if (entry.status === "done" && !parsed.hasEdits) entry.answerOnly = true;
      }
    } catch (e) {
      console.error("[agent-canvas] inline prompt failed", e);
      Object.assign(entry, { status: "error", reply: e.message });
    } finally {
      this.runs.delete(entry.id);
      clearMark(target, entry.id);
      notice.hide();
    }
    await this.save();
    this.refresh();
    this.report(entry, agent, target);
  }
  progressNotice(agent, cancel) {
    const frag = createFragment();
    const row = frag.createDiv({ cls: "ac-inline-notice" });
    renderIcon(row.createSpan({ cls: "ac-logo" }), agent.icon);
    row.createSpan({ text: `${agent.name} is working…` });
    const stop = row.createEl("button", { text: "Stop" });
    stop.addEventListener("click", (e) => {
      e.stopPropagation();
      cancel();
    });
    return new import_obsidian8.Notice(frag, 0);
  }
  report(entry, agent, target) {
    if (entry.status === "done" && !entry.answerOnly || entry.status === "stopped") return;
    const text = entry.status === "error" ? `${agent.name} failed: ${entry.reply.slice(0, 200)}` : entry.problem ?? `${agent.name}: ${oneLine(entry.reply, 240)}`;
    const n = new import_obsidian8.Notice(`${text}
Click to open the prompt history.`, 1e4);
    n.noticeEl?.addEventListener("click", () => void this.openSidebar(target));
  }
  // ---------- applying edits ----------
  /** Change a note's or card's text, through its live editor when there is one. fn returns sorted changes. */
  async editText(target, fn) {
    if (target.kind === "card") {
      const file2 = this.app.vault.getAbstractFileByPath(target.host);
      let found = false;
      if (!(file2 instanceof import_obsidian8.TFile)) throw new Error("the canvas no longer exists");
      await this.plugin.threads.updateCardText(file2, target.nodeId, (text) => {
        found = true;
        return applyChanges(text, fn(text));
      });
      if (!found) throw new Error("the card no longer exists");
      return;
    }
    const file = this.app.vault.getAbstractFileByPath(target.path);
    if (!(file instanceof import_obsidian8.TFile)) throw new Error("the note no longer exists");
    const cm = this.liveEditor(target, file);
    if (cm) {
      const changes = fn(cm.state.doc.toString());
      if (changes.length) cm.dispatch({ changes, userEvent: "input.agent" });
      return;
    }
    await this.app.vault.process(file, (raw) => {
      const crlf = raw.includes("\r\n");
      const text = crlf ? raw.replace(/\r\n/g, "\n") : raw;
      const changes = fn(text);
      if (!changes.length) return raw;
      const out = applyChanges(text, changes);
      return crlf ? out.replace(/\n/g, "\r\n") : out;
    });
  }
  liveEditor(target, file) {
    const own = target.cm;
    if (own?.dom?.isConnected && own.state.field(import_obsidian8.editorInfoField, false)?.file === file) {
      const inNote = this.app.workspace.getLeavesOfType("markdown").find((l) => l.view.editor?.cm === own);
      if (!inNote || inNote.view.getMode() === "source") return own;
    }
    const leaf = this.app.workspace.getLeavesOfType("markdown").find((l) => l.view instanceof import_obsidian8.MarkdownView && l.view.file === file && l.view.getMode() === "source" && l.view.editor?.cm);
    return leaf ? leaf.view.editor.cm : null;
  }
  /** Apply a reply. Returns what could not be applied. */
  async apply(target, parsed, id) {
    if (target.kind === "canvas") return this.applyToCanvas(target, parsed);
    let problems = [];
    let before = null, after = null;
    const mark = () => {
      const m = target.cm?.dom?.isConnected ? target.cm.state.field(markField, false)?.find((x) => x.id === id) : null;
      return m ? { from: m.from, to: m.to } : null;
    };
    try {
      await this.editText(target, (text) => {
        const live = target.cm?.dom?.isConnected && target.cm.state.doc.toString() === text;
        const range = locateRange(target.doc, target.from, target.to, text, live ? mark() : null);
        const plan = planChanges(text, range, parsed);
        problems = plan.problems;
        before = text;
        after = applyChanges(text, plan.changes);
        return plan.changes;
      });
    } catch (e) {
      return [e.message];
    }
    if (before !== after) {
      this.undos.set(id, () => this.editText(target, (text) => {
        const back = minimalChange(after, before);
        const at = locateRange(after, back.from, back.to, text, null);
        if (!at) throw new Error("the text was edited since; undo it with Ctrl+Z or by hand");
        return [{ from: at.from, to: at.to, insert: back.insert }];
      }));
    }
    return problems;
  }
  async applyToCanvas(target, parsed) {
    const file = this.app.vault.getAbstractFileByPath(target.host);
    if (!(file instanceof import_obsidian8.TFile)) return ["the canvas no longer exists"];
    const problems = [];
    if (parsed.changes.length) problems.push("text edits need a card or note as their target");
    await mutateCanvas(this.app, file, (d) => {
      let touched = false;
      for (const c of parsed.cards) {
        const n = getNode(d, c.id);
        if (n?.type !== "text") {
          problems.push(`text card ${c.id} was not found`);
          continue;
        }
        n.text = c.text;
        n.height = Math.max(n.height, estimateHeight(c.text, n.width));
        touched = true;
      }
      const gone = parsed.removed.filter((id) => getNode(d, id));
      if (gone.length) touched = removeItems(d, gone) > 0 || touched;
      if (parsed.write) {
        const width = 360;
        const at = target.pos ?? { near: target.ids.find((id) => getNode(d, id)) };
        addItems(d, [{ text: parsed.write, width, height: estimateHeight(parsed.write, width), ...at }]);
        touched = true;
      }
      return touched ? void 0 : false;
    });
    return problems;
  }
  async undo(id) {
    const fn = this.undos.get(id);
    if (!fn) return;
    try {
      await fn();
      this.undos.delete(id);
      for (const f of Object.values(this.data.files)) {
        const e = f.entries.find((x) => x.id === id);
        if (e) e.undone = true;
      }
      await this.save();
      this.refresh();
    } catch (e) {
      new import_obsidian8.Notice(`Can't undo: ${e.message}.`, 7e3);
    }
  }
  /** Put an earlier result at the current cursor or selection. */
  async insertAgain(entry) {
    try {
      const target = await this.capture();
      if (!target) return void new import_obsidian8.Notice("Open a note or a canvas first.");
      const id = genId();
      const problems = await this.apply(target, { write: entry.write, changes: [], cards: [], removed: [] }, id);
      if (problems.length) return void new import_obsidian8.Notice(`Not inserted: ${problems.join("; ")}.`);
      if (this.undos.has(id)) this.undos.set(entry.id, this.undos.get(id));
      this.undos.delete(id);
      delete entry.problem;
      delete entry.undone;
      entry.status = "done";
      await this.save();
      this.refresh();
    } catch (e) {
      new import_obsidian8.Notice(e.message, 7e3);
    }
  }
  stopAll() {
    this.popup?.close();
    for (const r of this.runs.values()) r.cancel();
  }
};
// ---------- prompt box shared by the popup and the side panel ----------
function agentSelect(parent, plugin) {
  const sel = parent.createEl("select", { cls: "dropdown ac-prompt-agent", attr: { "aria-label": "Agent" } });
  for (const a of plugin.inline.agents()) sel.createEl("option", { text: a.name, value: a.id });
  sel.createEl("option", { text: "Connect another agent…", value: "+" });
  sel.value = plugin.inline.agentId();
  sel.addEventListener("change", () => {
    if (sel.value === "+") {
      sel.value = plugin.inline.agentId();
      plugin.app.setting.open();
      plugin.app.setting.openTabById(plugin.manifest.id);
      return;
    }
    void plugin.inline.setAgent(sel.value);
  });
  return sel;
}
function promptBox(parent, placeholder, rows, submit) {
  const ta = parent.createEl("textarea", { cls: "ac-prompt-box", attr: { rows: String(rows), placeholder, "aria-label": "Prompt for the agent" } });
  const fit = () => {
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight + 2, 220)}px`;
  };
  ta.addEventListener("input", fit);
  ta.addEventListener("ac-submit", submit);
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      e.stopPropagation();
      submit();
    }
  });
  ta.fit = fit;
  return ta;
}
var InlinePopup = class {
  constructor(plugin, target) {
    this.plugin = plugin;
    this.target = target;
    this.id = genId();
    // An empty scope, like a modal's: canvas keys such as Delete must not act on cards while typing here.
    this.scope = new import_obsidian8.Scope();
    this.scope.register([], "Escape", () => {
      this.close(true);
      return false;
    });
    const doc = activeDocument;
    this.win = doc.defaultView;
    this.el = doc.body.createDiv({ cls: "ac-inline-popup", attr: { role: "dialog", "aria-label": "Ask an agent about the selection" } });
    this.ta = promptBox(this.el, "Tell the agent what to do with this…", 1, () => this.submit());
    const row = this.el.createDiv({ cls: "ac-prompt-row" });
    this.select = agentSelect(row, plugin);
    row.createSpan({ cls: "ac-prompt-hint", text: "Ctrl+Enter to run \xB7 Esc to close" });
    const side = row.createEl("button", { cls: "clickable-icon", attr: { "aria-label": "Continue in the side panel" } });
    (0, import_obsidian8.setIcon)(side, "panel-right-open");
    side.addEventListener("click", () => {
      const draft = this.ta.value;
      this.close();
      void plugin.inline.openSidebar(target, draft);
    });
    this.onMove = () => this.place();
    this.win.addEventListener("scroll", this.onMove, true);
    this.win.addEventListener("wheel", this.onMove, { capture: true, passive: true });
    this.win.addEventListener("resize", this.onMove);
    setMark(target, this.id);
    this.el.addEventListener("focusin", () => plugin.app.keymap.pushScope(this.scope));
    this.el.addEventListener("focusout", (e) => {
      if (this.el.contains(e.relatedTarget)) return;
      plugin.app.keymap.popScope(this.scope);
      // Clicking away closes an unused box; a draft stays. (activeElement is kept when only the window loses focus.)
      this.win.setTimeout(() => {
        if (!this.el.contains(doc.activeElement) && !this.ta.value.trim()) this.close();
      }, 0);
    });
    this.place();
    this.ta.focus({ preventScroll: true });
  }
  place() {
    const at = this.target.anchor?.();
    if (!at) return;
    const w = this.el.offsetWidth, h = this.el.offsetHeight, gap = 6;
    const left = Math.min(Math.max(8, at.left), this.win.innerWidth - w - 8);
    let top = at.top - h - gap;
    if (top < 40) top = Math.min(at.bottom + gap, this.win.innerHeight - h - 8);
    this.el.style.left = `${left}px`;
    this.el.style.top = `${Math.max(40, top)}px`;
  }
  submit() {
    const text = this.ta.value.trim();
    if (!text || this.closed) return;
    this.close(true);
    void this.plugin.inline.run(this.target, text, this.select.value);
  }
  close(refocus = false) {
    if (this.closed) return;
    this.closed = true;
    this.plugin.app.keymap.popScope(this.scope);
    this.win.removeEventListener("scroll", this.onMove, true);
    this.win.removeEventListener("wheel", this.onMove, true);
    this.win.removeEventListener("resize", this.onMove);
    clearMark(this.target, this.id);
    this.el.remove();
    if (this.plugin.inline.popup === this) this.plugin.inline.popup = null;
    if (refocus && this.target.cm?.dom?.isConnected) this.target.cm.focus();
  }
};
var STATUS_TEXT = { working: "Working…", done: "", error: "Failed", stopped: "Stopped", unplaced: "Not applied" };
var CHAT_STATUS = { "agent-working": "Working\u2026", error: "Failed", resolved: "Resolved", unsent: "Not sent" };
var PromptPanel = class extends import_obsidian8.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.target = null;
    this.renders = 0;
    // What is open: "list", "prompts", or a conversation's key. null = pick a default for the file.
    this.page = null;
    this.chat = null;
  }
  getViewType() {
    return PROMPT_VIEW;
  }
  getDisplayText() {
    return "Agent chats";
  }
  getIcon() {
    return "messages-square";
  }
  async onOpen() {
    const root = this.contentEl;
    root.empty();
    root.addClass("ac-prompt-panel");
    const head = root.createDiv({ cls: "ac-prompt-head" });
    this.backEl = head.createEl("button", { cls: "clickable-icon", attr: { "aria-label": "All chats" } });
    (0, import_obsidian8.setIcon)(this.backEl, "arrow-left");
    this.backEl.addEventListener("click", () => this.show("list"));
    this.titleEl2 = head.createDiv({ cls: "ac-prompt-title" });
    this.toolsEl = head.createDiv({ cls: "ac-prompt-tools" });
    const body = root.createDiv({ cls: "ac-prompt-body" });
    this.listEl = body.createDiv({ cls: "ac-prompt-list" });
    this.latestEl = body.createEl("button", { cls: "ac-prompt-latest", attr: { "aria-label": "Go to the latest message" } });
    (0, import_obsidian8.setIcon)(this.latestEl, "arrow-down");
    this.latestEl.addEventListener("click", () => this.listEl.scrollTo({ top: this.listEl.scrollHeight }));
    this.listEl.addEventListener("scroll", () => this.updateLatest(), { passive: true });
    const resized = new ResizeObserver(() => {
      this.updateLatest();
      this.clearStatusBar();
    });
    resized.observe(this.listEl);
    const statusBar = this.app.statusBar?.containerEl;
    if (statusBar) resized.observe(statusBar);
    this.register(() => resized.disconnect());
    const foot = root.createDiv({ cls: "ac-prompt-foot" });
    this.footEl = foot;
    const box = foot.createDiv({ cls: "ac-prompt-composer" });
    this.ta = promptBox(box, "Ask something, or say what to edit…", 2, () => void this.submit());
    this.ta.addEventListener("input", () => this.updateSend());
    this.boxEl = box;
    this.rowEl = box.createDiv({ cls: "ac-prompt-row" });
    // Read the cursor before the click moves focus here (leaving a canvas card closes its editor).
    this.ta.addEventListener("pointerdown", () => {
      if (activeDocument.activeElement !== this.ta) void this.retarget();
    });
    this.registerEvent(this.app.workspace.on("file-open", () => void this.followFile()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => void this.followFile()));
    await this.retarget();
    this.render();
  }
  async followFile() {
    const p = this.plugin.inline.currentPath();
    if (p === this.shownPath) return;
    this.page = null;
    await this.retarget();
    await this.render();
  }
  async retarget() {
    try {
      this.setTarget(await this.plugin.inline.capture());
    } catch {
      this.setTarget(null);
    }
  }
  setTarget(t) {
    this.target = t;
    this.updateChip();
  }
  updateChip() {
    this.chipEl?.setText(this.target ? this.plugin.inline.describe(this.target) : "Open a note or canvas to start");
    this.ta?.setAttr("placeholder", this.chat ? `Reply to ${this.chat.agent.name}…` : "Ask something, or say what to edit…");
  }
  /** Obsidian's status bar floats over the bottom right corner: make room for it only when it covers the input. */
  clearStatusBar() {
    const bar = this.app.statusBar?.containerEl?.getBoundingClientRect();
    const root = this.contentEl.getBoundingClientRect();
    const over = bar?.height && bar.right > root.left && bar.left < root.right ? Math.max(0, root.bottom - bar.top) : 0;
    this.footEl.style.paddingBottom = `${Math.round(over) + 8}px`;
  }
  updateSend() {
    if (this.sendEl) this.sendEl.disabled = !this.ta.value.trim();
  }
  updateLatest() {
    const l = this.listEl;
    this.latestEl.toggleClass("is-visible", this.page !== "list" && l.scrollHeight - l.scrollTop - l.clientHeight > 80);
  }
  /** Header buttons for the page that is open: a chat's own actions, or those of the file's prompts. */
  drawTools(chat, path2, entries) {
    this.toolsEl.empty();
    const button = (icon, label, fn) => {
      const b = this.toolsEl.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label } });
      (0, import_obsidian8.setIcon)(b, icon);
      b.addEventListener("click", fn);
    };
    if (!path2) return;
    if (chat) {
      const threads = this.plugin.threads;
      const canvas = this.app.vault.getAbstractFileByPath(chat.canvas);
      if (chat.pending) button("send", "Send the unsent text", () => void threads.sendToConversation(chat));
      else if (chat.status === "error" && !chat.messages[chat.messages.length - 1]?.text.startsWith("\u23F3")) button("rotate-ccw", "Try again", () => void threads.sendToConversation(chat));
      if (canvas instanceof import_obsidian8.TFile && chat.node) button("locate", "Show on the canvas", () => void focusNode(this.app, canvas, chat.node));
      if (chat.kind === "thread") button("file-text", "Open the thread note", () => void this.app.workspace.getLeaf("tab").openFile(chat.file));
    }
    // A chat runs with the access of the canvas it is on, which need not be the open file.
    button("folder-cog", "What agents can access", () => new AccessSettingsModal(this.app, this.plugin, chat?.canvas || path2).open());
    if (this.page !== "prompts" || !entries.length) return;
    button("message-square-plus", "Start prompts afresh (the agent forgets earlier ones)", () => void this.plugin.inline.newConversation(path2));
    button("trash-2", "Clear this file's prompts", () => {
      const m = new import_obsidian8.Modal(this.app);
      m.titleEl.setText("Clear this file's prompt history?");
      m.contentEl.createEl("p", { text: "The prompts and replies are deleted. Your note or canvas, card chats and threads are not changed." });
      new import_obsidian8.Setting(m.contentEl).addButton((b) => b.setButtonText("Cancel").onClick(() => m.close())).addButton((b) => b.setButtonText("Clear history").setWarning().onClick(() => {
        m.close();
        void this.plugin.inline.clear(path2);
      }));
      m.open();
    });
  }
  /** What the user wrote, as a bubble. Long ones are folded; `key` remembers which were opened. */
  bubble(parent, text, key) {
    const el = parent.createDiv({ cls: "ac-prompt-text", text });
    if (text.length <= 360 && text.split("\n").length <= 7) return;
    this.opened ?? (this.opened = /* @__PURE__ */ new Set());
    const b = parent.createEl("button", { cls: "ac-prompt-more" });
    const draw = () => {
      const open = this.opened.has(key);
      el.toggleClass("is-folded", !open);
      b.setText(open ? "Show less" : "Show more");
      b.setAttr("aria-expanded", String(open));
    };
    b.addEventListener("click", () => {
      if (!this.opened.delete(key)) this.opened.add(key);
      draw();
      this.updateLatest();
    });
    draw();
  }
  show(page) {
    this.page = page;
    void this.render();
  }
  focusPrompt(target, draft) {
    this.page = "prompts";
    this.chat = null;
    this.setTarget(target);
    void this.render();
    if (draft !== void 0) this.ta.value = draft;
    this.ta.fit();
    this.updateSend();
    this.ta.focus();
  }
  async submit() {
    const text = this.ta.value.trim();
    if (!text || this.sending) return;
    if (this.chat) {
      this.sending = true;
      try {
        if (!await this.plugin.threads.sendToConversation(this.chat, text)) return;
        if (this.ta.value.trim() === text) this.ta.value = "";
        this.ta.fit();
        this.updateSend();
      } catch (e) {
        console.error("[agent-canvas] could not send", e);
        new import_obsidian8.Notice(`Could not send: ${e.message}`);
      } finally {
        this.sending = false;
      }
      this.plugin.refreshPanel();
      return;
    }
    this.page = "prompts";
    if (!this.target || this.target.host !== this.plugin.inline.currentPath()) await this.retarget();
    if (!this.target) return void new import_obsidian8.Notice("Open a note or a canvas first.");
    const target = this.target;
    this.ta.value = "";
    this.ta.fit();
    this.updateSend();
    await this.plugin.inline.run(target, text, this.select?.value ?? this.plugin.inline.agentId());
    // The text moved: point the next prompt at where the cursor is now.
    if (this.target === target) await this.retarget();
  }
  async render() {
    if (!this.listEl) return;
    const { inline, threads } = this.plugin;
    const path2 = inline.currentPath();
    const seq = ++this.renders;
    this.shownPath = path2;
    let chats = [];
    try {
      chats = path2 ? await threads.conversationsFor(path2) : [];
    } catch (e) {
      console.error("[agent-canvas] could not list chats", e);
    }
    if (seq !== this.renders) return;
    if (this.page === null) this.page = chats.find((c) => c.key === path2)?.key ?? (chats.length ? "list" : "prompts");
    let chat = chats.find((c) => c.key === this.page) ?? null;
    if (!chat && this.page !== "list" && this.page !== "prompts") this.page = "list";
    if (chat?.kind === "thread") {
      const parsed = parseThread(await this.app.vault.cachedRead(chat.file));
      if (seq !== this.renders) return;
      chat = { ...chat, messages: parsed.messages.map((m) => ({ role: m.role, agent: m.agent, text: m.body, when: m.header.split("\xB7").pop()?.trim() })), pending: parsed.pending };
    }
    this.chat = chat;
    this.updateChip();
    const entries = inline.relatedEntries(path2);
    // Focus changes ask for a redraw too; leave the page (and any text selected in it) alone when nothing is new.
    const brief = (c) => c && [c.key, c.title, c.agent.id, c.status, c.when, c.messages, c.pending];
    const shown = JSON.stringify([path2, this.page, brief(chat), chats.map(brief), entries.map((e) => [e, inline.undos.has(e.id)]), inline.agents().map((a) => [a.id, a.name, a.icon])]);
    if (shown === this.shown) return;
    this.shown = shown;
    this.backEl.toggle(this.page !== "list" && chats.length > 0);
    this.titleEl2.setText(chat?.title ?? (path2 ? path2.split("/").pop().replace(/\.(md|canvas)$/, "") : "Agent chats"));
    this.titleEl2.setAttr("aria-label", chat ? `${chat.title}\n${chat.agent.name} \xB7 ${chat.kind === "thread" ? "Thread" : "Card chat"}` : path2);
    this.drawTools(chat, path2, entries);
    this.rowEl.empty();
    this.boxEl.toggleClass("is-chat", !!chat);
    this.select = chat ? null : agentSelect(this.rowEl, this.plugin);
    this.chipEl = chat ? null : this.rowEl.createDiv({ cls: "ac-prompt-target" });
    this.updateChip();
    const running = chat?.status === "agent-working";
    const go = this.rowEl.createEl("button", { cls: "ac-prompt-send", attr: { "aria-label": running ? `Stop ${chat.agent.name}` : `${chat ? "Send" : "Run"} (${SEND_KEY_LONG})` } });
    (0, import_obsidian8.setIcon)(go, running ? "square" : "arrow-up");
    go.addEventListener("click", () => running ? threads.running.get(chat.key)?.handle.cancel() : void this.submit());
    this.sendEl = running ? null : go;
    this.updateSend();
    // Keep the reading position when the same page is redrawn, unless the user was at the end.
    const at = `${path2}|${this.page}`;
    const l = this.listEl;
    const same = at === this.drawn;
    const keep = same && l.scrollHeight - l.scrollTop - l.clientHeight > 40 ? l.scrollTop : null;
    this.drawn = at;
    this.toEnd = () => {
      if (seq === this.renders) l.scrollTop = this.page === "list" && !same ? 0 : keep ?? (this.page === "list" ? l.scrollTop : l.scrollHeight);
      this.updateLatest();
    };
    l.empty();
    if (this.page === "list") this.list(chats, entries);
    else if (chat) this.conversation(chat, seq);
    else if (entries.length) for (const e of entries) this.entry(e, path2);
    else l.createDiv({ cls: "ac-empty", text: path2 ? "No chats for this file yet. Ask a question below, or select text or a card and say what to change." : "Open a note or canvas to see its chats." });
    this.toEnd();
  }
  list(chats, entries) {
    const today = stamp().slice(0, 10);
    const short = (when) => !when ? "" : when.startsWith(today) ? when.slice(11) : when.slice(5, 10);
    const row = (icon, title, sub, status, page, note) => {
      const r = this.listEl.createDiv({ cls: `ac-panel-item ac-status-${status}`, attr: { role: "button", tabindex: "0" } });
      renderIcon(r.createSpan({ cls: "ac-logo" }), icon);
      r.createDiv({ cls: "ac-panel-item-title", text: title });
      if (note) r.createDiv({ cls: "ac-prompt-when", text: note });
      r.setAttr("aria-label", [title, sub.filter(Boolean).join(" \xB7 ")].filter(Boolean).join("\n"));
      r.addEventListener("click", () => this.show(page));
      r.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        this.show(page);
      });
    };
    const last = entries[entries.length - 1];
    if (last) row("sparkles", "Prompts and edits", [`${entries.length} prompt${entries.length > 1 ? "s" : ""}`, last.when], entries.some((e) => e.status === "working") ? "agent-working" : "", "prompts", short(last.when));
    const here = this.shownPath;
    for (const c of chats) row(c.agent.icon, c.title, [c.agent.name, c.kind === "thread" ? "Thread" : "Card", c.canvas !== here ? c.canvas.split("/").pop().replace(/\.canvas$/, "") : "", c.when, CHAT_STATUS[c.status]], c.status, c.key, CHAT_STATUS[c.status] || short(c.when));
  }
  conversation(c, seq) {
    const threads = this.plugin.threads;
    let index = 0;
    const message = (m, note) => {
      const key = `${c.key}|${index++}`;
      const working = m.role === "agent" && m.text.startsWith("\u23F3");
      const failed = m.role === "agent" && m.text.startsWith("\u26A0\uFE0F");
      const box = this.listEl.createDiv({ cls: `ac-prompt-entry${working && c.status === "agent-working" ? " is-working" : ""}${failed ? " is-error" : ""}${m.role === "you" ? " is-you" : ""}` });
      if (m.role === "you") {
        this.bubble(box, m.text, key);
        if (m.when) box.firstElementChild.setAttr("aria-label", m.when);
        if (note) box.createDiv({ cls: "ac-prompt-meta", text: note });
        return;
      }
      const agent = threads.agent(m.agent);
      if (working) {
        const live = c.status === "agent-working";
        renderIcon(box.createSpan({ cls: "ac-logo", attr: { "aria-label": live ? `${agent.name} is working` : "" } }), agent.icon);
        if (!live) box.createDiv({ cls: "ac-prompt-meta", text: "Interrupted" });
        return;
      }
      // One agent answers in a chat, so name it only where another one did.
      if (agent.id !== c.agent.id) box.createDiv({ cls: "ac-prompt-meta", text: agent.name });
      const copy = box.createEl("button", { cls: "clickable-icon ac-prompt-copy", attr: { "aria-label": "Copy reply" } });
      (0, import_obsidian8.setIcon)(copy, "copy");
      copy.addEventListener("click", () => {
        void navigator.clipboard.writeText(m.text);
        new import_obsidian8.Notice("Copied");
      });
      const body = box.createDiv({ cls: "ac-prompt-reply" });
      void import_obsidian8.MarkdownRenderer.render(this.app, m.text, body, c.kind === "thread" ? c.file.path : c.canvas, this).then(() => {
        if (seq === this.renders) this.toEnd();
      });
    };
    for (const m of c.messages) message(m);
    if (c.pending) message({ role: "you", text: c.pending }, "Not sent yet");
    if (c.kind === "thread" && c.status === "agent-working") message({ role: "agent", agent: c.agent.id, text: "\u23F3" });
  }
  entry(e, path2) {
    const inline = this.plugin.inline;
    const agent = this.plugin.settings.agents.find((a) => a.id === e.agent);
    const box = this.listEl.createDiv({ cls: `ac-prompt-entry is-${e.status}` });
    this.bubble(box.createDiv({ cls: "ac-prompt-said" }), e.prompt, e.id);
    const state = e.undone ? "Undone" : STATUS_TEXT[e.status];
    const meta = box.createDiv({ cls: "ac-prompt-meta is-target", text: [state, e.target].filter(Boolean).join(" \xB7 ") });
    meta.setAttr("aria-label", [agent?.name ?? e.agent, e.when, e.target].filter(Boolean).join("\n"));
    if (e.status === "working") renderIcon(box.createSpan({ cls: "ac-logo" }), agent?.icon);
    if (e.problem) box.createDiv({ cls: "ac-prompt-problem", text: e.problem });
    if (e.reply) {
      const body = box.createDiv({ cls: "ac-prompt-reply" });
      if (e.status === "error") body.setText(e.reply);
      else void import_obsidian8.MarkdownRenderer.render(this.app, e.reply, body, path2, this).then(this.toEnd);
    }
    if (e.write) {
      const d = box.createEl("details", { cls: "ac-prompt-write" });
      d.createEl("summary", { text: "Text it wrote" });
      d.createEl("pre", { text: e.write });
    }
    const bar = box.createDiv({ cls: "ac-prompt-actions" });
    const act = (icon, label, fn) => {
      const b = bar.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label } });
      (0, import_obsidian8.setIcon)(b, icon);
      b.addEventListener("click", fn);
    };
    if (e.status === "working") return act("square", "Stop", () => inline.runs.get(e.id)?.cancel());
    if (inline.undos.has(e.id) && !e.undone) act("undo-2", "Undo this edit", () => void inline.undo(e.id));
    if (e.write) act("text-cursor-input", "Insert at the cursor or replace the selection", () => void inline.insertAgain(e));
    if (e.write || e.reply) act("copy", "Copy result", () => {
      void navigator.clipboard.writeText(e.write || e.reply);
      new import_obsidian8.Notice("Copied");
    });
    act("rotate-ccw", "Use this prompt again", () => {
      this.ta.value = e.prompt;
      this.ta.fit();
      this.updateSend();
      this.ta.focus();
    });
  }
};

// src/exportImage.ts
/** Most pixels per canvas unit: 4 is sharp when printed or zoomed into. */
var EXPORT_SCALE = 4;
/** Many image viewers refuse to open anything larger. */
var EXPORT_MAX_SIDE = 16384;
var EXPORT_MAX_AREA = 17e7;
var EXPORT_PADDING = 24;
/** Longest side of a PDF page in inches: Acrobat's limit is 200. */
var EXPORT_MAX_PAGE = 199;
/** Writes a PNG strip by strip, much smaller than the browser's own encoder and without its size limits. */
var PngWriter = class {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.above = Buffer.alloc(width * 3);
    this.parts = [];
    this.deflate = require("zlib").createDeflate({ level: 9, memLevel: 9 });
    this.deflate.on("data", (d) => this.parts.push(d));
    this.done = new Promise((resolve, reject) => this.deflate.on("end", resolve).on("error", reject));
    // Without a listener of its own, a failure during write() would count as unhandled.
    this.done.catch(() => {});
  }
  /** Adds rows of RGB pixels, each stored as its difference from the row above. */
  async write(rgb) {
    const stride = this.width * 3, rows = rgb.length / stride;
    const out = Buffer.allocUnsafe(rgb.length + rows);
    for (let y = 0, i = 0, o = 0; y < rows; y++) {
      out[o++] = 2;
      const above = y ? rgb : this.above;
      for (let x = 0, a = y ? i - stride : 0; x < stride; x++) out[o++] = rgb[i++] - above[a++];
    }
    this.above = Buffer.from(rgb.subarray(rgb.length - stride));
    await new Promise((resolve, reject) => this.deflate.write(out, (e) => e ? reject(e) : resolve()));
  }
  async finish() {
    this.deflate.end();
    await this.done;
    const header = Buffer.alloc(13);
    header.writeUInt32BE(this.width, 0);
    header.writeUInt32BE(this.height, 4);
    header.set([8, 2, 0, 0, 0], 8);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), this.chunk("IHDR", header), this.chunk("IDAT", Buffer.concat(this.parts)), this.chunk("IEND", Buffer.alloc(0))]);
  }
  chunk(type, data) {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    let crc = -1;
    for (const byte of body) {
      crc ^= byte;
      for (let k = 0; k < 8; k++) crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
    }
    const size = Buffer.alloc(4), check = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    check.writeUInt32BE(~crc >>> 0);
    return Buffer.concat([size, body, check]);
  }
};
/**
 * Saves the selected cards as a PNG or a PDF.
 * PNG: zooms in, photographs the canvas in tiles and joins them.
 * PDF: prints a copy of the canvas, so that text and lines stay sharp at any zoom.
 */
var ImageExporter = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.busy = false;
    this.lastDir = "";
  }
  addMenuItem(menu, canvas) {
    if (!canvas?.selection?.size) return;
    menu.addItem((i) => i.setSection("action").setTitle(canvas.selection.size > 1 ? "Export selection as image" : "Export as image").setIcon("image-down").onClick(() => void this.run(canvas)));
    menu.addItem((i) => i.setSection("action").setTitle(canvas.selection.size > 1 ? "Export selection as PDF" : "Export as PDF").setIcon("file-down").onClick(() => void this.run(canvas, "pdf")));
  }
  /** The selection, with the cards inside selected groups and the arrows between chosen cards. */
  pick(canvas) {
    const nodes = /* @__PURE__ */ new Set(), edges = /* @__PURE__ */ new Set();
    for (const s of canvas.selection) (s.from && s.to ? edges : nodes).add(s);
    for (const g of [...nodes]) {
      if (g.getData().type !== "group") continue;
      const b = g.getBBox();
      for (const n of canvas.nodes.values()) {
        const c = n.getBBox();
        if (c.minX >= b.minX && c.minY >= b.minY && c.maxX <= b.maxX && c.maxY <= b.maxY) nodes.add(n);
      }
    }
    for (const e of canvas.edges.values()) if (nodes.has(e.from.node) && nodes.has(e.to.node)) edges.add(e);
    return { nodes, edges };
  }
  async run(canvas, format = "png") {
    if (this.busy) return void new import_obsidian7.Notice("An image is already being exported.");
    if (!canvas.selection.size) return void new import_obsidian7.Notice("Select the cards to export first.");
    const win = canvas.wrapperEl.win;
    const remote = (win.electron ?? window.electron)?.remote;
    if (!remote) return void new import_obsidian7.Notice("Exporting images needs the Obsidian desktop app.");
    this.busy = true;
    try {
      const path = require("path");
      const picked = this.pick(canvas);
      const res = await remote.dialog.showSaveDialog({
        title: format === "pdf" ? "Export as PDF" : "Export as image",
        defaultPath: path.join(this.lastDir, `${canvas.view.file?.basename ?? "Canvas"}.${format}`),
        filters: [format === "pdf" ? { name: "PDF document", extensions: ["pdf"] } : { name: "PNG image", extensions: ["png"] }],
        properties: ["showOverwriteConfirmation"]
      });
      if (res.canceled || !res.filePath) return;
      let file = res.filePath;
      if (path.extname(file).toLowerCase() !== `.${format}`) {
        // The dialog only asked about replacing the name as typed.
        const base = file;
        file = `${base}.${format}`;
        for (let i = 1; require("fs").existsSync(file); i++) file = `${base} ${i}.${format}`;
      }
      const image = await this.render(canvas, picked, remote, format);
      if (!image) return void new import_obsidian7.Notice("Export cancelled.");
      await require("fs").promises.writeFile(file, image.data);
      this.lastDir = path.dirname(file);
      const notice = new import_obsidian7.Notice(`Saved ${path.basename(file)}${image.width ? ` (${image.width} × ${image.height} px)` : ""}. Click to show it in its folder.`, 1e4);
      (notice.messageEl ?? notice.noticeEl)?.addEventListener("click", () => remote.shell.showItemInFolder(file));
    } catch (e) {
      console.error("[agent-canvas] export", e);
      new import_obsidian7.Notice(`Could not export the ${format === "pdf" ? "PDF" : "image"}: ${e.message ?? e}`, 1e4);
    } finally {
      this.busy = false;
    }
  }
  async render(canvas, { nodes, edges }, remote, format) {
    const wrap = canvas.wrapperEl, win = wrap.win, body = wrap.ownerDocument.body;
    const contents = remote.getCurrentWebContents();
    const dpr = win.devicePixelRatio, pageZoom = contents.getZoomFactor(), screenScale = dpr / pageZoom;
    const nextFrame = () => new Promise((r) => win.requestAnimationFrame(() => r()));
    const wait = (ms) => new Promise((r) => win.setTimeout(r, ms));
    const before = { x: canvas.tx, y: canvas.ty, zoom: canvas.tZoom, selection: [...canvas.selection] };
    const size = { w: wrap.clientWidth, h: wrap.clientHeight };
    let cancelled = false;
    const hidden = [];
    const hide = (el) => el && (el.classList.add("ac-export-hidden"), hidden.push(el));
    const onKey = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === "Escape") cancelled = true;
    };
    const look = (x, y, scale) => {
      canvas.x = canvas.tx = x;
      canvas.y = canvas.ty = y;
      canvas.zoom = canvas.tZoom = Math.log2(scale);
      canvas.zoomCenter = null;
      canvas.markViewportChanged();
    };
    const progress = canvas.view.headerEl?.createDiv({ cls: "ac-export-progress", text: `Exporting ${format === "pdf" ? "PDF" : "image"}… Esc to cancel` });
    win.addEventListener("keydown", onKey, true);
    try {
      canvas.deselectAll();
      wrap.classList.add("is-screenshotting", "ac-exporting");
      body.classList.add("is-screenshotting", "ac-exporting-body");
      // Obsidian's own flag: it puts every card on the page and lifts the zoom limit.
      canvas.screenshotting = true;
      const corner = [...nodes, ...edges].map((n) => n.getBBox());
      const rough = {
        minX: Math.min(...corner.map((b) => b.minX)),
        minY: Math.min(...corner.map((b) => b.minY)),
        maxX: Math.max(...corner.map((b) => b.maxX)),
        maxY: Math.max(...corner.map((b) => b.maxY))
      };
      const scaleFor = (w, h) => Math.min(EXPORT_SCALE, EXPORT_MAX_SIDE / w, EXPORT_MAX_SIDE / h, Math.sqrt(EXPORT_MAX_AREA / (w * h)));
      let scale = scaleFor(rough.maxX - rough.minX + 2 * EXPORT_PADDING, rough.maxY - rough.minY + 2 * EXPORT_PADDING);
      look((rough.minX + rough.maxX) / 2, (rough.minY + rough.maxY) / 2, scale / dpr);
      await nextFrame();
      await nextFrame();
      await wait(400);
      const edgeEls = (e) => [e.lineGroupEl, e.lineEndGroupEl, e.labelElement?.wrapperEl];
      for (const n of canvas.nodes.values()) if (!nodes.has(n)) hide(n.nodeEl), hide(n.labelEl);
      for (const e of canvas.edges.values()) if (!edges.has(e)) edgeEls(e).forEach(hide);
      // Pictures in cards that were off screen are only loading now.
      const images = [...nodes].flatMap((n) => [...n.nodeEl.querySelectorAll("img")]).filter((i) => !i.complete);
      await Promise.race([Promise.all(images.map((i) => i.decode().catch(() => {}))), wait(8e3)]);
      await wrap.ownerDocument.fonts.ready;
      // Group names, arrow bends and arrow labels stick out of the cards: measure what is really drawn.
      const area = wrap.getBoundingClientRect();
      const cx = area.left + area.width / 2, cy = area.top + area.height / 2;
      const box = { ...rough };
      for (const el of [...[...nodes].flatMap((n) => [n.nodeEl, n.labelEl]), ...[...edges].flatMap(edgeEls)]) {
        const r = el?.isConnected ? el.getBoundingClientRect() : null;
        if (!r || !r.width && !r.height) continue;
        box.minX = Math.min(box.minX, canvas.x + (r.left - cx) / canvas.scale);
        box.maxX = Math.max(box.maxX, canvas.x + (r.right - cx) / canvas.scale);
        box.minY = Math.min(box.minY, canvas.y + (r.top - cy) / canvas.scale);
        box.maxY = Math.max(box.maxY, canvas.y + (r.bottom - cy) / canvas.scale);
      }
      const w = box.maxX - box.minX + 2 * EXPORT_PADDING, h = box.maxY - box.minY + 2 * EXPORT_PADDING;
      if (format === "pdf") {
        // At normal size, borders and group names are as thick and large as in the image.
        look(canvas.x, canvas.y, 1);
        await nextFrame();
        await nextFrame();
        await wait(200);
        return cancelled ? null : { data: await this.print(canvas, box.minX - EXPORT_PADDING, box.minY - EXPORT_PADDING, w, h, contents) };
      }
      scale = scaleFor(w, h);
      const width = Math.ceil(w * scale), height = Math.ceil(h * scale);
      // Whole screen pixels per tile, whatever the display scaling, so that tiles join without seams.
      let unit = 1;
      while (unit < 20 && Math.abs(unit * screenScale - Math.round(unit * screenScale)) > 1e-3) unit++;
      const clip = {
        x: Math.ceil((area.left * pageZoom + 1) / unit) * unit,
        y: Math.ceil((area.top * pageZoom + 1) / unit) * unit
      };
      clip.width = Math.floor((area.right * pageZoom - 1 - clip.x) / unit) * unit;
      clip.height = Math.floor((area.bottom * pageZoom - 1 - clip.y) / unit) * unit;
      if (clip.width < 40 || clip.height < 40) throw new Error("the canvas pane is too small");
      const tile = { w: Math.round(clip.width * screenScale), h: Math.round(clip.height * screenScale) };
      const offset = { x: cx * dpr - clip.x * screenScale, y: cy * dpr - clip.y * screenScale };
      const png = new PngWriter(width, height);
      let strip = null;
      const cols = Math.ceil(width / tile.w), rows = Math.ceil(height / tile.h);
      for (let i = 0; i < cols * rows; i++) {
        const left = i % cols * tile.w, top = Math.floor(i / cols) * tile.h;
        progress?.setText(`Exporting image… ${Math.round(i / (cols * rows) * 100)}% · Esc to cancel`);
        look(box.minX - EXPORT_PADDING + (left + offset.x) / scale, box.minY - EXPORT_PADDING + (top + offset.y) / scale, scale / dpr);
        await nextFrame();
        await nextFrame();
        await wait(i ? 60 : 500);
        if (cancelled) return null;
        if (!wrap.isShown() || wrap.clientWidth !== size.w || wrap.clientHeight !== size.h) throw new Error("the canvas was closed or resized during the export");
        const shot = await contents.capturePage(clip);
        // BGRA, whole screen pixels.
        const pixels = shot.toBitmap(), got = shot.getSize();
        if (got.width < tile.w || got.height < tile.h) throw new Error("the screen could not be captured at full resolution");
        const stripRows = Math.min(tile.h, height - top), tileCols = Math.min(tile.w, width - left);
        if (!left) strip = Buffer.allocUnsafe(width * stripRows * 3);
        for (let y = 0; y < stripRows; y++) {
          for (let x = 0, from = y * got.width * 4, to = (y * width + left) * 3; x < tileCols; x++, from += 4) {
            strip[to++] = pixels[from + 2];
            strip[to++] = pixels[from + 1];
            strip[to++] = pixels[from];
          }
        }
        if (left + tile.w >= width) await png.write(strip);
      }
      progress?.setText("Saving image…");
      return { data: await png.finish(), width, height };
    } finally {
      win.removeEventListener("keydown", onKey, true);
      progress?.remove();
      hidden.forEach((el) => el.classList.remove("ac-export-hidden"));
      wrap.classList.remove("is-screenshotting", "ac-exporting");
      body.classList.remove("is-screenshotting", "ac-exporting-body");
      canvas.screenshotting = false;
      look(before.x, before.y, 2 ** before.zoom);
      for (const s of before.selection) if (canvas.nodes.get(s.id) === s || canvas.edges.get(s.id) === s) canvas.select(s);
    }
  }
  /** Prints part of the canvas, in canvas units, on a single page of the same size. */
  async print(canvas, x, y, w, h, contents) {
    const wrap = canvas.wrapperEl, doc = wrap.ownerDocument;
    const fit = Math.min(1, EXPORT_MAX_PAGE * 96 / Math.max(w, h));
    const width = Math.ceil(w * fit), height = Math.ceil(h * fit);
    const copy = canvas.canvasEl.cloneNode(true);
    copy.querySelectorAll(".ac-export-hidden").forEach((el) => el.remove());
    // Copies of drawings (PDF pages, charts) start out blank.
    const drawn = [...canvas.canvasEl.querySelectorAll("canvas")].filter((c) => !c.closest(".ac-export-hidden"));
    copy.querySelectorAll("canvas").forEach((c, i) => drawn[i]?.width && drawn[i].height && c.getContext("2d")?.drawImage(drawn[i], 0, 0));
    // Hatching refers to its clip and pattern by id: without new ids it would find the hidden original's.
    const ids = new Map([...copy.querySelectorAll("svg [id]")].map((el) => [el.id, el.id = `ac-print-${el.id}`]));
    for (const el of ids.size ? copy.querySelectorAll("svg, svg *") : []) for (const a of [...el.attributes]) {
      const value = a.value.replace(/url\((["']?)#([^"')]+)\1\)/g, (all, q, id) => ids.has(id) ? `url(#${ids.get(id)})` : all);
      const target = /^(xlink:)?href$/.test(a.name) && a.value[0] === "#" && ids.get(a.value.slice(1));
      if (target) a.value = `#${target}`;
      else if (value !== a.value) a.value = value;
    }
    copy.style.transform = `scale(${fit}) translate(${-x}px, ${-y}px)`;
    // The same parents as on screen, since themes and snippets style cards through them.
    let page = wrap.cloneNode(false);
    page.classList.add("ac-print-page");
    page.style.cssText += `;width:${width}px;height:${height}px`;
    // Obsidian switches to another text font when printing: keep the one on screen.
    page.style.setProperty("--font-text", wrap.win.getComputedStyle(wrap).getPropertyValue("--font-text"), "important");
    page.append(copy);
    for (let el = wrap.parentElement; el && !el.classList.contains("workspace"); el = el.parentElement) {
      const parent = el.cloneNode(false);
      parent.classList.add("ac-print-parent");
      parent.append(page);
      page = parent;
    }
    const root = doc.body.createDiv({ cls: "ac-print" });
    root.append(page);
    const style = doc.head.createEl("style", { text: `@page { size: ${width}px ${height}px; margin: 0; }` });
    doc.body.classList.add("ac-printing");
    try {
      return await contents.printToPDF({
        printBackground: true,
        preferCSSPageSize: true,
        pageSize: { width: width / 96, height: height / 96 },
        margins: { top: 0, bottom: 0, left: 0, right: 0 },
        pageRanges: "1"
      });
    } finally {
      doc.body.classList.remove("ac-printing");
      style.remove();
      root.remove();
    }
  }
};

// src/main.ts
var import_view2 = require("@codemirror/view");
var import_state = require("@codemirror/state");
var AgentCanvasPlugin = class extends import_obsidian7.Plugin {
  constructor() {
    super(...arguments);
    this.server = null;
    this.sendActions = /* @__PURE__ */ new WeakMap();
    this.eyeActions = /* @__PURE__ */ new WeakMap();
    this.gearActions = /* @__PURE__ */ new WeakMap();
    this.modDown = false;
    this.lastSend = 0;
    this.refreshPanel = (0, import_obsidian7.debounce)(() => {
      this.inline?.refresh();
      for (const l of this.app.workspace.getLeavesOfType(PANEL_VIEW)) if (l.view instanceof ThreadsPanel) l.view.render();
    }, 300, true);
  }
  async onload() {
    console.info(`[agent-canvas] loaded v${this.manifest.version} (build ${"2026-12-25"})`);
    await this.loadSettings();
    this.threads = new ThreadController(this);
    this.decorator = new Decorator(this);
    this.shapes = new Shapes(this);
    this.exporter = new ImageExporter(this);
    this.server = new McpServer(this);
    this.inline = new InlineController(this);
    await this.inline.load();
    if (this.settings.mcpEnabled) await this.startServer();
    this.registerView(PANEL_VIEW, (leaf) => new ThreadsPanel(leaf, this));
    this.registerView(PROMPT_VIEW, (leaf) => new PromptPanel(leaf, this));
    this.registerEditorExtension(markField);
    this.registerDomEvent(window, "pointermove", (e) => this.inline.onPointer(e), { capture: true, passive: true });
    this.addSettingTab(new AgentCanvasSettingTab(this.app, this));
    this.addRibbonIcon("messages-square", "Agent chats for this note or canvas", () => void this.inline.openChats());
    this.registerEvent(this.app.vault.on("modify", (f) => {
      if (f instanceof import_obsidian7.TFile && f.extension === "canvas") {
        this.threads.scheduleScan(f);
        this.refreshPanel();
      }
    }));
    this.registerEvent(this.app.metadataCache.on("changed", (f) => {
      if (this.threads.isThread(f)) this.onThreadsChanged();
    }));
    this.registerEvent(this.app.vault.on("rename", (f, old) => {
      const moved = [this.settings.canvasConfig, this.settings.folderConfig].filter((map) => renameAccess(map, old, f.path));
      if (moved.length) void this.saveSettings();
      this.inline.renamed(f.path, old);
      if (f instanceof import_obsidian7.TFile && f.extension === "canvas") void this.threads.canvasRenamed(f.path, old);
    }));
    this.registerEvent(this.app.workspace.on("file-menu", (menu, f) => {
      if (!(f instanceof import_obsidian7.TFolder) || f.isRoot()) return;
      menu.addItem((i) => i.setTitle("Agent access for this folder").setIcon("folder-cog").onClick(() => new AccessSettingsModal(this.app, this, f.path, "folder").open()));
    }));
    this.registerEvent(this.app.workspace.on("canvas:node-menu", (menu, node) => this.exporter.addMenuItem(menu, node.canvas)));
    this.registerEvent(this.app.workspace.on("canvas:selection-menu", (menu, canvas) => this.exporter.addMenuItem(menu, canvas)));
    this.registerEvent(this.app.workspace.on("file-open", () => this.updateSendAction()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => {
      this.updateSendAction();
      this.updateEyeActions();
      this.refreshPanel();
    }));
    this.registerEvent(this.app.workspace.on("layout-change", () => this.updateEyeActions()));
    this.registerInterval(window.setInterval(() => this.decorator.refreshAll(), 1e3));
    this.registerMarkdownPostProcessor((el) => {
      el.querySelectorAll('.callout[data-callout="agent"]').forEach((c) => {
        const icon = c.querySelector(".callout-icon");
        if (icon) renderIcon(icon, this.threads.agent(c.dataset.calloutMetadata).icon);
      });
    });
    this.registerMarkdownPostProcessor((el, ctx) => {
      if (!ctx.sourcePath?.endsWith(".canvas")) return;
      this.renderChatLines(el);
    });
    this.registerEditorExtension(import_state.Prec.highest(import_view2.keymap.of([{ key: "Mod-Enter", run: (v) => this.trySendAt(v.contentDOM) }])));
    this.registerDomEvent(window, "keydown", (e) => this.onKeydown(e), { capture: true });
    this.registerDomEvent(window, "keyup", (e) => this.onKeyup(e), { capture: true });
    this.registerDomEvent(window, "blur", () => this.modDown = false);
    this.registerDomEvent(window, "beforeinput", (e) => this.onBeforeInput(e), { capture: true });
    this.registerCommands();
    this.app.workspace.onLayoutReady(() => {
      this.updateSendAction();
      this.updateEyeActions();
    });
  }
  async onunload() {
    for (const r of this.threads.running.values()) r.handle.cancel();
    this.shapes.uninstall();
    this.app.workspace.iterateAllLeaves(({ view }) => {
      for (const map of [this.sendActions, this.eyeActions, this.gearActions]) map.get(view)?.remove();
    });
    this.inline.stopAll();
    await this.server?.stop();
  }
  registerCommands() {
    for (const format of ["png", "pdf"]) this.addCommand({
      id: format === "pdf" ? "export-selection-pdf" : "export-selection-image",
      name: `Export selected cards as ${format === "pdf" ? "PDF" : "image"}`,
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(import_obsidian7.ItemView);
        const canvas = view?.getViewType() === "canvas" ? view.canvas : null;
        if (!canvas?.selection?.size) return false;
        if (!checking) void this.exporter.run(canvas, format);
        return true;
      }
    });
    this.addCommand({
      id: "prompt-here",
      name: "Prompt an agent here (selection, cursor or canvas card)",
      hotkeys: [{ modifiers: ["Mod", "Alt"], key: "C" }],
      callback: () => void this.inline.trigger()
    });
    this.addCommand({
      id: "open-prompt-panel",
      name: "Open agent chats for this note or canvas",
      callback: () => void this.inline.openChats()
    });
    this.addCommand({
      id: "ask-agent",
      name: "Ask an agent about the selected cards",
      checkCallback: (checking) => {
        const view = this.app.workspace.getMostRecentLeaf()?.view;
        const canvas = view?.canvas;
        const file = view?.file;
        if (!canvas || !file || file.extension !== "canvas") return false;
        if (checking) return true;
        const ids = selectedNodeIds(canvas);
        new AskModal(this.app, this, ids.length, (text, agentId) => {
          void this.threads.createThread(file, { text, agentId, contextIds: ids });
        }).open();
        return true;
      }
    });
    this.addCommand({
      id: "send-message",
      name: "Send message to agent (from the comm: card or thread note you're typing in)",
      hotkeys: [{ modifiers: ["Mod"], key: "Enter" }],
      checkCallback: (checking) => {
        const el = document.activeElement;
        if (!el || this.resolveSendTarget(el).kind === "none") return false;
        if (!checking) this.trySendAt(el);
        return true;
      }
    });
    this.addCommand({
      id: "send-reply",
      name: "Send reply to agent",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!this.threads.isThread(f)) return false;
        if (!checking) void this.threads.sendReply(f);
        return true;
      }
    });
    this.addCommand({
      id: "stop-agent",
      name: "Stop the agent working on this thread",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || !this.threads.running.has(f.path)) return false;
        if (!checking) this.threads.stop(f);
        return true;
      }
    });
    this.addCommand({
      id: "resolve-thread",
      name: "Resolve this thread",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!this.threads.isThread(f)) return false;
        if (!checking) void this.threads.resolve(f);
        return true;
      }
    });
    this.addCommand({
      id: "toggle-conversation-cards",
      name: "Toggle conversation cards (show / hide all)",
      callback: () => void this.setHideThreads(this.settings.hideThreads === "none" ? "all" : "none")
    });
    this.addCommand({ id: "hide-resolved-conversation-cards", name: "Hide resolved conversation cards", callback: () => void this.setHideThreads("resolved") });
    this.addCommand({ id: "open-panel", name: "Open agent threads panel", callback: () => this.openPanel() });
    this.addCommand({ id: "copy-mcp-setup", name: "Copy MCP setup command for terminal agents", callback: () => this.copyMcpSetup() });
    this.addCommand({
      id: "set-project-folder",
      name: "Canvas agent access: project folder, repos and permission",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (f?.extension !== "canvas") return false;
        if (!checking) new AccessSettingsModal(this.app, this, f.path).open();
        return true;
      }
    });
    this.addCommand({
      id: "apply-colors",
      name: "Apply semantic colours to this canvas",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (f?.extension !== "canvas") return false;
        if (!checking) void mutateCanvas(this.app, f, (d) => applySemanticColors(d)).then((n) => new import_obsidian7.Notice(`Coloured ${n} items`));
        return true;
      }
    });
    this.addCommand({
      id: "insert-legend",
      name: "Insert colour legend into this canvas",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (f?.extension !== "canvas") return false;
        if (!checking) void this.insertLegend(f);
        return true;
      }
    });
  }
  async insertLegend(f) {
    await mutateCanvas(this.app, f, (d) => {
      const xs = d.nodes.map((n) => n.x + n.width);
      const x0 = (xs.length ? Math.max(...xs) : 0) + 200;
      const y0 = d.nodes.length ? Math.min(...d.nodes.map((n) => n.y)) : 0;
      const edgeKinds = EDGE_KINDS.filter((e) => e.color);
      const rows = Math.max(KINDS.length, edgeKinds.length);
      const h = 80 + rows * 80 + 140;
      addItems(
        d,
        [
          { type: "group", label: "Agent Canvas legend", x: x0, y: y0, width: 800, height: h },
          ...KINDS.map((k, i) => ({ ref: `k${i}`, text: `${k.prefixes[0]}: ${k.description}`, color: k.color || void 0, x: x0 + 40, y: y0 + 60 + i * 80, width: 320, height: 60 })),
          ...edgeKinds.map((e, i) => ({ ref: `e${i}`, text: `\u201C${e.words[0]}\u201D edges`, x: x0 + 580, y: y0 + 60 + i * 80, width: 180, height: 60 })),
          { text: "comm: write a card like this, connect it to cards or notes for context, then press \u2709 above it to start a thread with an agent (comm@codex: picks the agent)", x: x0 + 40, y: y0 + h - 120, width: 720, height: 80 }
        ],
        edgeKinds.map((e, i) => ({ from: `k${i}`, to: `e${i}`, label: e.words[0], color: e.color, fromSide: "right", toSide: "left" }))
      );
    });
  }
  // ---------- chat in cards ----------
  renderChatLines(root) {
    const match = this.threads.lineMatcher();
    root.querySelectorAll("p, li").forEach((p) => {
      const kids = Array.from(p.childNodes);
      kids.forEach((node, i) => {
        if (node.nodeType !== Node.TEXT_NODE) return;
        const prev = kids[i - 1];
        if (prev && prev.nodeName !== "BR") return;
        const raw = node.textContent ?? "";
        const lead = raw.length - raw.trimStart().length;
        const m = match(raw.slice(lead));
        if (!m) return;
        const agent = this.threads.agent(m.agent);
        const line = createSpan({ cls: "ac-chat-line" });
        p.insertBefore(line, node);
        let cur = node;
        while (cur && cur.nodeName !== "BR") {
          const next = cur.nextSibling;
          line.appendChild(cur);
          cur = next;
        }
        node.textContent = raw.slice(lead + m.prefixLength);
        const who = createSpan({ cls: "ac-chat-who", attr: { "aria-label": agent.name } });
        if (agent.emoji) who.createSpan({ cls: "ac-chat-emoji", text: agent.emoji });
        else renderIcon(who.createSpan({ cls: "ac-logo" }), agent.icon);
        who.createSpan({ cls: "ac-chat-colon", text: ":" });
        line.prepend(who);
        if ((node.textContent ?? "").startsWith("\u23F3")) {
          node.textContent = "";
          const dots = line.createSpan({ cls: "ac-typing", attr: { "aria-label": PLACEHOLDER } });
          for (let k = 0; k < 3; k++) dots.createSpan();
        }
      });
    });
  }
  isEnter(e) {
    return e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter" || e.keyCode === 13;
  }
  sendFromTarget(target) {
    const el = target instanceof HTMLElement ? target : target?.parentElement ?? null;
    return !!el && this.trySendAt(el);
  }
  // Note: no isComposing check. With an input method active (e.g. Wayland IME), key events can be flagged as composing.
  onKeydown(e) {
    if (e.key === "Control" || e.key === "Meta") this.modDown = true;
    if (!this.isEnter(e) || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
    const sent = this.sendFromTarget(e.target);
    if (sent) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }
  onKeyup(e) {
    if (e.key === "Control" || e.key === "Meta" || !(e.ctrlKey || e.metaKey)) this.modDown = false;
  }
  /** When an input method eats the keydown, Enter still arrives as a "new line" input event: catch it if Ctrl/Cmd is held. */
  onBeforeInput(e) {
    if (!this.modDown || e.inputType !== "insertParagraph" && e.inputType !== "insertLineBreak") return;
    const sent = this.sendFromTarget(e.target);
    if (sent) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }
  /**
   * Find the canvas card an element belongs to:
   *  1. the card whose element contains it;
   *  2. a card being edited in a canvas view that contains it;
   *  3. a card being edited in the active canvas view (its editor may live outside the card's element).
   */
  canvasNodeFor(el) {
    const all = (nodes) => !nodes ? [] : nodes instanceof Map ? Array.from(nodes.values()) : Array.isArray(nodes) ? nodes : Object.values(nodes);
    const views = this.app.workspace.getLeavesOfType("canvas").map((l) => l.view).filter((v) => v?.canvas && v.file instanceof import_obsidian7.TFile);
    const nodeDom = el.closest(".canvas-node");
    for (const v of views) for (const node of all(v.canvas.nodes)) {
      const ne = node?.nodeEl;
      if (ne && (ne === nodeDom || ne.contains(el))) return { file: v.file, node, how: "card element" };
    }
    for (const v of views) {
      if (!v.containerEl?.contains(el)) continue;
      const n = all(v.canvas.nodes).find((x) => x?.isEditing);
      if (n) return { file: v.file, node: n, how: "editing card in this canvas" };
    }
    const active = this.app.workspace.getActiveViewOfType(import_obsidian7.ItemView);
    if (active?.canvas && active.file instanceof import_obsidian7.TFile) {
      const n = all(active.canvas.nodes).find((x) => x?.isEditing);
      if (n) return { file: active.file, node: n, how: "editing card in active canvas" };
    }
    return null;
  }
  /** Work out what Ctrl/Cmd+Enter at this element should send, without doing it. */
  resolveSendTarget(el) {
    const box = el.closest(".ac-prompt-box, .ac-inline-popup");
    if (box) return { kind: "prompt", box };
    const cmEl = el.closest(".cm-editor");
    let view = null;
    try {
      view = cmEl ? import_view2.EditorView.findFromDOM(cmEl) : null;
    } catch {
      view = null;
    }
    const hit = this.canvasNodeFor(el);
    if (!hit && el.closest(".canvas-node")) return { kind: "none", reason: "card not found in any open canvas view" };
    if (hit) {
      const data = hit.node.getData?.() ?? {};
      if (data.type === "file") {
        const f = this.app.vault.getAbstractFileByPath(data.file ?? "");
        if (f instanceof import_obsidian7.TFile && this.threads.isThread(f)) return { kind: "thread", file: f, delay: 600 };
        return { kind: "none", reason: `file card that isn't a thread (${data.file})` };
      }
      let child;
      try {
        child = hit.node.child?.editor?.getValue?.();
      } catch {
        child = void 0;
      }
      const candidates = [
        { from: "editor", text: view?.state.doc.toString() },
        { from: "node editor", text: child },
        { from: "node.text", text: hit.node.text },
        { from: "node data", text: data.text },
        { from: "dom", text: (cmEl?.querySelector(".cm-content") ?? el.closest(".cm-content"))?.innerText }
      ];
      const found = candidates.find((c) => typeof c.text === "string" && parseComm(c.text));
      if (!found) {
        const sample = candidates.map((c) => `${c.from}=${typeof c.text === "string" ? JSON.stringify(c.text.slice(0, 24)) : String(c.text)}`).join(", ");
        return { kind: "none", reason: `card ${hit.node.id} (type ${data.type}) doesn't start with comm: \u2014 ${sample}` };
      }
      return { kind: "card", file: hit.file, nodeId: hit.node.id, text: found.text, from: `${found.from}, found via ${hit.how}` };
    }
    const md = this.app.workspace.getActiveViewOfType(import_obsidian7.MarkdownView);
    const info = view?.state.field(import_obsidian7.editorInfoField, false);
    const file = info?.file ?? (md && md.containerEl.contains(el) ? md.file : null);
    if (file && this.threads.isThread(file)) return { kind: "thread", file, save: md && md.file === file ? () => md.save() : void 0 };
    return { kind: "none", reason: "not a comm: card or thread note" };
  }
  /** Ctrl/Cmd+Enter at an element: send if it's in a comm: card or a thread note. Returns true when handled. */
  trySendAt(el) {
    const t = this.resolveSendTarget(el);
    console.info("[agent-canvas] send key:", t.kind === "none" ? t.reason : `${t.kind}${t.kind === "card" ? ` (text from ${t.from})` : ""}`);
    if (t.kind === "none") return false;
    if (t.kind === "prompt") {
      (t.box.querySelector(".ac-prompt-box") ?? t.box).dispatchEvent(new CustomEvent("ac-submit"));
      return true;
    }
    if (Date.now() - this.lastSend < 400) return true;
    this.lastSend = Date.now();
    if (t.kind === "thread") {
      const file = t.file;
      if (t.save) void t.save().then(() => this.threads.sendReply(file));
      else window.setTimeout(() => void this.threads.sendReply(file), t.delay ?? 0);
      return true;
    }
    if (this.settings.chatMode === "card") {
      const chat = parseCardChat(t.text, this.threads.lineMatcher());
      if (chat?.busy) new import_obsidian7.Notice("Still waiting for the agent's reply\u2026");
      else void this.threads.sendCardChat(t.file, t.nodeId, t.text);
    } else this.threads.sendCommNow(t.file, t.nodeId);
    return true;
  }
  // ---------- hiding conversation cards ----------
  async setHideThreads(mode) {
    this.settings.hideThreads = mode;
    await this.saveSettings();
    this.decorator.refreshAll(true);
    this.updateEyeActions();
    const label = { none: "Showing all conversation cards", resolved: "Hiding resolved conversation cards", all: "Hiding all conversation cards" }[mode];
    new import_obsidian7.Notice(label);
  }
  /** Eye icon in each canvas header: pick show all / hide resolved / hide all. */
  updateEyeActions() {
    const mode = this.settings.hideThreads;
    for (const leaf of this.app.workspace.getLeavesOfType("canvas")) {
      const view = leaf.view;
      if (view.canvas) this.shapes.drawAll(view.canvas);
      if (typeof view.addAction !== "function") continue;
      let el = this.eyeActions.get(view);
      if (!el || !el.isConnected) {
        el = view.addAction("eye", "Conversation cards", (evt) => {
          const menu = new import_obsidian7.Menu();
          const item = (m, title, icon) => menu.addItem((i) => i.setTitle(title).setIcon(icon).setChecked(this.settings.hideThreads === m).onClick(() => void this.setHideThreads(m)));
          item("none", "Show conversation cards", "eye");
          item("resolved", "Hide resolved conversations", "eye-off");
          item("all", "Hide all conversation cards", "eye-off");
          menu.showAtMouseEvent(evt);
        });
        this.eyeActions.set(view, el);
      }
      let gear = this.gearActions.get(view);
      if (!gear || !gear.isConnected) {
        gear = view.addAction("folder-cog", "Agent access for this canvas", () => {
          const f2 = view.file;
          if (f2 instanceof import_obsidian7.TFile) new AccessSettingsModal(this.app, this, f2.path).open();
        });
        this.gearActions.set(view, gear);
      }
      const f = view.file;
      if (f instanceof import_obsidian7.TFile) {
        const a = this.threads.accessFor(f.path);
        const perm = PERMISSIONS.find((p) => p.id === a.permission)?.label ?? a.permission;
        gear.setAttr("aria-label", `Agent access: ${perm} \xB7 ${a.cwd}${a.dirs.length ? ` +${a.dirs.length}` : ""}${a.inheritedFrom ? ` \xB7 from folder \u201C${a.inheritedFrom}\u201D` : ""}${a.missing.length ? " \xB7 \u26A0 folder missing" : ""}`);
        gear.toggleClass("is-active", !!this.settings.canvasConfig[f.path]);
        gear.toggleClass("ac-gear-warn", a.missing.length > 0);
      }
      (0, import_obsidian7.setIcon)(el, mode === "none" ? "eye" : "eye-off");
      el.toggleClass("is-active", mode !== "none");
      el.setAttr("aria-label", mode === "none" ? "Conversation cards: shown" : mode === "all" ? "Conversation cards: hidden" : "Conversation cards: resolved hidden");
    }
  }
  // ---------- send button on thread notes ----------
  updateSendAction() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof import_obsidian7.MarkdownView)) return;
      const existing = this.sendActions.get(view);
      const isThread = this.threads.isThread(view.file);
      if (isThread && !existing) {
        const el = view.addAction("send", "Send reply to agent (Ctrl/Cmd+Enter)", () => {
          if (view.file) void this.threads.sendReply(view.file);
        });
        el.addClass("ac-send-action");
        this.sendActions.set(view, el);
      } else if (!isThread && existing) {
        existing.remove();
        this.sendActions.delete(view);
      }
    });
  }
  // ---------- panel ----------
  async openPanel() {
    let leaf = this.app.workspace.getLeavesOfType(PANEL_VIEW)[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false);
      await leaf.setViewState({ type: PANEL_VIEW, active: true });
    }
    this.app.workspace.revealLeaf(leaf);
  }
  onThreadsChanged() {
    this.refreshPanel();
    this.updateSendAction();
    window.setTimeout(() => this.decorator.refreshAll(), 150);
  }
  // ---------- MCP ----------
  mcpUrl() {
    return `http://127.0.0.1:${this.settings.mcpPort}/mcp`;
  }
  mcpConfigPath() {
    const base = this.threads.vaultPath();
    return `${base}/${this.manifest.dir}/mcp.json`;
  }
  async writeMcpConfig() {
    const cfg = { mcpServers: { "agent-canvas": { type: "http", url: this.mcpUrl(), headers: { Authorization: `Bearer ${this.settings.mcpToken}` } } } };
    await this.app.vault.adapter.write(`${this.manifest.dir}/mcp.json`, JSON.stringify(cfg, null, 2));
  }
  async startServer() {
    await this.writeMcpConfig();
    await this.server?.start();
    if (!this.server?.running) new import_obsidian7.Notice(`Agent Canvas: MCP server could not listen on port ${this.settings.mcpPort}. Agents will edit canvas files directly.`);
  }
  async restartServer() {
    await this.server?.stop();
    if (this.settings.mcpEnabled) await this.startServer();
  }
  copyMcpSetup() {
    const cmd = `claude mcp add --scope user --transport http agent-canvas ${this.mcpUrl()} --header "Authorization: Bearer ${this.settings.mcpToken}"`;
    void navigator.clipboard.writeText(cmd);
    new import_obsidian7.Notice("Copied. Paste it in a terminal; Claude Code sessions can then use the canvas tools while Obsidian is open.");
  }
  // ---------- settings ----------
  async loadSettings() {
    const d = defaultSettings();
    const saved = await this.loadData() ?? {};
    this.settings = { ...d, ...saved, canvasConfig: { ...saved.canvasConfig ?? {} }, folderConfig: { ...saved.folderConfig ?? {} } };
    if (!saved.agents) this.settings.agents = d.agents;
    for (const a of this.settings.agents) {
      const def = DEFAULT_AGENTS.find((x) => x.id === a.id);
      if (a.dirArg === void 0) a.dirArg = def?.dirArg ?? "";
      if (a.emoji === void 0) a.emoji = def?.emoji ?? "";
      if (!a.permissionArgs) a.permissionArgs = def ? { ...def.permissionArgs } : emptyPermissionArgs();
    }
    if (saved.canvasCwd) {
      for (const [path2, cwd] of Object.entries(saved.canvasCwd)) {
        this.settings.canvasConfig[path2] = { ...this.settings.canvasConfig[path2], cwd };
      }
      delete this.settings.canvasCwd;
      await this.saveData(this.settings);
    }
    if (!saved.mcpToken) {
      this.settings.mcpToken = d.mcpToken;
      await this.saveData(this.settings);
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
