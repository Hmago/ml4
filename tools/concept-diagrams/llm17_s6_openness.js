// §6.2 "Open" has three nested levels: open weights ⊃ permissive licence ⊃
// fully open (data + code). Examples verified Dec 2026 (licences on the model
// cards / vendor pages).
module.exports = {
  name: 'llm17_s6_openness',
  title: 'Open weights is not the same as open source',
  desc: 'Three nested boxes. Outer, level 1, open weights: you can download the model and run it on your own hardware; many such models use custom licences with conditions, for example Llama, Muse Spark Open, Mistral Large 4, Kimi K3 and Amazon Ergo. Inside it, level 2, a permissive licence such as Apache 2.0 or MIT lets you build products freely: Gemma 4, DeepSeek-V4, gpt-oss and Qwen3.8-27B. Innermost, level 3, fully open: the training data and code are published too, which is rare; OLMo from Ai2 is the usual example. Below: closed models such as GPT, Gemini and Claude are offered only through an API and their weights are never released. As of December 2026.',
  width: 820,
  height: 500,
  draw(k) {
    k.title('“Open” comes in three levels',
      'Each level is a smaller club inside the one before. As of December 2026.', { size: 22 });
    const lvl = (x, y, w, h, tone, head, ex) => {
      const t = k.TONES[tone];
      k.rect(x, y, w, h, { fill: t.fill, stroke: t.stroke, sw: 2, r: 14, opacity: 1 });
      k.text(x + 18, y + 24, head, { size: 17, weight: 750, color: t.text });
      k.text(x + 18, y + 42, ex, { size: 15, color: k.INK, baseline: 'top' });
    };
    lvl(24, 92, 772, 330, 'blue', '1 · Open weights — download it, run it on your own hardware',
      'Often under a custom licence with conditions:\nLlama · Muse Spark Open · Mistral Large 4 · Kimi K3 · Amazon Ergo');
    lvl(56, 178, 708, 226, 'green', '2 · Permissive licence (Apache 2.0, MIT) — build products freely',
      'Gemma 4 · DeepSeek-V4 · gpt-oss · Qwen3.8-27B');
    lvl(88, 266, 644, 120, 'violet', '3 · Fully open — the training data and code are published too',
      'Rare. The usual example: OLMo (Ai2).');
    k.text(110, 352, 'Only this level lets you rebuild the model from scratch.', { size: 15, italic: true, color: k.TONES.violet.text });
    k.note(24, 438, 772, 46, 'Closed models (GPT-6.2, Gemini 4, Claude): API access only — weights not released.', { tone: 'gray', size: 16 });
  },
};
