// §6.2 — HNSW as a pyramid: layer 2 has 3 vectors (express stops), layer 1 has 8,
// layer 0 has all 20 ("every stop"). Every vector in a layer is also in every layer
// below it. Search: start at the entry point, hop greedily to the linked neighbour
// closest to the query, drop one layer when no neighbour is closer, finish at layer 0.
// The path is computed here (greedy on the drawn links) and checked against brute force.
const NODES = [
  // [x, offset within the band, top layer]
  [222, -18, 2], [264, 30, 0], [306, 6, 1], [346, -34, 0], [386, 32, 0],
  [430, -26, 2], [466, 10, 0], [506, 34, 1], [530, -8, 0], [562, -34, 1],
  [634, 22, 0], [662, -36, 0], [700, -16, 2], [730, 36, 0], [758, 0, 1],
  [792, -30, 1], [790, 34, 0], [398, 0, 0], [610, -40, 0], [326, 46, 0],
];
const QUERY = [600, 38];
const ENTRY = 0;

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inLayer = l => NODES.map((n, i) => i).filter(i => NODES[i][2] >= l);

// Layer 0 links: each vector to its 2 nearest vectors (undirected).
function knnEdges(ids, kk) {
  const set = new Set();
  for (const i of ids) {
    ids.filter(j => j !== i).sort((a, b) => dist(NODES[i], NODES[a]) - dist(NODES[i], NODES[b]))
      .slice(0, kk).forEach(j => set.add(i < j ? `${i}-${j}` : `${j}-${i}`));
  }
  return [...set].map(s => s.split('-').map(Number));
}
const EDGES = {
  2: [[0, 5], [5, 12]],
  1: [[0, 2], [2, 5], [5, 7], [5, 9], [7, 9], [9, 12], [12, 14], [14, 15]],
  0: knnEdges(inLayer(0), 2),
};

function greedy(start, layer) {
  const hops = [];
  let cur = start;
  for (;;) {
    const nbrs = EDGES[layer].filter(e => e.includes(cur)).map(e => (e[0] === cur ? e[1] : e[0]));
    const best = nbrs.reduce((b, j) => (dist(NODES[j], QUERY) < dist(NODES[b], QUERY) ? j : b), cur);
    if (best === cur) return { end: cur, hops };
    hops.push([cur, best]);
    cur = best;
  }
}
const PATH = [];
let at = ENTRY;
for (const layer of [2, 1, 0]) {
  const r = greedy(at, layer);
  PATH.push({ layer, start: at, hops: r.hops, end: r.end });
  at = r.end;
}
const NEAREST = inLayer(0).reduce((b, j) => (dist(NODES[j], QUERY) < dist(NODES[b], QUERY) ? j : b), 0);
if (at !== NEAREST) throw new Error(`HNSW figure: greedy path ends at ${at}, but the nearest vector is ${NEAREST}`);
if (inLayer(1).length !== 8 || inLayer(2).length !== 3 || NODES.length !== 20) throw new Error('HNSW figure: layer sizes must be 3 / 8 / 20');
const HOPS = PATH.reduce((s, p) => s + p.hops.length, 0);
const PER_LAYER = PATH.map(p => p.hops.length);

