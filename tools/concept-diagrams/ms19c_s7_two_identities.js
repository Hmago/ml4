// Ch 19c §7.1 Two ways an agent acts: on behalf of the signed-in user (declarative agents on the
// Copilot harness) or with its own Entra Agent ID when a trigger fires and nobody is signed in.
module.exports = {
  name: 'ms19c_s7_two_identities',
  title: 'Two ways an agent acts',
  desc: "Left, on behalf of the user: a user signs in and a declarative agent acts with their permissions. Right, its own identity: a schedule or event fires with nobody signed in, and an agent with its own Entra Agent ID runs with least privilege, an owner, DLP and an off switch.",
  width: 840,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('Two ways an agent acts', 'Who is the agent when it calls a tool?', { size: 22, subSize: 15 });

    const panel = (x, label, tone, items, chips) => {
      k.group(x, 100, 394, 290, { tone, label, labelSize: 14 });
      const bs = items.map((it, i) => k.box(x + 22, 124 + i * 86, 350, 64, { tone: it.tone || tone, label: it.l, sub: it.s, size: 16, subSize: 15 }));
      bs.slice(0, -1).forEach((b, i) => k.arrow(b.cx, b.bottom + 2, bs[i + 1].cx, bs[i + 1].y - 2));
      if (chips) {
        let cx = x + 22;
        chips.forEach(c => { const g = k.chip(cx, 336, c, { tone: 'white', size: 15, h: 32, padX: 10 }); cx = g.right + 8; });
      }
    };
    panel(16, 'ON BEHALF OF THE USER', 'blue', [
      { l: 'A user signs in', s: 'and asks in Copilot or Teams', tone: 'gray' },
      { l: 'Declarative agent', s: 'on the Copilot harness' },
      { l: 'Reaches what the user can', s: 'the user\u2019s own permissions', tone: 'green' },
    ]);
    panel(430, 'ITS OWN IDENTITY', 'violet', [
      { l: 'A schedule or event fires', s: 'nobody is signed in', tone: 'gray' },
      { l: 'Agent with an Entra Agent ID', s: 'its own identity and policies' },
      { l: 'Least privilege', s: 'a named owner · DLP · off switch', tone: 'green' },
    ]);

    k.text(420, 430, 'Since July 2026, Copilot Studio gives every new agent an Entra Agent ID.', { size: 15, anchor: 'middle', color: k.MUTED, weight: 600 });
  },
};
