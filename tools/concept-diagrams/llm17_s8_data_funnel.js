// §8.1 The pre-training data pipeline as a funnel (stages that REMOVE text),
// then a separate lane that ASSEMBLES the mix (adds and reweights data).
// Survival numbers are illustrative (100 = all extracted web text), as in the text.
// Order fixed per the image review: deduplicate BEFORE the model-based quality filter.
module.exports = {
  name: 'llm17_s8_data_funnel',
  title: 'The pre-training data pipeline: a funnel, then a mix',
  desc: 'A funnel of eight stages that remove text, with illustrative survival numbers where 100 is all extracted web text. 1 Crawl: raw HTML pages, 2.2 billion in the November 2026 Common Crawl. 2 Extract text: 100, drop menus, ads and scripts. 3 Language ID: 50, keep the target languages. 4 Heuristic filters: 35, length, symbols and repeated lines. 5 Deduplicate: 25, exact and near-duplicates with MinHash. 6 Quality model: 6, a classifier keeps the top slice. 7 PII and safety: a small cut, mask emails and drop unsafe domains. 8 Decontaminate: a small cut, remove overlap with benchmarks. The clean web text then enters a separate lane that assembles the training mix: clean web plus code, maths, books and papers plus synthetic data go into the domain mix, which sets the weights, and the run ends with annealing, the best data last.',
  width: 840,
  height: 640,
  draw(k) {
    k.title('The pre-training data pipeline: a funnel, then a mix',
      'Each stage throws text away. Survival is illustrative: 100 = all extracted web text.', { size: 22 });

    const rows = [
      { name: 'Crawl', val: null, num: '', note: 'HTML pages: 2.2 B in Nov 2026', crawl: true },
      { name: 'Extract text', val: 100, num: '100', note: 'drop menus, ads, scripts' },
      { name: 'Language ID', val: 50, num: '50', note: 'keep the target languages' },
      { name: 'Heuristic filters', val: 35, num: '35', note: 'length, symbols, repeats' },
      { name: 'Deduplicate', val: 25, num: '25', note: 'exact + near-dupes (MinHash)' },
      { name: 'Quality model', val: 6, num: '6', note: 'classifier keeps the top slice' },
      { name: 'PII & safety', val: 5, num: '< 6', note: 'mask emails, drop bad domains' },
      { name: 'Decontaminate', val: 5, num: '< 6', note: 'remove benchmark overlap' },
    ];
    const CX = 340, MAXW = 240, TOP = 96, RH = 46, BH = 32;
    const blue = k.TONES.blue;
    rows.forEach((r, i) => {
      const y = TOP + i * RH, cy = y + BH / 2;
      k.text(205, cy, `${i + 1} · ${r.name}`, { size: 16, weight: 650, anchor: 'end' });
      if (r.crawl) {
        k.rect(CX - MAXW / 2 - 6, y, MAXW + 12, BH, { fill: '#f3f4f6', stroke: '#9ca3af', sw: 1.5, r: 6, dashed: true });
        k.text(CX, cy, 'raw web', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
      } else {
        const w = Math.max(6, (r.val / 100) * MAXW);
        const last = i === rows.length - 1;
        k.rect(CX - w / 2, y, w, BH, { fill: last ? k.TONES.green.stroke : blue.stroke, opacity: 0.85, r: 5 });
      }
      k.text(505, cy, r.num, { size: 17, weight: 700, anchor: 'end', color: r.crawl ? k.MUTED : blue.text });
      k.text(522, cy, r.note, { size: 15, color: k.INK });
    });

    // Funnel output → the mix lane.
    const yOut = TOP + rows.length * RH - 8;
    k.arrow(CX, yOut, CX, 516, { color: k.TONES.green.stroke, width: 2.4 });

    k.group(24, 500, 792, 126, { tone: 'orange' });
    k.text(40, 548, 'Assemble\nthe mix', { size: 17, weight: 700, color: k.TONES.orange.text });
    k.text(40, 594, 'adds and\nreweights', { size: 15, color: k.MUTED });
    const chips = [
      { label: 'clean web text', tone: 'green' },
      { label: '+ code, maths, books, papers', tone: 'blue' },
      { label: '+ synthetic data', tone: 'violet' },
    ];
    chips.forEach((c, i) => k.chip(CX, 520 + i * 34, c.label, { tone: c.tone, size: 15, h: 30, anchor: 'middle', w: 250, r: 8 }));
    const mix = k.box(520, 530, 140, 74, { tone: 'orange', label: 'Domain mix', sub: 'set the weights', size: 17, subSize: 15, subColor: k.TONES.orange.text });
    k.arrow(CX + 128, 567, mix.x - 4, 567, { color: '#4b5563', width: 2.2 });
    const ann = k.box(686, 530, 118, 74, { tone: 'green', label: 'Annealing', sub: 'best data last', size: 17, subSize: 15, subColor: k.TONES.green.text });
    k.arrow(mix.right + 4, 567, ann.x - 4, 567, { color: '#4b5563', width: 2.2 });
  },
};
