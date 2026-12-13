// §2.1 — the five parts of a prompt, each with its IT-help example.
module.exports = {
  name: 'llm17b_s2_prompt_parts',
  title: 'Five parts make a good prompt',
  desc: "The five parts of the IT-help prompt. Role and instructions: answer only from the help articles. Context: the 3 most relevant articles, about 1,500 tokens. Examples: two past questions with ideal short answers. Input: \"VPN error 809 after the update — how do I fix it?\" Output format: numbered steps, under 120 words, then the article ID.",
  width: 840,
  height: 486,
  draw(k) {
    k.title('Five parts make a good prompt', 'The IT-help assistant’s prompt, part by part. Most weak answers trace back to a missing part.', { size: 22 });
    const parts = [
      { l: '1 · Role and instructions', e: '“You are the IT-help assistant. Answer only\nfrom the help articles below.”', tone: 'violet' },
      { l: '2 · Context', e: 'the 3 most relevant help articles, ≈ 1,500 tokens', tone: 'teal' },
      { l: '3 · Examples', e: 'two past questions with ideal short answers', tone: 'yellow' },
      { l: '4 · Input', e: '“VPN error 809 after the update — how do I fix it?”', tone: 'blue' },
      { l: '5 · Output format', e: '“Numbered steps, under 120 words, then the article ID.”', tone: 'green' },
    ];
    const Y0 = 96, H = 56, G = 10, LW = 250;
    parts.forEach((p, i) => {
      const y = Y0 + i * (H + G), t = k.TONES[p.tone];
      k.box(32, y, LW, H, { tone: p.tone, label: p.l, size: 16 });
      k.rect(32 + LW + 10, y, 776 - LW - 10, H, { fill: '#ffffff', stroke: t.stroke, sw: 1.5, r: 10 });
      k.text(32 + LW + 26, y + H / 2, p.e, { size: 15 });
    });
    k.note(32, 434, 776, 38, 'Start zero-shot (no examples). Add 2–5 balanced, varied examples only when the format or edge cases go wrong.', { tone: 'gray', size: 15 });
  },
};
