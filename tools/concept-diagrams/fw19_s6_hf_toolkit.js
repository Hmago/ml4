// Ch 19 §6.1 — Hugging Face by job: find → try → adapt → serve.
// Hub counts read from huggingface.co/models and /datasets on 4 Dec 2026: 3,292,237 models, 1,163,866 datasets.
// Versions (PyPI, 4 Dec 2026): transformers 5.25.1, trl 1.19.0, peft 0.22.0. TGI archived Mar 2026 → vLLM / SGLang.
module.exports = {
  name: 'fw19_s6_hf_toolkit',
  title: 'Hugging Face by job: find, try, adapt, serve',
  desc: 'Four columns joined by arrows, one per job, each with what you use and what to watch out for. 1 Find: the Hub, with 3.29 million models and 1.16 million datasets on 4 December 2026; search by task, size and licence and read the model card; watch out: open weights are not always an open licence. 2 Try: transformers 5; pipeline() runs a model in two lines and AutoModel gives full control; watch out: minor releases come weekly, so pin versions. 3 Adapt: TRL plus PEFT; SFTTrainer with a LoraConfig, or DPO and GRPO trainers; watch out: an adapter only runs on its exact base model. 4 Serve: Inference Providers or Endpoints, or vLLM and SGLang on your own GPUs; an OpenAI-compatible API; watch out: pipeline() is not a server, it has no continuous batching. Footer: LoRA and when to fine-tune are in Ch 17b section 9; serving engines in Ch 17c section 5.1.',
  width: 840,
  height: 540,
  draw(k) {
    k.title('Hugging Face by job: find → try → adapt → serve',
      'Open-weight models: the piece you reach for at each step (as of 4 December 2026).', { size: 23 });

    const W = 174, GAP = 32, X0 = 24;
    const cols = [
      { tone: 'blue', head: '1 · Find', sub: 'the Hub\n3.29M models\n1.16M datasets',
        use: 'search by task,\nsize and licence;\nread the model card', warn: 'open weights ≠\nan open licence' },
      { tone: 'violet', head: '2 · Try', sub: 'transformers 5\npipeline()\nAutoModel',
        use: 'a model in two\nlines; AutoModel\nfor full control', warn: 'weekly releases:\npin your versions' },
      { tone: 'orange', head: '3 · Adapt', sub: 'TRL + PEFT\nSFT · DPO · GRPO\nLoRA adapters',
        use: 'SFTTrainer +\nLoraConfig; saves\na few-MB adapter', warn: 'an adapter needs\nits exact base\nmodel' },
      { tone: 'green', head: '4 · Serve', sub: 'Inference Providers\nor Endpoints;\nvLLM · SGLang',
        use: 'OpenAI-compatible\nAPI, or your own\nGPUs', warn: 'pipeline() is not\na server: no\nbatching' },
    ];

    const R1 = 90, R1H = 112, R2 = 236, R2H = 86, R3 = 362, R3H = 86;
    k.text(X0, R2 - 14, 'What you use', { size: 15, weight: 700, color: k.MUTED });
    k.text(X0, R3 - 14, 'Watch out', { size: 15, weight: 700, color: k.TONES.red.text });

    cols.forEach((c, i) => {
      const x = X0 + i * (W + GAP);
      const t = k.TONES[c.tone];
      k.rect(x, R1, W, R1H, { fill: t.fill, stroke: t.stroke, sw: 2, r: 12 });
      k.text(x + W / 2, R1 + 22, c.head, { size: 18, weight: 750, anchor: 'middle', color: t.text });
      k.text(x + W / 2, R1 + 42, c.sub, { size: 15, anchor: 'middle', baseline: 'top', color: k.INK });
      if (i < cols.length - 1) k.arrow(x + W + 3, R1 + R1H / 2, x + W + GAP - 3, R1 + R1H / 2, { width: 2.4 });

      k.rect(x, R2, W, R2H, { fill: '#ffffff', stroke: t.stroke, sw: 1.5, r: 10 });
      k.text(x + 12, R2 + 12, c.use, { size: 15, baseline: 'top', color: k.INK });

      k.rect(x, R3, W, R3H, { fill: k.TONES.red.fill, stroke: k.TONES.red.stroke, sw: 1.5, r: 10 });
      k.text(x + 12, R3 + 12, c.warn, { size: 15, baseline: 'top', color: k.TONES.red.text, weight: 600 });
    });

    k.note(24, 470, 792, 48,
      'Concepts live elsewhere: LoRA and when to fine-tune → Ch 17b §9 · serving engines → Ch 17c §5.1.',
      { tone: 'yellow', size: 16 });
  },
};
