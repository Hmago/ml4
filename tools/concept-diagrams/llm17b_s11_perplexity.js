// §11.2 — a 4-bit model on 1,000 tokens: 980 ordinary tokens 0.60 → 0.59, 20 answer tokens
// 0.90 → 0.40 while a wrong token rises to 0.50. Perplexity 1.653 → 1.708 (+3.3%); answer tokens
// ranked right 20/20 → 0/20.
module.exports = {
  name: 'llm17b_s11_perplexity',
  title: 'Perplexity can hide broken answers',
  desc: "A model scored on the same 1,000 tokens before and after quantising it to 4 bits. Perplexity rises only from 1.653 to 1.708, or 3.3%. But the answer tokens ranked right fall from 20 of 20 to 0 of 20: on each, the true token's probability fell from 0.90 to 0.40 while a wrong token rose to 0.50.",
  width: 840,
  height: 458,
  draw(k) {
    k.title('Perplexity can hide broken answers', 'The same 1,000 tokens, before and after quantising the model to 4 bits.', { size: 22 });
    const T = k.TONES;
    const panel = (x, head, bars, max, fmt) => {
      k.text(x + 170, 104, head, { size: 17, weight: 750, anchor: 'middle' });
      const BASE = 320, HM = 170, BW = 110;
      k.line(x + 20, BASE, x + 320, BASE, { color: '#d1d5db', width: 1.5 });
      bars.forEach((b, i) => {
        const bx = x + 50 + i * 150, h = Math.max(4, (b.v / max) * HM);
        k.rect(bx, BASE - h, BW, h, { fill: T[b.tone].stroke, opacity: 0.85, r: 5 });
        k.text(bx + BW / 2, BASE - h - 16, fmt(b.v), { size: 17, weight: 750, anchor: 'middle', color: T[b.tone].text });
        k.text(bx + BW / 2, BASE + 20, b.l, { size: 15, anchor: 'middle', weight: 600 });
      });
    };
    panel(40, 'Perplexity (lower is better)', [{ l: 'original', v: 1.653, tone: 'blue' }, { l: '4-bit', v: 1.708, tone: 'blue' }], 1.8, v => v.toFixed(3));
    k.text(210, 366, '+3.3%: it “barely moved”', { size: 15, weight: 650, anchor: 'middle', color: k.MUTED });
    panel(460, 'Answer tokens ranked right', [{ l: 'original', v: 20, tone: 'green' }, { l: '4-bit', v: 0, tone: 'red' }], 20, v => v + ' of 20');
    k.text(630, 366, 'every answer token now wrong', { size: 15, weight: 650, anchor: 'middle', color: T.red.text });
    k.note(32, 392, 776, 52, 'On the 20 answer tokens the true token fell from 0.90 to 0.40 and a wrong one rose to 0.50.\nPerplexity averages every token: it catches broken, not better.', { tone: 'yellow', size: 15 });
  },
};
