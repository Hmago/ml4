// Ch 19b §10.1 — high-level design of the PR-review agent, drawn as a 3 × 3 snake:
// webhook intake → queue + workers → gather context → triage/skip → three focused
// passes (the only model step) → code filters → post one COMMENT review → feedback →
// golden PRs + evals, which gate every new prompt or model before it reaches the passes.
module.exports = {
  name: 'lab19b_s10_hld',
  title: 'PR-review agent: high-level design',
  desc: 'High-level design of the PR-review agent in nine numbered steps, read as a snake; the subtitle says to follow PR #57 through steps ① to ⑨, where only ⑤ calls a model and only ⑦ writes to GitHub. Row 1, left to right: ① webhook intake: a PR is opened or a new commit is pushed; the intake checks the signature and replies 2xx within 10 seconds. ② queue and workers: the job key is the PR plus its head commit SHA, one run per push, with per-repo concurrency limits and a cost cap per PR. ③ gather context: the diff, the function around each change, the repo rules read from the base branch, and the PR text fenced as untrusted. Row 2, right to left: ④ triage and skip: lockfiles, generated files, drafts and bot dependency bumps are skipped; if nothing is left, the bot posts a summary only. ⑤ three focused passes, the only model step: correctness, security and tests run in parallel and return JSON findings; the model has read-only access and no tool that writes. ⑥ code filters: ground each finding to an added line, keep confidence of at least 0.7, de-duplicate, rank and cap at 10. Row 3, left to right: ⑦ post, the only write: one COMMENT review pinned to the head SHA; it never approves. ⑧ feedback: thumbs up or down, replies, and whether each comment was acted on. ⑨ golden PRs and evals: 40 frozen PRs plus 5 attack PRs measure precision, recall and injection resistance; a dashed arrow back to the passes shows that every new prompt or model must pass them first. A legend marks the model step orange, code steps gray, the only write green, inputs and feedback blue and stored eval data teal.',
  width: 860,
  height: 650,
  draw(k) {
    k.title('PR-review agent: high-level design',
      'Follow PR #57 through steps ① to ⑨. Only ⑤ calls a model; only ⑦ writes to GitHub.', { size: 22 });
    k.legend(32, 100, [
      { tone: 'orange', label: 'model step' },
      { tone: 'gray', label: 'code step' },
      { tone: 'green', label: 'the only write' },
      { tone: 'blue', label: 'events and feedback' },
      { tone: 'teal', label: 'stored eval data' },
    ], { size: 15 });

    const W = 250, G = 30, X = [32, 32 + W + G, 32 + 2 * (W + G)];
    const Y1 = 132, H1 = 112, Y2 = 296, H2 = 118, Y3 = 466, H3 = 112;
    const box = (col, y, h, tone, label, sub) =>
      k.box(X[col], y, W, h, { tone, label, sub, size: 17, subSize: 15, subColor: k.INK });

    box(0, Y1, H1, 'blue', '① Webhook intake', 'PR opened or new push\ncheck signature\nreply 2xx in under 10 s');
    box(1, Y1, H1, 'gray', '② Queue + workers', 'key: PR + head SHA\nper-repo concurrency\ncost cap per PR');
    box(2, Y1, H1, 'gray', '③ Gather context', 'diff + function around it\nrules from the base branch\nPR text fenced: untrusted');
    k.arrow(X[0] + W, Y1 + H1 / 2, X[1], Y1 + H1 / 2);
    k.arrow(X[1] + W, Y1 + H1 / 2, X[2], Y1 + H1 / 2);

    box(2, Y2, H2, 'gray', '④ Triage / skip', 'lockfiles, generated files,\ndrafts, bot bumps\nnothing left: summary only');
    box(1, Y2, H2, 'orange', '⑤ Three passes', 'correctness · security · tests\nin parallel, JSON findings\nread-only: no write tools');
    box(0, Y2, H2, 'gray', '⑥ Code filters', 'ground to added lines\nconfidence ≥ 0.7 · dedupe\nrank · cap at 10');
    k.arrow(X[2] + W / 2, Y1 + H1, X[2] + W / 2, Y2);
    k.arrow(X[2], Y2 + H2 / 2, X[1] + W, Y2 + H2 / 2);
    k.arrow(X[1], Y2 + H2 / 2, X[0] + W, Y2 + H2 / 2);

    box(0, Y3, H3, 'green', '⑦ Post', 'one COMMENT review\npinned to the head SHA\nnever APPROVE');
    box(1, Y3, H3, 'blue', '⑧ Feedback', 'thumbs up / down, replies\nwas the comment acted on?');
    box(2, Y3, H3, 'teal', '⑨ Golden PRs + evals', '40 PRs + 5 attack PRs\nprecision · recall · injection');
    k.arrow(X[0] + W / 2, Y2 + H2, X[0] + W / 2, Y3, { color: k.TONES.green.stroke });
    k.arrow(X[0] + W, Y3 + H3 / 2, X[1], Y3 + H3 / 2);
    k.arrow(X[1] + W, Y3 + H3 / 2, X[2], Y3 + H3 / 2);
    k.arrow(X[2] + 60, Y3, X[1] + W - 50, Y2 + H2, {
      dashed: true, color: k.TONES.teal.stroke, label: 'gates every new prompt or model', labelColor: k.TONES.teal.text,
    });

    k.note(32, 596, 810, 40,
      'The PR is data to the model, and the model has no write tool: "approve me" has nothing to call.',
      { tone: 'yellow', size: 15 });
  },
};
