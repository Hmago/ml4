// Q33 — FlashAttention: standard attention ships the n × n score table to slow GPU memory
// and back; FlashAttention keeps one tile at a time in fast on-chip memory.
// Shape: 8,192 tokens, 32 heads of 128, 16-bit — a 4 GiB score table per layer.
module.exports = {
  name: 'llm17_q33_flash',
  title: 'FlashAttention: keep the score table on the chip',
  desc: 'Two panels, each with a small, very fast on-chip memory (SRAM) on top and a big, slower GPU memory (HBM) below. Standard attention: the full score table, 4 GiB for 8,192 tokens and 32 heads, is written to HBM and read back several times, about 16 GiB of traffic per layer. FlashAttention: tiles of Q, K and V are read into SRAM, one tile of scores is worked on at a time with a running softmax, and only the output is written back; the score table never leaves the chip. Same answer, far less slow memory traffic. Like doing sums on a notepad at your desk instead of walking to the filing cabinet after every line.',
  width: 840,
  height: 490,
  draw(k) {
    k.title('FlashAttention: keep the score table on the chip',
      'Same answer, far less slow-memory traffic. One layer: 8,192 tokens, 32 heads.', { size: 22 });

    const panels = [{ x: 24, head: 'Standard attention' }, { x: 432, head: 'FlashAttention' }];
    const PW = 384;
    panels.forEach((p, i) => {
      k.group(p.x, 104, PW, 300, { tone: i ? 'green' : 'red', label: p.head, labelSize: 16 });
      k.rect(p.x + 24, 128, PW - 48, 84, { fill: k.TONES.teal.fill, stroke: k.TONES.teal.stroke, sw: 2, r: 10 });
      k.text(p.x + 42, 158, 'on-chip memory (SRAM)', { size: 16, weight: 650, color: k.TONES.teal.text });
      k.text(p.x + 42, 182, 'tiny · very fast', { size: 15, color: k.MUTED });
      k.rect(p.x + 24, 302, PW - 48, 86, { fill: k.TONES.gray.fill, stroke: k.TONES.gray.stroke, sw: 2, r: 10 });
      k.text(p.x + 42, 334, 'GPU memory (HBM)', { size: 16, weight: 650 });
      k.text(p.x + 42, 358, 'big · slower', { size: 15, color: k.MUTED });
    });

    // standard: the whole table goes out and back
    const L = panels[0].x;
    k.box(L + 236, 314, 120, 62, { tone: 'red', label: 'score table', sub: '4 GiB', size: 15, subSize: 15 });
    k.arrow(L + 270, 214, L + 270, 310, { color: k.TONES.red.stroke, width: 5 });
    k.arrow(L + 320, 310, L + 320, 214, { color: k.TONES.red.stroke, width: 5 });
    k.text(L + 160, 258, 'write, read,\nwrite, read', { size: 15, weight: 700, color: k.TONES.red.text, anchor: 'middle' });
    k.text(L + PW / 2, 422, '≈ 16 GiB moved per layer', { size: 16, weight: 750, color: k.TONES.red.text, anchor: 'middle' });

    // flash: tiles in, output out, the table never leaves
    const F = panels[1].x;
    k.grid(F + 296, 138, [[0.9, 0.5], [0.4, 0.8]], { cell: 22, tone: 'orange', showValues: false });
    k.text(F + 318, 196, 'one tile', { size: 15, weight: 700, color: k.TONES.orange.text, anchor: 'middle' });
    k.arrow(F + 120, 300, F + 120, 216, { color: k.TONES.blue.stroke, width: 2.4 });
    k.text(F + 112, 258, 'read Q, K, V\ntiles', { size: 15, color: k.TONES.blue.text, anchor: 'end' });
    k.arrow(F + 260, 216, F + 260, 300, { color: k.TONES.green.stroke, width: 2.4 });
    k.text(F + 270, 258, 'write the\noutput once', { size: 15, color: k.TONES.green.text });
    k.text(F + PW / 2, 422, 'the table never leaves the chip', { size: 16, weight: 750, color: k.TONES.green.text, anchor: 'middle' });

    k.note(24, 440, 792, 40, 'Like doing sums on a notepad at your desk, instead of walking to the filing cabinet after every line.', { tone: 'yellow', size: 15 });
  },
};
