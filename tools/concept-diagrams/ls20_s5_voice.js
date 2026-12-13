// Ch 20 §5.2 — voice: from a chain of three models to one end-to-end model.
// ChatGPT's first voice mode (a chain of speech-to-text, an LLM and text-to-speech) took 2.8–5.4 s on
// average; GPT-4o (2024) averaged 320 ms end to end. GPT-Live-1 pairs a fast full-duplex voice model with
// a reasoning model working in the background.
module.exports = {
  name: 'ls20_s5_voice',
  title: 'Voice agents: from a chain of three models to one live model',
  desc: 'Top: the old chain of speech-to-text, an LLM and text-to-speech took 2.8 to 5.4 seconds and lost the caller\'s tone. Bottom: one full-duplex voice model listens while it speaks and replies in about 320 ms (GPT-4o, 2024), handing hard questions to a reasoning model in the background.',
  width: 840,
  height: 450,
  draw(k) {
    k.title('Voice: from a chain of three models to one', 'Latency decides whether a phone agent feels usable', { size: 22, subSize: 15 });

    // Lane 1: the chain
    k.group(24, 92, 792, 136, { tone: 'red', label: 'Old: a chain of three models', labelSize: 15 });
    const y1 = 116, h = 56;
    const chain = [
      { w: 104, label: 'Speech in', tone: 'gray' },
      { w: 150, label: 'Speech to text', tone: 'blue' },
      { w: 90, label: 'LLM', tone: 'violet' },
      { w: 150, label: 'Text to speech', tone: 'blue' },
      { w: 100, label: 'Reply', tone: 'gray' },
    ];
    let x = 44;
    const gap = (752 - chain.reduce((s, c) => s + c.w, 0)) / (chain.length - 1);
    chain.forEach((c, i) => {
      const b = k.box(x, y1, c.w, h, { tone: c.tone, label: c.label, size: 16 });
      if (i < chain.length - 1) k.arrow(b.right + 2, y1 + h / 2, b.right + gap - 2, y1 + h / 2, { width: 2.2 });
      x = b.right + gap;
    });
    k.text(44, 200, '2.8–5.4 s on average (ChatGPT\'s first voice mode) · the tone is lost at the text step', { size: 15, color: k.TONES.red.text, weight: 600 });

    // Lane 2: one model
    k.group(24, 252, 792, 178, { tone: 'green', label: 'Now: one full-duplex voice model', labelSize: 15 });
    const y2 = 278;
    const a = k.box(44, y2, 104, h, { tone: 'gray', label: 'Speech in', size: 16 });
    const m = k.box(226, y2 - 6, 260, h + 12, { tone: 'green', label: 'One voice model', sub: 'listens while it speaks', size: 17, subSize: 15, subColor: k.INK });
    const r = k.box(676, y2, 100, h, { tone: 'gray', label: 'Reply', size: 16 });
    k.arrow(a.right + 2, y2 + h / 2, m.x - 2, y2 + h / 2, { width: 2.2 });
    k.arrow(m.right + 2, y2 + h / 2, r.x - 2, y2 + h / 2, { width: 2.2, label: '≈ 320 ms (GPT-4o)', labelSize: 15 });
    const bg = k.box(206, 362, 300, 56, { tone: 'violet', label: 'Reasoning model', sub: 'hard questions, in the background', size: 16, subSize: 15, subColor: k.INK, dashed: true });
    k.arrow(356, m.bottom + 2, 356, bg.y - 2, { width: 2, dashed: true, color: k.TONES.violet.stroke });
    k.text(536, 390, 'hears tone\ncan be interrupted', { size: 15, color: k.TONES.green.text, weight: 600 });
  },
};