module.exports = {
  name: 'llm17b_s6_hnsw',
  title: 'HNSW: express layers on top, every vector at the bottom',
  desc: `An HNSW index drawn as three stacked layers. Layer 2 holds 3 vectors with long links, like express stops; layer 1 holds 8; layer 0 holds all 20 vectors with short links, like every stop on a local line. Every vector in a layer is also in every layer below it, shown by dotted vertical lines. A search starts at the entry point in layer 2 and hops to whichever linked neighbour is closest to the query; when no neighbour is closer, it drops to the same vector one layer down and repeats. Here it makes ${PER_LAYER[0]} hops in layer 2, ${PER_LAYER[1]} in layer 1 and ${PER_LAYER[2]} in layer 0 (${HOPS} in all, plus 2 drops) and ends at the green nearest vector, the same answer as comparing the query with all 20. With N vectors this takes roughly log N hops instead of N comparisons.`,
  width: 840,
  height: 640,
  draw(k) {
    k.title('HNSW: express layers on top, every vector at the bottom',
      'Hop towards the query; when no neighbour is closer, drop one layer.', { size: 22 });
    const BAND = { 2: 100, 1: 250, 0: 400 }, BH = 120, BX = 196, BW = 616;
    const cy = l => BAND[l] + BH / 2;
    const P = (i, l) => [NODES[i][0], cy(l) + NODES[i][1]];
    const Q = l => [QUERY[0], cy(l) + QUERY[1]];
    const V = k.TONES.violet, O = k.TONES.orange;

    const labels = { 2: ['Layer 2', '3 vectors', 'express stops'], 1: ['Layer 1', '8 vectors', ''], 0: ['Layer 0', 'all 20 vectors', 'every stop'] };
    for (const l of [2, 1, 0]) {
      k.rect(BX, BAND[l], BW, BH, { fill: '#faf5ff', stroke: '#c4b5fd', sw: 1.5, r: 12 });
      const [a, b, c] = labels[l];
      k.text(30, cy(l) - (c ? 20 : 10), a, { size: 18, weight: 750, color: V.text });
      k.text(30, cy(l) + (c ? 2 : 12), b, { size: 15, color: k.INK });
      if (c) k.text(30, cy(l) + 22, c, { size: 15, italic: true, color: k.MUTED });
    }

    // The same vector, one layer down.
    for (const l of [2, 1]) inLayer(l).forEach(i => {
      const [x, y] = P(i, l), [, y2] = P(i, l - 1);
      k.line(x, y + 8, x, y2 - 8, { color: '#a1a1aa', width: 1.4, dashed: true, opacity: 0.6 });
    });
    // Links inside each layer.
    for (const l of [2, 1, 0]) EDGES[l].forEach(([i, j]) => {
      const [x1, y1] = P(i, l), [x2, y2] = P(j, l);
      k.line(x1, y1, x2, y2, { color: '#9ca3af', width: l === 0 ? 1.6 : 2 });
    });

    // The query sits at the same place in every layer.
    for (const l of [2, 1, 0]) {
      const [x, y] = Q(l);
      const s = 9;
      k.raw(`<path d="M${x},${y - s} L${x + s},${y} L${x},${y + s} L${x - s},${y} Z" fill="${l === 0 ? '#2563eb' : '#dbeafe'}" stroke="#2563eb" stroke-width="2"${l === 0 ? '' : ' stroke-dasharray="3 3"'}/>`);
    }

    // Nodes: orange ring = visited in this layer.
    const visited = new Set();
    PATH.forEach(p => { visited.add(`${p.layer}:${p.start}`); p.hops.forEach(([, b]) => visited.add(`${p.layer}:${b}`)); });
    for (const l of [2, 1, 0]) inLayer(l).forEach(i => {
      const [x, y] = P(i, l);
      const nearest = l === 0 && i === NEAREST;
      const v = visited.has(`${l}:${i}`);
      k.circle(x, y, nearest ? 10 : 7, {
        fill: nearest ? '#16a34a' : V.fill,
        stroke: nearest ? '#14532d' : v ? O.stroke : V.stroke,
        sw: nearest || v ? 2.8 : 1.8,
      });
    });

    // The search path: numbered hops (solid) and drops (dashed).
    let n = 0;
    PATH.forEach(p => {
      p.hops.forEach(([a, b]) => {
        n += 1;
        const [x1, y1] = P(a, p.layer), [x2, y2] = P(b, p.layer);
        const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        k.arrow(x1 + ux * 10, y1 + uy * 10, x2 - ux * 12, y2 - uy * 12,
          { color: O.stroke, width: 3, bend: d > 120 ? 24 : 12, label: String(n), labelSize: 15 });
      });
      if (p.layer > 0) {
        const [x, y] = P(p.end, p.layer), [, y2] = P(p.end, p.layer - 1);
        k.arrow(x + 14, y + 10, x + 14, y2 - 10, { color: O.stroke, width: 2.4, dashed: true });
        k.text(x + 24, BAND[p.layer] + BH + 15, 'drop', { size: 15, weight: 700, color: O.text });
      }
    });

    const [ex, ey] = P(ENTRY, 2);
    k.text(ex, ey - 24, 'entry point', { size: 15, weight: 700, anchor: 'middle', color: O.text });
    const [qx, qy] = Q(0);
    k.text(qx - 14, qy + 1, 'query', { size: 15, weight: 700, anchor: 'end', color: k.TONES.blue.text });
    const [q2x, q2y] = Q(2);
    k.text(q2x - 14, q2y + 1, 'query (same point in every layer)', { size: 15, italic: true, anchor: 'end', color: k.TONES.blue.text });
    const [nx, ny] = P(NEAREST, 0);
    k.text(nx + 15, ny + 1, 'nearest', { size: 15, weight: 700, color: k.TONES.green.text });

    k.note(30, 540, 782, 80,
      `Orange arrows 1–${HOPS}: hops. Long hops on top, short hops at the bottom.\nHere ${HOPS} hops and 2 drops find the same nearest vector as checking all 20.\nWith N vectors, HNSW needs roughly log N hops instead of N comparisons.`,
      { tone: 'yellow', size: 16 });
  },
};
