// Ch 19 §7.1 The eval and tracing toolbox (December 2026): one test tool gates
// every change in CI; one platform holds production traces, live judges and
// datasets, chosen by whether traces may leave your network. Failing traces
// flow back into the test set; OpenTelemetry keeps the platform swappable.
module.exports = {
  name: 'fw19_s7_eval_toolbox',
  title: 'The eval and tracing toolbox: one CI test tool plus one platform',
  desc: 'Two bands. Top band, in CI, one test tool gates every change: Ragas (RAG metrics such as faithfulness and context recall), DeepEval (pytest-style LLM tests) or promptfoo (YAML test cases plus red-teaming); pick one, and it feeds a CI gate where a failure blocks the merge. Bottom band, in production, one platform stores traces, runs judges on live samples and keeps datasets. A yellow question box asks: can prompts and traces leave your network? If no, self-host for free: Langfuse (MIT), Arize Phoenix (Elastic License 2.0) or MLflow 3 (Apache-2.0). If yes, hosted SaaS is fine too: LangSmith or Braintrust, whose self-hosted or hybrid options come only on enterprise plans. A red arrow from the platform back up to the test tools says failing traces become test cases. A footer says the app sends OpenTelemetry GenAI spans so you can switch platforms without re-instrumenting, and that OpenAI\'s hosted Evals shut down on 30 November 2026, with OpenAI pointing users to promptfoo.',
  width: 840,
  height: 600,
  draw(k) {
    k.title('The eval and tracing toolbox (December 2026)',
      'Pick one test tool for CI and one platform for production.', { size: 22 });

    // Band A: CI.
    k.group(20, 104, 800, 152, { label: 'IN CI · gate every change', tone: 'orange' });
    const YA = 128, HA = 108, SUB = 15;
    k.box(36, YA, 150, HA, { tone: 'orange', label: 'Ragas', sub: 'RAG metrics:\nfaithfulness,\ncontext recall', subSize: SUB });
    k.box(200, YA, 150, HA, { tone: 'orange', label: 'DeepEval', sub: 'pytest-style\nLLM tests', subSize: SUB });
    const pf = k.box(364, YA, 150, HA, { tone: 'orange', label: 'promptfoo', sub: 'YAML test cases\n+ red-teaming', subSize: SUB });
    const gate = k.box(626, YA, 178, HA, { tone: 'yellow', label: 'CI gate', sub: 'a must-pass case\nfails → merge\nblocked', subSize: SUB });
    k.arrow(pf.right + 4, YA + HA / 2, gate.x - 4, YA + HA / 2, { label: 'pick one', labelSize: 15 });

    // Band B: production platform.
    k.group(20, 304, 800, 212, { label: 'IN PRODUCTION · one platform', tone: 'teal' });
    const q = k.box(36, 344, 214, 140, { tone: 'yellow', label: 'Your data rule', sub: 'Can prompts and\ntraces leave\nyour network?', subSize: 16 });
    const self = k.box(318, 328, 486, 80, { tone: 'teal', label: 'Self-host, free', sub: 'Langfuse (MIT) · Arize Phoenix (ELv2) · MLflow 3 (Apache-2.0)', subSize: 15 });
    const saas = k.box(318, 424, 486, 80, { tone: 'green', label: 'Hosted SaaS is fine too', sub: 'LangSmith · Braintrust (self-host or hybrid: enterprise plans)', subSize: 15 });
    k.arrow(q.right + 2, q.y + 40, self.x - 2, self.cy, { label: 'no', labelSize: 15, color: k.TONES.teal.stroke });
    k.arrow(q.right + 2, q.bottom - 40, saas.x - 2, saas.cy, { label: 'yes', labelSize: 15, color: k.TONES.green.stroke });

    // Feedback loop: failing traces become new test cases.
    k.arrow(pf.cx, self.y - 2, pf.cx, pf.bottom + 2, { color: k.TONES.red.stroke, width: 2.6, label: 'failing traces become test cases', labelSize: 15, labelDx: 70 });

    k.text(420, 548, 'Send OpenTelemetry GenAI spans, so you can switch platforms without re-instrumenting.', { size: 16, anchor: 'middle', color: k.MUTED, weight: 600 });
    k.text(420, 576, 'OpenAI’s hosted Evals shut down on 30 Nov 2026; its migration guide points to promptfoo.', { size: 15, anchor: 'middle', color: k.TONES.red.text, weight: 600 });
  },
};
