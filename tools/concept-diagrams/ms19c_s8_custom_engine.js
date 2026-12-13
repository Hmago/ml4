// Ch 19c §8.1 A custom engine agent: channels reach Azure Bot Service, which speaks the Activity protocol
// to your endpoint built with the Microsoft 365 Agents SDK; everything below that is yours.
module.exports = {
  name: 'ms19c_s8_custom_engine',
  title: 'Your own engine: the Agents SDK at the edge',
  desc: "Copilot, Teams or a web chat reach Azure Bot Service, which calls your Agents SDK endpoint over the Activity protocol. Everything after that is yours: your orchestration, model, tools and checks, plus hosting, state and evals. Your orchestration also calls Work IQ as the user.",
  width: 840,
  height: 560,
  draw(k) {
    const T = k.TONES;
    k.title('Your own engine: the Agents SDK at the edge', 'Microsoft carries the message; everything after that is yours.', { size: 22, subSize: 15 });

    const ch = k.box(16, 112, 210, 76, { tone: 'blue', label: 'Copilot, Teams', sub: 'or a web chat', size: 16, subSize: 15 });
    const bot = k.box(16, 242, 210, 76, { tone: 'gray', label: 'Azure Bot Service', sub: 'channels and auth', size: 16, subSize: 15 });
    const wiq = k.box(16, 456, 210, 80, { tone: 'teal', label: 'Work IQ', sub: 'Microsoft 365 data,\nas the user', size: 16, subSize: 15 });
    k.arrow(ch.cx, ch.bottom + 2, bot.cx, bot.y - 2);

    k.group(330, 96, 494, 452, { tone: 'red', label: 'YOU OWN EVERYTHING HERE', labelSize: 14 });
    k.note(350, 120, 454, 88, 'hosting and scaling · the model bill · conversation\nstate · safety and responsible-AI checks · evals', { tone: 'red', size: 15, title: 'What the harness used to do for you' });
    const ep = k.box(350, 242, 454, 76, { tone: 'orange', label: 'Your endpoint', sub: 'Microsoft 365 Agents SDK (C#, JavaScript, Python)', size: 16, subSize: 15 });
    const orch = k.box(350, 350, 454, 70, { tone: 'violet', label: 'Your orchestration', sub: 'Agent Framework, LangGraph or any framework', size: 16, subSize: 15 });
    const BW = 140;
    const m = k.box(350, 456, BW, 80, { tone: 'violet', label: 'Your model', sub: 'any model', size: 16, subSize: 15 });
    const t = k.box(507, 456, BW, 80, { tone: 'orange', label: 'Your tools', sub: 'APIs · MCP', size: 16, subSize: 15 });
    const s = k.box(664, 456, BW, 80, { tone: 'red', label: 'Your checks', sub: 'safety · state', size: 16, subSize: 15 });

    k.text(288, 262, 'Activity\nprotocol', { size: 15, weight: 650, anchor: 'middle', color: k.MUTED });
    k.arrow(bot.right + 2, 296, ep.x - 2, 296, { width: 2.4 });
    k.arrow(ep.cx, ep.bottom + 2, orch.cx, orch.y - 2);
    [m, t, s].forEach(b => k.arrow(b.cx, orch.bottom + 2, b.cx, b.y - 2));
    k.arrow(orch.x - 2, 400, wiq.right + 2, wiq.y + 24, { color: T.teal.stroke, width: 2.2 });
  },
};
