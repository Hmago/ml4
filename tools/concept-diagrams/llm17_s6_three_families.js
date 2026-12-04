// §6.1 Encoder-only vs decoder-only vs encoder-decoder on the §3 running example
// "The cat sat": who may attend to whom, what each is trained to do, what it
// outputs, and example models. Cross-attention links the encoder to the decoder.
module.exports = {
  name: 'llm17_s6_three_families',
  title: 'Encoder, decoder and encoder-decoder: same attention, different mask',
  desc: 'Three columns built from the same Transformer blocks. Encoder-only, the reader: a 3 by 3 grid for "The cat sat" where every token may attend to every token; trained to fill in a blank, "The [MASK] sat" to "cat"; outputs one vector per token; examples BERT and ModernBERT. Decoder-only, the writer: the grid is lower-triangular, so each token sees only itself and earlier tokens; trained to predict the next token, "The cat sat" to "on"; outputs next-token probabilities; examples GPT, Llama and Gemini. Encoder-decoder, the translator: an encoder with a full mask reads "The cat sat"; the decoder, with a causal mask, writes "Le chat s\'est assis" and uses cross-attention, where the decoder\'s queries read the encoder\'s keys and values; trained to turn an input into an output; examples T5 and Whisper.',
  width: 820,
  height: 560,
  draw(k) {
    k.title('Three ways to use Transformer blocks',
      'The attention is the same. What changes is who may look at whom.', { size: 22 });
    const cols = [
      { x: 24, tone: 'blue', name: 'Encoder-only', nick: 'the reader' },
      { x: 290, tone: 'green', name: 'Decoder-only', nick: 'the writer' },
      { x: 556, tone: 'violet', name: 'Encoder-decoder', nick: 'the translator' },
    ];
    const W = 240;
    cols.forEach(c => {
      const t = k.TONES[c.tone];
      k.rect(c.x, 90, W, 446, { fill: '#ffffff', stroke: t.stroke, sw: 1.8, r: 14 });
      k.rect(c.x, 90, W, 54, { fill: t.fill, stroke: t.stroke, sw: 1.8, r: 14 });
      k.text(c.x + W / 2, 108, c.name, { size: 18, weight: 750, anchor: 'middle', color: t.text });
      k.text(c.x + W / 2, 130, c.nick, { size: 15, italic: true, anchor: 'middle', color: t.text });
    });
    const toks = ['The', 'cat', 'sat'];
    const maskGrid = (x0, y0, causal, tone) => {
      const cell = 40;
      toks.forEach((s, i) => {
        k.text(x0 + i * cell + cell / 2, y0 - 12, s, { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
        k.text(x0 - 8, y0 + i * cell + cell / 2, s, { size: 15, anchor: 'end', color: k.MUTED, weight: 600 });
      });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const on = !causal || c <= r;
        k.rect(x0 + c * cell + 1, y0 + r * cell + 1, cell - 2, cell - 2, { fill: on ? k.TONES[tone].fill : '#f3f4f6', stroke: on ? k.TONES[tone].stroke : '#e5e7eb', sw: 1.2, r: 4 });
        k.text(x0 + c * cell + cell / 2, y0 + r * cell + cell / 2, on ? '✓' : '·', { size: 18, weight: 700, anchor: 'middle', color: on ? k.TONES[tone].text : '#9ca3af' });
      }
    };
    maskGrid(cols[0].x + 82, 182, false, 'blue');
    k.text(cols[0].x + W / 2, 320, 'every token sees all', { size: 15, anchor: 'middle', color: k.MUTED });
    maskGrid(cols[1].x + 82, 182, true, 'green');
    k.text(cols[1].x + W / 2, 320, 'each token sees itself + the past', { size: 15, anchor: 'middle', color: k.MUTED });

    const ex = cols[2].x;
    const enc = k.box(ex + 20, 160, 200, 48, { tone: 'violet', label: 'Encoder (full mask)', sub: 'reads “The cat sat”', size: 16, subSize: 15, subColor: k.TONES.violet.text });
    const dec = k.box(ex + 20, 262, 200, 48, { tone: 'violet', label: 'Decoder (causal)', sub: 'writes “Le chat s’est assis”', size: 16, subSize: 15, subColor: k.TONES.violet.text });
    k.arrow(enc.cx, enc.bottom + 2, dec.cx, dec.y - 2, { color: k.TONES.orange.stroke, width: 2.6, label: 'cross-attention', labelSize: 15 });
    k.text(ex + W / 2, 330, 'decoder queries read the', { size: 15, anchor: 'middle', color: k.MUTED });
    k.text(ex + W / 2, 350, 'encoder’s keys and values', { size: 15, anchor: 'middle', color: k.MUTED });

    const rows = [
      ['trained to fill a blank:', 'The [MASK] sat → cat'],
      ['trained to predict the next:', 'The cat sat → on'],
      ['trained to map input → output:', 'English → French'],
    ];
    const outs = ['one vector per token', 'next-token probabilities', 'text for a given input'];
    const egs = ['BERT, ModernBERT', 'GPT, Llama, Gemini', 'T5, Whisper'];
    cols.forEach((c, i) => {
      const t = k.TONES[c.tone];
      k.line(c.x + 16, 372, c.x + W - 16, 372, { color: '#e5e7eb', width: 1.5 });
      k.text(c.x + W / 2, 394, rows[i][0], { size: 15, anchor: 'middle', color: k.MUTED });
      k.text(c.x + W / 2, 418, rows[i][1], { size: 16, weight: 700, anchor: 'middle', color: t.text });
      k.text(c.x + W / 2, 446, 'outputs', { size: 15, anchor: 'middle', color: k.MUTED });
      k.text(c.x + W / 2, 468, outs[i], { size: 16, anchor: 'middle', weight: 600 });
      k.chip(c.x + W / 2, 490, egs[i], { tone: c.tone, size: 15, anchor: 'middle', h: 32 });
    });
  },
};
