// Ch 19b §4.3 — what goes into each model call of the IT-help agent, in call order, with token sizes
// that add up to ≈7,100 input tokens (the running example): system prompt, tool definitions, pinned
// facts, running summary, recent turns, sources, the new question. memory.ts owns three of the parts.
module.exports = {
  name: 'lab19b_s04_memory',
  title: 'What goes into each model call: about 7,100 input tokens',
  desc: 'Bar chart of the parts of one IT-help model call, in the order they are sent, with token sizes. System prompt, prompts/system_v2.md, 900 tokens, the same every call so it is cached. Tool definitions, the two tools from toDef, 350 tokens, cached with the prompt. Pinned facts from memory.ts, never folded, 150 tokens, for example Asha, emp-1042, Windows 11 laptop. Running summary from memory.ts, the older turns folded into a few lines, 400 tokens. Recent turns, the newest question and answer pairs word for word, 1,750 tokens. Sources, five chunks from the help-desk search of section 2, 3,500 tokens. The new question, 50 tokens. Total about 7,100 input tokens, about USD 0.0007 per call on gpt-6-luna. A bracket marks the summary and recent turns: memory.ts keeps them under 2,400 tokens; when they go over, it folds the oldest whole turns into the summary until they are under 75 percent, 1,800 tokens. Footer: stable parts first so the prefix caches, newest last; the model remembers nothing, memory is what you resend.',
  width: 860,
  height: 640,
  draw(k) {
    k.title('What goes into each model call', 'In call order, with token sizes: about 7,100 input tokens for one IT-help question.', { size: 23, subSize: 15 });

    const rows = [
      ['System prompt', 900, 'gray', 'prompts/system_v2.md\nsame every call, so it is cached'],
      ['Tool definitions', 350, 'orange', '2 tools from toDef()\ncached with the prompt'],
      ['Pinned facts', 150, 'teal', 'memory.ts, never folded:\n"Asha · emp-1042 · Windows 11"'],
      ['Running summary', 400, 'teal', 'memory.ts: older turns\nfolded into a few lines'],
      ['Recent turns', 1750, 'teal', 'memory.ts: newest question–answer\npairs, word for word'],
      ['Sources', 3500, 'blue', '5 help-desk chunks\nfrom search (§2)'],
      ['New question', 50, 'violet', 'Asha\'s message'],
    ];
    const LX = 24, LW = 180, BX = 220, BMAX = 250, TX = 540;
    const y0 = 112, rh = 44, gap = 10;
    k.text(LX, 94, 'Part', { size: 14, weight: 700, color: k.MUTED });
    k.text(BX, 94, 'Tokens', { size: 14, weight: 700, color: k.MUTED });
    k.text(TX, 94, 'Where it comes from', { size: 14, weight: 700, color: k.MUTED });
    rows.forEach(([label, tokens, tone, from], i) => {
      const y = y0 + i * (rh + gap);
      const t = k.TONES[tone];
      k.box(LX, y, LW, rh, { tone, label, size: 15 });
      const w = Math.max(4, (tokens / 3500) * BMAX);
      k.rect(BX, y + 8, w, rh - 16, { fill: t.stroke, opacity: 0.85, r: 4 });
      k.text(BX + w + 10, y + rh / 2, tokens.toLocaleString('en-US'), { size: 15, weight: 700, color: t.text });
      k.text(TX, y + rh / 2, from, { size: 13, color: k.INK });
    });

    // Bracket the memory budget: summary + recent turns.
    const by1 = y0 + 3 * (rh + gap), by2 = y0 + 4 * (rh + gap) + rh, bx = 510;
    k.line(bx, by1 + 4, bx, by2 - 4, { color: k.TONES.teal.stroke, width: 2.5 });
    k.line(bx - 8, by1 + 4, bx, by1 + 4, { color: k.TONES.teal.stroke, width: 2.5 });
    k.line(bx - 8, by2 - 4, bx, by2 - 4, { color: k.TONES.teal.stroke, width: 2.5 });

    const ty = y0 + rows.length * (rh + gap) + 6;
    k.line(LX, ty, 836, ty, { color: '#d1d5db', width: 1.5 });
    k.text(LX, ty + 22, 'Total ≈ 7,100 input tokens per call ≈ USD 0.0007 on gpt-6-luna (plus ≈300 output tokens)', { size: 15, weight: 700 });

    k.note(LX, ty + 46, 400, 74,
      'Memory budget (teal bracket): summary +\nrecent turns ≤ 2,400 tokens. Over it, fold the\noldest whole turns until under 75% (1,800).', { tone: 'teal', size: 14 });
    k.note(LX + 416, ty + 46, 396, 74,
      'Stable parts first, so the prefix caches;\nnewest last. The model remembers nothing:\nmemory is what you resend.', { tone: 'yellow', size: 14 });
  },
};
