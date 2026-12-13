// Ch 18 §1.4 — agent = model + harness. The model sits in the middle and only proposes;
// eight harness jobs surround it (loop, context, tools, permissions, state, budgets,
// errors, tracing), each with what the IT-help agent's harness does. Bottom: the three
// meanings of "harness" in this book.
module.exports = {
  name: 'ag18_s1_harness',
  title: 'Agent = model + harness',
  desc: "Agent = model + harness. The model sits in the middle and proposes the next step. Around it are the harness’s eight jobs: 1, the loop and stop rules; 2, the prompt and context; 3, tools in a sandbox, with arguments checked; 4, permissions and approvals; 5, state and checkpoints by thread id; 6, budgets for steps, tokens, time and money; 7, errors returned as results; 8, tracing of every call. Footer: three harnesses in this book: the agent harness, the eval harness (Ch 18b) and the benchmark harness (Ch 17c).",
  width: 860,
  height: 560,
  draw(k) {
    k.title('Agent = model + harness', 'The model proposes the next step; the harness runs it, checks it, remembers it and knows when to stop.', { size: 23, subSize: 15 });

    k.group(20, 100, 820, 330, { tone: 'orange', label: 'The harness: your code, or a ready-made one', labelSize: 15 });

    const W = 250, H = 84, xs = [40, 305, 570];
    const part = (x, y, label, sub) => k.box(x, y, W, H, { tone: 'gray', label, sub, size: 16, subSize: 15, fill: '#ffffff' });

    // Top row
    part(xs[0], 124, '1 · Loop and stop rules', 'call the model, run tools,\nrepeat; stop at a limit');
    part(xs[1], 124, '2 · Prompt and context', 'system prompt, recent turns;\ncompact near the limit');
    part(xs[2], 124, '3 · Tools and sandbox', 'the four IT-help tools;\narguments checked first');

    // Middle row: model in the centre
    part(xs[0], 224, '4 · Permissions, approvals', 'own tickets only;\na human approves resets');
    k.box(xs[1] + 10, 220, W - 20, 92, { tone: 'violet', label: 'Model', sub: 'proposes the next step:\ntext or a tool call', size: 19, subSize: 15 });
    part(xs[2], 224, '5 · State and checkpoints', 'saved by thread_id; resume\nafter a pause or a crash');

    // Bottom row
    part(xs[0], 324, '6 · Budgets and guards', 'steps, tokens, time\nand USD per task');
    part(xs[1], 324, '7 · Errors and retries', 'a failed call comes back\nas a result the model reads');
    part(xs[2], 324, '8 · Tracing', 'every model and tool call,\nwith tokens and cost');

    // Footer
    k.text(430, 462, 'The model proposes; the harness decides what runs, what the model sees next and when to stop.',
      { size: 15, weight: 650, anchor: 'middle', color: k.INK });
    k.text(40, 500, 'Three "harnesses" in this book:', { size: 15, weight: 700, color: k.INK });
    k.tokens(40, 512, [
      { label: 'agent harness: this chapter', tone: 'orange' },
      { label: 'eval harness: Ch 18b', tone: 'teal' },
      { label: 'benchmark harness: Ch 17c', tone: 'blue' },
    ], { size: 15, h: 34, gap: 10 });
  },
};
