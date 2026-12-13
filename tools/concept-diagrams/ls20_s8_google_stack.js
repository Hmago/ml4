// Ch 20 §8.1 — Google's AI stack in three layers, as of December 2026.
// Models: Gemini API "Choosing a model" (checked 4 Dec 2026): gemini-4-carbon / -neon / -hydrogen, gemini-3.5-flash-lite;
//   media: gemini-nano-banana-2.1, gemini-omni-1.2-flash, Veo 3.1, gemini-4-live, lyria-3.5. Gemini Nano on Android; Gemma 4 open.
// Platform: Gemini Enterprise Agent Platform, "the evolution of Vertex AI", launched at Google Cloud Next, 22 April 2026
//   (Google Cloud blog; Agent Platform overview docs, updated 20 Nov 2026).
// Chips: TPU7x docs (updated 18 Nov 2026): 4,614 FP8 TFLOPS, 192 GiB HBM, 7,380 GB/s, 9,216 chips per pod.
//   Pod compute = 9,216 × 4,614 TFLOPS = 42,522,624 TFLOPS ≈ 42.5 exaFLOPS (FP8).
const POD_EF = (9216 * 4614 / 1e6).toFixed(1); // 42.5

module.exports = {
  name: 'ls20_s8_google_stack',
  title: "Google's AI stack in three layers: models, platform and chips (December 2026)",
  desc: 'Google\'s stack in three layers, December 2026. Models: Gemini 4 Carbon, Neon and Hydrogen, Gemini 3.5 Flash-Lite, Gemini Nano on device, open Gemma 4, and media models. Platform: Gemini Enterprise Agent Platform, Vertex AI\'s successor since 22 April 2026, to build (ADK, Agent Studio, Model Garden), run (Agent Runtime, Memory Bank), govern (Identity, Registry, Gateway with Model Armor) and measure agents. Chips: TPU7x Ironwood.',
  width: 860,
  height: 680,
  draw(k) {
    k.title("Google's AI stack: models, platform, chips", 'December 2026. Name the layer a question is about first.', { size: 22 });

    // Layer 1 — models
    const L1 = 100;
    k.group(20, L1, 820, 196, { tone: 'violet', label: '1 · Models', labelSize: 16, fill: '#faf5ff' });
    k.tokens(40, L1 + 22, [
      { label: 'Gemini 4 Carbon', tone: 'violet' },
      { label: 'Gemini 4 Neon', tone: 'violet' },
      { label: 'Gemini 4 Hydrogen', tone: 'violet' },
      { label: 'Gemini 3.5 Flash-Lite', tone: 'violet' },
    ], { size: 16, h: 36 });
    k.text(40, L1 + 74, 'deepest reasoning  →  fastest and cheapest', { size: 15, color: k.MUTED });
    k.tokens(40, L1 + 96, [
      { label: 'Gemini Nano · on device', tone: 'teal' },
    ], { size: 15, h: 32 });
    k.tokens(262, L1 + 96, [
      { label: 'Gemma 4 · open', tone: 'teal' },
    ], { size: 15, h: 32 });
    k.tokens(40, L1 + 146, [
      { label: 'Nano Banana · images', tone: 'orange' },
      { label: 'Omni, Veo · video', tone: 'orange' },
      { label: 'Gemini 4 Live · voice', tone: 'orange' },
      { label: 'Lyria · music', tone: 'orange' },
    ], { size: 15, h: 32 });

    // Layer 2 — platform
    const L2 = 330;
    k.group(20, L2, 820, 192, { tone: 'green', label: '2 · Platform: Gemini Enterprise Agent Platform (was Vertex AI, since 22 Apr 2026)', labelSize: 16, fill: '#f0fdf4' });
    const cols = [
      { label: 'Build', sub: 'ADK (code)\nAgent Studio (low-code)\nModel Garden: 200+', tone: 'blue' },
      { label: 'Run', sub: 'Agent Runtime\nsessions, Memory Bank\nAgent Sandbox', tone: 'orange' },
      { label: 'Govern', sub: 'Agent Identity\nRegistry\nGateway + Model Armor', tone: 'red' },
      { label: 'Measure', sub: 'Evaluation\nSimulation\nObservability', tone: 'green' },
    ];
    const CW = 188, CG = 12;
    cols.forEach((c, i) => k.box(40 + i * (CW + CG), L2 + 24, CW, 112, { tone: c.tone, label: c.label, sub: c.sub, size: 18, subSize: 15 }));
    k.text(40, L2 + 162, 'Employees use the agents in the Gemini Enterprise app · A2A and MCP supported', { size: 15, color: k.MUTED });

    // Layer 3 — chips
    const L3 = 556;
    k.group(20, L3, 820, 104, { tone: 'blue', label: '3 · Chips: TPU7x "Ironwood"', labelSize: 16, fill: '#eff6ff' });
    k.tokens(40, L3 + 22, [
      { label: '4,614 FP8 TFLOPS a chip', tone: 'blue' },
      { label: '192 GiB HBM · 7.38 TB/s', tone: 'blue' },
      { label: `9,216 chips a pod ≈ ${POD_EF} exaFLOPS`, tone: 'blue' },
    ], { size: 15, h: 34 });
    k.text(40, L3 + 78, 'Next: TPU 8t (training) and TPU 8i (serving), announced April 2026', { size: 15, color: k.MUTED });
  },
};
