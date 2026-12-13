// Ch 20 §5.1 — one year of product churn, 2026 (dates as in the old Ch 20, checked 3–4 Dec 2026):
//   26 Apr Sora app shut · 4 May Project Mariner shut (Gemini Agent took over) · 2 Jun Windsurf renamed
//   Devin Desktop · 24 Sep Sora API shut (six months' notice) · 22 Oct Veo 3.1's Gemini API preview shut ·
//   30 Nov Cursor renamed Grok Build · 3 Dec Gemini Omni 1.1 requests route to 1.2 (four weeks' notice) ·
//   15 Dec Gemini 4 Argon calls route to Carbon (14 days' notice) · 31 Dec Jules closes.
// Events are spaced evenly, not to scale.
const EVENTS = [
  { d: '26 Apr', t: 'Sora app\nshut', kind: 'shut' },
  { d: '4 May', t: 'Project Mariner\nshut', kind: 'shut' },
  { d: '2 Jun', t: 'Windsurf renamed\nDevin Desktop', kind: 'moved' },
  { d: '24 Sep', t: 'Sora API shut\n(6 months\' notice)', kind: 'shut' },
  { d: '22 Oct', t: 'Veo 3.1 Gemini\nAPI preview shut', kind: 'shut' },
  { d: '30 Nov', t: 'Cursor renamed\nGrok Build', kind: 'moved' },
  { d: '3 Dec', t: 'Omni 1.1 → 1.2\n(4 weeks\' notice)', kind: 'moved' },
  { d: '15 Dec', t: 'Argon → Carbon\n(14 days\' notice)', kind: 'moved' },
  { d: '31 Dec', t: 'Jules\ncloses', kind: 'shut' },
];

module.exports = {
  name: 'ls20_s5_churn',
  title: '2026: a year of AI product churn',
  desc: 'A 2026 timeline of churn. Shut down: the Sora app (26 April), Project Mariner (4 May), the Sora API (24 September, after six months\' notice), Veo 3.1\'s Gemini API preview (22 October) and Jules (31 December). Renamed or moved: Windsurf to Devin Desktop, Cursor to Grok Build, Gemini Omni 1.1 to 1.2 (four weeks\' notice) and Gemini 4 Argon to Carbon (14 days\' notice).',
  width: 860,
  height: 372,
  draw(k) {
    k.title('2026: a year of AI product churn', 'Shut down, renamed or re-routed · spaced evenly, not to scale · 15 and 31 Dec: announced', { size: 22, subSize: 15 });
    k.legend(560, 44, [{ tone: 'red', label: 'shut down' }, { tone: 'orange', label: 'renamed or moved' }], { size: 15 });

    const AY = 236, X0 = 60, X1 = 800, step = (X1 - X0) / (EVENTS.length - 1);
    k.line(X0 - 20, AY, X1 + 20, AY, { color: '#9ca3af', width: 3 });
    EVENTS.forEach((e, i) => {
      const x = X0 + i * step, up = i % 2 === 0, tone = e.kind === 'shut' ? 'red' : 'orange';
      const t = k.TONES[tone];
      k.line(x, AY, x, up ? AY - 40 : AY + 40, { color: t.stroke, width: 1.5 });
      k.circle(x, AY, 8, { fill: t.stroke, stroke: t.stroke });
      if (up) {
        k.text(x, AY - 140, e.d, { size: 15, weight: 750, anchor: 'middle', color: t.text });
        k.text(x, AY - 96, e.t, { size: 15, anchor: 'middle' });
      } else {
        k.text(x, AY + 58, e.d, { size: 15, weight: 750, anchor: 'middle', color: t.text });
        k.text(x, AY + 100, e.t, { size: 15, anchor: 'middle' });
      }
    });
  },
};
