// Ch 18 §1.2 — the ReAct loop, then and now. Top: Thought → Action → Observation,
// repeat. Below, the same step of the IT-help agent written two ways: 2022 prompted
// ReAct (text your code parses) vs today's native tool call (structured, with an id).
module.exports = {
  name: 'ag18_s1_react_native',
  title: 'ReAct: think, act, observe, then and now',
  desc: 'Top strip: the ReAct loop, Thought (plan the next step), Action (call a tool), Observation (read the real result), with an arrow back to Thought: repeat until done. Below, one step of the IT-help agent for "VPN error 809 after the update" in two panels. Left, 2022, prompted ReAct: the model writes plain text, "Thought: I need the fix for error 809. Action: search[VPN error 809]"; your code must find "Action:" with a regular expression, which breaks when the format drifts; the result is pasted back as text, "Observation: KB-0809: switch GlobalConnect to SSTP". Right, today, native tool calling: the reasoning is hidden or summarised; the model returns a structured function_call with id c1, name search_articles and arguments query "VPN error 809"; it can return several calls at once, and strict mode guarantees the arguments match the schema; your code returns the result with the same id c1. Footer: the loop is the same; only the format of the action changed.',
  width: 860,
  height: 590,
  draw(k) {
    k.title('ReAct: think, act, observe, then and now',
      'One step of the IT-help agent: “VPN error 809 after the update — how do I fix it?”', { size: 22, subSize: 15 });

    // The loop strip
    const t = k.box(110, 96, 190, 62, { tone: 'violet', label: 'Thought', sub: 'plan the next step', size: 18, subSize: 14 });
    const a = k.box(340, 96, 190, 62, { tone: 'orange', label: 'Action', sub: 'call a tool', size: 18, subSize: 14 });
    const o = k.box(570, 96, 190, 62, { tone: 'teal', label: 'Observation', sub: 'read the real result', size: 18, subSize: 14 });
    k.arrow(t.right + 2, t.cy, a.x - 2, a.cy, { color: '#4b5563' });
    k.arrow(a.right + 2, a.cy, o.x - 2, o.cy, { color: '#4b5563' });
    k.arrow(o.cx, o.bottom + 2, t.cx, t.bottom + 2, { color: '#4b5563', bend: 30, label: 'repeat until done', labelSize: 14 });

    // Two panels
    const P = { y: 222, h: 290 };
    const panel = (x, w, tone, head) => {
      const tn = k.TONES[tone];
      k.rect(x, P.y, w, P.h, { fill: '#ffffff', stroke: tn.stroke, sw: 2, r: 12 });
      k.rect(x, P.y, w, 40, { fill: tn.fill, stroke: tn.stroke, sw: 2, r: 12 });
      k.text(x + 16, P.y + 20, head, { size: 17, weight: 750, color: tn.text });
    };
    const lines = (x, y, list) => list.forEach((ln, i) => {
      const pad = ln.s.length - ln.s.trimStart().length;
      k.text(x + pad * 8.5, y + i * 23, ln.s.trimStart(), { size: 15, mono: ln.mono, color: ln.color || k.INK, weight: ln.bold ? 700 : 400 });
    });

    // Left: prompted ReAct
    panel(30, 390, 'red', '2022 · prompted ReAct (text)');
    lines(46, P.y + 66, [
      { s: 'Thought: I need the fix for', mono: true },
      { s: '  error 809.', mono: true },
      { s: 'Action: search[VPN error 809]', mono: true, bold: true },
    ]);
    k.note(46, P.y + 140, 358, 58, 'Your code hunts for “Action:” with a\nregex: breaks when the format drifts.', { tone: 'red', size: 15 });
    lines(46, P.y + 230, [
      { s: 'Observation: KB-0809: switch', mono: true },
      { s: '  GlobalConnect to SSTP…', mono: true },
    ]);

    // Right: native tool call
    panel(440, 390, 'green', 'Today · native tool call');
    lines(456, P.y + 66, [
      { s: '(reasoning: hidden or summarised)', color: k.MUTED },
      { s: 'function_call', mono: true, bold: true },
      { s: '  id: c1', mono: true },
      { s: '  name: search_articles', mono: true },
      { s: '  arguments: {"query":', mono: true },
      { s: '              "VPN error 809"}', mono: true },
    ]);
    k.text(456, P.y + 206, 'result → id: c1, KB-0809: SSTP…', { size: 15, mono: true, color: k.TONES.teal.text, weight: 700 });
    k.note(456, P.y + 226, 358, 54, 'Structured, with an id; can come several\nat once; strict mode fixes the shape.', { tone: 'green', size: 14 });

    k.text(430, 548, 'Same loop. Only the format of the action changed: use the tool-calling API, not a parser.',
      { size: 16, weight: 650, anchor: 'middle' });
  },
};
