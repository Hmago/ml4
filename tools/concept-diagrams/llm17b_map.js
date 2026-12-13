// Ch 17b chapter map — one IT-help question's path through the app, with the section
// that builds each piece. Flat kit style. Core path §1–9; deeper §10–11.
module.exports = {
  name: 'llm17b_map',
  title: 'The IT-help assistant, piece by piece',
  desc: "The chapter as one question's path through the IT-help assistant. The question \"VPN error 809 after the update\" goes to building the prompt (sections 2 and 3), the model API call (section 1) and the output checks (section 4), and comes out as an answer with citations. Retrieval with embeddings and RAG feeds the prompt (sections 5 and 6); tools run in your code (section 7). Evals (section 8) and guardrails (section 9) wrap every step. Deeper: fine-tuning (section 10) and measuring models (section 11).",
  width: 860,
  height: 560,
  draw(k) {
    k.title('The IT-help assistant, piece by piece',
      'One question’s path through the app. The tag on each box is the section that builds it.', { size: 22 });

    const T = k.TONES;
    const card = (x, y, w, h, tone, label, sub, tag) => {
      const g = k.box(x, y, w, h, { tone, label, sub, size: 16, subSize: 15 });
      if (tag) {
        const tw = k.textWidth(tag, 15, 700) + 18;
        k.rect(x + w - tw - 8, y - 13, tw, 26, { fill: T[tone].stroke, stroke: T[tone].stroke, r: 13 });
        k.text(x + w - 8 - tw / 2, y, tag, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
      }
      return g;
    };

    // Row A — the request path
    const YA = 118, HA = 96, W = 144, G = 23;
    const xs = [24, 24 + (W + G), 24 + 2 * (W + G), 24 + 3 * (W + G), 24 + 4 * (W + G)];
    card(xs[0], YA, W, HA, 'gray', 'Question', '“VPN error 809\nafter the update”');
    card(xs[1], YA, W, HA, 'violet', 'Build the prompt', 'rules, memory,\narticles', '§2–3');
    card(xs[2], YA, W, HA, 'orange', 'Model API call', 'cost, model choice,\nretries', '§1');
    card(xs[3], YA, W, HA, 'yellow', 'Check the output', 'schema, citations,\n“I don’t know”', '§4');
    card(xs[4], YA, W, HA, 'green', 'Answer', 'fix steps with\ncitations');
    for (let i = 0; i < 4; i++) k.arrow(xs[i] + W + 2, YA + HA / 2, xs[i + 1] - 2, YA + HA / 2, { width: 2.4 });

    // Row B — retrieval and tools
    const YB = 268, HB = 84;
    card(xs[1] - 30, YB, W + 60, HB, 'teal', 'Retrieve articles', 'embeddings, vector\nsearch, RAG', '§5–6');
    k.arrow(xs[1] + W / 2, YB - 2, xs[1] + W / 2, YA + HA + 2, { width: 2.2, color: T.teal.stroke });
    card(xs[2] + 30, YB, W + 60, HB, 'blue', 'Tools', 'check ticket,\nreset password', '§7');
    const tx = xs[2] + W / 2;
    k.arrow(tx + 30, YA + HA + 2, tx + 30, YB - 2, { width: 2.2, color: T.blue.stroke, label: 'call', labelSize: 15 });
    k.arrow(tx + 90, YB - 2, tx + 90, YA + HA + 2, { width: 2.2, color: T.blue.stroke, label: 'result', labelSize: 15 });

    // Row C — around everything
    const YC = 390, HC = 70;
    card(24, YC, 392, HC, 'orange', 'Evals score every change', 'golden set · LLM judge · A/B tests', '§8');
    card(444, YC, 392, HC, 'red', 'Guardrails at every step', 'injection checks · permissions · approvals', '§9');

    // Deeper band
    k.group(24, 488, 812, 56, { tone: 'gray', label: 'Deeper', labelSize: 15 });
    k.text(44, 518, '§10 Fine-tuning: change how the model behaves  ·  §11 Measuring models: benchmarks, perplexity, Arena', { size: 15, color: k.INK });
  },
};
