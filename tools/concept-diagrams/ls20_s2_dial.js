// Ch 20 §2.1 — the reasoning dial by vendor, as of 3 December 2026 (vendor docs: OpenAI reasoning
// guide and "Using GPT-6.2"; Anthropic effort page; Gemini thinking guide; SpaceXSI Grok 4.7 page).
//   OpenAI GPT-6.2 Astra, Sol · reasoning.effort: low … max; OpenAI says start at medium.
//   Anthropic Claude · output_config.effort: low … max; default high (medium on Opus 5.5, Haiku 5.5).
//   Google Gemini 4 Neon, Hydrogen · thinking_level: low … xhigh; default high.
//   Google Gemini 4 Carbon · thinking_level: low … high; default medium.
//   SpaceXSI Grok 4.7 · reasoning effort: low … xhigh; default high.
// Not drawn: GPT-6.1 Terra and GPT-6 Luna also accept none; Gemini 3.5 Flash-Lite adds minimal (its default).
const LEVELS = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
const ROWS = [
  { who: 'OpenAI · GPT-6.2 Astra, Sol', param: 'reasoning.effort', from: 2, to: 6, def: 3 },
  { who: 'Anthropic · Claude', param: 'output_config.effort', from: 2, to: 6, def: 4 },
  { who: 'Google · Gemini 4 Neon, Hydrogen', param: 'thinking_level', from: 2, to: 5, def: 4 },
  { who: 'Google · Gemini 4 Carbon', param: 'thinking_level', from: 2, to: 4, def: 3 },
  { who: 'SpaceXSI · Grok 4.7', param: 'reasoning effort', from: 2, to: 5, def: 4 },
];

module.exports = {
  name: 'ls20_s2_dial',
  title: 'The reasoning dial by vendor: levels and defaults',
  desc: 'Effort levels from none to max for five model groups, with each default filled in. GPT-6.2 Astra and Sol: low to max, start at medium. Claude: low to max, default high. Gemini 4 Neon and Hydrogen: low to xhigh, default high. Gemini 4 Carbon: low to high, default medium. Grok 4.7: low to xhigh, default high. The high column is highlighted: Carbon\'s top, Claude\'s default, OpenAI\'s middle.',
  width: 860,
  height: 586,
  draw(k) {
    k.title('The reasoning dial by vendor', 'Levels each model accepts, 3 December 2026. Filled = default (GPT-6.2: suggested start).', { size: 22, subSize: 15 });

    const LX = 24, X0 = 300, CW = 76, Y0 = 128, RH = 62;
    // highlight the "high" column
    const hx = X0 + 4 * CW;
    k.rect(hx + 2, Y0 - 34, CW - 4, ROWS.length * RH + 40, { fill: k.TONES.yellow.fill, stroke: k.TONES.yellow.stroke, sw: 1.5, r: 8 });
    LEVELS.forEach((lv, i) => k.text(X0 + i * CW + CW / 2, Y0 - 16, lv, { size: 15, anchor: 'middle', weight: 650, mono: true, color: k.MUTED }));

    ROWS.forEach((r, j) => {
      const y = Y0 + j * RH;
      k.line(LX, y + RH - 4, X0 + LEVELS.length * CW, y + RH - 4, { color: '#e5e7eb', width: 1 });
      k.text(LX, y + 18, r.who, { size: 15, weight: 700 });
      k.text(LX, y + 40, r.param, { size: 15, mono: true, color: k.MUTED });
      for (let i = r.from; i <= r.to; i++) {
        const cx = X0 + i * CW + CW / 2, isDef = i === r.def;
        k.rect(cx - 30, y + 12, 60, 32, { fill: isDef ? k.TONES.blue.stroke : k.TONES.blue.fill, stroke: k.TONES.blue.stroke, sw: 1.5, r: 16 });
        if (isDef) k.text(cx, y + 28, 'default', { size: 15, anchor: 'middle', weight: 700, color: '#ffffff' });
      }
    });

    const NY = Y0 + ROWS.length * RH + 20;
    k.note(24, NY, 400, 104, 'high is Carbon\'s top setting,\nClaude\'s default and OpenAI\'s middle.\nCompare vendors at matched cost,\nnot by level name.', { tone: 'yellow', size: 15 });
    k.note(436, NY, 400, 104, 'Not drawn: GPT-6.1 Terra and GPT-6 Luna\nalso accept none. Gemini 3.5 Flash-Lite\nadds minimal (its default). Claude\'s\ndefault is medium on Opus 5.5, Haiku 5.5.', { tone: 'gray', size: 15 });
  },
};
