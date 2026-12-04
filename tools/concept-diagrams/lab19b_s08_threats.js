// Ch 19b §8.1 — threat model of the IT-help agent. Left: three ways text gets in (the employee's
// message, retrieved help-desk articles, tool output such as ticket text); the last two are written
// by people other than the asker, so they are untrusted. Centre: the agent, where the model only
// proposes. Right: what an attacker wants (other people's tickets, a password reset, the system
// prompt and keys) and the way out (the reply, with links and images). Each box names its guard.
module.exports = {
  name: 'lab19b_s08_threats',
  title: 'Threat model of the IT-help agent',
  desc: 'Threat model of the IT-help agent, with numbered steps that follow one planted line. On the left, three ways text gets in: the employee message, typed by anyone signed in, checked by the input guards; help-desk articles, edited by many IT staff, scanned by guardRetriever; and tool output such as ticket text that any employee can write, capped, wrapped as data and scanned by the tool guard. The last two are untrusted. All three flow into the agent in the centre, where the model only proposes and code decides, within budgets of 6 calls, USD 0.01 and 60 seconds. On the right, what an attacker could reach: other people\'s tickets, protected by the ownership check inside check_ticket_status; a password reset, protected because the user comes from the session and a person approves; the system prompt and keys, protected by a canary and by keeping no secrets in the context; and the reply to the employee, the way out, where links and images could carry data out, checked by the output guards. The steps: 1, a line is planted in a help-desk article; 2, it is retrieved on its way to the agent; 3, guardRetriever scans it and drops it; 4, a paraphrase that slips past can reach only the asker\'s own tickets; 5, the output guards remove any outside link from the reply; 6, every block goes to the safety log and becomes a golden case and a red-team probe. The note also says the agent has all three legs of the lethal trifecta, private data, untrusted content and a way out, so each leg gets a control in code.',
  width: 860,
  height: 604,
  draw(k) {
    k.title('Threat model: where text gets in, and what it could reach',
      'Red dashed boxes hold text the asker didn\'t write. Steps 1–6 follow one planted line.', { size: 22 });

    k.text(139, 112, 'Ways in', { size: 16, weight: 700, color: k.MUTED, anchor: 'middle' });
    k.text(722, 112, 'What it could reach', { size: 16, weight: 700, color: k.MUTED, anchor: 'middle' });

    const LX = 24, LW = 230, LH = 104;
    const ins = [
      { y: 134, tone: 'blue', label: 'Employee message', sub: 'anyone signed in can type it\n▸ input guards', dashed: false },
      { y: 254, tone: 'red', label: 'Help-desk articles', sub: 'many IT staff edit them\n▸ guardRetriever scans them', dashed: true },
      { y: 374, tone: 'red', label: 'Tool output', sub: 'ticket text any employee writes\n▸ tool guard: cap, wrap, scan', dashed: true },
    ].map(b => k.box(LX, b.y, LW, LH, { tone: b.tone, label: b.label, sub: b.sub, dashed: b.dashed, size: 17, subSize: 14, subColor: k.INK }));

    const agent = k.box(318, 214, 216, 184, { tone: 'orange', label: 'Agent', sub: 'the model proposes;\ncode decides\n\nbudgets: 6 calls,\nUSD 0.01, 60 s', size: 19, subSize: 15, subColor: k.INK });

    const RX = 606, RW = 232, RH = 84;
    const outs = [
      { y: 134, tone: 'teal', label: 'Other people\'s tickets', sub: 'check_ticket_status\n▸ ownership check inside' },
      { y: 232, tone: 'teal', label: 'A password reset', sub: 'start_password_reset\n▸ user from session; approval' },
      { y: 330, tone: 'teal', label: 'System prompt and keys', sub: 'no secrets in the context\n▸ canary; no_secrets guard' },
      { y: 428, tone: 'green', label: 'Reply to the employee', sub: 'links and images carry data out\n▸ output guards' },
    ].map(b => k.box(RX, b.y, RW, RH, { tone: b.tone, label: b.label, sub: b.sub, size: 16, subSize: 14, subColor: k.INK }));

    for (const b of ins) {
      k.arrow(b.right + 2, b.cy, agent.x - 2, Math.min(Math.max(b.cy, agent.y + 30), agent.bottom - 30), { color: b === ins[0] ? k.TONES.blue.stroke : k.TONES.red.stroke, width: 2.2, dashed: b !== ins[0] });
    }
    for (const b of outs) {
      k.arrow(agent.right + 2, Math.min(Math.max(b.cy, agent.y + 24), agent.bottom - 24), b.x - 2, b.cy, { color: b === outs[3] ? k.TONES.green.stroke : k.TONES.teal.stroke, width: 2.2 });
    }

    const badge = (x, y, n) => {
      k.circle(x, y, 13, { fill: '#111827', stroke: '#ffffff', sw: 2 });
      k.text(x, y + 1, String(n), { size: 15, weight: 750, color: '#ffffff', anchor: 'middle' });
    };
    const art = ins[1];
    badge(art.x + 2, art.y + 2, 1);
    badge((art.right + agent.x) / 2, art.cy - 18, 2);
    badge(art.right - 2, art.bottom - 2, 3);
    badge(outs[0].x + 2, outs[0].y + 2, 4);
    badge(outs[3].x + 2, outs[3].y + 2, 5);

    k.rect(24, 528, 812, 56, { fill: k.TONES.yellow.fill, stroke: k.TONES.yellow.stroke, sw: 1.5, r: 10 });
    badge(48, 556, 6);
    k.text(72, 545, 'Every block goes to the safety log, then becomes a golden case and a red-team probe (§7.1, §8.3).', { size: 15 });
    k.text(72, 567, 'Lethal trifecta: private data + untrusted content + a way out in one session, so each leg gets a control in code.', { size: 15 });
  },
};
