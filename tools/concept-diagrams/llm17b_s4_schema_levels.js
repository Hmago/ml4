// §4.2 — three levels of output guarantee for the IT-help triage record.
module.exports = {
  name: 'llm17b_s4_schema_levels',
  title: 'Three levels of structured output',
  desc: "Three ways to get the IT-help triage record. Asking in the prompt: the reply starts with chatter, which breaks the parser. JSON mode: valid JSON, but urgency is \"high-ish\" and article_id is missing. Schema mode: category vpn, urgency high, article_id KB-0809, needs_human false, with the keys and types guaranteed. No level guarantees true values, so code checks them and retries at most twice.",
  width: 840,
  height: 470,
  draw(k) {
    k.title('Three levels of structured output', 'The IT-help triage record. Each level guarantees more about the shape.', { size: 22 });
    const T = k.TONES;
    const rows = [
      { l: 'Ask in the prompt', r: 'Sure! Here’s the JSON:\n{"category": "VPN", …', v: '✗ guarantees\nnothing', tone: 'red' },
      { l: 'JSON mode', r: '{"category": "VPN",\n "urgency": "high-ish"}', v: '✓ valid JSON\n✗ keys, values', tone: 'yellow' },
      { l: 'Schema mode', r: '{"category": "vpn", "urgency": "high",\n "article_id": "KB-0809",\n "needs_human": false}', v: '✓ keys and\ntypes', tone: 'green' },
    ];
    const Y0 = 96, H = 82, G = 12;
    rows.forEach((r, i) => {
      const y = Y0 + i * (H + G);
      k.box(32, y, 170, H, { tone: r.tone, label: r.l, size: 16 });
      k.rect(214, y, 420, H, { fill: '#ffffff', stroke: T[r.tone].stroke, sw: 1.5, r: 10 });
      k.text(230, y + H / 2, r.r, { size: 15, mono: true });
      k.box(646, y, 162, H, { tone: r.tone, label: r.v, size: 15, weight: 650 });
    });
    k.note(32, 388, 776, 66, 'No level guarantees true values. Code checks them (does KB-0809 exist?), re-prompts\nwith the error, retries at most twice, then falls back to a safe reply or a person.', { tone: 'gray', size: 15 });
  },
};
