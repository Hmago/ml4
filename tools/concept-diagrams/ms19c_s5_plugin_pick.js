// Ch 19c §5.3 How Copilot picks plugins: up to five are all injected into the prompt; above five,
// it first matches the request against each plugin's description, so a vague one is never picked.
module.exports = {
  name: 'ms19c_s5_plugin_pick',
  title: 'How Copilot picks plugins',
  desc: "With up to 5 plugins, all go into the prompt. With more, the request Is my ticket moving? is matched to each plugin's description: IT utilities gets no match, Laptops and hardware a weak one, and Ticket status and password resets is picked. A picked plugin brings all its tools.",
  width: 840,
  height: 470,
  draw(k) {
    const T = k.TONES;
    k.title('How Copilot picks plugins', 'The match is on each plugin\u2019s description, not on its individual tools.', { size: 22, subSize: 15 });

    k.group(16, 100, 300, 300, { tone: 'green', label: 'UP TO 5 PLUGINS', labelSize: 14 });
    const names = ['HR policies', 'Facilities', 'Tickets', 'Laptops', 'Travel'];
    names.forEach((n, i) => k.chip(36, 120 + i * 44, n, { tone: 'white', size: 15, h: 34, w: 120 }));
    const p1 = k.box(210, 172, 92, 120, { tone: 'green', label: 'Prompt', sub: 'all 5\ninjected', size: 17, subSize: 15 });
    names.forEach((n, i) => k.line(158, 137 + i * 44, 176, 232, { color: '#9ca3af', width: 1.6 }));
    k.arrow(176, 232, p1.x - 2, 232, { color: '#4b5563' });

    k.group(348, 100, 476, 300, { tone: 'orange', label: 'MORE THAN 5 PLUGINS', labelSize: 14 });
    k.chip(366, 122, '\u201cIs my ticket moving?\u201d', { tone: 'blue', size: 15, h: 34 });
    k.text(366, 182, 'match the request to each description:', { size: 15, weight: 650, color: k.MUTED });
    const rows = [
      { d: '\u201cIT utilities\u201d', r: '✗ no match', tone: 'red' },
      { d: '\u201cLaptops and hardware\u201d', r: 'weak match', tone: 'gray' },
      { d: '\u201cTicket status and password resets\u201d', r: '✓ picked', tone: 'green' },
    ];
    rows.forEach((rw, i) => {
      const y = 204 + i * 50;
      k.chip(366, y, rw.d, { tone: rw.tone, size: 15, h: 36 });
      k.text(806, y + 18, rw.r, { size: 15, weight: 700, anchor: 'end', color: T[rw.tone].text });
    });
    k.text(366, 372, 'The fix: rewrite \u201cIT utilities\u201d to say what it does (row 3).', { size: 15, italic: true, color: k.MUTED });

    k.note(16, 418, 808, 36, 'A picked plugin brings all its tools, and answer quality can drop past about 10.', { tone: 'yellow', size: 15 });
  },
};
