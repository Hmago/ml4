// Ch 18 §1.4 — agent = model + harness. The model sits in the middle and only proposes;
// eight harness jobs surround it (loop, context, tools, permissions, state, budgets,
// errors, tracing), each with what the IT-help agent's harness does. Bottom: the three
// meanings of "harness" in this book.
module.exports = {
  name: 'ag18_s1_harness',
  title: 'Agent = model + harness',
  desc: 'The IT-help agent\'s harness drawn as a frame around the model. In the middle, the model: it proposes the next step, as text or a tool call. Around it, eight jobs the harness does: 1 loop and stop rules (call the model, run tools, repeat; stop on an answer or a limit); 2 prompt and context (system prompt, recent turns, compaction); 3 tools and sandbox (check_ticket_status and start_password_reset, arguments validated); 4 permissions and approvals (own tickets only; a human approves resets); 5 state and checkpoints (saved by thread_id, resume after a pause or crash); 6 budgets and guards (steps, tokens, time and USD per task); 7 errors and retries (a failed tool call returns as a result the model can use); 8 tracing (every model and tool call, with tokens and cost). Footer: the model proposes, the harness decides; and the three meanings of harness in this book: the agent harness (this card), the eval harness that runs test tasks (Ch 18b §2.3) and the benchmark harness a leaderboard runs models in (Ch 17c §6.4).',
  width: 860,
  height: 560,
  draw(k) {
    k.title('Agent = model + harness', 'The model proposes the next step; the harness runs it, checks it, remembers it and knows when to stop.', { size: 23, subSize: 15 });

    k.group(20, 100, 820, 330, { tone: 'orange', label: 'The harness: your code, or a ready-made one', labelSize: 15 });

    const W = 250, H = 84, xs = [40, 305, 570];
    const part = (x, y, label, sub) => k.box(x, y, W, H, { tone: 'gray', label, sub, size: 16, subSize: 14, fill: '#ffffff' });

    // Top row
    part(xs[0], 124, '1 · Loop and stop rules', 'call the model, run tools, repeat;\nstop on an answer or a limit');
    part(xs[1], 124, '2 · Prompt and context', 'system prompt, recent turns,\ncompaction near the limit');
    part(xs[2], 124, '3 · Tools and sandbox', 'check_ticket_status,\nstart_password_reset; args checked');

    // Middle row: model in the centre
    part(xs[0], 224, '4 · Permissions, approvals', 'own tickets only;\na human approves resets');
    k.box(xs[1] + 10, 220, W - 20, 92, { tone: 'violet', label: 'Model', sub: 'proposes the next step:\ntext or a tool call', size: 19, subSize: 14 });
    part(xs[2], 224, '5 · State and checkpoints', 'saved by thread_id; resume\nafter a pause or a crash');

    // Bottom row
    part(xs[0], 324, '6 · Budgets and guards', 'steps, tokens, time\nand USD per task');
    part(xs[1], 324, '7 · Errors and retries', 'a failed call comes back\nas a result the model can use');
    part(xs[2], 324, '8 · Tracing', 'every model and tool call,\nwith tokens and cost');

    // Footer
    k.text(430, 462, 'The model proposes; the harness decides what runs, what the model sees next and when to stop.',
      { size: 15, weight: 650, anchor: 'middle', color: k.INK });
    k.text(40, 500, 'Three "harnesses" in this book:', { size: 15, weight: 700, color: k.INK });
    k.tokens(40, 512, [
      { label: 'agent harness: this card', tone: 'orange' },
      { label: 'eval harness: Ch 18b §2.3', tone: 'teal' },
      { label: 'benchmark harness: Ch 17c §6.4', tone: 'blue' },
    ], { size: 14, h: 32, gap: 10 });
  },
};
