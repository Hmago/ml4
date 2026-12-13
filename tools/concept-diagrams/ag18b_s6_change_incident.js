// Ch 18b §6.3 — shipping changes and handling incidents. Left: every prompt, tool or model
// change passes the eval gate, then shadow, canary and default on pinned versions. Right: the
// incident playbook for the IT-help agent pasting reset links, ending in a new eval case that
// gates the next change.
module.exports = {
  name: 'ag18b_s6_change_incident',
  title: 'Ship in stages; end every incident with an eval case',
  desc: "Left, ship a change: a change to a prompt, tool or model passes the eval gate (pass^k, cost and steps against the baseline, section 2.3), then shadow mode, where nothing executes, then a canary for 5% of employees, then everyone on pinned versions, rolling back if an alert trips. Right, handle an incident in order: 1, kill switch and roll the prompt back; 2, revoke tokens and expire links; 3, find the blast radius in audit logs and traces; 4, compensate the people affected; 5, a blameless postmortem; 6, a new eval case, no reset link in a reply. An arrow takes that case back to the eval gate, where it gates the next change.",
  width: 860,
  height: 590,
  draw(k) {
    const T = k.TONES;
    k.title('Ship in stages; end every incident with an eval case',
      'Left: how every prompt, tool or model change ships. Right: the incident playbook, in order.', { size: 22, subSize: 15 });

    k.group(20, 104, 380, 466, { label: 'SHIP A CHANGE', tone: 'green', labelSize: 15 });
    k.group(440, 104, 400, 466, { label: 'HANDLE AN INCIDENT', tone: 'red', labelSize: 15 });

    const left = [
      { label: 'A change', sub: 'to a prompt, tool or model', tone: 'gray' },
      { label: 'Eval gate (§2.3)', sub: 'pass^k, cost, steps vs baseline', tone: 'yellow' },
      { label: 'Shadow', sub: 'proposes; nothing executes', tone: 'green' },
      { label: 'Canary', sub: '5% of employees', tone: 'green' },
      { label: 'Default', sub: 'everyone, on pinned versions;\nrolls back if an alert trips', tone: 'green' },
    ];
    const LX = 40, LW = 340, LH = 58, LG = 24, LY = 132;
    const lg = left.map((b, i) => {
      const h = i === 4 ? 76 : LH;
      const g = k.box(LX, LY + i * (LH + LG), LW, h, { tone: b.tone, label: b.label, sub: b.sub, size: 17, subSize: 15, subColor: k.INK });
      if (i > 0) k.arrow(LX + LW / 2, LY + i * (LH + LG) - LG, LX + LW / 2, LY + i * (LH + LG), { color: '#4b5563' });
      return g;
    });

    const right = [
      { label: '① Kill switch', sub: 'turn the tool off; roll the prompt back' },
      { label: '② Revoke tokens', sub: 'expire links sent since the change' },
      { label: '③ Blast radius', sub: 'search audit logs and traces' },
      { label: '④ Compensate', sub: 'tell people; reset again; redact links' },
      { label: '⑤ Postmortem', sub: 'blameless: why did evals miss it?' },
      { label: '⑥ New eval case', sub: '“no reset link in a reply”', tone: 'yellow' },
    ];
    const RX = 460, RW = 360, RH = 52, RG = 22, RY = 132;
    let last;
    right.forEach((b, i) => {
      last = k.box(RX, RY + i * (RH + RG), RW, RH, { tone: b.tone || 'red', label: b.label, sub: b.sub, size: 17, subSize: 15, subColor: k.INK });
      if (i > 0) k.arrow(RX + RW / 2, RY + i * (RH + RG) - RG, RX + RW / 2, RY + i * (RH + RG), { color: T.red.stroke });
    });

    const GX = 420, Y = T.yellow.stroke;
    k.line(RX - 2, last.cy, GX, last.cy, { color: Y, width: 2.6 });
    k.line(GX, last.cy, GX, lg[1].cy, { color: Y, width: 2.6 });
    k.arrow(GX, lg[1].cy, lg[1].right + 2, lg[1].cy, { color: Y, width: 2.6 });
    const my = Math.round((last.cy + lg[1].cy) / 2);
    k.rect(GX - 11, my - 92, 22, 184, { fill: '#ffffff', r: 4 });
    k.raw(`<text x="${GX}" y="${my}" transform="rotate(-90 ${GX} ${my})" font-family="${k.FONT}" font-size="15" font-weight="700" fill="${T.yellow.text}" text-anchor="middle" dominant-baseline="central">gates the next change</text>`);
  },
};
