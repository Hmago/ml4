// Ch 18b §1.1 — the six failures behind most agent incidents, each with its IT-help example
// and the guard in code that stops it. Red = an attack (someone else's text steers the agent,
// §1.2); orange = an accident (the agent goes wrong on its own, §1.3).
const CARDS = [
  { n: 1, t: 'Prompt injection', tone: 'red', ex: 'a ticket comment orders\na reset for a.khan', guard: 'reset target from the login;\nticket text is only data' },
  { n: 2, t: 'Tool misuse', tone: 'orange', ex: 'the right tool on the wrong\ntarget: the ticket’s account', guard: 'check the target\nagainst the login' },
  { n: 3, t: 'Infinite loop', tone: 'orange', ex: 'checks INC-48213 again\nand again, no error', guard: 'repeat detector,\nstep cap as backstop' },
  { n: 4, t: 'Invented tool call', tone: 'orange', ex: 'calls reset_vpn_profile,\nwhich doesn’t exist', guard: 'check the registry and\nthe schema; send an error' },
  { n: 5, t: 'Runaway cost', tone: 'orange', ex: '40 steps for a\n3-step question', guard: 'token and cost\nbudget per task' },
  { n: 6, t: 'Context overflow', tone: 'orange', ex: 'one ticket history\nis 30,000 tokens', guard: 'cap and trim\neach tool result' },
];

module.exports = {
  name: 'ag18b_s1_failures',
  title: 'Six ways agents fail, and the guard in code for each',
  desc: "Six cards, each with an IT-help example and its guard in code. Prompt injection, the one attack: a ticket orders a reset for a.khan; take the target from the login. Tool misuse: the ticket's account instead of the caller's; check the target. Infinite loop: the same ticket check again and again; a repeat detector and step cap. Invented tool call: reset_vpn_profile does not exist; check the registry. Runaway cost: 40 steps for a 3-step question; a budget. Context overflow: a 30,000-token history; cap each result.",
  width: 860,
  height: 614,
  draw(k) {
    k.title('Six ways agents fail, and the guard for each',
      'IT-help agent. Every guard is code around the model, not a rule in the prompt.', { size: 22, subSize: 15 });

    const W = 256, H = 188, GX = 22, GY = 20, X0 = 24, Y0 = 100;
    CARDS.forEach((c, i) => {
      const x = X0 + (i % 3) * (W + GX), y = Y0 + Math.floor(i / 3) * (H + GY), t = k.TONES[c.tone];
      k.rect(x, y, W, H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.circle(x + 26, y + 26, 14, { fill: t.stroke, stroke: t.stroke });
      k.text(x + 26, y + 26, String(c.n), { size: 16, weight: 800, anchor: 'middle', color: '#ffffff' });
      k.text(x + 48, y + 26, c.t, { size: 18, weight: 750, color: t.text });
      k.text(x + 16, y + 50, c.ex, { size: 15, baseline: 'top', color: k.INK });
      k.line(x + 14, y + 102, x + W - 14, y + 102, { color: t.stroke, width: 1.2, opacity: 0.6 });
      k.text(x + 16, y + 120, 'Guard in code', { size: 15, weight: 700, color: k.TONES.green.text });
      k.text(x + 16, y + 136, c.guard, { size: 15, baseline: 'top', weight: 600, color: k.INK });
    });

    k.note(24, 504, 812, 60, 'Many are silent: a loop or a reset on the wrong account raises no error.\nOnly per-step traces and budgets catch them.', { tone: 'yellow', size: 15 });
    k.legend(32, 590, [
      { tone: 'red', label: 'attack: someone else’s text steers the agent (§1.2)' },
      { tone: 'orange', label: 'accident: it goes wrong on its own (§1.3)' },
    ], { size: 15 });
  },
};
