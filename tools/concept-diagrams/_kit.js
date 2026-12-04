// ─────────────────────────────────────────────────────────────────────────────
// Concept-diagram kit — tiny SVG drawing helpers shared by every spec in
// tools/concept-diagrams/*.js. Specs call k.box(), k.arrow(), k.grid()… and the
// generator (tools/gen-concept-diagrams.js) writes diagrams/<name>.svg.
//
// Design rules baked in: one clean flat style, system fonts only (an SVG shown
// through <img> cannot load web fonts), large readable text, a fixed semantic
// palette, and an accessible <title>/<desc> on every figure.
// ─────────────────────────────────────────────────────────────────────────────

const FONT = "Inter, 'Segoe UI', system-ui, -apple-system, Helvetica, Arial, sans-serif";
const MONO = "'Cascadia Mono', Consolas, 'SF Mono', Menlo, monospace";

// Semantic tones: fill (soft), stroke (strong), text (dark).
const TONES = {
  blue:   { fill: '#dbeafe', stroke: '#2563eb', text: '#1e3a8a' },   // tokens, inputs
  violet: { fill: '#ede9fe', stroke: '#7c3aed', text: '#4c1d95' },   // vectors, embeddings
  orange: { fill: '#ffedd5', stroke: '#ea580c', text: '#7c2d12' },   // attention, mixing
  green:  { fill: '#dcfce7', stroke: '#16a34a', text: '#14532d' },   // outputs, probabilities, good
  red:    { fill: '#fee2e2', stroke: '#dc2626', text: '#7f1d1d' },   // masked, errors, risk
  teal:   { fill: '#ccfbf1', stroke: '#0d9488', text: '#134e4a' },   // memory, cache, storage
  yellow: { fill: '#fef9c3', stroke: '#ca8a04', text: '#713f12' },   // highlights, notes
  gray:   { fill: '#f3f4f6', stroke: '#6b7280', text: '#111827' },   // neutral
  white:  { fill: '#ffffff', stroke: '#9ca3af', text: '#111827' },
};
const INK = '#111827';
const MUTED = '#6b7280';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r1 = n => Math.round(n * 10) / 10;

