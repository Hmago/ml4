// BPE training on the classic toy corpus (Sennrich et al., 2016): low ×5,
// lower ×2, newest ×6, widest ×3. Shows each word's symbols at the start, after
// merges 1–3 and after all 9 merges, plus the ordered merge list with counts.
module.exports = {
  name: 'llm17_s2_bpe_merges',
  title: 'BPE learns its merges from word counts',
  desc: 'Byte-pair encoding trained on the toy corpus low ×5, lower ×2, newest ×6, widest ×3, where </w> marks the end of a word. At the start every word is split into single characters plus </w>. Merges 1 to 3 (e+s, es+t, est+</w>, count 9 each, from newest and widest) build the suffix token est</w>. Merges 4 and 5 (l+o, lo+w, count 7 each, from low and lower) build low. Merges 6 to 8 (n+e, ne+w, new+est</w>, count 6 each) make newest</w> a single token. Merge 9 (low+</w>, count 5) makes low</w>. After 9 merges the words read: low</w> | low e r </w> | newest</w> | w i d est</w>. Ties go to the pair seen first.',
  width: 820,
  height: 548,
  draw(k) {
    k.title('BPE learns its merges from word counts',
      'Toy corpus from Sennrich et al. (2016). </w> marks the end of a word.', { size: 22 });
    const CW = 9.2;
    const symW = s => s.length * CW + 12;
    const row = (x, y, syms, fresh = []) => {
      let cx = x;
      syms.forEach(s => {
        const w = symW(s);
        const hot = fresh.includes(s);
        k.rect(cx, y, w, 34, { fill: hot ? k.TONES.yellow.fill : k.TONES.blue.fill, stroke: hot ? k.TONES.yellow.stroke : k.TONES.blue.stroke, sw: hot ? 2 : 1.4, r: 6 });
        k.text(cx + w / 2, y + 17, s, { size: 15, mono: true, anchor: 'middle', weight: 600, color: hot ? k.TONES.yellow.text : k.TONES.blue.text });
        cx += w + 4;
      });
      return cx;
    };
    const words = [
      { name: 'low', n: 5, s0: ['l', 'o', 'w', '</w>'], s3: ['l', 'o', 'w', '</w>'], s9: ['low</w>'] },
      { name: 'lower', n: 2, s0: ['l', 'o', 'w', 'e', 'r', '</w>'], s3: ['l', 'o', 'w', 'e', 'r', '</w>'], s9: ['low', 'e', 'r', '</w>'] },
      { name: 'newest', n: 6, s0: ['n', 'e', 'w', 'e', 's', 't', '</w>'], s3: ['n', 'e', 'w', 'est</w>'], s9: ['newest</w>'] },
      { name: 'widest', n: 3, s0: ['w', 'i', 'd', 'e', 's', 't', '</w>'], s3: ['w', 'i', 'd', 'est</w>'], s9: ['w', 'i', 'd', 'est</w>'] },
    ];
    const C = [30, 140, 394, 614];
    k.text(C[1], 104, 'start: characters', { size: 16, weight: 700, color: k.MUTED });
    k.text(C[2], 104, 'after merges 1–3', { size: 16, weight: 700, color: k.MUTED });
    k.text(C[3], 104, 'after all 9 merges', { size: 16, weight: 700, color: k.MUTED });
    words.forEach((w, i) => {
      const y = 126 + i * 50;
      k.text(C[0], y + 17, `${w.name} ×${w.n}`, { size: 17, weight: 700 });
      row(C[1], y, w.s0);
      row(C[2], y, w.s3, ['est</w>']);
      row(C[3], y, w.s9, ['low', 'low</w>', 'newest</w>']);
    });
    k.arrow(350, 218, 384, 218, { width: 2.6 });
    k.arrow(576, 218, 606, 218, { width: 2.6 });

    k.rect(30, 336, 760, 192, { fill: k.TONES.yellow.fill, stroke: k.TONES.yellow.stroke, sw: 1.5, r: 10 });
    k.text(46, 360, 'Merges, in the order they are learned', { size: 16, weight: 700, color: k.TONES.yellow.text });
    k.text(774, 360, 'pair count', { size: 15, weight: 700, color: k.TONES.yellow.text, anchor: 'end' });
    [
      ['1–3', 'e + s → es,   es + t → est,   est + </w> → est</w>', '9 each'],
      ['4–5', 'l + o → lo,   lo + w → low', '7 each'],
      ['6–8', 'n + e → ne,   ne + w → new,   new + est</w> → newest</w>', '6 each'],
      ['9', 'low + </w> → low</w>', '5'],
    ].forEach(([r, m, n], i) => {
      const y = 392 + i * 28;
      k.text(46, y, r, { size: 15, weight: 700, color: k.TONES.yellow.text });
      k.text(96, y, m, { size: 15, mono: true, color: k.INK });
      k.text(774, y, n, { size: 15, weight: 650, anchor: 'end', color: k.INK });
    });
    k.text(46, 506, 'e + s, s + t and t + </w> all tie at 9; ties go to the pair seen first.', { size: 15, italic: true, color: k.MUTED });
  },
};
