// LLM timeline, 2017 → December 2026, split into two figures so every label stays ≥ 15 px.
// Each year is a row on a vertical spine; each milestone is a card (name + "month · what it did"),
// coloured by kind. Months are first public release (arXiv, launch post or official result).
// Dates verified on the web, 3 Dec 2026 (see the Ch 17 §11.2 writer report).

const KINDS = {
  blue: 'architecture',
  violet: 'scale',
  green: 'alignment',
  orange: 'reasoning',
  teal: 'open weights',
  gray: 'closed models',
};

const X_YEAR = 24, YEAR_W = 70, SPINE_X = 59;
const X0 = 112, CARD_W = 218, GAP = 10, CARD_H = 52, PITCH = 60, ROW_GAP = 10;

function drawTimeline(k, rows, top) {
  let y = top;
  const spineTop = y + CARD_H / 2;
  let spineBottom = spineTop;
  const placed = [];
  rows.forEach(([year, items]) => {
    const rowTop = y;
    items.forEach((it, i) => {
      const col = i % 3, line = Math.floor(i / 3);
      const x = X0 + col * (CARD_W + GAP), yy = rowTop + line * PITCH;
      const [label, sub, tone] = it;
      for (const [s, size, weight] of [[label, 17, 650], [sub, 15, 400]]) {
        const w = k.textWidth(s, size, weight);
        if (w > CARD_W - 14) throw new Error(`"${s}" is ${Math.round(w)} px, wider than its card`);
      }
      k.box(x, yy, CARD_W, CARD_H, { tone, label, sub, size: 17, subSize: 15, subColor: k.TONES[tone].text, r: 9 });
    });
    const lines = Math.ceil(items.length / 3);
    placed.push([year, rowTop]);
    spineBottom = rowTop + CARD_H / 2;
    y = rowTop + lines * PITCH + ROW_GAP;
  });
  k.line(SPINE_X, spineTop, SPINE_X, spineBottom, { color: '#9ca3af', width: 4 });
  placed.forEach(([year, rowTop]) => {
    k.box(X_YEAR, rowTop + (CARD_H - 34) / 2, YEAR_W, 34, { tone: 'white', label: year, size: 18, weight: 750, r: 17, stroke: '#4b5563' });
  });
  return y;
}

function legend(k, y) {
  k.legend(32, y, Object.entries(KINDS).map(([tone, label]) => ({ tone, label })), { size: 15 });
}

const ROWS_A = [
  ['2017', [['Transformer', 'Jun · attention, no RNNs', 'blue']]],
  ['2018', [['GPT-1', 'Jun · pre-train, fine-tune', 'violet'], ['BERT', 'Oct · masked-word encoder', 'blue']]],
  ['2019', [['GPT-2 (1.5B)', 'Feb · staged release', 'violet'], ['T5', 'Oct · text-to-text', 'blue']]],
  ['2020', [['Scaling laws', 'Jan · loss is a power law', 'violet'], ['GPT-3 (175B)', 'May · few-shot prompting', 'violet']]],
  ['2021', [['RoPE', 'Apr · rotary positions', 'blue'], ['LoRA', 'Jun · cheap fine-tuning', 'green'], ['Codex → Copilot', 'Jun–Jul · code models', 'gray']]],
  ['2022', [['Chain-of-thought', 'Jan · show the steps', 'orange'], ['InstructGPT', 'Mar · RLHF', 'green'], ['Chinchilla', 'Mar · ≈ 20 tokens/param', 'violet'],
    ['FlashAttention', 'May · exact, less memory', 'blue'], ['ChatGPT', 'Nov 30 · RLHF for all', 'green'], ['Constitutional AI', 'Dec · AI feedback', 'green']]],
];

