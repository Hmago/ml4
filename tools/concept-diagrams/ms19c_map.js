// Ch 19c chapter map (flat kit style): one request from a user through the Copilot harness to data,
// actions and workflows, with governance around it. Core path §1–§7, deeper §8–§10.
module.exports = {
  name: 'ms19c_map',
  title: 'Agents in Microsoft 365: the chapter on one map',
  desc: "The chapter on one map. A user on a surface (§1.1) asks the Copilot harness, which loops plan, retrieve or act, evaluate, answer (§2). Beside it, who runs the loop (§3). Below: Work IQ, data as the user (§1.2); actions (§5); workflows (§6); governance and cost (§7). Deeper: custom engines (§8), orchestration (§9), design problems (§10).",
  width: 860,
  height: 640,
  draw(k) {
    const T = k.TONES;
    k.title('Agents in Microsoft 365: the chapter on one map',
      'One request, from the user down. Each tag is the section that teaches it.', { size: 22, subSize: 15 });

    const tag = (x, y, s, tone) => {
      const w = k.textWidth(s, 15, 700) + 16;
      k.rect(x - w, y - 12, w, 24, { fill: T[tone].stroke, r: 12 });
      k.text(x - w / 2, y, s, { size: 15, weight: 700, anchor: 'middle', color: '#ffffff' });
    };

    // user
    const user = k.box(24, 112, 200, 92, { tone: 'gray', label: 'User', sub: 'Copilot Chat · Teams\nOutlook · Word · PPT', size: 18, subSize: 15 });
    tag(user.right + 6, user.y, '§1.1', 'gray');

    // harness group
    k.group(262, 100, 574, 156, { tone: 'blue', label: 'Copilot harness · the managed loop · §2.1', labelSize: 15 });
    const steps = ['plan', 'retrieve or act', 'evaluate', 'answer'];
    let x = 282;
    const chips = steps.map((s, i) => {
      const g = k.chip(x, 124, s, { tone: 'blue', size: 15, h: 34, padX: 12 });
      x = g.right + 30;
      return g;
    });
    chips.slice(0, -1).forEach((g, i) => k.arrow(g.right + 3, 141, chips[i + 1].x - 3, 141, { width: 2 }));
    k.text(282, 190, 'you configure: instructions · knowledge · actions  §2.2', { size: 15 });
    k.text(282, 222, 'you test: a golden set after every change  §2.3', { size: 15 });
    k.arrow(user.right + 2, 158, 260, 158, { width: 2.4 });

    // who runs the loop
    const kinds = k.box(24, 236, 200, 188, { tone: 'yellow', label: 'Who runs the loop?', sub: 'declarative §4\nCopilot Studio §3.2\nFoundry · custom\nengine §3.1', size: 17, subSize: 15, subColor: k.INK });
    tag(kinds.right + 6, kinds.y, '§3', 'yellow');

    // data, actions, workflows
    const wiq = k.box(262, 300, 176, 124, { tone: 'teal', label: 'Work IQ', sub: 'data as the\nsigned-in user', size: 18, subSize: 15 });
    tag(wiq.right + 6, wiq.y, '§1.2', 'teal');
    const act = k.box(461, 300, 176, 124, { tone: 'orange', label: 'Actions', sub: 'API or MCP plugin\nconsent · token\nyour server checks', size: 18, subSize: 15 });
    tag(act.right + 6, act.y, '§5', 'orange');
    const wf = k.box(660, 300, 176, 124, { tone: 'green', label: 'Workflows', sub: 'fixed steps\napprovals\nlong waits', size: 18, subSize: 15 });
    tag(wf.right + 6, wf.y, '§6', 'green');
    [wiq, act, wf].forEach(b => k.arrow(b.cx, 258, b.cx, b.y - 2, { width: 2.2 }));

    // governance
    k.box(24, 448, 812, 46, { tone: 'violet', label: 'Governance §7: an identity per agent · Agent 365 · Copilot Credits', size: 16, weight: 650 });

    // deeper band
    k.group(24, 520, 812, 100, { tone: 'gray', label: 'Deeper', labelSize: 15 });
    k.text(44, 546, '§8 Custom engines, Foundry and the Work IQ API', { size: 15 });
    k.text(44, 572, '§9 Who orchestrates what: entry, turn, agents, process', { size: 15 });
    k.text(44, 598, '§10 Design problems: the IT-help assistant · a PowerPoint agent · a PR review-and-merge agent', { size: 15 });
  },
};
