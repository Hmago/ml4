// Ch 19b §4.1 — the thin harness in src/s04/agent.ts (TypeScript names): check the budgets → call the
// model → append every item → check each call and ask the policy → run it and append a
// function_call_output with the same callId → loop. Every exit returns a StopReason.
// Adapted from the v1 spec lab19b_s3_agent_loop.js.
module.exports = {
  name: 'lab19b_s04_loop',
  title: 'The thin harness: every exit returns a stop reason',
  desc: 'Flow of the agent loop in src/s04/agent.ts: five steps on the left, exits on the right. Step 1, check the budgets: fewer than 6 model calls, less than USD 0.01 spent and less than 60 seconds used; if not, exit out_of_steps or over_budget and hand off with the reason. Step 2, call the model with model.create, passing the history and the tool definitions; if the call throws after the client\'s retries, exit api_error. Step 3, history.push of every returned item, tool calls and reasoning items in order, then ask whether there are any tool calls; if not, exit answered with the text, or incomplete if the reply was cut off. Step 4, for each call, checkCall then policy.decide(caller, tool, args); ask means the call is held and the loop exits needs_approval with the held calls; deny appends an output starting with DENIED. Step 5, allow: execute the tool and append a function_call_output with the same callId; unknown tool, bad arguments or ToolFailed become an output starting with ERROR that the model can fix; a tool that is down exits tool_unavailable. An arrow loops from step 5 back to step 1. Footer: every function_call gets exactly one function_call_output with the same callId, and a held call gets its output from resume in section 4.2; stop reasons are data to log and alert on.',
  width: 860,
  height: 690,
  draw(k) {
    k.title('The thin harness: every exit returns a stop reason',
      'src/s04/agent.ts — the model proposes; the loop checks, decides, runs and stops.', { size: 22, subSize: 15 });

    const LX = 104, W = 410, H = 72;
    const ys = [104, 202, 300, 398, 496];
    const A = k.box(LX, ys[0], W, H, { tone: 'gray', label: '① Check the budgets', sub: 'steps < 6 · spent < USD 0.01 · time < 60 s', subSize: 15 });
    const B = k.box(LX, ys[1], W, H, { tone: 'violet', label: '② Call the model', sub: 'model.create({ input: history, tools: defs })', subMono: true, subSize: 14 });
    const C = k.box(LX, ys[2], W, H, { tone: 'gray', label: '③ history.push(...res.items): any tool calls?', sub: 'keep calls and reasoning items, in order', subSize: 15, size: 16 });
    const D = k.box(LX, ys[3], W, H, { tone: 'orange', label: '④ Check the call, then ask the policy', sub: 'checkCall → policy.decide(caller, tool, args)', subMono: true, subSize: 13 });
    const E = k.box(LX, ys[4], W, H, { tone: 'teal', label: '⑤ allow: run it, append the output', sub: '{ type: function_call_output, callId, output }', subMono: true, subSize: 13 });

    const down = (top, bottom, label) => k.arrow(LX + W / 2, top.bottom + 2, LX + W / 2, bottom.y - 2, { label, labelDx: 30 });
    down(A, B, 'within budget');
    down(B, C);
    down(C, D, 'yes');
    down(D, E, 'allow');

    // Loop back from ⑤ to ①, along the left margin.
    const gx = 44;
    k.line(LX - 2, E.cy, gx, E.cy, { color: '#4b5563', width: 2.2 });
    k.line(gx, E.cy, gx, A.cy, { color: '#4b5563', width: 2.2 });
    k.arrow(gx, A.cy, LX - 2, A.cy, { color: '#4b5563' });
    k.text((gx + LX) / 2, (A.cy + E.cy) / 2, 'next\nstep', { size: 14, weight: 600, color: '#4b5563', anchor: 'middle' });

    // Exits.
    const XW = 262, XX = 584;
    const exit = (y, tone, label, sub) => k.box(XX, y, XW, H, { tone, label, sub, subSize: 14, size: 17 });
    const x1 = exit(ys[0], 'red', 'out_of_steps / over_budget', 'stop; hand off with the reason');
    const x2 = exit(ys[1], 'red', 'api_error', 'the client already retried');
    const x3 = exit(ys[2], 'green', 'answered / incomplete', 'text; a cut-off reply is a failure');
    const x4 = exit(ys[3], 'yellow', 'needs_approval', 'ask: hold the call, return held[]');
    k.arrow(A.right + 2, A.cy, x1.x - 2, x1.cy, { label: 'no', color: k.TONES.red.stroke, labelDy: -14 });
    k.arrow(B.right + 2, B.cy, x2.x - 2, x2.cy, { label: 'throws', color: k.TONES.red.stroke, labelDy: -14 });
    k.arrow(C.right + 2, C.cy, x3.x - 2, x3.cy, { label: 'no', color: k.TONES.green.stroke, labelDy: -14 });
    k.arrow(D.right + 2, D.cy, x4.x - 2, x4.cy, { label: 'ask', color: k.TONES.yellow.stroke, labelDy: -14 });

    k.note(XX, ys[4] - 6, XW, H + 30,
      'unknown tool, bad args,\nToolFailed → "ERROR: …"\ndeny → "DENIED: …"\ntool down → tool_unavailable', { tone: 'red', size: 14 });
    k.line(E.right + 2, E.cy, XX - 2, E.cy, { color: k.TONES.red.stroke, width: 2, dashed: true });

    k.note(30, 610, 800, 60,
      'Every function_call gets exactly one function_call_output with the same callId; a held call gets its output from resume() (§4.2).\nStop reasons are data: log them, count them, and alert on out_of_steps, over_budget and tool_unavailable.',
      { tone: 'yellow', size: 14 });
  },
};
