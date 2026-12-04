// Base model vs assistant for the §1 running example: the same question goes to
// a base model (pre-training only), which continues the text like a quiz page,
// and to an assistant (pre-training + SFT + preference tuning), which answers.
module.exports = {
  name: 'llm17_s1_base_vs_assistant',
  title: 'Same question, two models',
  desc: 'The prompt "What is the capital of France?" goes to two models. The base model, trained only by pre-training to continue text, carries on the pattern of a quiz page: "What is the capital of Germany? What is the capital of Italy? …". The assistant, the same kind of model after further training with supervised fine-tuning (SFT) and preference tuning, answers: "The capital of France is Paris." Both are still next-token predictors; the extra training changes which continuations are likely.',
  width: 820,
  height: 492,
  draw(k) {
    k.title('Same question, two models',
      'A base model continues the text; an assistant has been trained to answer it.', { size: 22 });

    const p = k.chip(410, 92, 'What is the capital of France?', { tone: 'blue', size: 18, h: 44, anchor: 'middle', r: 10 });

    const base = k.box(40, 192, 280, 84, { tone: 'gray', label: 'Base model', sub: 'pre-training only', size: 19, subSize: 16 });
    const asst = k.box(500, 192, 280, 84, { tone: 'violet', label: 'Assistant (chat model)', sub: 'pre-training + SFT\n+ preference tuning', size: 19, subSize: 16 });
    k.arrow(p.cx - 60, p.bottom + 4, base.cx + 20, base.y - 6, { width: 2.4, color: '#6b7280' });
    k.arrow(p.cx + 60, p.bottom + 4, asst.cx - 20, asst.y - 6, { width: 2.4, color: '#6b7280' });
    k.arrow(base.right + 6, base.cy, asst.x - 6, asst.cy, { width: 2.6, color: '#7c3aed', label: 'more training (§5)', labelSize: 15 });

    const bo = k.box(40, 306, 280, 104, { tone: 'yellow', label: 'What is the capital of Germany?\nWhat is the capital of Italy?\n…', size: 16, weight: 500 });
    const ao = k.box(500, 306, 280, 104, { tone: 'green', label: 'The capital of France is Paris.', size: 18 });
    k.arrow(base.cx, base.bottom + 4, base.cx, bo.y - 4, { width: 2.4 });
    k.arrow(asst.cx, asst.bottom + 4, asst.cx, ao.y - 4, { width: 2.4 });
    k.text(bo.cx, bo.bottom + 20, 'continues the pattern of a quiz page', { size: 15, anchor: 'middle', color: k.TONES.yellow.text, weight: 600 });
    k.text(ao.cx, ao.bottom + 20, 'answers the question', { size: 15, anchor: 'middle', color: k.TONES.green.text, weight: 600 });
    k.text(410, 470, 'Both are next-token predictors: the extra training changes which continuations are likely.', { size: 15, anchor: 'middle', color: k.MUTED, italic: true });
  },
};
