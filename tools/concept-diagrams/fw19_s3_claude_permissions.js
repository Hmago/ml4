// Ch 19 §3.2 — Claude Agent SDK: the order in which a tool call is checked. Hooks, then deny and ask
// rules, then the permission mode and allow rules, then the can_use_tool callback for anything still
// undecided. Right column: what each check finds for the IT-help password reset.
module.exports = {
  name: 'fw19_s3_claude_permissions',
  title: 'Claude Agent SDK: four checks on every tool call',
  desc: "A call to start_password_reset passes four checks in order, and each can allow or deny. 1, hooks: PreToolUse checks the account is the caller's own. 2, deny and ask rules: a deny beats everything; none names the reset. 3, the mode and allow rules: allowed_tools lists only the status check. 4, can_use_tool: ask_help_desk asks hd-ravi. Note: allowed_tools approves but doesn't remove tools; an empty tools list removes built-ins such as Bash.",
  width: 860,
  height: 584,
  draw(k) {
    k.title('Claude Agent SDK: four checks on every tool call',
      'Each check can allow or deny. Anything still undecided moves down.', { size: 22 });

    const LX = 24, LW = 380, RX = 440, RW = 396, H = 60, GAP = 26;
    const req = k.box(LX, 92, LW, 44, { tone: 'blue', label: 'Claude asks to run start_password_reset', size: 16 });
    k.text(RX, 114, 'For Asha\u2019s reset:', { size: 16, weight: 700, color: k.MUTED });

    const checks = [
      { n: '①', label: 'Hooks', sub: 'PreToolUse runs your code', tone: 'yellow', found: 'a hook checks the account is\nthe caller\u2019s own' },
      { n: '②', label: 'Deny and ask rules', sub: 'a deny rule beats everything', tone: 'red', found: 'no rule names the reset' },
      { n: '③', label: 'Permission mode + allow rules', sub: 'allowed_tools pre-approves', tone: 'orange', found: 'default mode; allowed_tools lists\nonly the status check' },
      { n: '④', label: 'can_use_tool callback', sub: 'your code decides what is left', tone: 'green', found: 'ask_help_desk asks hd-ravi,\nthen returns allow or deny' },
    ];
    let y = req.bottom + GAP, prev = req;
    checks.forEach(c => {
      const b = k.box(LX, y, LW, H, { tone: c.tone, label: `${c.n} ${c.label}`, sub: c.sub, size: 17, subSize: 15, subColor: k.INK });
      k.arrow(LX + LW / 2, prev.bottom + 2, LX + LW / 2, b.y - 2, { width: 2 });
      k.rect(RX, y, RW, H, { fill: '#ffffff', stroke: '#d1d5db', sw: 1.5, r: 10 });
      k.text(RX + 14, y + H / 2, c.found, { size: 15, color: k.INK });
      k.line(LX + LW + 4, y + H / 2, RX - 4, y + H / 2, { color: '#d1d5db', width: 1.5, dashed: true });
      prev = b;
      y += H + GAP;
    });

    const allow = k.box(LX, y, 182, 44, { tone: 'green', label: 'allow → tool runs', size: 16 });
    const deny = k.box(LX + 198, y, 182, 44, { tone: 'red', label: 'deny → model told no', size: 16 });
    k.arrow(LX + LW / 2 - 40, prev.bottom + 2, allow.cx, allow.y - 2, { width: 2, color: k.TONES.green.stroke });
    k.arrow(LX + LW / 2 + 40, prev.bottom + 2, deny.cx, deny.y - 2, { width: 2, color: k.TONES.red.stroke });

    k.note(RX, y - 8, RW, 60, 'allowed_tools approves; it doesn\u2019t remove.\ntools=[] removes the built-ins, such as Bash.', { tone: 'yellow', size: 15 });
  },
};
