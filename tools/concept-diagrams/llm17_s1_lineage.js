// Three generations of language model on the §1 running example "The capital of
// France is ?": what each one can see when it predicts the next word, and its limit.
module.exports = {
  name: 'llm17_s1_lineage',
  title: 'Three ways to predict the next word',
  desc: 'Three rows, one per generation of language model, each predicting the word after "The capital of France is". n-gram (1980s to 2000s): a trigram sees only the last 2 words, "France is", and looks up what followed them in its counts; it cannot see "capital", and a phrase never seen in training gets probability 0. RNN or LSTM (1990s to 2010s): reads one word at a time and squeezes everything so far into one hidden state that is passed along; distant words fade and positions cannot be trained in parallel. Transformer (2017 onwards): the position that predicts looks directly at every earlier token, and all positions are computed in parallel; the cost is that attention grows with the square of the text length.',
  width: 820,
  height: 590,
  draw(k) {
    k.title('Three ways to predict the next word',
      'Same job, “The capital of France is ?”, with different views of the past.', { size: 22 });
    const words = ['The', 'capital', 'of', 'France', 'is'];
    const TX = 206, CH = 40;
    const rowTokens = (y, tones) => k.tokens(TX, y,
      words.map((w, i) => ({ label: w, tone: tones[i] })).concat([{ label: '?', tone: 'yellow', dashed: true }]),
      { h: CH, gap: 8, size: 17 });
    const label = (y, name, years) => k.box(24, y, 166, 76, { tone: 'white', label: name, sub: years, size: 19, subSize: 15 });
    const limit = (y, s) => k.note(622, y, 176, 76, s, { tone: 'red', size: 15 });

    // 1 · n-gram: a window over the last two words.
    let y = 118;
    label(y - 18, 'n-gram', '1980s–2000s');
    let t = rowTokens(y, ['gray', 'gray', 'gray', 'blue', 'blue']);
    k.rect(t[3].x - 7, y - 8, t[4].right - t[3].x + 14, CH + 16, { stroke: '#ea580c', sw: 2.2, dashed: true, r: 12 });
    k.text(t[3].x - 7, y + CH + 24, 'trigram window: sees only “France is”', { size: 15, color: k.TONES.orange.text, weight: 600 });
    limit(y - 18, 'Can’t see “capital”.\nUnseen phrases get\nprobability 0.');

    // 2 · RNN / LSTM: one hidden state passed along, word by word.
    y = 280;
    label(y - 18, 'RNN / LSTM', '1990s–2010s');
    t = rowTokens(y, ['blue', 'blue', 'blue', 'blue', 'blue']);
    const hy = y + CH + 34;
    t.slice(0, 5).forEach((c, i) => {
      k.line(c.cx, c.bottom + 2, c.cx, hy - 12, { color: '#9ca3af', width: 1.8 });
      k.circle(c.cx, hy, 12, { fill: k.TONES.violet.fill, stroke: k.TONES.violet.stroke, sw: 2 });
      const next = i < 4 ? t[i + 1].cx - 14 : t[5].cx - 4;
      if (i < 4) k.arrow(c.cx + 13, hy, next, hy, { color: '#7c3aed', width: 2.2 });
    });
    k.arrow(t[4].cx + 10, hy - 8, t[5].cx, t[5].bottom + 4, { color: '#7c3aed', width: 2.2 });
    k.text(t[0].cx - 14, hy + 30, 'one hidden state, updated one word at a time', { size: 15, color: k.TONES.violet.text, weight: 600 });
    limit(y - 18, 'Far words fade.\nCan’t train positions\nin parallel.');

    // 3 · Transformer: the predicting position attends to every earlier token.
    y = 484;
    label(y - 18, 'Transformer', '2017 →');
    t = k.tokens(TX, y, words.map(w => ({ label: w, tone: 'blue' })), { h: CH, gap: 8, size: 17 });
    const last = t[4];
    const q = k.chip(last.right + 8, y, '?', { tone: 'yellow', size: 17, h: CH, w: 60, r: 8, dashed: true });
    const startX = [q.x + 50, q.x + 40, q.x + 30, q.x + 20, q.x + 10];
    [0, 1, 2, 3, 4].forEach(i => {
      const c = t[i];
      const strong = i === 1 || i === 3;
      const sx = startX[i];
      k.arrow(sx, q.y - 2, c.cx + 6, c.y - 3, {
        color: strong ? '#ea580c' : '#9ca3af', width: strong ? 3 : 1.8,
        bend: -(22 + (sx - c.cx) * 0.3),
      });
    });
    k.text(t[0].x, y + CH + 22, 'looks straight at every earlier token, all positions at once', { size: 15, color: k.TONES.orange.text, weight: 600 });
    limit(y - 18, 'Attention cost grows\nwith the square of\nthe text length.');
  },
};
