// Ch 18 chapter map (flat kit style): the IT-help agent on one page, with the section that
// teaches each box. Top band: what each call sees and keeps (context, skills, memory,
// state). Middle: trigger → the loop the harness runs (model proposes, your code acts)
// → output. Bottom band: what the agent acts through. Core §1–§7, deeper §8.
module.exports = {
  name: 'ag18_map',
  title: 'AI agents: the chapter on one map',
  desc: "The chapter on one map, built around the IT-help agent; each tag names the section that teaches the box. A trigger (§1.1) starts the loop that the harness runs (§1.4). The model proposes an answer or a tool call (§1.2); your code checks it, runs it and adds the result (§2.1). Inside the loop sit long tasks (§1.3) and patterns (§4). The loop ends in an answer, an action or a handoff. Top band: context (§5), skills (§6.1), memory (§6.2) and state (§6.3). Bottom band: tools (§2.2), MCP servers (§3), sub-agents (§7.1), other teams’ agents over A2A (§7.3) and, deeper, computer use (§8).",
  width: 860,
  height: 650,
  draw(k) {
    const T = k.TONES;
    k.title('AI agents: the chapter on one map',
      'The IT-help agent. Each tag is the section that teaches the box.', { size: 22, subSize: 15 });

    const tag = (right, y, s, tone) => {
      const w = k.textWidth(s, 15, 700) + 16;
      k.rect(right - w, y - 12, w, 24, { fill: T[tone].stroke, r: 12 });
      k.text(right - w / 2, y, s, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
    };
    const node = (x, y, w, h, tone, label, sub, t, o = {}) => {
      const b = k.box(x, y, w, h, { tone, label, sub, size: o.size || 16, subSize: 15, fill: o.fill, dashed: o.dashed, sw: o.sw });
      if (t) tag(x + w - 8, y, t, tone);
      return b;
    };

    // Top band: what each call sees and keeps
    k.group(24, 100, 812, 110, { tone: 'teal', label: 'What each call sees and keeps', labelSize: 15 });
    const TW = 184, tx = [40, 238, 436, 634], ty = 124, th = 70;
    const ctx = node(tx[0], ty, TW, th, 'blue', 'Context', 'what each call sees,\nkept lean', '§5');
    node(tx[1], ty, TW, th, 'violet', 'Skills', 'know-how loaded\non demand', '§6.1');
    node(tx[2], ty, TW, th, 'teal', 'Memory', 'facts kept\nacross chats', '§6.2');
    const st = node(tx[3], ty, TW, th, 'teal', 'State', 'checkpoints saved\nby thread id', '§6.3');

    // Middle: trigger → harness loop → output
    const hg = k.group(176, 244, 508, 194, { tone: 'orange' });
    const hl = 'The harness runs the loop', hlw = k.textWidth(hl, 15, 700) + 14;
    k.rect(316, hg.y - 11, hlw, 22, { fill: '#ffffff', r: 6 });
    k.text(323, hg.y, hl, { size: 15, weight: 700, color: T.orange.text });
    tag(316 + hlw + 58, hg.y, '§1.4', 'orange');

    const model = node(194, 270, 200, 76, 'orange', 'Model proposes', 'an answer or\na tool call', '§1.2', { fill: '#ffffff', sw: 2.6 });
    const acts = node(466, 270, 200, 76, 'orange', 'Your code acts', 'checks, runs and\nadds the result', '§2.1');
    node(194, 366, 200, 56, 'red', 'Long tasks', '95% × 10 steps ≈ 60%', '§1.3');
    node(466, 366, 200, 56, 'yellow', 'Patterns', 'ReAct, plans, workflows', '§4');
    k.arrow(model.right + 2, 294, acts.x - 2, 294, { color: T.orange.stroke, label: 'call', labelSize: 15 });
    k.arrow(acts.x - 2, 324, model.right + 2, 324, { color: T.teal.stroke, label: 'result', labelSize: 15 });

    const trig = node(24, 276, 136, 120, 'blue', 'Trigger', 'a chat message,\nan event or\na schedule', '§1.1');
    const out = node(700, 276, 136, 120, 'green', 'Output', 'an answer,\nan action or\na handoff', '§1.1');
    k.arrow(trig.right + 2, 308, model.x - 2, 308, { color: T.blue.stroke, width: 2.4 });
    k.arrow(acts.right + 2, 308, out.x - 2, 308, { color: T.green.stroke, width: 2.4 });

    k.arrow(209, ctx.bottom + 2, 209, model.y - 2, { color: T.blue.stroke, label: 'fills each call', labelSize: 15, labelDy: -10 });
    k.arrow(650, acts.y - 2, 650, st.bottom + 2, { color: T.teal.stroke, label: 'saves each step', labelSize: 15, labelDy: 10 });

    // Bottom band: what the agent acts through
    k.group(24, 474, 812, 120, { tone: 'green', label: 'What the agent acts through', labelSize: 15 });
    const BW = 146, bx = [40, 198, 356, 514, 672], by = 496, bh = 82;
    node(bx[0], by, BW, bh, 'green', 'Tools', 'search, status,\nreset…', '§2.2');
    node(bx[1], by, BW, bh, 'violet', 'MCP servers', 'plug-in tools,\none protocol', '§3');
    node(bx[2], by, BW, bh, 'yellow', 'Sub-agents', 'helpers with a\nfresh context', '§7.1');
    node(bx[3], by, BW, bh, 'blue', 'Other agents', 'another team’s\nagent, via A2A', '§7.3');
    node(bx[4], by, BW, bh, 'gray', 'Computer use', 'clicks a screen\nwhen no API', '§8', { dashed: true });
    k.arrow(418, hg.y + hg.h + 2, 418, 472, { color: T.orange.stroke });
    k.arrow(442, 472, 442, hg.y + hg.h + 2, { color: T.teal.stroke });

    k.text(430, 624, 'Sections 1–7 are core; §8 (dashed) is deeper.   Run it safely → Ch 18b   ·   Build it → Ch 19b',
      { size: 15, weight: 650, anchor: 'middle', color: k.INK });
  },
};
