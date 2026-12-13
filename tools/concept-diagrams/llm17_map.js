// Chapter map in the whiteboard style of mongo34_wb33: the answering loop, the training
// stages that produce the weights, and the section that teaches each piece.
const INK = '#2b2b2b', BLUE = '#1f5fbf', PURPLE = '#6f42c1', GREEN = '#0b7a4b', RED = '#c0392b', ORANGE = '#c55a11', GREY = '#6b6b6b';
const FONT = "'Segoe Print','Bradley Hand','Comic Sans MS',cursive";
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = {
  name: 'llm17_map',
  title: 'How an LLM answers — and where each piece is taught',
  desc: 'A whiteboard map of Chapter 17. Top row: your prompt "What is the capital of France?" goes to the tokenizer (section 2.2), then embeddings (2.4), then the Transformer repeated L times (section 3: attention and feed-forward), which gives next-token odds such as Paris 0.92 (4.1). Sampling picks one token (4.2), it is appended to the text (4.3) and the loop repeats until a stop token; the KV cache reuses past keys and values (4.4). A note reminds that the model is stateless, the window counts input plus output tokens, and knowledge is frozen at the cutoff (4.5). Bottom band: the weights come from training — pre-training (5.2), supervised fine-tuning (5.4), preference tuning (5.5) and RL for reasoning (5.6). Footer: prefill reads the whole prompt at once, decode writes one token at a time; the deeper sections are 6 modern upgrades, 7 training at scale, 8 post-training maths and 9 the cheat sheet.',
  width: 980,
  height: 650,
  draw(k) {
    const shapes = [], texts = [];
    const T = (x, y, s, o = {}) => texts.push(`<text x="${x}" y="${y}" font-size="${o.size || 16}" fill="${o.color || INK}" text-anchor="${o.anchor || 'middle'}"${o.weight ? ` font-weight="${o.weight}"` : ''}${o.italic ? ' font-style="italic"' : ''} dominant-baseline="central">${esc(s)}</text>`);
    const head = c => ({ [INK]: 'ink', [BLUE]: 'blue', [PURPLE]: 'purple', [GREEN]: 'green', [RED]: 'red', [ORANGE]: 'orange', [GREY]: 'grey' }[c]);
    const arrow = (d, c = INK, dashed = false) => shapes.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="2"${dashed ? ' stroke-dasharray="7 6"' : ''} marker-end="url(#m17-${head(c)})"/>`);
    function card(x, y, w, h, c, title, lines, tag, o = {}) {
      shapes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${o.fill || '#ffffff'}" stroke="${c}" stroke-width="2.2"/>`);
      shapes.push(`<line x1="${x + 6}" y1="${y + 32}" x2="${x + w - 6}" y2="${y + 32}" stroke="${c}" stroke-width="1.2"/>`);
      T(x + w / 2, y + 17, title, { size: 17, color: c, weight: 700 });
      const top = y + 32 + (h - 32) / 2 - ((lines.length - 1) * 20) / 2;
      lines.forEach((ln, i) => T(x + w / 2, top + i * 20, ln, { size: 15 }));
      if (tag) {
        const tw = tag.length * 9 + 14;
        shapes.push(`<rect x="${x + w - tw + 6}" y="${y - 12}" width="${tw}" height="22" rx="11" fill="${c}" stroke="${c}" stroke-width="1"/>`);
        T(x + w - tw / 2 + 6, y - 1, tag, { size: 13, color: '#ffffff', weight: 700 });
      }
    }

    // background + title
    k.raw(`<rect x="0" y="0" width="980" height="650" rx="16" fill="#fbfbf6"/>`);
    T(24, 34, 'How an LLM answers — and where each piece is taught', { size: 22, anchor: 'start', weight: 700 });

    // ── the answering loop ──
    card(20, 80, 160, 110, INK, 'Your prompt', ['"What is the', 'capital of', 'France?"'], '§1');
    card(205, 80, 165, 110, BLUE, 'Tokenizer', ['What | is | the |', 'capital | of |', 'France | ?'], '§2.2');
    card(395, 80, 150, 110, PURPLE, 'Embeddings', ['each token →', 'a vector'], '§2.4');
    card(572, 66, 200, 150, GREEN, 'Transformer × L', ['attention: each token', 'looks at earlier ones', '+ feed-forward', '(one block, L times)'], '§3');
    card(797, 66, 165, 150, RED, 'Next-token odds', [], '§4.1');
    [[' Paris', 0.92], [' Lyon', 0.03], [' a', 0.02], ['…', 0.03]].forEach(([w, p], i) => {
      const yy = 110 + i * 24;
      T(842, yy + 8, w, { size: 15, anchor: 'end' });
      shapes.push(`<rect x="850" y="${yy}" width="${Math.max(4, p * 70).toFixed(1)}" height="15" rx="3" fill="#f5b7b1" stroke="${RED}" stroke-width="1.2"/>`);
      T(850 + Math.max(4, p * 70) + 6, yy + 8, p.toFixed(2), { size: 13, anchor: 'start', color: GREY });
    });
    arrow('M180,135 L203,135'); arrow('M370,135 L393,135'); arrow('M545,135 L570,135'); arrow('M772,141 L795,141');

    card(797, 268, 165, 82, ORANGE, 'Sampling', ['greedy · top-p', 'temperature'], '§4.2');
    card(572, 268, 200, 82, INK, 'Append token', ['" Paris" → the text'], '§4.3');
    card(355, 268, 180, 82, RED, 'KV cache', ['reuse past', 'keys + values'], '§4.4');
    arrow(`M880,216 L880,266`, RED);
    arrow(`M797,309 L774,309`, ORANGE);
    arrow(`M672,268 L672,218`, GREEN);
    T(680, 243, 'repeat until stop', { size: 14, color: GREEN, anchor: 'start' });
    arrow(`M535,292 C575,288 610,262 615,218`, RED, true);

    // remember note
    shapes.push(`<rect x="20" y="246" width="310" height="122" rx="6" fill="#fff4b8" stroke="#c9a227" stroke-width="1.6" transform="rotate(-1.5 175 307)"/>`);
    T(36, 266, 'Remember', { size: 16, anchor: 'start', weight: 700 });
    shapes.push(`<rect x="272" y="236" width="52" height="22" rx="11" fill="#8a6d00" stroke="#8a6d00" stroke-width="1"/>`);
    T(298, 247, '§4.5', { size: 13, color: '#ffffff', weight: 700 });
    ['stateless: the app resends the history', 'window = input + output tokens', 'knowledge frozen at the cutoff', 'one token per step (autoregressive)']
      .forEach((s, i) => T(36, 290 + i * 21, s, { size: 14, anchor: 'start' }));

    // ── where the weights come from ──
    shapes.push(`<rect x="20" y="410" width="942" height="140" rx="14" fill="none" stroke="${GREY}" stroke-width="1.6" stroke-dasharray="8 7"/>`);
    T(36, 430, 'Where the weights come from — training', { size: 16, anchor: 'start', weight: 700, color: GREY });
    const stages = [
      ['Pre-training', ['predict the next token', 'on trillions of tokens'], '§5.2', BLUE],
      ['SFT', ['example Q&A', '→ it answers'], '§5.4', PURPLE],
      ['Preference tuning', ['RLHF / DPO →', 'helpful and safe'], '§5.5', ORANGE],
      ['RL for reasoning', ['checkable answers →', 'thinks step by step'], '§5.6', GREEN],
    ];
    stages.forEach(([t, lines, tag, c], i) => {
      const x = 40 + i * 232;
      card(x, 452, 205, 84, c, t, lines, tag);
      if (i < 3) arrow(`M${x + 205},494 L${x + 230},494`);
    });
    arrow(`M555,410 L555,185 L570,185`, GREY);
    T(546, 395, 'learned weights', { size: 14, color: GREY, anchor: 'end' });

    // ── footer ──
    T(24, 578, 'Prefill = read the whole prompt at once (fast, parallel)  ·  Decode = write one token at a time (§4.3)', { size: 15, anchor: 'start', color: INK });
    T(24, 610, 'Deeper:  §6 modern upgrades  ·  §7 training at scale  ·  §8 post-training maths  ·  §9 cheat sheet', { size: 15, anchor: 'start', color: GREY });

    // emit: rough filter on shapes, crisp text on top
    k.raw(`<defs><filter id="m17-rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>` +
      [['ink', INK], ['blue', BLUE], ['purple', PURPLE], ['green', GREEN], ['red', RED], ['orange', ORANGE], ['grey', GREY]].map(([n, c]) =>
        `<marker id="m17-${n}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 L3,5 z" fill="${c}"/></marker>`).join('') + `</defs>`);
    k.raw(`<g filter="url(#m17-rough)">${shapes.join('')}</g>`);
    k.raw(`<g font-family="${FONT}">${texts.join('')}</g>`);
  },
};
