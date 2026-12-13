// Ch 19 §1.2 — do you need a framework? Four rungs, each climbed only when evals or a hard need
// demand it, with the IT-help assistant's versions placed on the rungs (v1 raw SDK + RAG,
// v2 create_agent with guards, v3 a reset that waits for a person via a checkpointer; no harness).
module.exports = {
  name: 'fw19_s1_ladder',
  title: 'Do you need a framework? Climb one rung at a time',
  desc: "Four rungs of a staircase. 1, a raw SDK call, where you start: IT-help v1, RAG with citations. 2, a framework, for tools in a loop: v2 adds the ticket and reset tools. 3, a runtime, LangGraph with a checkpointer, for fixed steps, fan-out or long waits: in v3 a reset waits for hd-ravi. 4, a harness, dashed, for open-ended work: not needed. An arrow says each rung adds capability and code to own. A note: build the golden set first.",
  width: 860,
  height: 520,
  draw(k) {
    k.title('Do you need a framework? Climb one rung at a time',
      'Each rung adds capability, and code you must own.', { size: 22 });

    const steps = [
      { n: '1', label: 'Raw SDK call', cue: 'start here:', what: 'one or two calls,\nno loop', it: 'IT-help v1', itSub: 'RAG + citations', tone: 'gray' },
      { n: '2', label: 'Framework', sub: 'create_agent or\na vendor SDK', what: 'tools in a loop', it: 'IT-help v2', itSub: 'ticket + reset tools', tone: 'orange' },
      { n: '3', label: 'Runtime', sub: 'LangGraph +\na checkpointer', what: 'fixed steps, fan-out,\nlong waits', it: 'IT-help v3', itSub: 'waits for hd-ravi', tone: 'teal' },
      { n: '4', label: 'Harness', sub: 'Deep Agents,\nClaude Agent SDK', what: 'long, open-ended\nresearch or coding', it: 'IT-help: not needed', itSub: 'the task is narrow', tone: 'violet', dashed: true },
    ];
    const BASE = 500, W = 194, GAP = 8, X0 = 32;
    steps.forEach((s, i) => {
      const h = 220 + i * 44, x = X0 + i * (W + GAP), y = BASE - h;
      const t = k.TONES[s.tone];
      k.rect(x, y, W, h, { fill: s.dashed ? '#ffffff' : t.fill, stroke: t.stroke, sw: 2, r: 10, dashed: s.dashed });
      k.text(x + W / 2, y + 24, s.n + ' · ' + s.label, { size: 18, weight: 750, anchor: 'middle', color: t.text });
      let yy = y + 46;
      if (s.sub) { k.text(x + W / 2, yy, s.sub, { size: 15, anchor: 'middle', baseline: 'top', color: k.INK }); yy += 46; }
      k.text(x + W / 2, yy, s.cue || 'climb when:', { size: 15, anchor: 'middle', baseline: 'top', color: k.MUTED, italic: true });
      k.text(x + W / 2, yy + 22, s.what, { size: 15, weight: 650, anchor: 'middle', baseline: 'top', color: t.text });
      k.box(x + 10, BASE - 70, W - 20, 58, { tone: 'white', stroke: t.stroke, dashed: s.dashed,
        label: s.it, sub: s.itSub, size: 15, subSize: 15, color: t.text, subColor: k.INK });
    });

    k.note(32, 92, 380, 58, 'Build the golden set first. Climb a rung\nonly when evals show the lower one fails.', { tone: 'yellow', size: 15 });
    k.arrow(40, 250, 800, 100, { color: '#4b5563', width: 2.4, label: 'more capability · more code to own', labelSize: 15, labelDy: -14, labelDx: 60 });
  },
};
