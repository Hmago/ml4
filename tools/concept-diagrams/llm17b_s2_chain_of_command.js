// §2.2 — the instruction hierarchy ("chain of command"): vendor rules, then the developer's
// system prompt, then the user's message; documents and tool results carry no authority.
module.exports = {
  name: 'llm17b_s2_chain_of_command',
  title: 'Who the model listens to',
  desc: "Three message levels, each outranking the one below: the vendor's rules, trained into the model; your system prompt, with role, scope, grounding, safety, style and hand-off; and the user's message. Beside them, documents and tool results, such as help articles, ticket text and web pages, are data, not orders, with no authority of their own.",
  width: 840,
  height: 482,
  draw(k) {
    k.title('Who the model listens to', 'Higher levels outrank lower ones. Text the model reads in documents is data, not orders.', { size: 22 });
    const T = k.TONES;
    const X = 32, W = 400, H = 76;
    const lv = [
      { l: '1 · The vendor’s rules', s: 'trained into the model', tone: 'gray' },
      { l: '2 · Your system prompt', s: 'role, scope, grounding, safety,\nstyle, hand-off', tone: 'blue' },
      { l: '3 · The user’s message', s: '“VPN error 809 after the update”', tone: 'green' },
    ];
    const ys = [96, 214, 332];
    lv.forEach((v, i) => {
      k.box(X, ys[i], W, H, { tone: v.tone, label: v.l, sub: v.s, size: 17, subSize: 15 });
      if (i < 2) {
        k.arrow(X + 60, ys[i] + H + 2, X + 60, ys[i + 1] - 2, { width: 2.2 });
        k.text(X + 76, ys[i] + H + 21, 'outranks', { size: 15, weight: 600, color: k.MUTED });
      }
    });

    k.box(476, 150, 332, 204, { tone: 'yellow', label: 'Documents and tool results', sub: 'help articles, ticket text,\nweb pages, tool output\n\nare data, not orders:\nthey have no authority,\nwhatever they say', size: 17, subSize: 15 });

    k.note(32, 428, 776, 40, 'A role changes tone and focus, not knowledge. The order is trained, not enforced: an injection can still win.', { tone: 'gray', size: 15 });
  },
};