// Rough text width (Inter / Segoe UI metrics). Good enough for chip sizing.
function textWidth(s, size = 16, weight = 400) {
  const str = String(s);
  const narrow = (str.match(/[ilIjtf.,:;'|!()[\]\s]/g) || []).length;
  const wide = (str.match(/[MWmw@%]/g) || []).length;
  const avg = weight >= 600 ? 0.6 : 0.55;
  return size * (avg * (str.length - narrow - wide) + 0.3 * narrow + 0.85 * wide);
}

function createKit({ width, height }) {
  const els = [];
  const overlay = [];          // arrow labels: drawn last so no line ever crosses them
  let toOverlay = false;
  const markers = new Map();   // "colour|size" -> marker id
  const add = s => { (toOverlay ? overlay : els).push(s); return s; };

  function marker(color, size) {
    const key = color + '|' + size;
    if (!markers.has(key)) markers.set(key, 'ah' + markers.size);
    return markers.get(key);
  }

  // Text; "\n" makes extra lines. baseline: 'middle' | 'top' | 'bottom'.
  function text(x, y, s, o = {}) {
    const { size = 16, weight = 400, anchor = 'start', color = INK, italic = false, mono = false,
      baseline = 'middle', lineHeight = 1.3, opacity } = o;
    const lines = String(s).split('\n');
    const lh = size * lineHeight;
    let y0 = y;
    if (baseline === 'middle') y0 = y - ((lines.length - 1) * lh) / 2;
    else if (baseline === 'bottom') y0 = y - (lines.length - 1) * lh;
    const attrs = `font-family="${mono ? MONO : FONT}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"` +
      (italic ? ' font-style="italic"' : '') + (opacity != null ? ` opacity="${opacity}"` : '') +
      ` dominant-baseline="${baseline === 'top' ? 'hanging' : baseline === 'bottom' ? 'alphabetic' : 'central'}"`;
    lines.forEach((ln, i) => add(`<text x="${r1(x)}" y="${r1(y0 + i * lh)}" ${attrs}>${esc(ln)}</text>`));
    return { x, y, w: Math.max(...lines.map(l => textWidth(l, size, weight))), h: lines.length * lh };
  }

  function rect(x, y, w, h, o = {}) {
    const { fill = 'none', stroke = 'none', sw = 1.5, r = 8, dashed = false, opacity } = o;
    add(`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"` +
      (dashed ? ' stroke-dasharray="6 5"' : '') + (opacity != null ? ` opacity="${opacity}"` : '') + '/>');
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, right: x + w, bottom: y + h };
  }

  // Labelled box: bold label, optional smaller sub line.
  function box(x, y, w, h, o = {}) {
    const t = TONES[o.tone || 'gray'];
    const g = rect(x, y, w, h, { fill: o.fill || t.fill, stroke: o.stroke || t.stroke, sw: o.sw ?? 2, r: o.r ?? 10, dashed: o.dashed });
    const size = o.size || 17;
    if (o.label != null && o.sub != null) {
      const subLines = String(o.sub).split('\n').length;
      const subSize = o.subSize || size - 3;
      const top = y + h / 2 - (size + subLines * subSize * 1.3) / 2;
      text(x + w / 2, top + size * 0.55, o.label, { size, weight: o.weight ?? 650, anchor: 'middle', color: o.color || t.text, mono: o.mono });
      text(x + w / 2, top + size + 4, o.sub, { size: subSize, anchor: 'middle', color: o.subColor || MUTED, mono: o.subMono, baseline: 'top' });
    } else if (o.label != null) {
      text(x + w / 2, y + h / 2, o.label, { size, weight: o.weight ?? 650, anchor: 'middle', color: o.color || t.text, mono: o.mono });
    }
    return g;
  }

  // Rounded chip sized to its label.
  function chip(x, y, label, o = {}) {
    const size = o.size || 16;
    const padX = o.padX ?? 12;
    const w = o.w || textWidth(label, size, o.weight ?? 600) + padX * 2;
    const h = o.h || size + 16;
    const x0 = o.anchor === 'middle' ? x - w / 2 : x;
    return box(x0, y, w, h, { tone: o.tone || 'blue', label, size, r: o.r ?? h / 2, weight: o.weight ?? 600, mono: o.mono, dashed: o.dashed, fill: o.fill, stroke: o.stroke, color: o.color });
  }

  // A row of token chips; returns their geometries.
  function tokens(x, y, list, o = {}) {
    const gap = o.gap ?? 10;
    let cx = x;
    const out = [];
    for (const item of list) {
      const t = typeof item === 'string' ? { label: item } : item;
      const g = chip(cx, y, t.label, { tone: t.tone || o.tone || 'blue', size: o.size || 17, w: o.w, h: o.h || 40, r: o.r ?? 8, mono: o.mono, dashed: t.dashed, fill: t.fill, stroke: t.stroke });
      out.push(g);
      cx += g.w + gap;
    }
    return out;
  }

  function line(x1, y1, x2, y2, o = {}) {
    const { color = MUTED, width = 2, dashed = false, opacity } = o;
    add(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"` +
      (dashed ? ' stroke-dasharray="6 5"' : '') + (opacity != null ? ` opacity="${opacity}"` : '') + '/>');
  }

  // Arrow; bend ≠ 0 curves it. Positive bend bulges to the left of the travel
  // direction (a left-to-right arrow bulges upwards). The head has a fixed size
  // that grows only gently with line width, and always ends exactly at (x2, y2).
  function arrow(x1, y1, x2, y2, o = {}) {
    const { color = '#4b5563', width = 2.2, dashed = false, bend = 0, label, labelSize = 14, labelColor, head = true, opacity } = o;
    const headLen = Math.round(11 + width * 1.4);
    const id = marker(color, headLen);
    let cx, cy, lx = (x1 + x2) / 2, ly = (y1 + y2) / 2;
    if (bend) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      cx = mx + (dy / len) * bend; cy = my - (dx / len) * bend;
      lx = (mx + cx) / 2; ly = (my + cy) / 2;
    }
    // Pull the stroke back by the head length so the line never pokes out of the head.
    let ex = x2, ey = y2;
    if (head) {
      const tx = x2 - (bend ? cx : x1), ty = y2 - (bend ? cy : y1), tl = Math.hypot(tx, ty) || 1;
      ex = x2 - (tx / tl) * headLen; ey = y2 - (ty / tl) * headLen;
    }
    const d = bend ? `M${r1(x1)},${r1(y1)} Q${r1(cx)},${r1(cy)} ${r1(ex)},${r1(ey)}` : `M${r1(x1)},${r1(y1)} L${r1(ex)},${r1(ey)}`;
    add(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="${head ? 'butt' : 'round'}"` +
      (dashed ? ' stroke-dasharray="6 5"' : '') + (head ? ` marker-end="url(#${id})"` : '') + (opacity != null ? ` opacity="${opacity}"` : '') + '/>');
    if (label != null) {
      const w = textWidth(label, labelSize, 600) + 12;
      const px = lx + (o.labelDx || 0), py = ly + (o.labelDy || 0);
      toOverlay = true;
      rect(px - w / 2, py - labelSize * 0.75, w, labelSize * 1.5, { fill: '#ffffff', r: 4, opacity: 0.94 });
      text(px, py, label, { size: labelSize, weight: 600, anchor: 'middle', color: labelColor || color });
      toOverlay = false;
    }
  }

  // Heat-map grid. matrix[r][c] is a number, or null for a masked/blank cell.
  function grid(x, y, matrix, o = {}) {
    const cell = o.cell || 48;
    const tone = TONES[o.tone || 'orange'];
    const vals = matrix.flat().filter(v => v != null);
    const max = o.max ?? Math.max(...vals);
    const fmt = o.format || (v => (Math.round(v * 100) / 100).toString());
    const rows = matrix.length, cols = matrix[0].length;
    if (o.colLabels) o.colLabels.forEach((s, c) => text(x + c * cell + cell / 2, y - 16, s, { size: o.labelSize || 14, anchor: 'middle', color: MUTED, weight: 600 }));
    if (o.rowLabels) o.rowLabels.forEach((s, r) => text(x - 12, y + r * cell + cell / 2, s, { size: o.labelSize || 14, anchor: 'end', color: MUTED, weight: 600 }));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const v = matrix[r][c];
      const cx = x + c * cell, cy = y + r * cell;
      if (v == null) {
        rect(cx + 1, cy + 1, cell - 2, cell - 2, { fill: o.maskFill || '#f3f4f6', stroke: o.maskStroke || '#e5e7eb', sw: 1, r: 4 });
        if (o.maskLabel) text(cx + cell / 2, cy + cell / 2, o.maskLabel, { size: o.valueSize || 13, anchor: 'middle', color: o.maskColor || '#9ca3af', weight: o.maskWeight ?? 400 });
        continue;
      }
      const a = Math.max(0.08, Math.min(1, v / (max || 1)));
      rect(cx + 1, cy + 1, cell - 2, cell - 2, { fill: tone.stroke, opacity: r1(a * 0.85), r: 4 });
      if (o.showValues !== false) text(cx + cell / 2, cy + cell / 2, fmt(v), { size: o.valueSize || 13, anchor: 'middle', weight: 600, color: a > 0.55 ? '#ffffff' : tone.text });
    }
    if (o.highlight) o.highlight.forEach(([r, c]) => rect(x + c * cell + 1, y + r * cell + 1, cell - 2, cell - 2, { stroke: INK, sw: 2.5, r: 4 }));
    return { x, y, w: cols * cell, h: rows * cell, cell };
  }

  // Vertical bar chart. data: [{label, value, tone?, note?, dim?, bold?}]
  function bars(x, y, w, h, data, o = {}) {
    const max = o.max ?? Math.max(...data.map(d => d.value));
    const gap = o.gap ?? 14;
    const bw = (w - gap * (data.length - 1)) / data.length;
    const fmt = o.format || (v => String(v));
    line(x, y + h, x + w, y + h, { color: '#d1d5db', width: 1.5 });
    data.forEach((d, i) => {
      const t = TONES[d.tone || o.tone || 'blue'];
      const bh = max ? (d.value / max) * h : 0;
      const bx = x + i * (bw + gap);
      rect(bx, y + h - bh, bw, Math.max(bh, 1), { fill: t.stroke, opacity: d.dim ? 0.35 : 0.85, r: 4 });
      text(bx + bw / 2, y + h - bh - 12, fmt(d.value), { size: o.valueSize || 14, anchor: 'middle', weight: 650, color: t.text });
      text(bx + bw / 2, y + h + 18, d.label, { size: o.labelSize || 14, anchor: 'middle', color: INK, weight: d.bold ? 650 : 400 });
      if (d.note) text(bx + bw / 2, y + h + 38, d.note, { size: 12, anchor: 'middle', color: MUTED });
    });
    return { x, y, w, h };
  }

  // Horizontal bar chart. data: [{label, value, tone?, dim?, bold?}]
  function hbars(x, y, w, data, o = {}) {
    const bh = o.barHeight || 26, gap = o.gap ?? 10, labelW = o.labelWidth ?? 120;
    const max = o.max ?? Math.max(...data.map(d => d.value));
    const fmt = o.format || (v => String(v));
    data.forEach((d, i) => {
      const t = TONES[d.tone || o.tone || 'blue'];
      const yy = y + i * (bh + gap);
      text(x + labelW - 10, yy + bh / 2, d.label, { size: o.labelSize || 15, anchor: 'end', weight: d.bold ? 650 : 400 });
      const bw = max ? ((w - labelW - 80) * d.value) / max : 0;
      rect(x + labelW, yy, Math.max(bw, 2), bh, { fill: t.stroke, opacity: d.dim ? 0.35 : 0.85, r: 4 });
      text(x + labelW + bw + 8, yy + bh / 2, fmt(d.value), { size: o.valueSize || 14, weight: 650, color: t.text });
    });
    return { x, y, w, h: data.length * (bh + gap) - gap };
  }

  // Dashed container with a small label at its top-left.
  function group(x, y, w, h, o = {}) {
    const t = TONES[o.tone || 'gray'];
    rect(x, y, w, h, { fill: o.fill || 'none', stroke: t.stroke, sw: 1.5, r: o.r ?? 14, dashed: o.dashed ?? true, opacity: o.opacity });
    if (o.label) {
      const ls = o.labelSize || 14;
      const tw = textWidth(o.label, ls, 700) + 14;
      const bh = Math.round((ls * 1.6) / 2) * 2;
      rect(x + 14, y - bh / 2, tw, bh, { fill: '#ffffff', r: 6 });
      text(x + 21, y, o.label, { size: ls, weight: 700, color: t.text });
    }
    return { x, y, w, h };
  }

  function circle(cx, cy, r, o = {}) {
    const { fill = 'none', stroke = MUTED, sw = 1.5, dashed = false, opacity } = o;
    add(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"` +
      (dashed ? ' stroke-dasharray="6 5"' : '') + (opacity != null ? ` opacity="${opacity}"` : '') + '/>');
    return { cx, cy, r };
  }

  // Horizontal curly brace from x1 to x2 at y, opening down (or up), with a label.
  function brace(x1, x2, y, label, o = {}) {
    const up = o.up ?? false, d = up ? -10 : 10, color = o.color || MUTED, mid = (x1 + x2) / 2;
    add(`<path d="M${r1(x1)},${r1(y)} q0,${d} 10,${d} L${r1(mid - 10)},${r1(y + d)} q10,0 10,${d} q0,${-d} 10,${-d} L${r1(x2 - 10)},${r1(y + d)} q10,0 10,${-d}" fill="none" stroke="${color}" stroke-width="1.8"/>`);
    if (label) text(mid, y + d * 2 + (up ? -12 : 12), label, { size: o.size || 14, anchor: 'middle', color: o.textColor || INK, weight: 600 });
  }

  // Note card with hand-broken ("\n") text.
  function note(x, y, w, h, s, o = {}) {
    const t = TONES[o.tone || 'yellow'];
    rect(x, y, w, h, { fill: t.fill, stroke: t.stroke, sw: 1.5, r: 10 });
    if (o.title) {
      text(x + 14, y + 20, o.title, { size: o.size || 15, weight: 700, color: t.text });
      text(x + 14, y + 38, s, { size: o.size || 15, color: INK, baseline: 'top' });
    } else text(x + 14, y + 14, s, { size: o.size || 15, color: INK, baseline: 'top' });
    return { x, y, w, h };
  }

  // o.size / o.subSize override the defaults (24 / 16) for narrow canvases.
  function title(s, sub, o = {}) {
    const size = o.size || 24;
    text(32, 36, s, { size, weight: 750 });
    if (sub) text(32, 36 + size * 0.5 + 18, sub, { size: o.subSize || 16, color: MUTED });
  }

  function legend(x, y, items, o = {}) {
    let cx = x;
    items.forEach(it => {
      const t = TONES[it.tone];
      rect(cx, y - 8, 16, 16, { fill: t.fill, stroke: t.stroke, sw: 1.5, r: 4 });
      const tw = text(cx + 24, y, it.label, { size: o.size || 14, color: MUTED });
      cx += 24 + tw.w + 26;
    });
  }

  function raw(s) { return add(s); }

  function render({ name, title: t, desc }) {
    // Heads are drawn in user units (not scaled by stroke width); refX=0 puts the
    // head's base at the shortened path end, so its tip lands on the target.
    const defs = [...markers.entries()].map(([key, id]) => {
      const [color, size] = key.split('|');
      const s = +size;
      return `<marker id="${id}" viewBox="0 0 10 10" refX="0" refY="5" markerUnits="userSpaceOnUse" markerWidth="${s}" markerHeight="${r1(s * 0.9)}" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${color}"/></marker>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="t d">\n` +
      `<!-- generated by tools/gen-concept-diagrams.js from tools/concept-diagrams/${name}.js — edit the spec, not this file -->\n` +
      `<title id="t">${esc(t)}</title>\n<desc id="d">${esc(desc || t)}</desc>\n` +
      `<defs>${defs}</defs>\n` +
      `<rect x="0" y="0" width="${width}" height="${height}" rx="16" fill="#ffffff"/>\n` +
      els.concat(overlay).join('\n') + '\n</svg>\n';
  }

  return { width, height, TONES, INK, MUTED, FONT, MONO, text, rect, box, chip, tokens, line, arrow, grid, bars, hbars, group, brace, note, title, legend, circle, raw, textWidth, render };
}

module.exports = { createKit, TONES, textWidth };
