// Ch 19b §2.5 — the RAG scoreboard, v0 → v4 (ILLUSTRATIVE numbers, as labelled in the text).
// Adapted from lab19b_s2_scoreboard (v1 of the chapter).
// 39 labelled cases for recall@5 (30 added in §2.4 + 9 starter cases that cite an article):
// v1 31/39 = 0.79, v2 34/39 = 0.87, v3 37/39 = 0.95, v4 38/39 = 0.97.
// Golden pass of 50 cases: v0 7 (only the cases that need no article), v1 36, v2 40, v3 44, v4 45.
// recall@1: v1 21/39 = 0.54, v2 25/39 = 0.64, v3 32/39 = 0.82, v4 33/39 = 0.85.
const ROWS = [
  { v: 'v0', what: 'no retrieval (§1.4)', recall: null, pass: 7 },
  { v: 'v1', what: 'dense search, top 5', recall: 31, pass: 36 },
  { v: 'v2', what: '+ BM25 keywords, RRF', recall: 34, pass: 40 },
  { v: 'v3', what: '+ rerank top 30 → 5', recall: 37, pass: 44 },
  { v: 'v4', what: '+ contextual chunks', recall: 38, pass: 45 },
];
const N_LABELLED = 39, N_GOLDEN = 50;

module.exports = {
  name: 'lab19b_s02_scoreboard',
  title: 'RAG v0 to v4: one upgrade at a time, one scoreboard (illustrative numbers)',
  desc: 'A scoreboard with five rows and two bar columns, marked illustrative. Recall@5 is measured on the 39 golden cases that name an expected article, and golden pass on all 50 cases. v0, no retrieval: no recall, golden pass 7 of 50 (only the cases that need no article). v1, dense search top 5: recall@5 0.79, pass 36. v2, plus BM25 keyword search fused with reciprocal rank fusion: recall@5 0.87, pass 40. v3, plus a reranker over the top 30 keeping 5: recall@5 0.95, pass 44. v4, plus contextual chunks: recall@5 0.97, pass 45. A note says v3 gives the biggest jump in recall@1, from 0.64 to 0.82, while v4 adds one case at recall@5, which is within the noise of 39 cases. A rule at the bottom: change one thing, re-run, keep it only if the score moves.',
  width: 860,
  height: 620,
  draw(k) {
    k.title('RAG v0 → v4: one upgrade at a time, one scoreboard',
      'Illustrative numbers · recall@5 on 39 labelled cases · golden pass on 50 cases', { size: 22 });

    const X_R = 350, W_R = 200, X_P = 620, W_P = 170;
    const HEAD = 116;
    k.text(30, HEAD, 'Version · what changed', { size: 16, weight: 700, color: k.MUTED });
    k.text(X_R, HEAD, 'recall@5', { size: 16, weight: 700, color: k.TONES.orange.text });
    k.text(X_P, HEAD, 'golden pass (of 50)', { size: 16, weight: 700, color: k.TONES.green.text });
    k.line(24, HEAD + 18, 836, HEAD + 18, { color: '#e5e7eb', width: 1.5 });

    ROWS.forEach((r, i) => {
      const y = 152 + i * 66, h = 40, cy = y + h / 2;
      k.chip(30, y, r.v, { tone: r.v === 'v0' ? 'gray' : 'blue', w: 56, h, size: 17 });
      k.text(100, cy, r.what, { size: 16, weight: 600 });
      if (r.recall == null) {
        k.text(X_R, cy, '—  (nothing retrieved)', { size: 15, color: k.MUTED });
      } else {
        const v = r.recall / N_LABELLED;
        const w = v * W_R;
        k.rect(X_R, y + 6, w, h - 12, { fill: k.TONES.orange.stroke, opacity: 0.85, r: 5 });
        k.text(X_R + w + 10, cy, v.toFixed(2), { size: 16, weight: 700, color: k.TONES.orange.text });
      }
      const wp = (r.pass / N_GOLDEN) * W_P;
      k.rect(X_P, y + 6, wp, h - 12, { fill: k.TONES.green.stroke, opacity: 0.85, r: 5 });
      k.text(X_P + wp + 10, cy, String(r.pass), { size: 16, weight: 700, color: k.TONES.green.text });
    });

    k.note(24, 488, 812, 74,
      'v3 gives the biggest jump in recall@1 (0.64 → 0.82): the right chunk comes first.\nv4 adds one case at recall@5 (37 → 38 of 39), within the noise of 39 cases.',
      { tone: 'yellow', size: 16 });
    k.text(430, 590, 'Rule: change one thing, re-run, keep it only if the score moves.',
      { size: 16, weight: 700, anchor: 'middle', color: k.INK });
  },
};
