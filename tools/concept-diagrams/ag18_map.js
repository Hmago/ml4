// Ch 18 front — chapter map: the IT-help agent's big picture, with the section of Ch 18
// that teaches each box. Top band: what the model sees and keeps (skills, context, memory,
// state). Middle: trigger → the loop run by the harness (model proposes, your code acts)
// → output. Bottom band: what the agent acts through (tools, MCP, computer use, A2A,
// sub-agents). Footer: where production (Ch 18b) and the build (Ch 19b) live.
module.exports = {
  name: 'ag18_map',
  title: 'The IT-help agent on one page, and the section that teaches each piece',
  desc: 'Chapter 18 map; a badge on each box names the section that teaches it. Middle row: a trigger (section 1.1), which can be a chat message, an event, a schedule or a command, sends the goal into the loop, which the harness runs (section 1.4). Inside the loop the model proposes the next step, an answer or a tool call (section 1.2, ReAct); your code checks the call, runs it and adds the result to the history (section 2.1), and the model decides again. Also inside the loop: patterns, such as ReAct, plan-and-execute and workflows (section 5), and long tasks, where 95% per step over 10 steps gives about 60% (section 1.3). The loop ends in an output (section 1.1): an answer with citations, an action, or a handoff. Top band, around the loop, what the model sees and keeps: skills, playbooks loaded only when needed (section 8.1); context, what each call sees, kept lean (section 9), which fills each model call; memory, facts kept across chats (section 8.2); and state, saved by thread id so a run can resume (section 8.3), which the harness saves after each step. Bottom band, what the agent acts through: tools, the four IT-help tools (section 2.2); MCP servers, plug-in tools over one standard protocol (section 3); computer use, seeing the screen and clicking when there is no API (section 7); other agents over A2A (section 4); and sub-agents with a fresh context (section 6). Footer: running it safely in production is Ch 18b; building it step by step is Ch 19b.',
  width: 980,
  height: 670,
  draw(k) {
    const T = k.TONES;
    k.title('The IT-help agent on one page',
      'Each badge names the section of this chapter that teaches the box.', { size: 22, subSize: 15 });

    const badgeAt = (right, y, s, tone) => {
      const size = 13, h = 22, w = k.textWidth(s, size, 700) + 14;
      k.box(right - w, y - h / 2, w, h, { tone, fill: '#ffffff', label: s, size, r: 11, weight: 700 });
    };
    const badge = (b, s, tone) => badgeAt(b.x + b.w - 8, b.y, s, tone);
    const node = (x, y, w, h, tone, label, sub, tag, o = {}) => {
      const b = k.box(x, y, w, h, { tone, label, sub, size: o.size || 16, subSize: o.subSize || 14, fill: o.fill, sw: o.sw });
      if (tag) badge(b, tag, tone);
      return b;
    };

    // ── Around the loop: what the model sees and keeps ──
    k.group(24, 100, 932, 100, { label: 'AROUND THE LOOP · what the model sees and keeps', tone: 'teal' });
    const ty = 122, th = 62, tw = 210, tx = [40, 270, 500, 730];
    node(tx[0], ty, tw, th, 'violet', 'Skills', 'playbooks loaded\nonly when needed', '§8.1');
    const ctx = node(tx[1], ty, tw, th, 'blue', 'Context', 'what each call sees,\nkept lean', '§9');
    node(tx[2], ty, tw, th, 'teal', 'Memory', 'facts kept\nacross chats', '§8.2');
    const state = node(tx[3], ty, tw, th, 'teal', 'State', 'saved by thread id,\nso a run can resume', '§8.3');

    // ── The loop, run by the harness ──
    const hg = k.group(214, 232, 552, 206, { tone: 'orange' });
    // Label sits mid-border so the context and state arrows can cross the border clear of it.
    const hl = 'HARNESS · runs the loop', hlw = k.textWidth(hl, 14, 700) + 14;
    k.rect(446, hg.y - 11, hlw, 22, { fill: '#ffffff', r: 6 });
    k.text(453, hg.y, hl, { size: 14, weight: 700, color: T.orange.text });
    badgeAt(446 + hlw + 48, hg.y, '§1.4', 'orange');
    const mh = 80, my = 262;
    const model = node(236, my, 200, mh, 'orange', 'Model proposes', 'the next step: an\nanswer or a tool call', '§1.2', { fill: '#ffffff', sw: 2.6 });
    const acts = node(544, my, 200, mh, 'orange', 'Your code acts', 'checks the call, runs\nit, adds the result', '§2.1');
    const ly = 368, lh = 56;
    node(236, ly, 190, lh, 'yellow', 'Patterns', 'ReAct, plan first, workflows', '§5', { subSize: 13 });
    node(446, ly, 190, lh, 'red', 'Long tasks', '95% a step, 10 steps ≈ 60%', '§1.3', { subSize: 13 });

    k.arrow(model.right + 2, my + 26, acts.x - 2, my + 26, { color: T.orange.stroke, label: 'tool call', labelSize: 13 });
    k.arrow(acts.x - 2, my + 56, model.right + 2, my + 56, { color: T.teal.stroke, label: 'result', labelSize: 13 });

    // ── Trigger and output ──
    const trig = node(24, 266, 166, 136, 'blue', 'Trigger', 'a chat message,\nan event, a\nschedule or a\ncommand', '§1.1');
    const out = node(790, 266, 166, 136, 'green', 'Output', 'an answer with\ncitations, an\naction, or a\nhandoff', '§1.1');
    k.arrow(trig.right + 2, my + 40, model.x - 2, my + 40, { color: T.blue.stroke, width: 2.4 });
    k.arrow(acts.right + 2, my + 40, out.x - 2, my + 40, { color: T.green.stroke, width: 2.4 });

    // Context fills each call; the harness saves state after each step.
    k.arrow(310, ctx.bottom + 2, 310, model.y - 2, { color: T.blue.stroke, label: 'fills each call', labelSize: 13, labelDx: 2, labelDy: -6 });
    k.arrow(acts.right - 4, acts.y - 2, state.x + 60, state.bottom + 2, { color: T.teal.stroke, label: 'saves each step', labelSize: 13, labelDx: 6, labelDy: -10 });

    // ── What the agent acts through ──
    k.group(24, 478, 932, 132, { label: 'WHAT THE AGENT ACTS THROUGH', tone: 'green' });
    const by = 500, bh = 92, bw = 164, bx = [40, 220, 400, 580, 760];
    node(bx[0], by, bw, bh, 'green', 'Tools', '4 IT-help tools:\nsearch, status,\nticket, reset', '§2.2');
    node(bx[1], by, bw, bh, 'violet', 'MCP servers', 'plug-in tools\nover one\nstandard protocol', '§3');
    node(bx[2], by, bw, bh, 'gray', 'Computer use', 'sees the screen,\nclicks and types\nwhen no API', '§7');
    node(bx[3], by, bw, bh, 'blue', 'Other agents', 'A2A: hand a task\nto another\nteam’s agent', '§4');
    node(bx[4], by, bw, bh, 'yellow', 'Sub-agents', 'helpers with a\nfresh context,\nonly when it pays', '§6');

    k.arrow(668, acts.bottom + 2, 668, 476, { color: T.orange.stroke, label: 'call', labelSize: 13 });
    k.arrow(716, 476, 716, acts.bottom + 2, { color: T.teal.stroke, label: 'result', labelSize: 13 });

    // ── Footer ──
    k.text(470, 640, 'Run it safely in production → Ch 18b', { size: 16, weight: 650, anchor: 'end', color: k.INK });
    k.text(490, 640, '·', { size: 16, weight: 650, anchor: 'middle', color: k.MUTED });
    k.text(510, 640, 'Build it step by step → Ch 19b', { size: 16, weight: 650, color: k.INK });
  },
};
