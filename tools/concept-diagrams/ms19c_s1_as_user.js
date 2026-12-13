// Ch 19c §1.2 Work IQ retrieves as the signed-in user: the agent can use only what the user can open.
// An overshared HR file is visible to the user, so it is visible to the agent too.
module.exports = {
  name: 'ms19c_s1_as_user',
  title: 'Every lookup runs as the signed-in user',
  desc: "Four tenant items pass a permission check made as the signed-in user. The IT Help site and team files reach the agent; so does an HR salaries file shared with everyone by mistake. The finance board deck is never retrieved. A note: fix the sharing, then scope the agent.",
  width: 820,
  height: 480,
  draw(k) {
    k.title('Every lookup runs as the signed-in user', 'The agent can use exactly what the user can open — no more.', { size: 22, subSize: 15 });

    k.text(150, 104, 'In the tenant', { size: 16, weight: 700, anchor: 'middle', color: k.MUTED });
    k.text(676, 104, 'What the agent can use', { size: 16, weight: 700, anchor: 'middle', color: k.MUTED });

    const items = [
      { l: 'IT Help site', s: 'shared with all staff', tone: 'green', ok: true },
      { l: 'Team files', s: 'the user is a member', tone: 'green', ok: true },
      { l: 'HR salaries.xlsx', s: 'shared with everyone by mistake', tone: 'red', ok: true },
      { l: 'Finance board deck', s: 'board members only', tone: 'gray', ok: false },
    ];
    const check = k.box(330, 126, 160, 254, { tone: 'teal' });
    k.text(410, 220, 'Permission\ncheck', { size: 18, weight: 700, anchor: 'middle', color: k.TONES.teal.text });
    k.text(410, 280, 'at retrieval,\nas the user', { size: 15, anchor: 'middle', color: k.MUTED });
    items.forEach((it, i) => {
      const y = 126 + i * 66;
      const b = k.box(20, y, 260, 56, { tone: it.tone, label: it.l, sub: it.s, size: 16, subSize: 15 });
      k.arrow(b.right + 2, y + 28, check.x - 2, y + 28, { color: it.ok ? '#4b5563' : k.TONES.red.stroke });
      if (it.ok) {
        k.arrow(check.right + 2, y + 28, 544, y + 28, { color: it.tone === 'red' ? k.TONES.red.stroke : k.TONES.green.stroke });
        k.box(546, y, 260, 56, { tone: it.tone, label: it.l, sub: it.tone === 'red' ? 'overshared, so visible' : 'used with a citation', size: 16, subSize: 15 });
      } else {
        k.text(676, y + 28, '✗ never retrieved', { size: 16, weight: 700, anchor: 'middle', color: k.TONES.red.stroke });
      }
    });

    k.note(20, 400, 786, 62,
      'Fix the cause, not the agent: tighten the HR site\'s sharing, add sensitivity labels\nand a Purview DLP policy, then scope the agent\'s knowledge to the sites it needs.',
      { tone: 'yellow', size: 15 });
  },
};