const ROWS_B = [
  ['2023', [['LLaMA', 'Feb · research weights', 'teal'], ['GPT-4', 'Mar · big capability jump', 'gray'], ['DPO', 'May · no reward model', 'green'],
    ['Llama 2', 'Jul · commercial licence', 'teal'], ['Mixtral 8x7B', 'Dec · open sparse MoE', 'teal'], ['Mamba', 'Dec · linear-time SSM', 'blue']]],
  ['2024', [['Gemini 1.5', 'Feb · 1M-token context', 'gray'], ['OpenAI o1', 'Sep · first thinking model', 'orange'], ['DeepSeek-V3', 'Dec · cheap open MoE', 'teal']]],
  ['2025', [['DeepSeek-R1', 'Jan · open RL reasoning', 'orange'], ['Llama 4', 'Apr · open MoE', 'teal'], ['IMO gold level', 'Jul · 35 of 42 points', 'orange'],
    ['gpt-oss', 'Aug · OpenAI open weights', 'teal'], ['GPT-5', 'Aug · thinking built in', 'gray'], ['Gemini 3', 'Nov · late-2025 frontier', 'gray']]],
  ['2026', [['DeepSeek-V4', 'Apr · open, 1M context', 'teal'], ['IMO: 42 / 42', 'Jul · perfect scores', 'orange'], ['GPT-6 → GPT-6.2', 'Sep 3 → Nov 17', 'gray'],
    ['Claude Opus 5.5', 'Sep 22 · Fable 5.2 Nov 9', 'gray'], ['Gemini 4', 'Argon Oct · Carbon Nov', 'gray']]],
];

module.exports = [
  {
    name: 'llm17_s11_timeline_2017_2022',
    title: 'LLM timeline, part 1: 2017 to 2022',
    desc: 'A vertical timeline from 2017 to 2022, one row per year, with milestones coloured by kind (architecture, scale, alignment, reasoning, open weights, closed models). 2017: Transformer (June), attention with no recurrent network. 2018: GPT-1 (June), pre-train then fine-tune; BERT (October), a masked-word encoder. 2019: GPT-2 with 1.5 billion parameters (February), released in stages; T5 (October), text-to-text. 2020: scaling laws (January), loss falls as a power law; GPT-3 with 175 billion parameters (May), few-shot prompting. 2021: RoPE (April), rotary positions; LoRA (June), cheap fine-tuning; Codex and GitHub Copilot (June to July), code models. 2022: chain-of-thought prompting (January); InstructGPT (March), RLHF; Chinchilla (March), about 20 training tokens per parameter; FlashAttention (May), exact attention with less memory; ChatGPT (30 November), RLHF for everyone; Constitutional AI (December), AI feedback.',
    width: 820,
    height: 628,
    draw(k) {
      k.title('LLM timeline, part 1: 2017 → 2022', 'From one new architecture to the first chat assistant. Month = first public release.', { size: 22 });
      legend(k, 104);
      drawTimeline(k, ROWS_A, 134);
    },
  },
  {
    name: 'llm17_s11_timeline_2023_2026',
    title: 'LLM timeline, part 2: 2023 to December 2026',
    desc: 'A vertical timeline from 2023 to December 2026, one row per year, with milestones coloured by kind (architecture, scale, alignment, reasoning, open weights, closed models). 2023: LLaMA (February), weights shared with researchers; GPT-4 (March), a big capability jump; DPO (May), preference tuning with no reward model; Llama 2 (July), a commercial licence; Mixtral 8x7B (December), an open sparse mixture of experts; Mamba (December), a linear-time state-space model. 2024: Gemini 1.5 (February), a 1-million-token context; OpenAI o1 (September), the first thinking model; DeepSeek-V3 (December), a cheaply trained open MoE. 2025: DeepSeek-R1 (January), open reasoning trained by RL; Llama 4 (April), open MoE; IMO gold level (July), 35 of 42 points; gpt-oss (August), OpenAI open weights; GPT-5 (August), thinking built in; Gemini 3 (November). 2026: DeepSeek-V4 (April), open weights with a 1-million-token context; IMO perfect scores of 42 out of 42 (July); GPT-6 (3 September) to GPT-6.2 (17 November); Claude Opus 5.5 (22 September) and Claude Fable 5.2 (9 November); Gemini 4, Argon in October and Carbon in November. Footer: open weights are not open source.',
    width: 820,
    height: 640,
    draw(k) {
      k.title('LLM timeline, part 2: 2023 → December 2026', 'Open weights and efficiency, then reasoning. Month = first public release.', { size: 22 });
      legend(k, 104);
      const end = drawTimeline(k, ROWS_B, 134);
      k.text(32, end + 16, 'Open weights ≠ open source: the weights are public; the training data and code usually are not.', { size: 15, color: k.MUTED, italic: true });
    },
  },
];
