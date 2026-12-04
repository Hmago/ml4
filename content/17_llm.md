# Chapter 17 — How LLMs Work

A large language model does one thing: it reads some text and predicts what comes next, again and again. Here is how that works inside — from the words you type, through the Transformer, to the answer it writes — and how training turns a text predictor into a helpful assistant.

## How to read this chapter

| Part | Sections | What it gives you | Time |
|---|---|---|---|
| **A — The Core Path** | 1–6 | how an LLM works, end to end — the essentials | ≈ 4.5 h |
| **B — Deep Dives** | 7–9 | modern upgrades, training at scale, the maths of fine-tuning | ≈ 3.5 h |
| **C — Reference** | 10–12 | what's next, key papers, glossary, review questions | as needed |

Read Part A in order — each section builds on the last. Skip the **Go deeper** and **Recap card** boxes on a first read. Dip into Part B for interview depth; use Part C to revise.

### Where this chapter fits

| Chapter | Question it answers | Covers |
|---|---|---|
| **Ch 17 — How LLMs Work** (this one) | How does it work inside? | tokens, embeddings, the Transformer, generation, training, model families |
| [Ch 17b — LLM Applications](#content/17b_llm_applications) | How do I build with it? | prompting, RAG, tools and agents, fine-tuning, safety |
| [Ch 17c — LLM Systems](#content/17c_llm_systems) | How do I run it at scale? | serving, batching, the KV cache in production, quantisation, evaluation |

The latest models and releases live in [Ch 20](#content/20_2026_landscape); GPUs, TPUs and distributed training in [Ch 29](#content/29_gpus_tpus_infrastructure).

### What you need first

- **Maths:** basic probability, vectors and the dot product ([Ch 06](#content/06_math_fundamentals)).
- **Neural networks:** a network is layers of learned numbers, its parameters, tuned by gradient descent during training ([Ch 14](#content/14_neural_networks)).
- Helpful but not required: deep-learning background from [Ch 16](#content/16_deep_learning).

### What you'll be able to do

After **Part A** you will be able to:

1. Explain what an LLM computes — a probability for every possible next token — and how a base model becomes an assistant.
2. Trace a prompt through the model — tokenizer, embeddings, Transformer blocks, logits — with the shape at each step.
3. Work self-attention by hand: queries, keys and values, the √d_k scaling, heads, word order and the causal mask.
4. Explain how text is generated — the generation loop, the KV cache, choosing tokens — and why the model is stateless: how the context window and chat memory work.
5. Outline how an LLM is trained, from pre-training to RL for reasoning; explain why models hallucinate and when to use prompting, RAG, tools or fine-tuning; and compare encoder, decoder and encoder–decoder models.

After **Part B** you will also be able to:

1. Explain what today's Transformers changed since 2017: RMSNorm, SwiGLU, GQA and MLA, FlashAttention, long context and Mixture of Experts.
2. Estimate training compute with 6·N·D and reason with scaling laws, from Kaplan to Chinchilla.
3. Write down and explain the post-training objectives — reward model, PPO, DPO and GRPO — and the KL penalty they share.
4. Describe how pre-training data is filtered and deduplicated, and how training is spread across thousands of chips.

## Contents

| Section | Topics |
|---|---|
| **Part A — The Core Path** | *the essentials, ≈ 4.5 h* |
| 1 · What an LLM Is | 1.1 What does an LLM actually do? · 1.2 What turns a base model into an assistant? · 1.3 What can an LLM do, and where does it fail? · 1.4 Why did Transformers replace older language models? · 1.5 What makes a model "large", and why does size matter? · 1.6 What maths do you need to follow an LLM? |
| 2 · From Text to Numbers | 2.1 What happens to your text inside an LLM? · 2.2 What is a token, and why does it matter? · 2.3 What is an embedding, and how does it capture meaning? |
| 3 · The Transformer, Simply | 3.1 What is self-attention, in plain English? · 3.2 How do queries, keys and values work? · 3.3 Why use multiple attention heads? · 3.4 How does the model know word order? · 3.5 What is the causal mask, and why is it needed? · 3.6 What is inside one Transformer block? |
| 4 · Generating Text | 4.1 How do raw scores (logits) become probabilities? · 4.2 How does the model write a whole answer? · 4.3 What is the KV cache, and why does it matter? · 4.4 How does the model choose the next token? · 4.5 What is the context window, and how does a chat "remember"? |
| 5 · How It's Trained | 5.1 How is an LLM trained, from start to finish? · 5.2 What happens in pre-training, and how is progress measured? · 5.3 What does a model learn just by predicting text? · 5.4 How does fine-tuning turn a base model into an assistant? · 5.5 How do RLHF and DPO teach a model which answers people prefer? · 5.6 What are reasoning models, and how are they trained? · 5.7 Why does transfer learning work, and how do you adapt a model? · 5.8 What is in-context learning, and is emergence real? · 5.9 Why do LLMs hallucinate, and how do you reduce it? · 5.10 Prompt, RAG, tools or fine-tuning — which should you use? |
| 6 · Architectures and Model Families | 6.1 Encoder, decoder or both — what's the difference? · 6.2 Which model families lead today, and how do you choose one? |
| **Part B — Deep Dives** | *optional, for interview depth, ≈ 3.5 h* |
| 7 · Inside the Modern Transformer | 7.1 What has changed inside the Transformer since 2017? · 7.2 How do MQA, GQA and MLA shrink the KV cache? · 7.3 What is sliding-window attention, and when does it help? · 7.4 How does FlashAttention speed up attention without changing the result? · 7.5 Why are long inputs hard, and how do models cope? · 7.6 What is Mixture of Experts, and why do big models use it? · 7.7 How do LLMs see images, hear audio and watch video? |
| 8 · Training at Scale | 8.1 How is web text turned into training data? · 8.2 How much compute does a model need, and what do scaling laws say? · 8.3 How do thousands of GPUs train one model together? |
| 9 · Post-Training, the Maths | 9.1 What is KL divergence, and why does post-training use it? · 9.2 How does RLHF with PPO work, step by step? · 9.3 How does DPO skip the reward model, and what are its variants? · 9.4 How does GRPO train reasoning, and what was the DeepSeek-R1 recipe? · 9.5 Which post-training method should you choose, and what is reward hacking? · 9.6 Can you trust a model's visible reasoning? |
| **Part C — Reference** | *look things up, revise* |
| 10 · Where LLMs Are Heading | 10.1 What is test-time compute, and why does thinking longer help? · 10.2 Which research directions matter most right now? · 10.3 What can't LLMs do well yet? |
| 11 · Key Papers and Timeline | 11.1 Which papers shaped today's LLMs? · 11.2 How did LLMs evolve from 2017 to December 2026? |
| 12 · Quick Reference | 12.1 Glossary: what does each term mean? · 12.2 Review questions: can you answer these? · 12.3 Key takeaways: what must you remember? · 12.4 Numbers worth knowing: what should you quote? |

---

# Part A — The Core Path

How an LLM works, from the text you type to the answer it writes, and how it learns to do that. Read these six sections in order.

## 1 · What an LLM Is

A **large language model (LLM)** is a program that writes text one small piece at a time. At every step it asks one question: *given the text so far, what comes next?* ChatGPT, Gemini and Claude all work this way.

> **Definition**
>
> An LLM is a neural network — almost always a **Transformer** (§3) — trained to predict the next token. Because it learns from huge amounts of text, it also picks up grammar, facts and reasoning patterns.
>
> - **Writes one token at a time:** predict probabilities → pick one → append → repeat. This loop is called **autoregressive** generation.
> - **Stateless:** it remembers nothing between calls, so your app sends the whole conversation again every time. Even when an API stores the chat for you, the model still re-reads all of it.
> - **Frozen knowledge:** it knows only what was in its training text, up to its **cutoff date**.
> - **Trained in stages:** pre-training (next-token prediction at internet scale) → instruction tuning (SFT on good question-and-answer examples) → preference tuning (RLHF or DPO) to make it helpful and safe. Reasoning models add one more stage: RL on checkable answers (§5.6).
>
> **One-liner for interviews:** "An LLM is a next-token predictor. Chat, tools and RAG are all built around that loop."

![Whiteboard map of how an LLM answers and where each piece is taught. Top row: your prompt "What is the capital of France?" goes to the tokenizer (§2.2), embeddings (§2.3) and the Transformer repeated L times (§3: attention plus feed-forward), which gives next-token odds such as " Paris" 0.92 (§4.1). Sampling picks a token (§4.4), it is appended to the text (§4.2) and the loop repeats until it stops; the KV cache reuses past keys and values (§4.3). A note: stateless, window = input + output tokens, knowledge frozen at the cutoff, one token per step. Bottom band: the weights come from training (§5) — pre-training (§5.2), SFT (§5.4), preference tuning (§5.5), RL for reasoning (§5.6). Footer: prefill reads the prompt at once, decode writes one token at a time; deep dives in §6–§9.](diagrams/llm17_map.svg)

*The whole chapter on one page. Your prompt is read once, then the model loops — predict, pick, append — until it stops. The tag on each box is the section that teaches it.*

### 1.1 What does an LLM actually do?

**In short:** It guesses the next piece of text. It reads the text so far, gives every possible next piece a probability, picks one, adds it, and repeats.

![The prompt "The capital of France is" goes into the LLM in one pass. The LLM gives every token in its vocabulary a probability: " Paris" 0.92, " Lyon" 0.03, " a" 0.02, " the" 0.01, all others together 0.02. " Paris" is picked and appended, giving "The capital of France is Paris", and the loop predicts again.](diagrams/llm17_s1_next_token.svg)

*Nothing is looked up. The model scores every token it knows; " Paris" wins with 0.92, is added to the text, and the loop runs again.*

- **Tokens** are the pieces: a word, part of a word, or a punctuation mark.
- **The loop:** read all the text so far → score every token → turn the scores into probabilities that add up to 1 → pick one, append it, repeat. A long answer is this loop run hundreds of times.
- **No labels needed:** after "The cat sat on the", the right answer is "mat". All written text is full of such free questions, so training is **self-supervised**.
- **Autocomplete, scaled up:** your phone looks at your last few words. An LLM reads the whole conversation, which can be hundreds of pages, scores 50,000-plus tokens, and learned from trillions of words.
- **Not one fixed answer:** the output is a probability, so the same question can get different replies.
- **Why it matters:** every output token is one more trip round the loop, so long answers cost more **time** and **money**. **Rule of thumb:** ask for the length you need.

| Word | Meaning | Example |
|---|---|---|
| **Token** | one piece of text | `"capital"`, `" of"`, `"?"` |
| **Vocabulary** | the fixed list of every token the model knows | 50,257 tokens in GPT-2 |
| **Parameter** (or **weight**) | one number the model learned in training | `0.0137` |
| **Logit** | the raw score for one possible next token | `" Paris"` 6.0, `" Lyon"` 2.5 |
| **Probability** | the score turned into a chance between 0 and 1 | `" Paris"` 0.92, `" Lyon"` 0.03 |

> **Gotchas**
> - "Predicts the next word" really means the next *token*. A rare word such as "unbelievably" may be three tokens.
> - Likely is not the same as true. The model writes what *sounds* right, which is usually, but not always, what *is* right.

> **30-second answer:** "An LLM is a neural network that predicts the next token. It scores every token in its vocabulary, turns the scores into probabilities, picks one, appends it and repeats. It learns by predicting the next token in trillions of tokens of real text, so it needs no human labels."

### 1.2 What turns a base model into an assistant?

**In short:** Training on raw text gives a **base model** that only continues text. Extra training on example conversations turns it into an **assistant** that answers.

![The prompt "What is the capital of France?" goes to two models. The base model, trained by pre-training only, continues the pattern of a quiz page: "What is the capital of Germany? What is the capital of Italy? …". The assistant, trained further with supervised fine-tuning and preference tuning, answers: "The capital of France is Paris." Both are next-token predictors.](diagrams/llm17_s1_base_vs_assistant.svg)

*Same question, two models. The base model continues the pattern of a quiz page; the assistant answers.*

- **A base model is not broken.** On the web a question is often followed by more questions, as on a quiz page, so more questions are a likely continuation.
- **Pre-training:** predict the next token in trillions of tokens of web pages, books and code. The model learns a lot, but only continues text.
- **Supervised fine-tuning (SFT):** train on example conversations, a question plus a good answer. The model learns to answer.
- **Preference tuning:** people pick the better of two answers, and the model is pushed towards that kind. The common methods are **RLHF** and **DPO** (§5).
- **Same engine:** the assistant is still a next-token predictor. It has learned that answers, not more questions, are the likely continuation.
- **Why it matters:** tuning, not just size, makes a model useful. **Rule of thumb:** build apps on the chat (instruct) version; start from a base model only to fine-tune your own.

**Example —** In 2022 OpenAI fine-tuned GPT-3 on about 13,000 example answers, then on people's rankings of its replies. People preferred the tuned 1.3-billion-parameter model over the untuned 175-billion-parameter GPT-3. A model over 100 times smaller won because it had learned to answer.

> **Gotchas**
> - Most of the knowledge comes from pre-training. Fine-tuning mainly teaches format and manners.
> - Assistants expect each conversation in a fixed format of special marker tokens, the **chat template** (§2.2). Get it wrong and answers quietly get worse.

> **30-second answer:** "Pre-training gives a base model that continues text. Fine-tuning on example conversations teaches it to answer, and preference tuning such as RLHF or DPO pushes it towards answers people prefer. It is still a next-token predictor; it has just learned which continuations are wanted."

### 1.3 What can an LLM do, and where does it fail?

**In short:** Anything you can write as text can be a prompt, so one model can answer, translate, code and classify. It also fails in predictable ways, and each failure has a known fix.

![Bar chart of the chance that a whole task succeeds when each step is right 95% of the time: 1 step 95%, 5 steps 77%, 10 steps 60%, 20 steps 36%, 50 steps 8%.](diagrams/llm17_s1_compounding.svg)

*A step that is right 95% of the time sounds safe. Chain 20 of them and the whole task works only about one time in three.*

- **One model, many jobs:** answering, translating, coding, maths and classifying are all next-token prediction with a different prompt. "Positive or negative? 'Arrived broken.'" → "Negative."
- **The weak spots come from the design:** it sees tokens, not letters; it recalls training text instead of checking facts; and it writes what sounds likely.
- **Hallucination** means confidently making things up. A made-up answer reads just as fluently as a correct one.
- **Errors compound:** small mistakes multiply over long tasks, as the chart shows.
- **Why it matters:** **quality** and **trust**. **Rule of thumb:** give the model what it lacks: a calculator for maths, fresh facts in the prompt, and short steps you can check.

| Weak at | Why | Fix |
|---|---|---|
| Counting letters ("how many r's in strawberry?") | it sees tokens, not letters | ask it to spell the word first |
| Long arithmetic | numbers are split into odd chunks | give it a calculator tool |
| Recent news | it only knows its training text, up to a **cut-off date** | paste the facts into the prompt (RAG, [Ch 17b](#content/17b_llm_applications)) |
| Making things up (**hallucination**) | it writes what sounds likely, not what it has checked | ask for sources and verify them |
| Long multi-step tasks | small mistakes add up | split the task and check each step |

> **Gotchas**
> - Fluent is not correct. In 2023 a US lawyer filed a court brief citing six cases that ChatGPT had invented, complete with names, dates and quotes.
> - Ask about last month's news and it may answer confidently, and wrongly.
> - A bad answer is often a bad prompt: missing context or a vague request.

> **30-second answer:** "Every task is just next-token prediction with a different prompt. Its weak spots come from the same design: it sees tokens, not letters; it recalls training text instead of checking facts, so it can hallucinate or be out of date; and errors add up over long tasks."

<details>
<summary><strong>Go deeper</strong> — five jobs, one model</summary>

| Task | You write | It continues with |
|---|---|---|
| Answer | "What causes thunder?" | "Lightning heats the air so fast that it expands with a bang." |
| Translate | "Translate 'good morning' into Spanish." | "Buenos días." |
| Code | "Write a function that checks if a word is a palindrome." | a short function |
| Maths | "If 3x + 7 = 22, what is x?" | "3x = 15, so x = 5." |
| Classify | "Positive or negative? 'Arrived broken.'" | "Negative." |

</details>

### 1.4 Why did Transformers replace older language models?

**In short:** Language models are decades old. The **Transformer** (2017) made them powerful by letting every word look directly at every earlier word, with all words processed at once.

![Three rows predicting the word after "The capital of France is". n-gram: a trigram window covers only "France is", so it can't see "capital", and unseen phrases get probability 0. RNN or LSTM: one hidden state is passed along word by word, so far words fade and positions can't be trained in parallel. Transformer: the predicting position looks straight at every earlier token, all positions at once; attention cost grows with the square of the text length.](diagrams/llm17_s1_lineage.svg)

*Same guess, three designs. The difference is how much of the past each one can see.*

- **More context, better guesses:** an n-gram sees only "France is" and misses that the topic is a capital. An RNN read "capital", but only as a faded trace. A Transformer looks straight back at "capital" and "France", so " Paris" is easy.
- **Why it matters:** **training speed**. An RNN must read word 1 before word 2; a Transformer handles all words at once, which suits GPUs. That is what let models grow so large.
- **The catch:** attention compares each token with every earlier one, so its cost grows with the square of the text length. Long prompts are expensive.
- **One model for every task:** before LLMs, each task needed its own model trained on labelled examples. One LLM now covers them all through the prompt.

| Generation | How it guesses | Weakness |
|---|---|---|
| **n-gram** (1980s–2000s) | counts which word usually follows the last two or three words | sees only those few words |
| **RNN / LSTM** (1990s–2010s) | reads one word at a time and keeps a running summary | early words fade from the summary; slow to train |
| **Transformer** (2017 →) | every word looks directly at all earlier words (**attention**, §3) | cost grows quickly with very long text |

> **Gotchas**
> - "Transformers remember more" is only half the answer. The bigger practical win was **parallel training**.
> - Attention is not memory across chats. It sees only the tokens inside the current context window.

> **30-second answer:** "n-grams only see the last few words. RNNs read word by word and squeeze the past into one summary, so they forget and train slowly. Transformers let each word look directly at every earlier word and process all positions in parallel, which is why they scale."

### 1.5 What makes a model "large", and why does size matter?

**In short:** "Large" means billions of learned numbers (**parameters**), trained on trillions of tokens of text. Size decides how much the model can store, and what hardware you need to run it.

![Memory for the weights alone, at 2 bytes per parameter in 16-bit, decimal GB, each box one 80 GB GPU: 8B parameters need 16 GB, one GPU 20% full; 70B need 140 GB, two GPUs; 405B need 810 GB, eleven GPUs, the last one an eighth full. Generation and training need more on top.](diagrams/llm17_s1_weights_memory.svg)

*Weights alone, at 2 bytes per parameter: an 8B model fits on one 80 GB GPU; a 405B model needs eleven.*

- **Parameters** give the model room to store patterns; more **data** gives it more to learn from. Both cost money.
- **Memory is simple arithmetic:** each parameter is usually stored in 2 bytes, so memory = parameters × 2 bytes.
- **Rule of thumb:** weights in GB ≈ 2 × the size in billions. A 70B model needs 70 × 2 = 140 GB just to load. One big GPU holds 80 GB, so it needs at least two.
- **Why it matters:** size sets your **hardware bill** and your **speed**. Generating text also needs working memory on top of the weights.
- **Data matters as much as size:** Llama 3.1 405B was trained on 15.6 trillion tokens, roughly 100 million novels' worth of text.

| Model (year) | Parameters | Trained on | Memory for the weights |
|---|---|---|---|
| GPT-2 (2019) | 1.5 billion | about 40 GB of web text | 3 GB |
| GPT-3 (2020) | 175 billion | about 300 billion tokens | 350 GB |
| Llama 3.1 405B (2024) | 405 billion | 15.6 trillion tokens | 810 GB |

> **Gotchas**
> - Bigger is not automatically better. A smaller model trained on more data, or tuned well, often wins (§1.2, §8.2).
> - Some huge models are **Mixture-of-Experts**: they store many sub-networks but use only a few per token (§7.6). DeepSeek-V4-Pro stores 1.6 trillion parameters but uses 49 billion per token.
> - As of December 2026, OpenAI, Google and Anthropic do not publish their models' sizes. Numbers you see online are guesses.

> **30-second answer:** "'Large' means billions of parameters trained on trillions of tokens. At 2 bytes per parameter, the weights alone need about 2 GB per billion parameters, so a 70B model spans two 80 GB GPUs. Bigger isn't automatically better: data and tuning matter as much as size."

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: an LLM is a next-token probability machine. The prompt "The capital of France is" goes into the LLM, which gives a probability to every token, picks Paris, appends it and repeats. The four key words token, parameter, logit and distribution. Bars of total parameters from GPT-2 1.5B (2019) to DeepSeek V4-Pro 1.6T (2026), and BF16 memory: 8B = 16 GB, 70B = 140 GB, 405B = 810 GB.](diagrams/llm17_info_what_is_an_llm_ai.png)

</details>

### 1.6 What maths do you need to follow an LLM?

**In short:** Three small ideas: **conditional probability**, **softmax** and **logarithms**. They turn the model's raw scores into chances you can compare, multiply and store.

![Softmax on a toy vocabulary of three tokens after "The capital of France is". Logits: Paris 2.0, Lyon 1.0, Nice 0.0. Exponentiate: 7.389, 2.718, 1.000, sum 11.107. Divide by the sum: 0.665, 0.245, 0.090, sum 1. Adding 10 to every logit gives the same probabilities.](diagrams/llm17_s1_softmax.svg)

*Softmax: make every score positive with eᶻ, then divide by the total so the shares add up to 1.*

- **Conditional probability** means "how likely, *given* what we already know". The model's whole output is one such number per token: the chance of " Paris" *given* "The capital of France is".
- **Softmax** turns raw scores into probabilities. In the figure, scores 2.0, 1.0 and 0.0 become 0.665, 0.245 and 0.090: the biggest score gets the biggest share.
- **Logarithms** stop numbers vanishing. A sentence's chance is its tokens' chances multiplied, and a thousand factors of 0.1 round to 0 on a computer. Adding their logs gives about −2,302 instead.
- **Log-probabilities** are always 0 or below; closer to 0 means more likely.
- **Why it matters:** temperature reshapes the softmax (§4.1), and the training loss is the negative log-probability of the right token (§5.2). **Rule of thumb:** to combine probabilities, add their logs instead of multiplying: same answer, no rounding to 0.

**Example —** P(" is" | "The capital of France") = 0.6 and P(" Paris" | "The capital of France is") = 0.92. The chance of both is 0.6 × 0.92 = 0.552. In logs: −0.511 + (−0.083) = −0.594, the same thing written as a sum.

> **Maths in one line:** $\text{softmax}(z)_i = e^{z_i}/\sum_j e^{z_j}$ — raise e to each score, then divide by the total.

> **Gotchas**
> - Only the differences between scores matter. Add 10 to every score and softmax gives the same probabilities.
> - A high probability is the model's confidence, not proof that the answer is true.

> **30-second answer:** "The model outputs P(next token | text so far). Softmax turns its scores into probabilities: exponentiate, then divide by the sum. We work with log-probabilities because multiplying thousands of small probabilities underflows to zero, while adding their logs is stable."

### Check yourself

<details>
<summary><strong>Q1 · A base model is asked "What is the capital of France?" and replies "What is the capital of Germany?". Is it broken?</strong></summary>

No. A base model only continues text, and on the web a question is often followed by more questions, as on a quiz page. Fine-tuning on example conversations, then preference tuning, teach it to answer instead. It is still predicting the next token.

</details>

<details>
<summary><strong>Q2 · The scores are " Paris" 2.0, " Lyon" 1.0, " Nice" 0.0. What does softmax give, and what changes if you add 10 to every score?</strong></summary>

e² = 7.389, e¹ = 2.718 and e⁰ = 1, total 11.107, so the probabilities are 0.665, 0.245 and 0.090. Adding 10 changes nothing: every value is multiplied by the same e¹⁰, which cancels when you divide by the total.

</details>

<details>
<summary><strong>Q3 · Why do LLMs work with log-probabilities instead of probabilities?</strong></summary>

A sentence's probability is many small probabilities multiplied together. For 1,000 tokens of about 0.1 each, that is so small the computer stores it as 0. Adding the logs gives about −2,302 instead, which is easy to store and to learn from.

</details>

<details>
<summary><strong>Q4 · How much memory do a 70B model's weights need?</strong></summary>

At 2 bytes per parameter, 70 billion × 2 = 140 GB, so at least two 80 GB GPUs just to load it, before any working memory for generating text.

</details>

## 2 · From Text to Numbers

A neural network only does arithmetic, so words must become numbers first. A **tokenizer** cuts text into small pieces and numbers them; an **embedding table** turns each number into a list of numbers the model can learn from.

### 2.1 What happens to your text inside an LLM?

**In short:** Text becomes tokens, tokens become vectors, Transformer blocks improve the vectors, and the last vector becomes a probability for every possible next token. Picture an assembly line: your question goes in at one end, one new token comes out at the other.

![The prompt "What is the capital of France?" passes four stations. 1, Tokenize: 7 tokens with GPT-2 ids 2061, 318, 262, 3139, 286, 4881, 30; shape (7,). 2, Embed: each id picks one row of a V × d table; shape (7, d). 3, Transformer blocks, repeated L times: tokens exchange information and each vector is refined; shape still (7, d). 4, Score: the last token's vector becomes V logits and softmax gives probabilities; shape (V,). " Paris" (id 6342) is picked and appended; for the next token only the new token runs through the blocks, and earlier tokens' work is reused from the KV cache.](diagrams/llm17_s2_journey.svg)

*In GPT-2 small, the 7 tokens become a 7 × 768 grid that passes through 12 blocks; the last row becomes 50,257 logits. Notice that the shape never changes inside the blocks.*

- **Tokenize** (§2.2): cut the text into n tokens, each with a whole-number **token id**. Shape (n,).
- **Embed** (§2.3): each id picks one row of a table, d numbers long. Shape (n, d).
- **Transform** (§3): L identical blocks let the tokens share information and improve each vector. The shape stays (n, d), which is why the blocks can be stacked.
- **Score and pick** (§4.1, §4.2): the last vector becomes V logits, one per vocabulary token, then probabilities. One token is picked and appended.
- **Go again, cheaply:** only the new token goes through the blocks; earlier tokens' attention work is reused from the **KV cache** (§4.3).
- **Why it matters:** the **context window** is the most tokens a model can handle at once, prompt and reply together: 128K for Llama 3.1. d, L and V set the model's size and speed.

| Model | d (vector size) | Blocks L | Vocabulary V |
|---|---|---|---|
| GPT-2 small | 768 | 12 | 50,257 |
| Llama 3 8B | 4,096 | 32 | 128,256 |
| Llama 3.1 405B | 16,384 | 126 | 128,256 |

> **Gotchas**
> - Token ids, and token counts, belong to one tokenizer. GPT-4o's ids for the same question are [4827, 382, 290, 9029, 328, 10128, 30]. Feed GPT-2's ids to another model and it reads nonsense.
> - Training is not one token at a time. Generation scores only the last position; training scores every position at once (§3.5).
> - The context window includes the reply. A 128K window holding 127K tokens of prompt leaves about 1K for the answer.

> **30-second answer:** "Text becomes n token ids; each picks a d-dimensional embedding, giving an n × d matrix. L Transformer blocks refine it, keeping the shape. The last vector becomes V logits, then probabilities. We append one token, and the KV cache means only it is processed next."

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: the journey of "What is the capital of France?" through an LLM. Tokenization gives 7 GPT-2 ids (2061, 318, 262, 3139, 286, 4881, 30), shape (7,); embedding gives (7, d); Transformer layers keep (7, d); the last vector gives logits (V,) then probabilities (V,); the model picks Paris (id 6342), appends it and repeats. Table of d and layers for GPT-2 small, Llama 3 8B and Llama 3.1 405B.](diagrams/llm17_info_journey_of_text_ai.png)

</details>

### 2.2 What is a token, and why does it matter?

**In short:** A **token** is the unit an LLM reads and writes: a word, part of a word or a symbol, each with an integer id. A **tokenizer** cuts text into tokens from a fixed vocabulary; most LLMs learn their word pieces with **byte-pair encoding (BPE)**.

![BPE trained on the toy corpus low ×5, lower ×2, newest ×6, widest ×3, with </w> marking the end of a word. At the start each word is single characters. After merges 1–3 (e+s, es+t, est+</w>, 9 each) newest and widest end in est</w>. After all 9 merges (then l+o, lo+w 7 each; n+e, ne+w, new+est</w> 6 each; low+</w> 5) the words read low</w> | low e r </w> | newest</w> | w i d est</w>. Ties go to the pair seen first.](diagrams/llm17_s2_bpe_merges.svg)

*BPE on a toy corpus: frequent pairs merge first. Merges 1–3 build the ending `est</w>`; by merge 9, "low" and "newest" are single tokens.*

- **Word pieces:** GPT-4o's tokenizer keeps "the" whole but cuts "tokenization" into `token` + `ization`. The model sees only the ids, never letters or words.
- **Rule of thumb:** in English, 1 token ≈ 4 characters ≈ 0.75 words, so 1,000 words ≈ 1,300 tokens. Code, numbers and other languages need more.
- **Why it matters:** you pay **per token**, the **context window** is counted in tokens, and every output token takes **time**.
- **How BPE learns:** start from single characters, merge the most common neighbouring pair into a new token, and repeat until the vocabulary is big enough. Encoding new text replays the merges in order.
- **Byte-level BPE** (GPT-2 onwards, Llama 3) starts from the 256 byte values instead, so any text in any language can be encoded.
- **Frozen with the model:** the tokenizer is built from sample text before training. Changing it means retraining the model.

| Unit | Vocabulary size | Tokens per sentence | Problem |
|---|---|---|---|
| Characters or bytes | 100–256 | very many | long sequences of low-meaning tokens |
| **Subwords** | **30K–260K** | **moderate** | **the sweet spot** |
| Whole words | millions | fewest | typos and new names are unknown |

> **Gotchas**
> - **Spaces are part of tokens.** `hello`, ` hello` and `Hello` are three different ids, so don't end a prompt with a stray space.
> - **Numbers split oddly.** GPT-2 cuts `12345678` into `123|45|678`; GPT-4 and GPT-4o cut it into `123|456|78`. Long arithmetic suffers.
> - **Letters are hidden.** To GPT-4o, "strawberry" is three tokens, not ten letters.

> **30-second answer:** "A token is a word piece with an integer id, about four characters of English. Most LLMs build their vocabulary with byte-level BPE, so any text can be encoded. Tokens matter because price, context limits and speed are all measured in tokens, and the model sees tokens, not letters."

<details>
<summary><strong>Go deeper</strong> — BPE step by step · WordPiece and Unigram</summary>

**Train once, then encode.**

1. **Train.** Start from single characters. Merge the most common neighbouring pair into one new symbol; repeat until the vocabulary is big enough. The ordered list of merges *is* the tokenizer.
2. **Encode.** Split new text into characters and replay the merges in the order they were learned.

**Vocabulary size** = the starting symbols + one token per merge + special tokens. GPT-2: 256 bytes + 50,000 merges + 1 = 50,257.

**Encoding goes by merge rank.** Keep applying the earliest-learned merge that fits. A common slip is to merge the pair most frequent *in the new word* instead.

**Example —** Train BPE on the toy corpus in the figure (Sennrich et al., 2016), where `</w>` ends a word. Then encode four new words:

| New word | Tokens | Why |
|---|---|---|
| `lowest` | `low` + `est</w>` | built from two learned pieces |
| `slow` | `s` + `low</w>` | `low</w>` is a learned whole-word token |
| `newer` | `new` + `e` + `r` + `</w>` | `e r` (2 times) was never merged |
| `zest` | `<unk>` + `est</w>` | `z` never appeared in training |

**Byte-level BPE** fixes `zest`: it starts from the 256 byte values, so no character is ever unknown.

| Algorithm | Builds the vocabulary by | Used by |
|---|---|---|
| **BPE** | merging the most frequent pair | GPT family, Llama 3, Qwen, DeepSeek |
| **WordPiece** | merging the pair with the highest count(ab) ÷ (count(a) × count(b)) | BERT (`play` + `##ing`) |
| **Unigram LM** | starting huge and pruning the least useful tokens | T5, ALBERT |

</details>

<details>
<summary><strong>Go deeper</strong> — special tokens · spaces · vocabulary size · languages</summary>

**Special tokens** are reserved ids with a fixed job, never produced by normal text. A chat model's **chat template** wraps each conversation in them:

| Token | Job |
|---|---|
| `<\|endoftext\|>` (GPT-2, id 50256) | ends a document; the model emits it to stop |
| `<\|begin_of_text\|>`, `<\|start_header_id\|>`, `<\|eot_id\|>` (Llama 3) | start of text, speaker header, end of turn |
| `<\|im_start\|>`, `<\|im_end\|>` (ChatML, used by Qwen) | start and end of one chat turn |
| `[CLS]`, `[SEP]`, `[MASK]`, `[PAD]` (BERT) | summary slot, separator, hidden word, padding |

**Spaces.** Text is first split at spaces, digits and punctuation, so merges never cross them. GPT-style tokenizers attach the space to the next word (` hello`); **SentencePiece** (Llama 1 and 2, T5, Gemma) writes it as `▁`.

**Vocabulary size is a trade-off.** Bigger means fewer tokens per text, but a bigger embedding table and rarer, less-trained tokens. BERT 30,522 → GPT-2 50,257 → GPT-4 about 100K → Llama 3 128,256 → GPT-4o about 200K → Gemma 3 about 262K. Llama 3 fits 3.94 English characters into a token against Llama 2's 3.17: about 20% fewer tokens.

**Other languages cost more.** One greeting, in tokens:

| Text | GPT-2 | GPT-4 | GPT-4o |
|---|---|---|---|
| Hello world | 2 | 2 | 2 |
| Привет, мир (Russian) | 12 | 6 | 4 |
| 你好世界 (Chinese) | 8 | 5 | 2 |
| नमस्ते दुनिया (Hindi) | 23 | 13 | 5 |

</details>

<details>
<summary><strong>Recap card</strong> — BPE step by step · special tokens and gotchas</summary>

![Infographic on byte-pair encoding: the corpus low ×5, lower ×2, newest ×6, widest ×3 with 9 merges (e+s, es+t, est+</w>, l+o, lo+w, n+e, ne+w, new+est</w>, low+</w>) and counts 9, 9, 9, 7, 7, 6, 6, 6, 5; encoding lowest = low + est</w>, newer = new + e + r + </w>, slow = s + low</w>, zest = <unk> + est</w>, fixed by byte-level BPE; a BPE vs WordPiece vs Unigram table.](diagrams/llm17_info_bpe_tokenization_ai.png)

![Infographic on special tokens and tokenizer gotchas: Llama 3 chat-template tokens, strawberry split as st + raw + berry, 12345678 split by GPT-2 as 123|45|678 and by cl100k and o200k as 123|456|78, tokens needed for one greeting in six languages (Hindi 23, 13, 5), and vocabulary sizes from BERT 30,522 to Gemma 3 about 262K.](diagrams/llm17_info_special_tokens_and_gotchas_ai.png)

</details>

### 2.3 What is an embedding, and how does it capture meaning?

**In short:** An **embedding** is a learned list of d numbers (a vector) for each token. The model looks up the token's id in a table, and tokens used in similar ways get vectors that point the same way.

![Left: a toy embedding table E with 6 rows (king, queen, man, woman, dog, cat) and 4 columns of made-up numbers; the id of "king" picks the row 0.9, 0.4, 0.9, 0.0. Right, drawn to scale: king and queen are 36 degrees apart, cosine 0.807; king and dog 86 degrees apart, cosine 0.065. Cosine = 1.37 ÷ (1.334 × 1.273) = 0.807.](diagrams/llm17_s2_cosine.svg)

*king and queen point almost the same way; king and dog are nearly at right angles.*

![Two panels plotting "bank" on made-up money and nature axes. Left, the embedding table: in both "The bank by the river was steep." and "The bank approved the loan." bank is the same vector, cosine 1.00. Right, after the Transformer blocks: the river sentence's bank points towards nature and the loan sentence's bank towards money, cosine 0.22.](diagrams/llm17_s2_static_contextual.svg)

*Notice the cosine for "bank": 1.00 in the table, 0.22 after the blocks.*

- **Ids are just labels:** id 4881 (" France") is no closer in meaning to 4882 than to 7. The model needs numbers where similar meanings look alike.
- **A lookup table:** the **embedding matrix** E has V rows, one per token, and d columns. d, also called **d_model**, is the model's width, used by every block. Embedding a token just picks its row, so 7 ids give a 7 × d matrix.
- **Learned, not designed:** E starts random and is trained like every other weight. Tokens used in similar ways end up pointing in similar directions.
- **Cosine similarity** compares two vectors by direction only: 1 for the same direction, 0 for unrelated, −1 for opposite.
- **Static, then contextual:** the table gives "bank" the same row in every sentence. Attention then mixes each token with its neighbours (§3.1), so a river "bank" and a loan "bank" leave the blocks as different vectors.
- **Two kinds:** this table gives **token embeddings** *inside* the LLM. A separate **embedding model** turns a whole sentence or document into one vector, used for search, RAG, clustering and de-duplication ([Ch 28](#content/28_semantic_search)).
- **Why it matters:** the table can be a big share of a small model's parameters. The output layer needs a second V × d matrix to score tokens; reusing E there, called **weight tying** (§7.1), saves those parameters.

| Model | V × d | Table size | Share of all parameters |
|---|---|---|---|
| GPT-2 small | 50,257 × 768 | 38.6 million | 31% of 124 million |
| Llama 3 8B | 128,256 × 4,096 | 525.3 million | 6.5% of 8 billion |

> **Maths in one line:** $\cos(a,b) = \dfrac{a\cdot b}{\lVert a\rVert\,\lVert b\rVert}$ — the dot product ([Ch 06](#content/06_math_fundamentals)) with both lengths divided out, so only the angle matters.

> **Gotchas**
> - Compare embeddings with cosine, not the raw dot product: a long vector wins a dot product just by being long.
> - The table holds no word order. "dog bites man" and "man bites dog" get the same three vectors; position is added later (§3.4).
> - For search, documents and queries must be embedded in the **same embedding space**, usually by the same model. Store the model's name with each vector; switching models means re-embedding everything.

> **30-second answer:** "Each token id picks a row of a learned V × d table, so tokens used alike end up pointing the same way. We compare them with cosine similarity, which looks only at direction. The vectors start static, with 'bank' the same everywhere, and attention makes them contextual."

<details>
<summary><strong>Go deeper</strong> — the cosine worked out · embedding models for search · new tokens · older word vectors</summary>

**The cosine, worked out.** Toy vectors: king = [0.9, 0.4, 0.9, 0], queen = [0.9, −0.4, 0.8, 0.1], dog = [0, 0.2, 0, 0.9]. king · queen = 0.81 − 0.16 + 0.72 + 0 = 1.37. Divide by the lengths, 1.334 and 1.273, and the cosine is **0.807**: close. king · dog is only 0.08, so their cosine is **0.065**: almost unrelated.

**Embedding models for search.** Their vectors typically have 256 to 3,072 numbers: more numbers capture more meaning but cost more storage and slower search. One million vectors of 1,024 numbers at 4 bytes each take about 4 GB; storing each number in 1 byte (int8) cuts that by 4, and 1 bit (binary) by 32. Some models let you keep just the first part of each vector with little quality loss (**Matryoshka** embeddings). A few families share one space across sizes: as of 2026, Voyage 4's large, base, lite and nano models are interchangeable, so you can index documents with the large model and embed queries with a small, cheap one.

**New special tokens** need new rows, which start random and mean nothing until trained.

**Older word vectors.** word2vec (2013) and GloVe (2014) give one static vector per word, like an LLM's input table; ELMo and BERT made them contextual. word2vec's famous king − man + woman ≈ queen holds only for some word sets, and only once the input words are excluded from the answers: intuition, not a law.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic on embeddings: a token id picks one row of the table E (V rows, d columns); a toy 6 × 4 table for king, queen, man, woman, dog and cat; cos(king, queen) = 0.807 at about 36 degrees and cos(king, dog) = 0.065 at about 86 degrees; king − man + woman lands on queen (cosine 0.997); weight tying reuses the same V × d matrix at input and output; table sizes for six models.](diagrams/llm17_info_embeddings_ai.png)

</details>

### Check yourself

<details>
<summary><strong>Q1 · After the model picks " Paris", does it run the whole prompt through the model again?</strong></summary>

No. Only the new token goes through the blocks; earlier tokens' attention work comes from the KV cache (§4.3). But the text still grows, so prompt plus reply must fit in the context window.

</details>

<details>
<summary><strong>Q2 · In the toy BPE corpus, why is the first merge `e s` and not `w e`?</strong></summary>

Pairs are counted across the corpus, weighted by word frequency. `e s` appears 9 times ("newest" 6 + "widest" 3); `w e` only 8 ("lower" 2 + "newest" 6). `s t` and `t </w>` also reach 9, but ties go to the pair seen first.

</details>

<details>
<summary><strong>Q3 · Why might a model miscount the r's in "strawberry", and what helps?</strong></summary>

It never sees the letters: GPT-4o's tokenizer gives three ids, `st`, `raw` and `berry`. Ask it to spell the word out first, so each letter becomes its own token, or let it use a code tool.

</details>

<details>
<summary><strong>Q4 · Is "bank" the same vector in "The bank by the river was steep." and "The bank approved the loan."?</strong></summary>

In the embedding table, yes: same id, same row, cosine 1. After the blocks, no: attention has mixed in "river" or "loan", so the vectors point different ways. That is static versus contextual.

</details>

## 3 · The Transformer, Simply

A **Transformer** is the network inside every modern LLM: a tall stack of identical **blocks**. In each block, every token first gathers information from the other tokens, then is processed on its own.

### 3.1 What is self-attention, in plain English?

**In short:** Self-attention lets each token look at the other tokens and pull in the information that matters to it. So the same word gets a different vector in each sentence.

![The word "bank" in "The bank by the river was steep." sends arrows to every other word; arrow thickness shows its attention weight: river 60%, steep 17%, by 8%, and 5% each for The, the and was. Its new vector is the weighted mix, so it now means river bank.](diagrams/llm17_attention_bank.svg)

*"bank" gives most of its attention to "river" and "steep", so it now means a river bank. The weights are illustrative.*

- **The problem:** "bank" starts with the same vector, its embedding (§2.3), in "the bank by the river" and "the bank approved the loan". It needs its neighbours to know which bank it is.
- **Three steps for every token:** **score** each token, itself included (how relevant is it to me?); **weigh**: softmax turns the scores into **attention weights**, positive and adding up to 1; **mix**: take the weighted average of what the tokens offer.
- **The result** is a **contextual vector**: the word's meaning in *this* sentence.
- **All at once:** every token does this at the same time, not word by word like the older recurrent networks (RNNs). That is why Transformers train fast on GPUs.
- **Why it matters:** n tokens make n × n scores, 1 million for 1,000 tokens. This is one reason long prompts cost so much time and memory (§7.5).
- **Rule of thumb:** double the text and the attention work goes up four times.

**Example —** give each word two made-up features, [money, nature]; small words are about [0, 0].

| Sentence | Biggest weights | New vector for "bank" |
|---|---|---|
| The bank by the river was steep. | river [0, 1] gets 0.60 · steep [0, 0.8] gets 0.17 | 0.60 × [0, 1] + 0.17 × [0, 0.8] = **[0, 0.736]**: nature |
| The bank approved the loan. | loan [1, 0] gets 0.60 | 0.60 × [1, 0] = **[0.6, 0]**: money |

> **Gotchas**
> - The weights are not stored in the model. They are computed fresh for every input; only the recipe is learned (§3.2).
> - In an LLM a token sees only the tokens before it (§3.5). The figure shows the two-way version, as in BERT. In an LLM, "bank" can't see "river"; instead "river" looks back at "bank".
> - A big weight shows where information came from, not why the model answered. Attention maps are not explanations (Jain & Wallace, 2019).

> **30-second answer:** "Self-attention turns each token's fixed embedding into a contextual vector. Each token scores the others, softmax turns the scores into weights, and it takes the weighted average of what they offer. All positions run in parallel, which suits GPUs, but the cost grows with the square of the length."

### 3.2 How do queries, keys and values work?

**In short:** Each token makes three vectors: a **query** (what am I looking for?), a **key** (what do I contain?) and a **value** (what do I pass on?). A token matches its query against every key, and the best matches decide whose values it takes.

![Worked attention for the token "The" in "The cat sat" with d_k = 4: its query [1, 1, 0, 0] is compared with the keys [1, 1, 0, 0], [0, 1, 1, 0] and [1, 0, 0, 1]; dot products 2, 1, 1; divided by 2 gives 1, 0.5, 0.5; softmax gives 0.452, 0.274, 0.274; the weighted sum of the values [1, 0], [0, 1], [1, 1] is [0.726, 0.548].](diagrams/llm17_qkv_pipeline.svg)

*"The" scores every key, scales, turns the scores into weights and mixes the values.*

- **Like a library:** the query is your search, the keys are the labels on the spines, and the values are what is inside the books.
- **Learned matrices** $W_Q$, $W_K$ and $W_V$ turn each token's vector into its query, key and value.
- **Four steps:** (1) **score**: dot my query with every key, large when they point the same way; (2) **scale**: divide by $\sqrt{d_k}$, the key length; (3) **softmax** the scores into weights that add up to 1; (4) **mix**: add up the values, each times its weight.
- **Why divide by √d_k:** longer vectors give bigger dot products, and big scores make softmax all-or-nothing, so almost no gradient flows back. Scaling keeps scores near ±1.
- **In one formula:** $\text{softmax}\big(QK^\top/\sqrt{d_k}\big)\,V$.
- **Why it matters:** while an LLM writes, it keeps every past token's keys and values, the KV cache (§4.3), which often sets the memory a long chat needs.

**Example —** "The cat sat" with tiny made-up vectors: $d_k = 4$, values of 2 numbers, and each query equal to its key.

| Token | query = key | value |
|---|---|---|
| The | [1, 1, 0, 0] | [1, 0] |
| cat | [0, 1, 1, 0] | [0, 1] |
| sat | [1, 0, 0, 1] | [1, 1] |

Follow "The" in the figure. Only the softmax needs a calculator: $e^{1} = 2.718$ and $e^{0.5} = 1.649$ twice, total 6.016.

> **Gotchas**
> - It is $QK^\top$, not $QK$: [n, d_k] times [d_k, n] gives the [n, n] score table. Softmax then runs along each row.
> - Scale by $\sqrt{d_k}$, one head's key length (§3.3), not by $\sqrt{d_\text{model}}$.
> - Query = key only in our toy. Real $W_Q$ and $W_K$ differ, so "A attends to B" does not mean "B attends to A".

> **30-second answer:** "Three learned matrices give each token a query, a key and a value. Each query is dotted with every key, divided by √d_k so softmax doesn't saturate, and softmaxed into weights. The output is the weighted sum of the values."

<details>
<summary><strong>Go deeper</strong> — where √d_k comes from · scaling in numbers · the cost</summary>

**Where √d_k comes from.** If the numbers in q and k have mean 0 and variance 1, each product $q_i k_i$ has variance 1. A sum of $d_k$ of them has variance $d_k$, so its standard deviation is $\sqrt{d_k}$. Dividing by $\sqrt{d_k}$ brings the variance back to 1.

**Scaling in numbers.** One query against 8 random keys, averaged over many trials:

| $d_k$ | spread of raw scores | top weight, not scaled | top weight, scaled |
|---|---|---|---|
| 4 | about ±2 | 0.52 | 0.34 |
| 64 | about ±8 | 0.87 | 0.36 |
| 512 | about ±23 | 0.95 | 0.35 |

**A hand check.** At $d_k = 64$, scores are typically 4 times larger than at $d_k = 4$, because $\sqrt{64/4} = 4$. Raw scores [8, 4, 4] give weights 0.965 / 0.018 / 0.018, nearly one-hot. Divide by $\sqrt{64} = 8$ and you are back at [1, 0.5, 0.5].

**How much gradient survives.** One measure is $\sum_i p_i(1-p_i)$; 0 means fully saturated. In the 8-key trial at $d_k = 512$ it is 0.07 without scaling and 0.77 with it.

**The cost.** The scores and the weighted sum are two matrix products of size n × n × d, so time grows as $n^2 d$. Memory goes to the n × n table. FlashAttention (§7.4) gets the same result without ever storing it.

</details>

### 3.3 Why use multiple attention heads?

**In short:** **Multi-head attention** runs several smaller attentions, called **heads**, side by side, so one layer can follow several kinds of relation at once.

![Multi-head attention with d_model 512 and 8 heads: Q, K and V (n × 512 each) are cut into 8 slices of 64; each slice goes to its own head with its own n × n weights; the 8 outputs are concatenated back to n × 512 and mixed by W_O (512 × 512); the output is n × 512. Parameters: 4 × 512 × 512 = 1,048,576 for any number of heads.](diagrams/llm17_multi_head.svg)

*Each head attends on its own slice; the results are glued back together and mixed by W_O.*

- **One head, one pattern:** in "The cat sat because it was tired", "it" needs both the noun it refers to and its neighbours. One attention gives one pattern of focus; separate heads can follow each.
- **Split:** in the original Transformer, $d_\text{model}$ = 512 and h = 8. Q, K and V are each cut into 8 slices of $d_\text{head}$ = 64 numbers, and each head attends on its own slice, scaling by $\sqrt{64}$ = 8.
- **Glue and mix:** the 8 outputs are concatenated (glued side by side) back into 512 numbers, then mixed by the **output projection** $W_O$, so the heads can combine what they found.
- **Why it matters:** more heads add no weights, but each head keeps its own n × n score table, so memory grows. To save memory while generating, many current models let several query heads share one set of keys and values (GQA, §7.2).
- **Rule of thumb:** $d_\text{head} = d_\text{model}/h$; 64 and 128 are common head sizes.

**Example —** count the weights. $W_Q$, $W_K$, $W_V$ and $W_O$ are each $d_\text{model} \times d_\text{model}$, so attention has $4\,d_\text{model}^2$ weights per layer, whatever h is (ignoring small bias terms):

| Model | $d_\text{model}$ | heads × $d_\text{head}$ | $4\,d_\text{model}^2$ per layer |
|---|---|---|---|
| Original Transformer | 512 | 8 × 64 | 1,048,576 |
| GPT-2 small | 768 | 12 × 64 | 2,359,296 |
| Llama 2 7B | 4,096 | 32 × 128 | 67,108,864 |

Across Llama 2 7B's 32 layers that is about 2.1 billion weights, roughly a third of the model.

> **Gotchas**
> - Heads are slices, not copies. Adding heads makes each one narrower; it does not make the layer bigger.
> - Don't forget $W_O$. It holds a quarter of attention's weights and is where the heads' findings are combined.
> - Head "roles" are mostly a story. A few heads have clear jobs, such as **induction heads** that copy a pattern seen earlier. Many are hard to interpret, and some can be removed with little loss.

> **30-second answer:** "Multi-head attention splits each token's vector into h slices, runs attention on each slice separately, glues the results back together and mixes them with W_O. The weights stay 4·d_model² whatever h is; you get several attention patterns per layer, each with its own score table."

<details>
<summary><strong>Go deeper</strong> — the shape walk-through interviewers watch</summary>

For n tokens, $d_\text{model}$ = d and h heads:

| Step | What happens | Shape |
|---|---|---|
| 1 | token vectors X | [n, d] |
| 2 | Q, K, V = X·W_Q, X·W_K, X·W_V | [n, d] each |
| 3 | split into heads, head axis first | [h, n, d/h] |
| 4 | scores per head, ÷ √(d/h) | [h, n, n] |
| 5 | softmax each row, times V | [h, n, d/h] |
| 6 | concatenate the heads | [n, d] |
| 7 | output projection W_O | [n, d] |

The classic slip is step 3: cut the wrong way and the shapes still look right, but tokens and heads get mixed. Say it as "split each token's vector into h slices, then group the slices by head".

Follow-up: *"Why one big W_O, not one per head?"* It is the same thing: each head's own block of output weights, summed.

</details>

### 3.4 How does the model know word order?

**In short:** Attention on its own sees the input as a bag of tokens, so word order has to be supplied. A **positional encoding** tells each token where it sits.

![Top: "dog bites man" and "man bites dog" both reach attention as the same bag of tokens, so "dog" gets the same vector in both sentences. Bottom: with positions attached (dog·0, bites·1, man·2 versus man·0, bites·1, dog·2), the two "dog" tokens get different vectors.](diagrams/llm17_order_blind.svg)

*Without positions, both sentences are the same bag. With positions, the two "dog"s differ.*

- **The problem:** "dog bites man" and "man bites dog" use the same tokens, so attention alone gives "dog" the same output in both. In maths terms, attention is **permutation-equivariant**: shuffle the tokens and the outputs just shuffle with them.
- **Two ways in:** **add** a position vector to each token once, before the first block; or **rotate** each query and key by its position, inside every attention layer.
- **RoPE** (rotary position embedding) is today's default. Each query and key is turned by an angle that grows with its position, so their score depends only on the **gap** between them. This **relative position** is what language mostly needs ("the word two to my left").
- **Values stay untouched:** RoPE never rotates values or embeddings. Position should change *who* you attend to, not *what* you copy.
- **Why it matters:** the position method limits how long a text the model can read. Stretching a model to a longer context window means changing how it encodes positions (§7.5).

![Three circles for a toy RoPE with 30° per position: query at position 2 and key at position 1 are 30° apart, score cos 30° = 0.866; query at 5 and key at 4 are also 30° apart, score 0.866; query at 4 and key at 1 are 90° apart, score 0.](diagrams/llm17_rope.svg)

*Same gap, same score, wherever the pair sits; a bigger gap gives a different score.*

| Method | Idea | Used by |
|---|---|---|
| Sinusoidal (2017) | add a fixed pattern of waves, like clock hands turning at different speeds | original Transformer |
| Learned absolute | add a learned vector per position, from a fixed-size table | GPT-2, BERT |
| **RoPE** (rotary) | rotate each query and key by an angle that grows with position | Llama, Gemma, Qwen, Mistral, DeepSeek |
| ALiBi | subtract a penalty from scores that grows with distance | BLOOM, MPT |

> **Gotchas**
> - A learned position table stops at its last row. GPT-2's has 1,024 rows, so a 1,025th token has no position vector.
> - RoPE alone does not reach past the trained length. That needs rescaled angles and usually a short extra training run (§7.5).

> **30-second answer:** "Attention ignores order, so positions must be supplied. The original Transformer added sine waves; GPT-2 and BERT learned position vectors. Most LLMs now use RoPE, rotating queries and keys so scores depend on relative distance."

<details>
<summary><strong>Go deeper</strong> — why RoPE keeps only the gap</summary>

**A worked example.** Start with q = k = [1, 0] and turn 30° per position. A query at 2 and a key at 1 sit at 60° and 30°. Move both three places on, to 150° and 120°: still 30° apart, so the score stays cos 30° = 0.866. Only the gap counts.

**In maths:** $(R_m q)\cdot(R_n k) = q \cdot (R_{n-m}\,k)$. Turning q by position m and k by position n gives the same score as turning only k by the gap n − m.

**Why a clock?** The sinusoidal pattern uses many waves, from fast to slow, like the hands of a clock. Together, their angles are unique for every position.

</details>

### 3.5 What is the causal mask, and why is it needed?

**In short:** A **causal mask** stops each token from attending to the tokens after it. An LLM writes left to right, so in training it must never see the future either.

![Three 3 by 3 grids for "The cat sat". Scores plus mask: minus infinity above the diagonal. Causal weights after softmax: The 1, 0, 0; cat 0.378, 0.622, 0; sat 0.307, 0.186, 0.507. No mask, as in an encoder: The 0.452, 0.274, 0.274; cat 0.307, 0.507, 0.186; sat 0.307, 0.186, 0.507.](diagrams/llm17_causal_mask.svg)

*With the mask, each row sees only the past. Without it (right), "The" and "cat" read from later tokens.*

- **No peeking:** when the model predicts token 5, token 6 does not exist yet. If training let tokens look ahead, the model would learn to copy the next word instead of predicting it. In §3.2, "The" took 27% of its weight from "sat": exactly that peek.
- **How:** add **−∞** to every score above the diagonal, before the softmax. Since $e^{-\infty} = 0$, blocked cells get exactly 0 and each row still sums to 1.
- **Who uses it:** **decoders** such as GPT, Llama and Gemini. **Encoders** such as BERT have no mask, so they read text well but can't generate it. **Encoder–decoder** models such as T5 combine the two (§6.1).
- **Training bonus:** each position sees only its past, so one pass over n training tokens gives n next-token predictions at once. Feeding in the true text like this is **teacher forcing**.
- **Why it matters:** this is why training is fast and parallel while generation is slow. Generation has no true text to feed in, so it runs one pass per new token (§4.2).

![The input "The cat sat on the" (positions 0 to 4) goes through the Transformer with a causal mask in one forward pass; the positions predict cat, sat, on, the and mat. A brace shows that position 2 sees only "The cat sat" when it predicts "on".](diagrams/llm17_teacher_forcing.svg)

*Position 2 sees only "The cat sat", so predicting "on" is a fair test.*

**Example —** the scores from §3.2, masked:

| Token | scaled scores | after the mask | weights | output |
|---|---|---|---|---|
| The | 1, 0.5, 0.5 | 1, −∞, −∞ | 1, 0, 0 | [1, 0] |
| cat | 0.5, 1, 0 | 0.5, 1, −∞ | 0.378, 0.622, 0 | [0.378, 0.622] |
| sat | 0.5, 0, 1 | nothing to mask | 0.307, 0.186, 0.507 | [0.814, 0.693] |

"The" can now only copy its own value. "sat" is last, so nothing changes for it.

> **Gotchas**
> - Mask before the softmax, with −∞ or a very large negative number. Zeroing weights after the softmax leaves rows that no longer sum to 1.
> - "Causal" does not mean the model ignores the prompt. The last prompt token sees the whole prompt.
> - A **padding mask** is a different thing: it hides the filler tokens that make a batch of texts the same length.

> **30-second answer:** "Decoders add −∞ above the diagonal before the softmax, so each token sees only the past, just like generation. One training pass then predicts every position: teacher forcing. Encoders like BERT have no mask."

### 3.6 What is inside one Transformer block?

**In short:** A **block** does two things in turn: **attention**, where tokens share information, then a **feed-forward network (FFN)**, where each token is processed alone. Stack many identical blocks and you have the core of an LLM.

![A Transformer block as a vertical residual stream carrying x of shape n × d_model. A copy goes through Norm and causal multi-head attention (about 4d² parameters) and is added back; another copy goes through Norm and the feed-forward network, d to 4d to d (about 8d² parameters), and is added back. About 12d² parameters per block; the output keeps the same shape and the block repeats L times: 12 in GPT-2 small, 96 in GPT-3, 126 in Llama 3.1 405B.](diagrams/llm17_block.svg)

*The residual stream runs straight down; each sub-layer adds to it, so the shape never changes.*

- **Residual stream:** each token carries one vector of size $d_\text{model}$ through the network. Each step **adds** to it (the **residual connection**), so it learns a *correction*, like notes in the margin instead of a rewritten page.
- **Norm → attention → add:** **layer normalisation** rescales each token's vector to a standard size, keeping the numbers stable. Causal multi-head attention then mixes information across tokens.
- **Norm → FFN → add:** the FFN widens each vector from d to 4d numbers, applies a nonlinearity, and shrinks it back to d.
- **Built to stack:** the shape never changes and gradients flow straight down the stream, so 100+ blocks can stack. After the last one, the **unembedding** matrix turns each vector into next-token scores (§4.1).
- **Why it matters:** each block has about **12d² weights**, so d and the number of blocks give a model's size and memory.
- **In one line of maths:** $x \leftarrow x + \text{Attn}(\text{Norm}(x))$, then $x \leftarrow x + \text{FFN}(\text{Norm}(x))$.

![Two panels over the tokens "The cat sat on". Left, attention: arrows from The, cat and sat meet in a weighted sum that flows into "on". Right, feed-forward network: each token's vector goes straight up into its own copy of the same FFN, with no arrows between tokens.](diagrams/llm17_across_vs_per_token.svg)

*Attention moves information between positions; the FFN works on each position alone.*

**Example —** where the parameters live, with $d = d_\text{model}$:

| Part | Parameters |
|---|---|
| attention: $W_Q, W_K, W_V, W_O$ | $4d^2$ |
| FFN: d → 4d and 4d → d | $8d^2$ |
| two norms | $2d$ (tiny) |
| **one block** | **≈ 12d²** |

On GPT-3 (d = 12,288 and L = 96 blocks): 12 × 96 × 12,288² ≈ 173.9 billion. The token embedding table adds about 0.6 billion (50,257 × 12,288), giving the famous "175B".

> **Gotchas**
> - Attention mixes across tokens; the FFN never sees other tokens. Swapping these is the classic slip.
> - The FFN holds about two thirds of each *block's* parameters, not of the whole model; the embeddings come on top.
> - The 2017 block normalised *after* each add (post-norm). Today's models normalise *before* each sub-layer (pre-norm), usually with a cheaper RMSNorm and a gated FFN called SwiGLU (§7.1).

> **30-second answer:** "A block is norm, attention, add; then norm, FFN, add. Attention moves information between tokens; the FFN transforms each one alone. The shape never changes, so blocks stack, at about 12d² weights each."

<details>
<summary><strong>Go deeper</strong> — what normalisation does to a vector · why 4d</summary>

Take a token vector x = [3, 4].

- **LayerNorm** subtracts the mean (3.5) and divides by the standard deviation (0.5): [−1, +1].
- **RMSNorm** skips the mean and divides by the root-mean-square, $\sqrt{(3^2+4^2)/2} = 3.54$: [0.85, 1.13].

Both then multiply by a learned scale per dimension; LayerNorm also adds a learned shift. RMSNorm is cheaper and works about as well, so most current LLMs use it. Either way, each token is normalised on its own, unlike batch normalisation, which averages across examples ([Ch 16 §1.5](#content/16_deep_learning)).

**Why the FFN expands to 4d.** The original Transformer's middle width was 2,048 = 4 × 512, and most models kept roughly that ratio; a wide middle gives room to build many features. Gated FFNs such as SwiGLU use three matrices instead of two, so they shrink the middle to about 8d/3 to keep $8d^2$ parameters.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Why does attention divide the scores by √d_k?</strong></summary>

A dot product sums $d_k$ products, so its spread grows like $\sqrt{d_k}$. Big scores make softmax nearly one-hot, and almost no gradient flows back. Dividing by $\sqrt{d_k}$ keeps scores near ±1 at any size, so training keeps moving.

</details>

<details>
<summary><strong>Q2 · In the "The cat sat" example, what does "The" output with and without the causal mask?</strong></summary>

Without the mask, its weights are 0.452 / 0.274 / 0.274 and its output is [0.726, 0.548]. With the mask it sees only itself, so its weights are 1 / 0 / 0 and its output is its own value, [1, 0]. "sat" is last, so it is unchanged.

</details>

<details>
<summary><strong>Q3 · You switch a layer from 8 heads to 16 heads, keeping d_model = 512. What changes?</strong></summary>

The weights stay 4 × 512² = 1,048,576. Each head shrinks from 64 to 32 numbers and scales by √32. You get 16 attention patterns instead of 8, but also 16 n × n score tables, so memory grows.

</details>

<details>
<summary><strong>Q4 · Which part of a block lets tokens share information, which works on each token alone, and what tells "dog bites man" from "man bites dog"?</strong></summary>

Attention shares information across tokens; the FFN works on each token alone. Neither sees word order. The positional encoding supplies it — in most current LLMs, RoPE, which rotates queries and keys by position inside attention.

</details>

## 4 · Generating Text

A trained model does one thing: given the text so far, it scores every possible next token. To write, it turns the scores into probabilities, picks one token, adds it to the text and runs again, until it decides to stop.

### 4.1 How do raw scores (logits) become probabilities?

**In short:** The model turns the last position's vector into one raw score per vocabulary token, called a **logit**. **Softmax** turns the logits into probabilities that add up to 1: high for " Paris", tiny for " cat".

![For "The capital of France is", the last position's vector (4,096 numbers) is multiplied by the unembedding matrix (4,096 × 128,256) to give one logit per token; softmax turns them into probabilities. Eight tokens shown: logits Paris 3.0, Lyon 2.2, Nice 1.6, Rome 1.0, Bern 0.4, pizza −0.5, the −1.5, cat −3.0 become 0.513, 0.231, 0.127, 0.069, 0.038, 0.015, 0.006 and 0.001.](diagrams/llm17_s4_logits.svg)

*Logits can be any number; after softmax every token gets a positive share.*

- **Unembedding:** a matrix of size d_model × V, where V is the vocabulary size, turns the last vector into V logits. In Llama 3 8B it holds about 525 million weights. Some models reuse the input embedding table here (§7.1).
- **Softmax** (§1.6): raise e to each logit, then divide by the total.
- **Only the gaps matter**, so implementations first subtract the largest logit: same answer, and no number gets big enough to overflow.
- **Temperature T** divides every logit before the softmax: $p_i = e^{z_i/T}/\sum_j e^{z_j/T}$. T below 1 sharpens the odds, above 1 flattens them, and T = 1 leaves them alone.
- **Why it matters:** temperature is the dial between focused, repeatable answers and varied ones. No token ever gets exactly 0, so samplers trim the unlikely tail (§4.4).

![The same eight logits at three temperatures. T = 0.5: Paris 0.777, Lyon 0.157, Nice 0.047. T = 1: Paris 0.513, Lyon 0.231, Nice 0.127. T = 2: Paris 0.319, Lyon 0.214, Nice 0.158. The ranking never changes.](diagrams/llm17_s4_temperature.svg)

*Lower temperature gives Paris more; higher temperature spreads the probability out.*

**Example —** Take the figure's eight logits and subtract the largest, 3.0: Paris 0, Lyon −0.8, Nice −1.4, and so on. Exponentiate: 1, 0.449, 0.247, …, which sum to 1.949. So Paris gets 1 ÷ 1.949 = **0.513** and Lyon 0.449 ÷ 1.949 = **0.231**, odds of about 2.2 to 1. At T = 0.5 their gap of 0.8 doubles to 1.6, and the odds grow to about 5 to 1.

> **Gotchas**
> - Logits are not probabilities. Say "logits" for the raw scores and "probabilities" only after softmax.
> - Skip the max-subtraction and a logit of 1,000 overflows: e¹⁰⁰⁰ is too big for a computer, and the result is NaN ("not a number").
> - Temperature never changes the ranking, so it does nothing to greedy decoding or beam search (§4.4).

> **30-second answer:** "Multiply the last hidden vector by the unembedding matrix to get one logit per token, then softmax. Only differences between logits matter, so subtract the max first for stability. Temperature divides the logits: below 1 sharpens, above 1 flattens."

### 4.2 How does the model write a whole answer?

**In short:** In a loop: predict the next token, pick one, append it, repeat, until a stop token or a limit. This one-token-at-a-time writing is called **autoregressive** generation.

![Three forward passes for "The capital of France is". Pass 1, prefill: all 5 prompt tokens computed at once; output "Paris". Pass 2, decode: only "Paris" is computed, earlier work reused; output ".". Pass 3, decode: only "." is computed; output end-of-sequence, so the loop stops.](diagrams/llm17_s4_prefill_decode.svg)

*Only pass 1 reads the whole prompt; each later pass computes just the newest token.*

- **Prefill:** the whole prompt goes through the model in one parallel pass, as in training (§3.5). It gives the first new token, so it sets the **time to first token (TTFT)**.
- **Decode:** each later pass feeds in only the newest token and reuses the earlier tokens' keys and values from the KV cache (§4.3). One pass gives one token, so decode sets the **tokens per second**.
- **Stop** at the end-of-sequence token `<eos>` (§2.2), at the `max_tokens` limit, or at a chosen stop sequence.
- **Reading vs writing:** prefill handles many tokens per pass, which keeps the GPU's arithmetic busy. Decode handles one, yet still reads every weight from memory. So decode is **memory-bound**: memory speed, not arithmetic, sets its pace ([Ch 17c §1.1](#content/17c_llm_systems)).
- **Why it matters:** a long prompt mainly delays the first word; a long answer sets the total time. **Rule of thumb:** to cut latency, ask for shorter answers before trimming the prompt.

**Example —** a 500-token prompt and a 200-token answer, plus `<eos>`, take one prefill pass and 200 decode passes. The answer, not the prompt, sets the pass count.

> **Gotchas**
> - A too-small `max_tokens` cuts the answer mid-sentence. APIs report it as a finish reason, not an error, so check it.
> - The prompt and the answer share the context window (§4.5). A 120K-token prompt in a 128K window leaves at most 8K tokens for the answer.
> - Streaming makes an answer *feel* faster; the total time stays the same.

> **30-second answer:** "Generation is autoregressive: predict, pick, append, repeat. One parallel prefill pass reads the prompt and sets time to first token. Each later token costs one memory-bound decode pass that reuses the KV cache."

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Recap infographic "From scores to text": keep the last vector, multiply by the output matrix to get logits, softmax, pick one token, append and repeat until the end token or max_tokens. It shows Paris 15.2 → 0.999982 among four tokens, a toy greedy loop writing "the cat sat" in 4 forward passes, and the trap: say logits for raw scores and probabilities only after softmax.](diagrams/llm17_info_output_scores_and_loop_ai.png)

</details>

### 4.3 What is the KV cache, and why does it matter?

**In short:** The **KV cache** stores the keys and values of every token already processed, in every layer. Each decode pass then computes only the newest token instead of redoing all earlier ones, work that would grow with the square of the length. It trades memory for time.

![One layer's KV cache during the decode step for ".": rows of keys and values for The, capital, of, France and is (from prefill) and Paris (from pass 2); the new token adds one key row and one value row. Its query scores all 7 keys and mixes all 7 values. For Llama 3 8B the cache costs 128 KiB per token: 896 KiB for these 7 tokens, 1 GiB at 8K tokens, 16 GiB at 128K tokens.](diagrams/llm17_s4_kv_cache.svg)

*Each new token adds one key row and one value row, in every layer.*

- **How it fills:** prefill stores the prompt's keys and values (§3.2); each decode pass appends the new token's, and its query reads all the cached rows.
- **Exact, not a shortcut:** with the causal mask (§3.5), earlier tokens never see later ones, so their keys and values never change.
- **Size per token** = 2 (keys and values) × layers × KV heads × head size × bytes per number. With GQA (§7.2), KV heads are fewer than query heads.
- **Why it matters:** the cache often runs a GPU out of memory before the weights do, and caps how many requests fit at once. Each decode pass also reads the whole cache, so long context slows every step.
- **Prompt caching:** providers keep the cache of a repeated prompt start between calls, so those calls are cheaper and faster ([Ch 17c §2.4](#content/17c_llm_systems)). Put stable instructions first.

**Example —** Llama 3 8B: 32 layers, 8 KV heads of 128 numbers, 2 bytes each. Cache sizes are in binary units (KiB, GiB), weights in decimal GB.

| What | KV cache, one request |
|---|---|
| one token: 2 × 32 × 8 × 128 × 2 bytes | 131,072 bytes = 128 KiB |
| our 7 tokens, "The capital of France is Paris." | 896 KiB |
| 8K tokens (8,192) | 1 GiB |
| 128K tokens (131,072) | 16 GiB |

At 128K tokens, one request's cache (about 17.2 GB) outweighs the model's own weights (about 16 GB).

> **Gotchas**
> - Count KV heads, not query heads. Llama 3 8B has 32 query heads but 8 KV heads; using 32 gives 512 KiB per token, a 4× error.
> - Don't forget the 2 (keys *and* values), and multiply by tokens *and* by concurrent requests: each request has its own cache.
> - The KV cache is not memory between chats. It lives for one request; only prompt caching reuses it, and only for an identical prompt start.

> **30-second answer:** "The KV cache stores every layer's past keys and values, so each decode step computes only the new token. At long context it can outgrow the weights, hence GQA, cache quantisation and paging."

<details>
<summary><strong>Go deeper</strong> — how many requests fit · shrinking the cache</summary>

**How many requests fit.** Roughly, the memory left after the weights divided by each request's cache. With 40 GiB free, Llama 3 8B fits 40 requests of 8K tokens but only 2 of 128K tokens. So the cache, not the weights, usually sets the batch size ([Ch 17c §1.2](#content/17c_llm_systems)). Big batches still pay off, because one read of the weights then serves every request.

**Ways to shrink the cache.**

- Fewer key/value heads: GQA, MQA and MLA (§7.2).
- Store it in 8 bits instead of 16, which halves it.
- Let some layers attend only to a recent window (§7.3).
- Allocate it in pages, so no memory is wasted on unused space ([Ch 17c §2.2](#content/17c_llm_systems)).

</details>

### 4.4 How does the model choose the next token?

**In short:** A **decoding strategy** picks one token from the probabilities: always the top one (**greedy**), the best whole sequence (**beam search**), or a random draw from a reshaped, trimmed list (**sampling**). That choice decides whether the model gives the same safe reply every time or a fresh one.

![A toy model tree. Greedy follows the 0.5, cat 0.4, sat 0.35, end 0.5 for a total of 0.035. Beam search with width 2 keeps "a" alive and finds a 0.4, cat 0.9, end 0.5 for 0.18, five times more likely.](diagrams/llm17_s4_beam.svg)

*Greedy commits to "the" at step 1. Beam search keeps "a" alive and finds a sentence five times more likely.*

![The eight probabilities for "The capital of France is" with running totals 0.513, 0.744, 0.870, 0.939 and so on. Top-k = 3 keeps Paris, Lyon and Nice; top-p = 0.9 keeps those plus Rome, whose running total 0.939 first reaches 0.9; min-p = 0.1 keeps tokens with at least 0.051, also four.](diagrams/llm17_s4_filters.svg)

*Top-k keeps a fixed count; top-p keeps tokens until the running total reaches p, including the token that crosses it.*

- **Greedy** is repeatable but short-sighted: it can miss a better sentence and fall into loops ("the the the").
- **Beam search** scores partial sentences by summed log-probability. Width 1 is greedy; width B costs B times the compute and memory.
- **Sampling:** reshape with temperature, trim the tail with top-k, top-p or min-p, rescale the kept tokens to sum to 1, and draw one. **Top-p** adapts, keeping few tokens when the model is sure and many when it is unsure, so it is the common chat default.
- **Penalties** (repetition, presence, frequency) lower the logits of tokens already used, to break loops, but they also hit words that should repeat, such as names.
- **Reasoning models drop these knobs** (as of Nov 2026): GPT-6 accepts temperature and top-p only at reasoning effort `none`, Claude 5.5 removed them, and Gemini 4 ignores them. Steer with the effort setting, an output cap and a schema instead ([Ch 17b §4](#content/17b_llm_applications)).
- **Why it matters:** the setting trades repeatable output against variety; the table gives starting points. On open-weight models you serve yourself, the choice is still yours. **Rule of thumb:** change temperature *or* top-p, not both.

| Strategy | How it picks | Random? | Use when |
|---|---|---|---|
| Greedy | always the most likely token | no | extraction, classification, code (or a low T, about 0–0.3) |
| Beam search, width B | keeps the B most likely partial sentences | no | translation, summarisation with an encoder–decoder; B about 4 |
| Temperature T | divides logits by T before softmax (§4.1) | a dial | T about 0.7–1 for general chat |
| Top-k | draws from the k most likely tokens | yes | you want a fixed-size shortlist |
| Top-p (nucleus) | draws from the smallest set whose total reaches p | yes | general chat, p about 0.9 |
| Min-p | keeps tokens with at least min-p × the top probability | yes | creative writing, brainstorming, with T about 1 |

> **Gotchas**
> - Temperature 0, which APIs treat as "always take the top token", makes the answer repeatable, not true. GPU batching and rounding can still flip near-ties.
> - Drop tokens by setting their logits to −∞, not 0: e⁰ = 1, so a logit of 0 keeps the token alive.
> - Beam search's raw score favours short outputs, because every token adds a negative log-probability. Rank finished beams per token instead (**length normalisation**).

> **30-second answer:** "Greedy takes the top token: repeatable but short-sighted. Beam search keeps the B best prefixes; good for translation, bland for chat. Sampling applies a temperature, trims the tail with top-k, top-p or min-p, and draws. Frontier reasoning models replace these knobs with an effort setting."

<details>
<summary><strong>Go deeper</strong> — the running example in numbers · writing a sampler · length normalisation · penalties in numbers</summary>

**The running example in numbers** (other tokens omitted):

| Setting | Paris | Lyon | Nice | Rome |
|---|---|---|---|---|
| T = 1, no filter | 0.513 | 0.231 | 0.127 | 0.069 |
| T = 0.5 | 0.777 | 0.157 | 0.047 | 0.014 |
| top-k = 3 | 0.590 | 0.265 | 0.145 | 0 |
| top-p = 0.9 | 0.546 | 0.245 | 0.135 | 0.074 |
| T = 0.7, then top-p = 0.9 | 0.688 | 0.219 | 0.093 | 0 |

Notice the last row: after T = 0.7, the top three already reach 0.9, so Rome is cut.

**Writing a sampler.** Work on logits, in this order: penalties → temperature → top-k → top-p → softmax → draw. Set dropped logits to −∞, so softmax gives them exactly 0 and rescales the rest for free. For top-p, sort first and keep the token that crosses p, so the set is never empty. Checks: T → 0 and k = 1 both equal greedy; p = 1 equals plain sampling.

**Length normalisation.** In the beam figure, `a cat </s>` scores log 0.18 = −1.715. The longer `a cat sat </s>` scores −2.043 in total but −0.511 per token, against −0.572 for the short one. Dividing by length flips the winner.

**Penalties in numbers.** A token with logit 2.0 has appeared 3 times. A repetition penalty of 1.2 divides it: 1.67. A presence penalty of 0.5 subtracts once: 1.5. A frequency penalty of 0.5 subtracts per use: 2.0 − 3 × 0.5 = 0.5.

</details>

<details>
<summary><strong>Recap cards</strong> — greedy vs beam · the sampling settings</summary>

![Recap infographic "Greedy vs beam search": the toy tree where greedy picks "the" and ends at 0.035 while beam width 2 finds "a cat" at 0.18, the beam trace, the score as a sum of log-probabilities, and length normalisation where the longer sentence wins per token (−0.511 vs −0.572).](diagrams/llm17_info_greedy_and_beam_ai.png)

![Recap infographic "Sampling knobs": temperature, top-k, top-p, min-p and penalties; a worked table for Paris, Lyon, Nice and Rome at T = 0.5, 1 and 2, top-k = 3 and top-p = 0.9; a top-p running-total staircase; and the order penalties, temperature, top-k, top-p, softmax, draw.](diagrams/llm17_info_sampling_temperature_topk_topp_minp_ai.png)

</details>

### 4.5 What is the context window, and how does a chat "remember"?

**In short:** The **context window** is the most tokens one call can hold — your input *plus* the answer. The model is **stateless**: it remembers nothing between calls, so a chat's "memory" is just text your app puts back into the window every time.

![Whiteboard diagram: the app rebuilds the context window on every call. The window holds six parts that must fit together: system prompt (fixed, cacheable), pinned facts (never dropped), summary (older turns compressed), retrieved memories (relevant old turns), recent turns (word for word) and an answer reserve (max output tokens). Flow: a new message is appended and its tokens counted; if over budget, the oldest unpinned turns are evicted and summarised by a cheap model; the app builds the context from the six parts and calls the LLM, whose reply is appended too. Every turn is saved to a database with embeddings, and the top-k similar old turns are fetched back. Strategies: last N turns, token-budget trim, rolling summary, pinned facts, retrieval memory, provider-managed state.](diagrams/chat_memory_rebuild_context.svg)

*On every turn the app rebuilds the window from six parts. When it gets too big, old turns are summarised, and the full history stays in a database for retrieval.*

- **Window = input + output.** The system prompt, chat history, retrieved documents, tool results *and* the answer must all fit. As of December 2026, windows run from about 128K to over 1 million tokens.
- **Stateless:** every call starts from zero. A chat app re-sends the conversation each turn, so turn 50 costs more than turn 1. Some APIs store the thread for you, but you still pay for every token the model re-reads.
- **When it gets too long,** the app keeps key facts **pinned**, folds old turns into a **summary**, and fetches relevant old messages from a database (**retrieval memory**).
- **Caching is not memory:** the KV cache and prompt caching (§4.3) only make re-reading the same text cheaper.
- **Lost in the middle:** models use the start and end of a long context best. Put instructions first and the question last, and retrieve less but better (§7.5).
- **Why it matters:** every token in the window is paid for and adds to the wait before the first word (prefill, §4.2). Output tokens cost more: as of December 2026, usually about 5× the input price. **Rule of thumb:** stable parts first (cacheable), newest turns last, and always reserve room for the answer.

**Example —** one turn of an IT-help chat, part by part:

| Part | Example | Tokens |
|---|---|---|
| System prompt | "You are an IT help assistant. Be brief. Cite the help article." | ~500 |
| Pinned facts | the user's laptop model; "prefers short answers" | ~200 |
| Summary of older turns | "VPN error 809 was fixed by resetting the network adapter." | ~800 |
| Retrieved old messages | "12 Oct: this laptop needed a BitLocker key after a BIOS update." | ~1,500 |
| Recent turns, word for word | the last few messages | ~4,000 |
| Room for the answer | the max output tokens setting | ~1,000 |
| **Total** | | **≈ 8,000**, easily inside a 128K window |

> **Gotchas**
> - Count tokens with the model's own tokenizer and reserve space for the answer, or replies get cut off.
> - Never drop a tool call without its result, or a question without its answer.
> - A bigger window is not better memory: cost and latency grow, and the middle gets less attention.

> **30-second answer:** "The model is stateless: the context window — input plus output tokens — is all it sees. So the app rebuilds it each call: system prompt, pinned facts, a summary of old turns, retrieved memories, the recent turns and room for the answer. Caching makes repeats cheaper, but it isn't memory."

<details>
<summary><strong>Go deeper</strong> — memory strategies compared</summary>

| Strategy | How | Good | Bad |
|---|---|---|---|
| Full history | re-send every message | simple, nothing lost | cost grows every turn; hits the limit |
| Last N turns | keep only the newest N messages | cheap, predictable | forgets early facts such as the user's name or goal |
| Token-budget trim | drop the oldest messages until under budget | uses the window fully | same forgetting |
| Rolling summary | fold old turns into a running summary | keeps the gist; bounded size | lossy; one extra model call |
| Pinned facts | always include key facts | never forgets what matters | must choose what to pin; can go stale |
| Retrieval memory | store every turn with an embedding; fetch the relevant ones | scales to months of history | can miss; more infrastructure |
| Provider-managed | the API keeps the thread | less app code | less control; still billed for the tokens |

Most production chats combine them: system prompt + pinned facts + rolling summary + a few retrieved memories + the last few turns + an answer reserve. Building it for agents: [Ch 18 §8.2](#content/18_ai_agents); for apps: [Ch 17b](#content/17b_llm_applications).

</details>

### Check yourself

<details>
<summary><strong>Q1 · You add 10 to every logit. What happens to the probabilities?</strong></summary>

Nothing. Softmax depends only on the gaps between logits, so the same shift for every token cancels out. That is why subtracting the largest logit first is safe.

</details>

<details>
<summary><strong>Q2 · The model answers "The capital of France is" with " Paris." and then stops. How many forward passes is that, and which are prefill?</strong></summary>

Three. Pass 1 is prefill: all 5 prompt tokens at once, giving " Paris". Passes 2 and 3 are decode: "." and then `<eos>`. The stop token costs a pass even though you never see it.

</details>

<details>
<summary><strong>Q3 · A model has 80 layers and 8 KV heads of size 128, stored in 16 bits. How big is its KV cache per token, and at 8K tokens?</strong></summary>

2 × 80 × 8 × 128 × 2 bytes = 327,680 bytes = 320 KiB per token, or 2.5 GiB at 8,192 tokens for one request. This is Llama 3 70B's shape; with 64 KV heads it would be 8 times larger.

</details>

<details>
<summary><strong>Q4 · With the eight logits from §4.1, how many tokens does top-p = 0.5 keep? And T = 0.7 followed by top-p = 0.9?</strong></summary>

Top-p = 0.5 keeps only Paris, whose 0.513 already reaches 0.5. At T = 0.7 the top three sharpen to 0.647, 0.206 and 0.088, which sum to 0.942, so top-p = 0.9 keeps three tokens instead of four.

</details>

<details>
<summary><strong>Q5 · A support chatbot "forgets" the user's name after about 40 turns. Why, and how would you fix it?</strong></summary>

The model is stateless: it only sees what the app puts in the context window. The app probably keeps just the last N turns, so the early turn with the name fell out. Pin key facts (name, goal) so they are always included, fold older turns into a rolling summary, or fetch relevant old turns from a database.

</details>

## 5 · How It's Trained

A new model is billions of random numbers, and it writes gibberish. Training nudges those numbers until the model predicts text well. Shorter rounds then teach it to answer, to give the answers people prefer, and to reason step by step.

### 5.1 How is an LLM trained, from start to finish?

**In short:** In four stages, each building on the model the last one made. The first stage takes almost all the compute; the three short ones after it decide how the model behaves.

![Four training stages in a row. 1, pre-training: predict the next token on about 15 trillion tokens of raw text; adds language and world knowledge; gives a base model. 2, SFT: imitate 1 thousand to 1 million written example chats; adds answering in chat format; gives an instruct model. 3, preference tuning with RLHF or DPO on about 100 thousand ranked answer pairs; adds which answer people prefer; gives an aligned assistant. 4, reasoning RL (RLVR, for example GRPO) on prompts with an automatic checker; adds correct multi-step answers; gives a reasoning model. Below, DeepSeek's reported H800 GPU-hours: V3 pre-training 2,664 thousand, V3 SFT plus RL 5 thousand, R1 reasoning training about 147 thousand.](diagrams/llm17_s5_pipeline.svg)

*Each stage hands its model to the next. The bars show where the compute goes: almost all into stage 1.*

- **Pre-training** on about 15 trillion tokens gives a **base model**. It knows about pasta, but asked "How do I cook pasta?" it may reply with more questions.
- **SFT** (supervised fine-tuning) on example chats gives an **instruct model** that answers.
- **Preference tuning** (RLHF or DPO) on ranked pairs of answers gives an **aligned assistant** with the clear answer people prefer.
- **Reasoning RL** rewards answers a program can check, giving a **reasoning model** that works maths and code through first.
- **Post-training** (stages 2–4) is often repeated: Llama 3 ran several rounds of SFT, rejection sampling (keep the best of several answers) and DPO.
- **Why it matters:** **fix a problem at the stage that causes it.** A missing fact is a pre-training gap that SFT won't reliably fill; a messy reply format is an SFT gap.

**Example —** DeepSeek published its GPU-hours on Nvidia H800 chips. At 2 USD per GPU-hour:

| Run | H800 GPU-hours | Cost |
|---|---|---|
| V3 pre-training, 14.8T tokens | 2,664K | 5.3M USD |
| V3 context extension | 119K | 0.24M USD |
| V3 post-training (SFT + RL) | 5K | 0.01M USD |
| R1 reasoning training, on top of V3 | ≈147K | 0.29M USD |

Pre-training is about 91% of the total. V3's post-training used just 0.2% of its pre-training compute; R1's reasoning training, at about 5%, was still 30 times more.

> **Gotchas**
> - Headline costs cover the final runs only, not the experiments, failed runs, data and staff. DeepSeek's widely quoted 5.6M USD is V3's three rows above: 2,788K GPU-hours.
> - Mixing up base and instruct versions. Open models often ship both, and a base model won't follow instructions.

> **30-second answer:** "Pre-training on trillions of tokens gives the base model its knowledge and takes almost all the compute. SFT teaches it to answer, preference tuning with RLHF or DPO teaches which answers people prefer, and RL on checkable answers teaches it to reason."

### 5.2 What happens in pre-training, and how is progress measured?

**In short:** **Pre-training** turns random numbers into a model that predicts the next token well, by practising on trillions of tokens of text. It is where the knowledge comes from.

![The model reads "Bring a large pot of" and gives the true next tokens probabilities 0.50 for "a", 0.25 for "large", 0.10 for "pot" and 0.80 for "of". Their losses, minus the natural log of each probability, are 0.69, 1.39, 2.30 and 0.22. The average is 1.151 nats and the perplexity is e to the 1.151 = 3.16.](diagrams/llm17_s5_loss.svg)

*The lower the probability on the true token, the bigger its loss. "pot" was the biggest surprise.*

- **Free labels:** in "Bring a large pot of water to the boil", each token is the answer for the text before it, so no human labels are needed (**self-supervised**).
- **Every position trains at once:** one pass guesses the next token at every position; the causal mask hides what comes later (§3.5).
- **Loss:** the **cross-entropy loss** is minus the log of the probability given to the true token, averaged over positions, in **nats**. Every weight is nudged to lower it, for hundreds of thousands of steps.
- **Perplexity**, $e^{\text{loss}}$, is how many equally likely tokens the model is, in effect, choosing between. Perfect is 1; random guessing among 50,000 tokens is 50,000 (loss 10.82 nats). A good LLM ends near 2 nats on web text: a perplexity of about 7.
- **Why it matters:** the bill is about $6 \cdot N \cdot D$ floating-point operations (FLOPs) for N parameters and D tokens; for GPT-3, 6 × 175B × 300B ≈ 3.15·10²³ (§8.2). **Doubling the data doubles the cost, just like doubling the model.**

> **Maths in one line:** $L = -\frac{1}{T}\sum_{t=1}^{T}\log p(x_t \mid x_{\lt t})$ and perplexity $= e^{L}$ — average the surprise at each true next token; perplexity turns that average back into a number of choices.

**Example —** the figure's four losses sum to 4.605, so the average is **1.151 nats** and perplexity is $e^{1.151}$ = **3.16**: as unsure as picking among 3 tokens.

> **Gotchas**
> - Compare perplexities only on the same text and tokenizer. Across tokenizers, use **bits-per-byte**: total loss in bits ÷ bytes of text.
> - Low loss means good at predicting text, not truthful (§5.3).

> **30-second answer:** "Pre-training is self-supervised next-token prediction. The loss is cross-entropy, the average negative log-probability of the true next token, and perplexity is e to that loss. One pass trains every position, and compute is about six times parameters times tokens."

<details>
<summary><strong>Go deeper</strong> — the data mix · why cross-entropy · the recipe in one breath</summary>

**The data mix.** Training data is a weighted mix of sources. GPT-3 (2020) drew 60% of its samples from filtered web pages, 22% from WebText2 (Reddit-linked pages), 16% from books and 3% from Wikipedia. It read Wikipedia 3.4 times, the raw web less than once. Llama 3 saw about 15T tokens, 50 times as many (§8.1).

**Why cross-entropy?** Minimising it is **maximum likelihood**: it makes the real training text as probable as possible. Its gradient with respect to the logits is simply the predicted probabilities minus a one-hot vector for the true token ($p - \text{onehot}$), so the update is large when the model is confidently wrong and small when it is nearly right.

**The recipe in one breath.** Most labs use the AdamW optimiser, a short learning-rate warm-up then a slow decay, batches of millions of tokens, and 16-bit (BF16) arithmetic. They train on short sequences first and extend the context near the end. The last stretch, **annealing**, uses the best data as the learning rate falls to near zero (§8).

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: pre-training predicts the next token at every position. Pipeline from GPT-3 text sources (Common Crawl 60%, WebText2 22%, Books1 8%, Books2 8%, Wikipedia 3%) through a causal-mask transformer to the cross-entropy loss and an AdamW update. Loss L = -(1/T) x sum of log p(true next token); example probabilities 0.30, 0.20, 0.50, 0.10 give loss 1.4523 nats and perplexity 4.27; compute C = 6 x N x D gives 3.15e23 FLOPs for GPT-3 and 3.79e25 for Llama 3.1 405B.](diagrams/llm17_info_pretraining_ai.png)

</details>

### 5.3 What does a model learn just by predicting text?

**In short:** To predict text well, a model must pick up grammar, facts and reasoning patterns. But it learns what is *likely to be written*, not what is *true*.

| To predict… | it needs… |
|---|---|
| "The capital of France is ___" | geography |
| "She picked up the ball and ___ it to him" | grammar and everyday physics |
| "2 + 2 = ___" | arithmetic |
| "def add(a, b): return ___" | programming |

- **Nobody teaches these skills directly.** The model picks up each one because it helps predict some text, as in the table.
- **Stored as patterns** spread across billions of weights: no rules, no table of facts, no list of sources.
- **Likely is not true:** wherever people repeat a myth, the two part ways. In a made-up example, if "The Great Wall of China is visible from ___" is followed by "space" 900 times and by a correction 100 times, a model that matches its data gives "space" about 0.9 of its probability.
- **No built-in "I don't know":** the model always writes some next token. The later stages (§5.4–§5.6) work on these gaps.
- **Why it matters:** **rely on the model for language and reasoning, and give it the facts.** For facts that matter, put the source text in the prompt ([Ch 17b](#content/17b_llm_applications)).

> **Gotchas**
> - Asking the model where a fact came from. It stores patterns, not documents, so it cannot say.
> - Forgetting the training cutoff. Newer or private facts must go in the prompt.
> - Expecting post-training to add facts. It can teach the model to admit uncertainty, but not to know what it never saw.

> **30-second answer:** "Next-token prediction forces the model to learn grammar, facts and reasoning, because all of them help predict text. But it rewards what is likely to be written, not what is true, so a popular myth can beat the fact."

### 5.4 How does fine-tuning turn a base model into an assistant?

**In short:** **Supervised fine-tuning (SFT)** keeps training the base model on example chats, each a prompt plus an ideal reply. The model learns to answer in that shape, then stop.

![One chat example in the ChatML template. User turn: <|im_start|>user, "How do I cook pasta?" and <|im_end|> all have mask 0 and add no loss. Assistant turn: the header <|im_start|>assistant has mask 0; the reply tokens Boil, salted, water and the end token <|im_end|> have mask 1, with losses 0.105, 1.386, 0.223 and 0.693. The SFT loss is their average, 0.602.](diagrams/llm17_s5_loss_mask.svg)

*Only the reply and its end token are scored; the user's turn adds no loss.*

- **Before and after:** asked "How do I cook pasta?", a base model may go on with "How do I cook rice?". After thousands of chats like *User: How do I cook pasta? Assistant: Boil salted water, …* it answers.
- **Data:** prompts with ideal replies, by people or a stronger model, wrapped in the **chat template**: special tokens that mark who is speaking (§2.2).
- **Loss mask:** only the reply and its end-of-turn token are scored, so the model doesn't learn to write the user's side. Training is gentle: a much lower learning rate than in pre-training, for 2–3 passes.
- **Quality beats quantity:** 1,000 carefully chosen chats (LIMA, 2023) let a 65B model match or beat GPT-4 in 43% of comparisons.
- **Why it matters:** SFT teaches **format and behaviour, not facts**. It copies one answer at a time, so it can't rank answers or beat its teachers, and fine-tuning on facts the model never learned *increases* hallucination (Gekhman et al., 2024).

**Example —** the four reply losses sum to 2.407, so the SFT loss is 2.407 ÷ 4 = **0.602**. Score three prompt tokens too (probabilities 0.50, 0.40 and 0.30) and the seven-token average rises to **0.746**: the model is now graded on guessing the user's question.

> **Gotchas**
> - Not scoring the end token: the model never learns to stop.
> - Not masking the template's marker tokens, such as `<|im_start|>assistant`. In Hugging Face, masked positions get the label `-100`.
> - Packing short examples into one sequence without blocking attention between them, so one chat leaks into the next.

> **30-second answer:** "SFT is the same next-token loss on prompt–reply pairs in the chat template, with the prompt masked so only the reply and end token count. It mostly teaches format, since the knowledge is already there, and it can't rank answers."

<details>
<summary><strong>Go deeper</strong> — four SFT datasets compared</summary>

| Dataset | Size | What it showed |
|---|---|---|
| LIMA (2023) | 1,000 curated chats | enough for a 65B model to match or beat GPT-4 in 43% of comparisons |
| InstructGPT (2022) | ≈13,000 human-written replies | enough to teach the assistant format |
| Alpaca (2023) | 52,000, written by an LLM | cheap synthetic data can bootstrap a chat model |
| Tulu 3 (2024) | ≈939,000 | an open recipe covering chat, maths, code and safety |

</details>

### 5.5 How do RLHF and DPO teach a model which answers people prefer?

**In short:** **Preference tuning** shows the model two answers and pushes it towards the one people preferred. **RLHF** (reinforcement learning from human feedback) uses a reward model and RL; **DPO** uses one simple loss.

![Both methods start from the SFT model, and people compare pairs of its answers. RLHF: step 1 trains a reward model on the pairs; step 2 runs PPO against it — write answers, score, update — with a KL leash to a frozen SFT copy; 2 more training runs, up to 4 models, online. DPO: one training run on the same pairs that raises the chosen answer and lowers the rejected one against a frozen SFT copy; 1 training run, 2 models, offline. Both end in an aligned assistant.](diagrams/llm17_s5_rlhf_vs_dpo.svg)

*Same model, same pairs. RLHF adds a reward model and an RL loop; DPO uses one loss.*

![Training the RLHF reward model: the SFT model writes 4 to 9 responses per prompt; human labellers rank them instead of scoring them; the reward model reads a prompt and a response and outputs a single score; training pushes the winning response's score above the losing one's; once trained it scores any new response automatically and is used in the RL stage with PPO.](diagrams/llm17x_rewardmodel_ai.png)

*The reward model turns costly human judgement into a cheap automatic score.*

- **Why pairs:** picking the better of two answers is easier and more reliable than writing the perfect one or scoring it "7 out of 10". For "How do I cook pasta?", numbered steps beat a history of pasta.
- **RLHF, step 1 — reward model:** people rank several SFT answers per prompt, and an LLM learns to give preferred answers a higher score.
- **RLHF, step 2 — PPO:** the model being tuned, the **policy**, writes answers for the reward model to score. **PPO** (proximal policy optimisation, an RL method that takes small, careful steps) pushes it towards higher scores. A **critic** network predicts each score, and a **KL penalty** keeps the policy near a frozen SFT copy so it can't game the reward model.
- **DPO** (direct preference optimisation, 2023): one loss on the same pairs raises the chosen answer and lowers the rejected one, relative to a frozen SFT copy. No reward model, no RL loop.
- **Why it matters:** DPO **halves the memory** and is far simpler, so it became the default offline choice. InstructGPT and ChatGPT (2022) used RLHF; Llama 3, Tulu 3 and Zephyr used DPO.

> **Maths in one line:** $P(A \succ B) = \sigma(r_A - r_B)$ — the chance people prefer A depends only on the score gap, squashed into 0 to 1 by the S-shaped sigmoid σ. A gap of 1.5 means 82%. Full losses: §9.2 and §9.3.

**Example —** memory for a 7B model: about 16 bytes per parameter for a model being trained (weights, gradients and optimiser state, §8.3), about 2 for a frozen one.

| Model | RLHF with PPO | DPO |
|---|---|---|
| policy (trained) | 112 GB | 112 GB |
| critic (trained) | 112 GB | — |
| frozen reference | 14 GB | 14 GB |
| reward model (frozen) | 14 GB | — |
| **total, before activations** | **252 GB** | **126 GB** |

> **Gotchas**
> - DPO does not skip SFT. Both methods start from an SFT model.
> - **Reward hacking**: without the KL penalty, the policy learns long, flattering answers that score well but help less (§9.5).
> - DPO learns offline, from fixed pairs, so it never sees its own new mistakes. Well-tuned PPO can beat it, notably on code (Xu et al., 2024).

> **30-second answer:** "RLHF trains a reward model on people's choices, then PPO raises the reward while a KL penalty keeps the model near its SFT start. DPO replaces both with one loss on the same pairs: simpler and half the memory, though well-tuned PPO can still win."

### 5.6 What are reasoning models, and how are they trained?

**In short:** **Reasoning models** work a problem through, step by step, before they answer. They learn this by RL on tasks a program can check, such as maths and code: try many times, and get rewarded only for right answers.

![The prompt "17 × 24 = ?" is answered 8 times: 408, 398, 418, 408, 388, 368, 428, 408. A checker marks the three 408s correct, reward 1, and the rest wrong, reward 0. The group average reward is 3 ÷ 8 = 0.375. Each answer's advantage is its reward minus 0.375: +0.625 for each correct answer, pushed up, and −0.375 for each wrong one, pushed down. If all 8 were right, or all wrong, every advantage would be 0.](diagrams/llm17_s5_grpo_group.svg)

*Each answer is graded against its own group.*

![Two panels. PPO: a response goes to a reward model, which gives the reward, and to a critic, which gives the baseline; together they give the advantage. GRPO: sample G responses to the same prompt, score each, take the mean score as the baseline and compute each advantage from it — no critic network at all. Dropping the critic roughly halves the memory needed.](diagrams/llm17_grpo_ai.png)

*GRPO takes the baseline from the group, so it needs no critic network.*

- **Checkable rewards:** no program can check a pasta recipe, but one can check 17 × 24. **RLVR** (RL with verifiable rewards, named by Tulu 3 in 2024) gives reward 1 if the answer matches or the code passes its tests, else 0. Only the final answer is checked, so the model may think at length.
- **GRPO** (group relative policy optimisation, DeepSeek, 2024) samples a **group** of 8 to 64 answers per prompt. An answer's **advantage**, how much better it did than expected, is its reward minus the group average, the **baseline**, divided by the group's spread (§9.4).
- **No critic:** the group gives the baseline, so GRPO drops PPO's critic network, roughly halving the memory, but keeps PPO's small steps and KL penalty.
- **Why it matters:** reasoning models do better at maths, code and planning, but are **slower and pricier**: the thinking tokens are billed as output. **Use them for hard multi-step tasks, not simple extraction.**

**Example —** in the group figure, three answers at +0.625 balance five at −0.375 (before dividing by the spread), so the advantages sum to zero. With only one right answer in eight, the average is 0.125 and that answer gets **+0.875**: rare successes teach most.

> **Gotchas**
> - RLVR names the reward; GRPO is one optimiser for it. Tulu 3 ran RLVR with PPO.
> - A weak checker can be gamed too: code that special-cases the tests still "passes" (§9.5).
> - The visible reasoning is not always how the answer was really reached (§9.6).

> **30-second answer:** "Reasoning models learn by RL on answers a program can check, like maths results and code tests. GRPO scores each sampled answer against its group's average, so no critic is needed. Chains of thought that reach right answers get reinforced."

<details>
<summary><strong>Go deeper</strong> — DeepSeek-R1, briefly</summary>

DeepSeek-R1 was trained this way. OpenAI's o-series also uses large-scale RL, but its recipe is unpublished.

- **R1-Zero** (January 2025) ran GRPO on the base model with no SFT, rewarding a correct answer and reasoning inside `<think>` tags. Its AIME 2024 maths-contest score rose from 15.6% to 77.9% (revised paper), its answers grew longer, and it began re-checking its work.
- **R1** fixed R1-Zero's hard-to-read output in four stages: SFT on long worked examples, reasoning RL, SFT on its best answers plus general data, then RL for helpfulness and safety.
- Small models fine-tuned on R1's outputs (**distillation**) beat their own instruction-tuned versions.

</details>

### 5.7 Why does transfer learning work, and how do you adapt a model?

**In short:** **Transfer learning** reuses what a model learned from predicting text for a new task. It already knows words, grammar, facts and reasoning, so a few thousand examples can teach it something new.

```mermaid
flowchart LR
  P[Pre-trained model] --> A[Prompting: nothing changes]
  P --> B[Linear probe: new output layer]
  P --> C[LoRA: small adapters]
  P --> D[Full fine-tune: every weight]
```

*Four ways to adapt, from cheapest to heaviest.*

- **Like a doctor specialising:** a doctor with general training learns cardiology in one more year, instead of starting again from school.
- **Cheap next to pre-training:** 10,000 examples of 500 tokens are 5M tokens, 3·10⁻⁷ of a 15T-token pre-training run. One pass on a 7B model takes about 0.15 hours of one H100 GPU.
- **Catastrophic forgetting:** training hard on a narrow task makes the model worse at what it used to do. Defences: a low learning rate, 1–3 passes, some general data mixed in, and LoRA ([Ch 17b §9.2](#content/17b_llm_applications)).
- **Why it matters:** cost and forgetting risk rise down the table below. **Move down a row only when your tests show the cheaper one isn't good enough.**

| Method | What changes | Memory, 7B model | Risk of forgetting |
|---|---|---|---|
| Prompting (§5.8) | nothing: examples go in the prompt | 14 GB (inference) | none |
| Linear probe | one small new output layer on frozen features | 14 GB + a tiny head | none |
| LoRA | small adapter matrices, about 0.1–1% of the weights | 14 GB + adapters | lower |
| Full fine-tuning | every weight | 112 GB of training state | highest |

> **Gotchas**
> - Fine-tune for style, format and skills. Facts that change belong in retrieval ([Ch 17b §7.1](#content/17b_llm_applications)).
> - LoRA learns less but forgets less than full fine-tuning (Biderman et al., 2024).
> - Test a general benchmark before and after, or you won't see what was forgotten.

> **30-second answer:** "Pre-training learns general features, and adaptation reuses them, so a few thousand examples or a LoRA adapter can be enough. I'd move from prompting to LoRA to full fine-tuning only as quality demands, checking a general benchmark for forgetting."

<details>
<summary><strong>Go deeper</strong> — the cost of adapting, worked out</summary>

One pass over 10,000 examples of 500 tokens (5M tokens) on a 7B model costs 6 × 7·10⁹ × 5·10⁶ = 2.1·10¹⁷ FLOPs: about 0.15 hours of one H100 GPU at a typical 40% utilisation. Pre-training that model on 15T tokens costs 6.3·10²³ FLOPs, 3 million times more.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: transfer learning. Pre-training on trillions of tokens (1.3M-6.4M GPU-hours) is followed by adapting with 10,000 examples, 3e-7 of the tokens. Four ways to adapt a 7B model from cheapest to heaviest: prompting (14 GB), linear probe, LoRA (0.1-1% adapters), full fine-tune (112 GB of states), with forgetting risk rising from none to highest. Toy chart: test accuracy with raw 50-d vs pre-trained 3-d features at 10, 200 and 2,000 labels. Forgetting defences.](diagrams/llm17_info_transfer_learning_ai.png)

</details>

### 5.8 What is in-context learning, and is emergence real?

**In short:** **In-context learning (ICL)** is a model picking up a task from examples in its prompt, with no change to its weights. **Emergence** is a skill that seems to switch on suddenly as models grow; often it is an effect of how the skill is scored.

- **Example:** given *Review: "The battery died in two days." Sentiment: negative. Review: "Crisp screen and great speakers." Sentiment: positive. Review: "Arrived late and the box was crushed." Sentiment:* the model continues with "negative". Two examples set the task, the labels and the format; no weight changed.
- **Shots:** prompts are named by how many examples they hold.

| Name | Examples in the prompt | Typical use |
|---|---|---|
| **Zero-shot** | 0, instruction only | common, clearly described tasks |
| **One-shot** | 1 | show the output format |
| **Few-shot** | about 2–20 | custom labels, formats or tone |
| **Many-shot** | hundreds to thousands | long-context models |

- **Chain-of-thought (CoT)** prompting adds worked steps to the examples, or just "Let's think step by step". Wei et al. (2022) found it helped only their largest models, around 100B parameters. Trained in with RL, it became today's reasoning models (§5.6).
- **Emergence or mirage?** A skill is **emergent** if small models lack it and large ones have it (Wei et al., 2022). Schaeffer et al. (2023) showed many such jumps come from all-or-nothing scores such as exact match. If each token is right with probability p, a k-token answer is fully right with probability $p^k$: for 20 tokens, p = 0.90 gives 12% and p = 0.99 gives 82%.
- **Why it matters:** nothing is trained, so ICL is the cheapest way to adapt a model. **Try few-shot prompting before fine-tuning** ([Ch 17b §2.1](#content/17b_llm_applications)).

```chart
{
  "type": "line",
  "data": {
    "labels": ["0.50", "0.60", "0.70", "0.80", "0.85", "0.90", "0.95", "0.99"],
    "datasets": [
      { "label": "1-token answer (p)", "data": [0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 0.99], "borderColor": "rgba(37, 99, 235, 1)", "backgroundColor": "rgba(37, 99, 235, 0.2)", "tension": 0.2 },
      { "label": "5-token answer (p^5)", "data": [0.031, 0.078, 0.168, 0.328, 0.444, 0.59, 0.774, 0.951], "borderColor": "rgba(234, 88, 12, 1)", "backgroundColor": "rgba(234, 88, 12, 0.2)", "tension": 0.2 },
      { "label": "20-token answer (p^20)", "data": [0.0, 0.0, 0.001, 0.012, 0.039, 0.122, 0.358, 0.818], "borderColor": "rgba(220, 38, 38, 1)", "backgroundColor": "rgba(220, 38, 38, 0.2)", "tension": 0.2 }
    ]
  },
  "options": {
    "plugins": { "title": { "display": true, "text": "Exact-match score vs per-token accuracy p" } },
    "scales": {
      "y": { "title": { "display": true, "text": "Chance the whole answer is right" }, "beginAtZero": true, "max": 1.0 },
      "x": { "title": { "display": true, "text": "Per-token accuracy p (uneven steps)" } }
    }
  }
}
```

*The skill p rises smoothly, but the 20-token exact-match score hugs zero, then shoots up: nine points of per-token skill, almost seven times the score.*

> **Gotchas**
> - Order matters: reordering the same examples can swing accuracy from near the best to near chance (Lu et al., 2022).
> - Examples cost tokens on every call; 20 examples of 100 tokens add 2,000. At high volume, fine-tune or cache the prompt ([Ch 17c §2.4](#content/17c_llm_systems)).
> - Forecasting a skill from exact match. Use a smooth measure, such as the log-probability of the right answer.

> **30-second answer:** "In-context learning is adapting to examples in the prompt while the weights stay frozen. Many 'emergent' jumps come from all-or-nothing metrics — exact match on k tokens is p to the k — so I'd forecast with smooth metrics."

<details>
<summary><strong>Go deeper</strong> — three ideas for why ICL works · many-shot ICL · is emergence only a mirage?</summary>

GPT-3 (2020) first showed in-context learning at scale. The examples are just more tokens; how they change what the model writes is not settled. Three ideas:

1. **Induction heads.** Some attention heads copy patterns: after […A][B] … [A], they predict [B]. They form suddenly early in training, just as ICL improves (Olsson et al., Anthropic, 2022).
2. **Task recognition.** The examples may mostly tell the model *which* familiar task this is (Xie et al., 2022). Recognition works even with wrong labels; learning a truly new mapping appears only at scale (Pan et al., 2023).
3. **Learning inside the forward pass.** On toy tasks such as linear regression, transformers trained to learn in context act like gradient descent on the examples (von Oswald et al., 2022). Whether large LLMs do this is debated.

Randomly wrong labels barely hurt many classification tasks (Min et al., 2022), yet large models can follow deliberately flipped labels while small ones cannot (Wei et al., 2023).

**Many-shot ICL.** A 1M-token context holds thousands of examples. With up to 8,192 shots, Gemini 1.5 Pro beat few-shot by a wide margin, especially on hard tasks (Agarwal et al., Google DeepMind, 2024). But 1,000 examples of 100 tokens add 100,000 tokens to every call.

**Is emergence only a mirage?** Not entirely: users still feel the all-or-nothing threshold, and some tasks do jump once the loss falls below a certain level (Du et al., 2024).

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: in-context learning and emergence. A few-shot sentiment prompt goes into a frozen model (weights frozen) which outputs negative. Formulas: answer = argmax p(y | k examples, new question) and exact match = p^k. Line chart of exact match against per-token accuracy for k = 1, 5, 10, 20, where k = 20 jumps from 0.122 to 0.818. Three hypotheses chips, an ICL versus fine-tune table, and the agent example of 20 steps at 95% giving 36%.](diagrams/llm17_info_in_context_learning_emergence_ai.png)

</details>

### 5.9 Why do LLMs hallucinate, and how do you reduce it?

**In short:** A **hallucination** is a confident answer that is wrong or made up. The model was trained to write *likely* text, not *checked* facts, so when it doesn't know, a fluent guess can look more likely than "I don't know".

- **Plausible, not verified:** next-token training rewards text that sounds right (§5.3). Nothing in the model checks it against the world.
- **Weak or missing knowledge:** facts seen only a few times are stored weakly; anything after the **cutoff date** is missing; vague prompts invite guessing.
- **Grading rewards guessing:** many tests give 1 point for a lucky guess and 0 for "I don't know", so training on such scores teaches models to guess (OpenAI's 2025 paper *Why Language Models Hallucinate*).
- **Reduce it:** ground answers in retrieved documents with **citations** (RAG); explicitly allow **"I don't know"**; use **tools** for facts and arithmetic; ask for **structured output** and validate it; add a **check step** (a second pass or another model).
- **Measure it:** keep a test set of questions with known answers and track the hallucination rate, before and after every change.
- **Why it matters:** a wrong answer that sounds right is worse than no answer, because people trust fluent text. **Rule of thumb:** never let the model be the only source of a fact that matters.

**Example —** ask for "three research papers on this topic, with DOIs" and a model may return real-sounding titles with invented DOIs. Give it a search tool, require a link for every claim, and allow "I found only one" — and the invented papers disappear.

> **Gotchas**
> - RAG reduces hallucination but doesn't end it: the model can misread or ignore the documents, so check the citations.
> - Temperature 0 makes an answer repeatable, not true.
> - Longer, more detailed answers are not more reliable; they just have more places to be wrong.

> **30-second answer:** "LLMs are trained to produce likely text, not verified facts, and grading often rewards a guess over 'I don't know'. I reduce hallucinations by grounding answers in retrieved sources with citations, letting the model abstain, using tools for facts and maths, validating structured output, and measuring the rate on a test set."

More on spotting and reducing hallucinations in practice: [Ch 17b](#content/17b_llm_applications).

### 5.10 Prompt, RAG, tools or fine-tuning — which should you use?

**In short:** Start with the cheapest fix and move up only when tests show you must: better prompts first, then give the model knowledge (**RAG**) or abilities (**tools**), and fine-tune only to change how it behaves.

| Step | What it changes | Effort | Use when |
|---|---|---|---|
| **Prompting + examples** | the instructions | minutes | always start here |
| **RAG** | what the model *knows* at answer time | days | private, fresh or large knowledge; you need citations |
| **Tools** | what it can *look up or do* | days | live data, exact maths, actions |
| **Fine-tuning (LoRA)** | how it *behaves*: format, style, jargon | weeks | consistent output; a cheaper small model |
| **Continued pre-training** | its core knowledge | months, very costly | a whole new domain or language |

- **Prompting essentials:** state the role, task, constraints and output format; give 2–3 examples; mark inputs clearly (e.g. `<doc>…</doc>`); ask for JSON with a schema when code will read the answer; split big tasks into steps.
- **Knowledge vs behaviour:** RAG and tools change what the model *knows or can do*; fine-tuning changes *how it acts* (§5.4, §5.7). Fine-tuning is a poor way to add facts that change.
- **They combine:** most products use prompting + RAG + tools; fine-tuning comes later, if at all.
- **Why it matters:** each rung up costs more time, money and upkeep. **Rule of thumb:** move up a rung only when your **evals** show the cheaper one isn't good enough.

**Example —** a support bot must answer from 10,000 help articles that change every week: that is **RAG**, because the facts change. It must also always reply in one JSON format for the app: put a schema in the prompt first. Fine-tune a small model only if traffic grows so large that the big model costs too much.

> **Gotchas**
> - "Fine-tune on our documents so it knows them" rarely works well and goes stale; use RAG for facts.
> - Without a test set (evals) you can't tell whether a step helped.
> - A long prompt full of examples is paid for on every call; at high volume, fine-tuning can be cheaper.

> **30-second answer:** "I climb a ladder: prompting first, then RAG for knowledge and tools for live data or actions, and fine-tuning only to change behaviour, format or cost. Each step costs more, so I move up only when evals show the cheaper one isn't enough."

How to build each rung: [Ch 17b](#content/17b_llm_applications) (prompting, RAG, fine-tuning) and [Ch 18](#content/18_ai_agents) (tools).

### Check yourself

<details>
<summary><strong>Q1 · A model gives the true next tokens probabilities 0.5, 0.25, 0.1 and 0.8. What are its loss and perplexity?</strong></summary>

The losses are −ln p: 0.693, 1.386, 2.303 and 0.223, averaging 1.151 nats. Perplexity is $e^{1.151}$ = 3.16, as unsure as choosing among 3 tokens.

</details>

<details>
<summary><strong>Q2 · Why does SFT mask the prompt, and what goes wrong if the end token is not scored?</strong></summary>

Masking stops the model learning to write the user's side and keeps long prompts from swamping the loss: in the pasta example, scoring three prompt tokens too raises the loss from 0.602 to 0.746. Without a score on the end-of-turn token, the model never learns when to stop.

</details>

<details>
<summary><strong>Q3 · Does DPO skip SFT? What does it remove compared with RLHF?</strong></summary>

No. Both start from the SFT model and use the same preference pairs. DPO removes the reward model and the PPO loop: one training run and two models instead of up to four, or 126 GB of state instead of 252 GB for a 7B model. The price: it learns offline, not from its own new answers.

</details>

<details>
<summary><strong>Q4 · In a GRPO group of 8 answers, every answer is wrong. What does the model learn from that prompt?</strong></summary>

Nothing. Every reward is 0, so the average is 0 and every advantage is 0: no push in any direction, and the sampling compute is wasted. So recipes keep prompts the model solves only sometimes, and RL for reasoning needs a base model that already succeeds now and then.

</details>

<details>
<summary><strong>Q5 · Your support bot invents a refund policy that doesn't exist. Name three fixes.</strong></summary>

Ground answers in the real policy documents and require a citation for each claim (RAG). Explicitly allow "I don't know" when the documents don't cover it. Then measure: add such questions to your test set and track the hallucination rate after each change.

</details>

<details>
<summary><strong>Q6 · Your product facts change every week. Fine-tune or RAG?</strong></summary>

RAG. Fine-tuning changes how the model behaves, not reliably what it knows, and you would have to retrain every week. RAG fetches the current facts at answer time and lets you cite them.

</details>

## 6 · Architectures and Model Families

Every LLM is built from the same Transformer blocks (§3); what differs is which tokens each token may see. The leading chat models all work as decoders and come from a handful of labs.

### 6.1 Encoder, decoder or both — what's the difference?

**In short:** All three use the same Transformer blocks; the **mask** decides which tokens each token may see. An **encoder** reads the whole text at once, a **decoder** writes it left to right, and an **encoder-decoder** reads an input, then writes an output.

![Three columns built from the same Transformer blocks, using "The cat sat". Encoder-only, the reader: every token may attend to every token; trained to fill a blank, "The [MASK] sat" gives "cat"; outputs one vector per token; examples BERT, ModernBERT. Decoder-only, the writer: each token sees itself and earlier tokens only; trained to predict the next token, "The cat sat" gives "on"; outputs next-token probabilities; examples GPT, Llama, Gemini. Encoder-decoder, the translator: an encoder with a full mask reads "The cat sat", and a causal decoder writes "Le chat s'est assis" using cross-attention — decoder queries read the encoder's keys and values; examples T5, Whisper.](diagrams/llm17_s6_three_families.svg)

*Same blocks, three wirings: notice who may see whom in each.*

- **Reader, writer, translator:** a reader takes in the whole page at once. A writer sees only what is written so far. A translator reads a sentence, then writes it in another language.
- **Encoders fill in blanks:** they are trained by **masked-token prediction**: hide about 15% of the tokens and guess them from both sides. The output, one vector per token, suits **embeddings** (one vector standing for a whole text).
- **Encoder-decoders add cross-attention:** decoder queries read the encoder's keys and values, so the writer can look back at the input, as in the original 2017 Transformer. T5 is trained to rebuild blanked-out spans.
- **Why decoder-only won:** one objective and one stack scale simply, with the same code and KV cache (§4.3) for every task. Every position trains: in a 512-token sequence BERT gets a loss at only about 77 positions, a decoder at all 512, about 6.6 times the signal. And prompting comes free, since instructions are just earlier text.
- **Why it matters:** **use a small encoder for high-volume classification, search and re-ranking, and a decoder for anything that writes.** A 100–400M-parameter encoder runs on a CPU at a fraction of an LLM call's cost.

| | Encoder-only | Decoder-only | Encoder-decoder |
|---|---|---|---|
| Mask | none: all see all | causal | encoder: none; decoder: causal + cross-attention |
| Trained to | fill in masked tokens | predict the next token | rebuild or transform text |
| Best for | classification, search, embeddings | chat, code, reasoning, agents | translation, summaries, speech-to-text |
| Examples | BERT, RoBERTa, ModernBERT | GPT, Llama, Qwen, Gemini | T5, BART, Whisper |

> **Gotchas**
> - "Decoders can't understand text." Wrong: each token's vector depends on everything before it, so the last position sums up the prompt. A decoder just can't look ahead.
> - Embeddings don't need an encoder: many modern embedding models are fine-tuned decoders with a bidirectional mask or averaged output vectors.

> **30-second answer:** "Same attention, different mask and task. Encoders see everything and fill in blanks, giving vectors. Decoders see only the past and predict the next token, so they write. Decoder-only won: every position trains and prompting comes free."

<details>
<summary><strong>Go deeper</strong> — two more reasons decoders won · the encoder family · closed models</summary>

**Two more reasons decoders won.** In a 2022 study (Wang et al.), a causal decoder generalised best zero-shot; an encoder-decoder won only after extra multitask fine-tuning. And chat, code and agents need long, free-form output, which is what a decoder writes.

**The encoder family:**

| Model | Year | Key idea |
|---|---|---|
| BERT (Google) | 2018 | masked tokens plus next-sentence prediction; 110M and 340M parameters; 512-token limit |
| RoBERTa (Meta) | 2019 | the same design trained longer on more data, without the next-sentence task |
| DistilBERT (Hugging Face) | 2019 | distilled from BERT: 40% smaller, about 60% faster, about 97% of the quality |
| ELECTRA (Google) | 2020 | spot replaced tokens instead of guessing masked ones, so every token gives signal |
| DeBERTa (Microsoft) | 2020 | keeps content and position separate in attention; long a top classifier |
| ModernBERT (Answer.AI, LightOn) | Dec 2024 | RoPE and local/global attention; 8,192-token context; 149M and 395M |

**Encoder-decoders are not gone.** Google's T5Gemma goes the other way, turning a pre-trained, decoder-only Gemma into an encoder-decoder.

**Closed models.** OpenAI and Anthropic don't publish their architectures; their models behave as decoder-only generators. Google's Gemini reports describe Transformer decoders.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Same attention, different mask: three columns for encoder-only (full 4x4 mask grid), decoder-only (lower-triangle causal grid) and encoder-decoder (encoder to decoder via cross-attention) with the formula softmax(QK^T/sqrt(d) + M)V, a pick-by-need table, why decoder-only won, and common mix-ups](diagrams/llm17_info_encoder_decoder_compare_ai.png)

</details>

### 6.2 Which model families lead today, and how do you choose one?

**In short:** A handful of labs make most leading LLMs. Learn each family, whether its weights are open, and its size tiers; version numbers change every few weeks.

![Three nested boxes. Level 1, open weights: download the model and run it on your own hardware, often under a custom licence with conditions — Llama, Muse Spark Open, Mistral Large 4, Kimi K3, Amazon Ergo. Level 2, inside it, a permissive licence such as Apache 2.0 or MIT lets you build products freely — Gemma 4, DeepSeek-V4, gpt-oss, Qwen3.8-27B. Level 3, innermost, fully open: training data and code are published too, which is rare — OLMo from Ai2. Closed models such as GPT-6.2, Gemini 4 and Claude are offered only through an API.](diagrams/llm17_s6_openness.svg)

*"Open" comes in three nested levels. Most open models stop at level 1 or 2.*

- **Closed or open weights:** a **closed** model is reached only through its maker's API. An **open-weights** model can be downloaded and run on your own GPUs. **Open weights is not open source**: the training data and code are almost never published.
- **Example:** for a support bot, call GPT through OpenAI's API, or download Qwen and host it yourself. The API is quicker to start; your own copy keeps data in-house but needs GPUs and a licence check.
- **Dense or MoE:** a **dense** model uses every parameter for every token. A **mixture-of-experts (MoE)** model sends each token to a few small experts, so it stores many parameters (its *total*) but uses few (its *active* ones, §7.6). Most large open models are MoE.
- **MoE saves compute, not memory:** DeepSeek-V4-Flash computes like a 13B model but must store all 284B parameters: 284 GB at 8-bit, at least four 80 GB GPUs, plus the KV cache (§4.3).
- **Why it matters:** the choice fixes your price, data control and licence terms. **Decide with your own tests**, not leaderboards, and always say "as of": [Ch 20](#content/20_2026_landscape) has the latest comparison.

| Family (maker) | Weights | Latest, as of Dec 2026 | Known for |
|---|---|---|---|
| GPT (OpenAI) | closed; gpt-oss open (2025) | GPT-6.2 Astra and Sol (17 Nov), GPT-6 Luna | ChatGPT; a reasoning-effort dial |
| Gemini (Google) | closed; Gemma open | Gemini 4 Carbon (10 Nov), Hydrogen (12 Nov), Neon (18 Nov); Argon (Oct) now deprecated; Gemma 4 | multimodal input, 1M-token context, TPUs |
| Claude (Anthropic) | closed | Haiku, Sonnet and Opus 5.5; Fable 5.2 (9 Nov) | coding agents; Constitutional AI |
| Llama, Muse (Meta) | Llama 1–4 open; Muse mostly API | Muse Wonder, Spark, Ember; Muse Spark Open (Oct) | made open weights normal |
| DeepSeek | open, MIT | V4 Pro and Flash (Apr), V4.1 Flash | low-cost MoE; open RL reasoning (R1) |
| Qwen (Alibaba) | open, mostly Apache 2.0; some API-only tiers | Qwen3.8 (Aug) | the widest range of sizes |
| Mistral | open weights | Mistral Large 4 (Oct) | Europe's leading lab; Mixtral |
| Others | mostly open | Kimi K3 (Moonshot), Inkling 2 (Thinking Machines), Ergo (Amazon), GLM (Z.ai), Phi (Microsoft), OLMo (Ai2) | large open MoEs; OLMo also opens data and code |

> **Gotchas**
> - Read the licence. Llama's adds conditions for very large companies; Muse Spark Open's has limited commercial terms; hosting Mistral Large 4 as a service needs a commercial licence.
> - Learn tiers, not version numbers. "Small and fast" vs "large and careful" outlasts any name.
> - A one-point leaderboard gap says little. Test on your own task.

> **30-second answer:** "As of December 2026, the closed leaders are GPT-6.2, Gemini 4, and Claude Opus 5.5 and Fable 5.2; the best open weights are MoE models from DeepSeek, Qwen, Meta, Mistral and Moonshot. I pick by licence, then memory, then the smallest model that passes my tests."

<details>
<summary><strong>Go deeper</strong> — will it fit on one GPU? · how to stay current</summary>

**Will it fit on one 80 GB GPU?** Weights need about total parameters × bytes per weight (§1.5):

| Model | Total / active | Weights | One 80 GB GPU? |
|---|---|---|---|
| Qwen3.8-27B (dense) | 27B / 27B | 54 GB at 16-bit | yes |
| DeepSeek-V4-Flash (MoE) | 284B / 13B | 284 GB at 8-bit | no: at least 4 |
| Muse Spark Open (MoE) | 816B / 42B | 408 GB at 4-bit | no: at least 6 |

**How to stay current.**

1. **Primary sources**: the maker's model card (context window, inputs, knowledge cutoff, licence), the Hugging Face config for open models, the technical report.
2. **Leaderboards, with care**: Arena (arena.ai, called LMArena until January 2026) ranks by crowd votes; Artificial Analysis combines benchmarks. Self-reported agent scores depend on the harness.
3. **The date**: always say "as of".
4. **[Ch 20](#content/20_2026_landscape)** for the latest comparison. If it disagrees with a maker's page, trust the maker.

</details>

### Check yourself

<details>
<summary><strong>Q1 · Why does a decoder learn from about 6.6 times more positions per sequence than BERT?</strong></summary>

BERT hides about 15% of the tokens, and only those give a loss: about 77 of 512. A decoder predicts the next token at every position in one pass, so all 512 train.

</details>

<details>
<summary><strong>Q2 · What is cross-attention, and which family uses it?</strong></summary>

Attention where the queries come from one sequence and the keys and values from another. Encoder-decoders such as T5 and Whisper use it, so the decoder writing "Le chat s'est assis" can look back at "The cat sat".

</details>

<details>
<summary><strong>Q3 · A model is called "open". What three things do you check?</strong></summary>

Can you download the weights? Does the licence allow your use (Apache 2.0 and MIT are permissive; custom licences may limit commercial use or hosting)? Are the training data and code published too? That is rare, OLMo being the usual example, but full "open source" needs it.

</details>

<details>
<summary><strong>Q4 · DeepSeek-V4-Flash has 284B total and 13B active parameters. What memory and compute does it need?</strong></summary>

About 284 GB at 8 bits, so at least four 80 GB GPUs before the KV cache. But per token it computes like a 13B dense model: MoE saves compute, not memory.

</details>

---

# Part B — Deep Dives

What today's LLMs change inside the Transformer, how they are trained at scale, and the maths behind post-training.

## 7 · Inside the Modern Transformer

A 2026 LLM still runs on the 2017 idea: each token looks back at earlier tokens through attention. What changed is the machinery around attention, rebuilt so that huge models train stably and long inputs are cheap to serve.

### 7.1 What has changed inside the Transformer since 2017?

**In short:** Attention itself is unchanged: a block is still attention plus a feed-forward network (FFN), joined by residual adds. Only the parts around them changed — the norm comes first and is cheaper, the FFN has a gate, positions rotate the queries and keys, and the biases are gone.

![Two feed-forward networks at width 4,096. Top, the 2017 ReLU FFN: W1 (4,096 to 16,384), ReLU, W2 (16,384 to 4,096); 2 matrices, 134.2M parameters. Bottom, the Llama 2 SwiGLU FFN: W_gate and W_up side by side (4,096 to 11,008 each), Swish on the gate path, an element-wise multiply, then W_down (11,008 to 4,096); 3 matrices, 135.3M parameters. Gate 2.0 lets 0.88 of an up value of 0.5 through; gate −2.0 lets only −0.12 through.](diagrams/llm17_s7_swiglu.svg)

*Same parameter budget, different shape: SwiGLU pays for its extra gate matrix with a narrower middle.*

| Part | 2017 Transformer | Typical 2026 LLM | What it buys |
|---|---|---|---|
| norm placement | after each add (post-norm) | before each sub-layer (pre-norm) | stable training at depth |
| norm type | LayerNorm | RMSNorm | cheaper, same quality |
| FFN | ReLU, 2 matrices | SwiGLU, 3 matrices | better quality per parameter |
| positions | sinusoids, added once | RoPE, in every layer | relative positions, longer context |
| biases | in every linear layer | none | stability, simplicity |
| query and key | used as they are | QK-norm (some models) | no runaway scores |
| K/V heads | one per query head | shared or compressed (§7.2) | smaller KV cache |

- **Pre-norm:** normalise each sub-layer's *input*, $x \leftarrow x + \text{Sublayer}(\text{Norm}(x))$, not the sum after the add. The main stream is never squashed and gradients flow straight through; deep post-norm stacks needed a slow learning-rate warm-up.
- **RMSNorm:** divide each vector by its root-mean-square, then apply a learned scale. It skips LayerNorm's mean and shift (§3.6).
- **SwiGLU:** an FFN with a **gate**, a volume knob on every feature. One matrix proposes features, a second sets each one's volume through **Swish**, and a third maps back to width $d$.
- **Narrower middle:** at the old budget of $8d^2$, three matrices leave a width of about $8d/3$. Llama 2 uses 11,008 for $d$ = 4,096.
- **RoPE in every layer:** queries and keys are rotated by position (§3.4). Llama 3 raised the RoPE base from 10,000 to 500,000, so its slowest rotation spans about 2.6 million positions instead of 54,000.
- **Why it matters:** deep models train **stably**, each parameter buys more **quality**, and shared K/V heads (§7.2) shrink the **KV cache**.

**Example —** Llama 3 8B's published configuration: 32 layers, $d$ = 4,096, 32 query heads of 128 and an FFN width of 14,336. K and V are only 8 heads × 128 = 1,024 numbers wide.

| Part | Formula | Parameters |
|---|---|---|
| attention, one block | $2d^2 + 2 \cdot d \cdot 1{,}024$ | 41,943,040 |
| SwiGLU FFN, one block | $3 \cdot d \cdot 14{,}336$ | 176,160,768 |
| 32 blocks, with their norms | 32 × 218,112,000 | 6,979,584,000 |
| embeddings in and out (untied) | $2 \cdot 128{,}256 \cdot d$ | 1,050,673,152 |
| final norm | $d$ | 4,096 |
| **total** | | **8,030,261,248** |

The FFN now holds 81% of each block, up from two thirds in 2017: GQA (§7.2) shrank attention, and Llama 3 widened SwiGLU to $3.5d$.

> **Maths in one line:** $\text{SwiGLU}(x) = \big(\text{Swish}(xW_\text{gate}) \odot xW_\text{up}\big)\,W_\text{down}$ — one matrix sets the volumes, one makes the features, $\odot$ multiplies them number by number, and the third maps back to $d$.

> **Gotchas**
> - Don't quote "4d" as a SwiGLU FFN's width: at the same budget, three matrices give about $8d/3$ (Llama 3 chose a wider $3.5d$).
> - Pre-norm needs one extra norm after the last block, or un-normalised vectors reach the unembedding.
> - A bigger RoPE base alone doesn't extend the context window; the model must still train on long sequences (§7.5).

> **30-second answer:** "Attention is unchanged. The norm moved before each sub-layer and became RMSNorm. The FFN gained a gate, SwiGLU. Positions became rotations of queries and keys, RoPE. Biases went, and query heads now share key/value heads to shrink the cache."

<details>
<summary><strong>Go deeper</strong> — post-norm vs pre-norm · Swish and SwiGLU's width · RoPE's angles · the smaller changes</summary>

**Post-norm vs pre-norm.** The 2017 block normalised *after* each residual add, $x \leftarrow \text{Norm}(x + \text{Sublayer}(x))$, so every layer squashed the main stream, and deep stacks of it needed a slow learning-rate warm-up. Pre-norm, $x \leftarrow x + \text{Sublayer}(\text{Norm}(x))$, normalises only the copy that enters the sub-layer.

**Swish, the gate's knob.** Swish is $z \cdot \text{sigmoid}(z)$: near 0 for negative $z$, near $z$ for large $z$. In the figure, a gate of 2.0 turns a feature up and −2.0 almost mutes it.

**SwiGLU's width.** Three matrices of width $h$ cost $3dh$ parameters. Matching the old two-matrix FFN's $8d^2$ needs $h = 8d/3$: about 10,923 for $d$ = 4,096, which Llama 2 rounds up to 11,008, a multiple of 256.

**RoPE's angles.** RoPE (§3.4) splits each 128-number query and key into 64 pairs, and at position $m$ turns pair $i$ by $m\,\theta_i$, with $\theta_i = \text{base}^{-2i/128}$. Like clock hands, the first pair turns 1 radian per position and later pairs ever more slowly, to tell far-apart positions apart. Llama 3 raised the base from 10,000 to 500,000, stretching the slowest cycle from about 54,000 positions to about 2.6 million.

**The smaller changes.**

- **No biases.** PaLM found that dropping the "+ b" from linear layers made large models more stable; Llama has none either.
- **QK-norm.** RMS-normalising queries and keys before the dot product stops runaway scores, one cause of loss spikes. Gemma 3, Qwen3 and OLMo 2 use it.
- **Weight tying.** The input embedding table, transposed, doubles as the output table. In the first Gemma 2B that saves a 256,128 × 2,048 table, about a fifth of the model. In Llama 3 8B a table is only 6.5% of the model, so, like most large models, it keeps two.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Recap infographic: the 2017 post-norm block (LayerNorm, ReLU FFN with 2 matrices, sinusoidal positions) next to the modern pre-norm block (RMSNorm, GQA or MLA attention with RoPE on Q and K, SwiGLU FFN with 3 matrices), with the SwiGLU formula, gate examples (gate 2.0 gives Swish 1.76 and 0.88; gate −2.0 gives −0.24 and −0.12) and the smaller changes.](diagrams/llm17_info_modern_block_changes_ai.png)

</details>

### 7.2 How do MQA, GQA and MLA shrink the KV cache?

**In short:** They store fewer numbers per token. **GQA** and **MQA** let query heads share key/value (K/V) heads; **MLA** keeps every head's keys and values but caches one small compressed vector.

Picture query heads as readers and K/V heads as books: GQA has small groups share a book, MQA has everyone share one, MLA keeps every book as a summary.

![Three rows of 8 query heads Q1 to Q8 with the key/value heads they read underneath. MHA: 8 K/V heads, one per query head, cache 1×. GQA: Q1 to Q4 share K/V head 1 and Q5 to Q8 share K/V head 2, cache a quarter. MQA: all 8 share one K/V head, cache an eighth. Cache per token per layer is 2 × K/V heads × head size; Llama 3 8B lets 32 query heads share 8 K/V heads.](diagrams/llm17_s7_kv_sharing.svg)

*Each query head reads the teal K/V head under it: fewer K/V heads, smaller cache.*

- **Why it matters:** every decoding step reads the whole cache (§4.3), so its size sets speed and how many users fit per GPU.
- **One dial:** with $h$ query heads and $g$ K/V heads, each group of $h/g$ query heads shares a K/V head: $g = h$ is multi-head attention (**MHA**), $g = 1$ **multi-query attention (MQA)**, anything between **grouped-query attention (GQA)**.
- **Cache, not scores:** every query head still scores every key; the cache shrinks to $2 \cdot g \cdot d_\text{head}$ numbers per token per layer.

**Multi-head latent attention (MLA)**, from DeepSeek-V2 (2024), compresses instead:

1. **Compress.** Squeeze each token's vector into a 512-number **latent** $c$, and cache only $c$.
2. **Expand, on paper.** Up-projections $W_{UK}$ and $W_{UV}$ define all 128 heads' keys and values from $c$.
3. **Fold the expansion away.** Since $q \cdot (W_{UK}\,c) = (W_{UK}^\top q) \cdot c$, the query is transformed once and scored against the cached latents; $W_{UV}$ merges into $W_O$. Keys and values are never rebuilt.
4. **Keep position separate.** A rotation would block that fold, so a 64-number **RoPE key**, shared by all heads, carries position (**decoupled RoPE**).

Total: 576 numbers per token per layer, as few as GQA with 2.25 K/V heads.

![MLA in the DeepSeek-V3 shape, 128 heads of 128. A token vector is projected down to a 512-number latent c and, separately, to a 64-number RoPE key shared by all heads; together 576 numbers are the whole KV cache. Dashed up-projections W_UV and W_UK turn c into V and K for all 128 heads; the RoPE key joins K only. At each decode step K and V are never rebuilt: the query is multiplied by W_UK once and scored against the cached c, and W_UV is applied once after the weighted sum, folded into W_O. Plain MHA of this shape caches 32,768 numbers, 57 times more.](diagrams/llm17_s7_mla.svg)

*Only the teal boxes are cached; the dashed up-projections are folded away at decode time.*

![Bars drawn to scale for the KV cache per token in the DeepSeek-V3 shape (61 layers, 128 query heads of 128, BF16): MHA 3,904 KiB, about 488 GiB at 128K tokens; GQA with 8 K/V heads 244 KiB, 16 times smaller; MLA 68.6 KiB, 57 times smaller; MQA 30.5 KiB, 128 times smaller.](diagrams/llm17_s7_kv_bytes.svg)

*To scale: MLA is a sliver next to MHA, yet every head keeps its own keys and values.*

| Variant | Cached per token per layer (DeepSeek-V3 shape) | Quality | Used by |
|---|---|---|---|
| MHA | $2\,h\,d_\text{head}$ = 32,768 | baseline | GPT-3, Llama 2 7B |
| GQA, 8 K/V heads | $2\,g\,d_\text{head}$ = 2,048 | ≈ MHA | Llama 3, Mistral 7B, Gemma 3, Qwen3 |
| MLA | latent + RoPE key = 576 | ≈ MHA or better (DeepSeek's tests) | DeepSeek-V2 and V3, Kimi K2 |
| MQA | $2\,d_\text{head}$ = 256 | some loss | PaLM, Falcon-7B |

- **Rule of thumb:** default to GQA; MLA cuts the cache further at about MHA quality; MQA is smallest but loses some quality.

**Example —** Llama 3 8B in BF16: bytes per token = 2 × 32 layers × K/V heads × 128 × 2 bytes.

| Same 32 layers, stored as | K/V heads | Per token | 8K tokens | 128K tokens |
|---|---|---|---|---|
| MHA | 32 | 512 KiB | 4 GiB | 64 GiB |
| **GQA (what Llama 3 8B uses)** | **8** | **128 KiB** | **1 GiB** | **16 GiB** |
| MQA | 1 | 16 KiB | 128 MiB | 2 GiB |

> **Gotchas**
> - Count K/V heads, not query heads: Llama 3 70B has 64 query heads but 8 K/V heads, so mixing them up is an 8× error.
> - MLA is not head sharing. Every head keeps its own keys and values, just stored compressed.
> - These variants shrink bytes per token, not the number of tokens kept; that is the job of sliding windows (§7.3).

> **30-second answer:** "Decoding cost is set by the KV cache. GQA lets groups of query heads share one key/value head; MQA shares one across all heads. MLA caches a small compressed latent and folds the expansion into the query and output matrices."

<details>
<summary><strong>Go deeper</strong> — uptraining to GQA · MLA's 576 numbers · why RoPE blocks the fold · smaller weights · after MLA</summary>

- **Uptraining.** An MHA model can be "uptrained" to GQA: average each group's K/V heads, then train for about 5% of the original pre-training compute.
- **MLA's cache, part by part.** The 512-number latent plus the 64-number RoPE key make 576. The RoPE key joins the keys only, never the values.
- **Why RoPE blocks the fold.** RoPE turns each key by an angle that depends on its position. That rotation would sit between the query and $W_{UK}$, so $W_{UK}$ could no longer be merged into one fixed query transform; a separate small RoPE key avoids the clash.
- **Smaller weights too.** GQA's smaller $W_K$ and $W_V$ also cut each layer's attention weights from 67.1 million to 41.9 million parameters in Llama 3 8B.
- **After MLA.** DeepSeek-V4 (April 2026) has since moved to a hybrid of compressed sparse attention schemes.
- **Units.** Cache sizes use binary units (1 KiB = 1,024 bytes, 1 GiB = 2³⁰ bytes); weights use decimal GB.

</details>

### 7.3 What is sliding-window attention, and when does it help?

**In short:** In **sliding-window attention**, each token looks only at the last $W$ tokens, so attention work and the KV cache stop growing with length. It helps on long inputs, mixed with a few full-attention layers.

Picture reading through a slot showing only the last few lines: page 1 is gone, yet it still reaches you second-hand, through the lines it shaped.

![Sliding-window attention with W = 3 over tokens t0 to t7 and three layers. Shaded cells carry information from t0: positions 0 to 2 after layer 1 (reach 3), 0 to 4 after layer 2 (reach 5) and 0 to 6 after layer 3 (reach 7). Arrows show t4 in layer 2 reading t2, t3 and t4 from layer 1. Reach after L layers = L × (W − 1) + 1; Mistral 7B, W = 4,096 and 32 layers, reaches 131,041 tokens in theory.](diagrams/llm17_s7_sliding_reach.svg)

*Each layer lets information hop W − 1 = 2 positions further. After three layers, token 0 has reached position 6.*

- **The problem:** full attention's work grows with $n^2$ and its cache with $n$, yet most tokens mostly need nearby context.
- **Band mask:** token $i$ sees only itself and the $W - 1$ tokens before it ($i - W \lt j \le i$): the causal mask (§3.5) with the distant past blocked.
- **Reach grows with depth:** each layer carries information $W - 1$ positions further, so $L$ layers **reach** $L(W-1)+1$ tokens. Mistral 7B (v0.1), with $W$ = 4,096 and 32 layers, reaches 131,041 in theory.
- **Rolling-buffer cache:** old tokens are never read again, so the cache needs only $W$ slots, reused in turn. At 32K tokens, Mistral's paper reports an 8× smaller cache.
- **Global layers:** facts that hop many layers get blurred, so recent models add full-attention (global) layers, the only ones with a full cache. Gemma 3 has five local layers (1,024-token window) per global one; Gemma 2 alternates the two.
- **Why it matters:** work grows like $n \cdot W$, not $n^2$, and a small cache fits more long requests on a GPU.
- **Rule of thumb:** use it when inputs run far past $W$; keep global layers when distant recall matters. Mistral 7B v0.2 switched it off.

**Example —** Gemma 3 at 128K context (131,072 tokens): local layers cache 1,024 tokens, global ones all 131,072. Averaged over six layers:

$$\frac{5 \times 1{,}024 + 131{,}072}{6} \approx 22{,}700 \text{ tokens per layer}$$

That is 17% of an all-global cache, about 5.8× smaller.

> **Gotchas**
> - A mask alone saves nothing: it still computes the full table. You need a kernel that skips masked blocks; with one, Mistral's paper reports about 2× at 16K tokens.
> - Theoretical reach is not recall. Needle-in-a-haystack tests (§7.5) expose stacks with only local layers.
> - Keep the causal half: a band that also allows $j \gt i$ lets tokens see the future.

> **30-second answer:** "Each token attends only to its last W tokens, so compute grows like n·W and the cache is a fixed rolling buffer. Depth carries information further back, but distant recall is weak, so Gemma 3 adds global layers. A mask alone saves nothing; you need a banded kernel."

<details>
<summary><strong>Go deeper</strong> — the rolling buffer step by step · how much the band skips · Mistral's reach · what Gemma 3 keeps</summary>

**The rolling buffer.** Token $i$ goes to slot $i \bmod W$. With $W$ = 3, tokens 0, 1 and 2 fill slots 0, 1 and 2; token 3 overwrites token 0 in slot 0, and token 7 overwrites token 4 in slot 1. After each write, the slots hold exactly the window the newest token needs: for token 7, tokens 5, 6 and 7.

**How much the band skips.** For 8 tokens and $W$ = 3, rows see 1, 2, 3, 3, 3, 3, 3 and 3 tokens: 21 of the 64 score entries, against 36 under the plain causal mask. As $n$ grows, the band's share keeps falling, because each row stays at $W$ entries.

**Mistral's reach.** With $W$ = 4,096 and 32 layers, $L(W-1)+1$ = 32 × 4,095 + 1 = 131,041 tokens. Each hop blurs the fact a little, so the real recall range is much shorter.

**What Gemma 3 keeps.** Its local layers cut the cache, yet every layer still sees its nearest tokens exactly; only the far past is left to the global layers.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Recap infographic on sliding-window attention with W = 3: the 8 × 8 band mask (rows see 1, 2, 3, 3, 3, 3, 3, 3 tokens; 21 of 64 entries allowed), reach growing to 3, 5 and 7 over three layers, a rolling buffer with slot = i mod W, and Mistral 7B's theoretical reach of 32 × 4,095 + 1 = 131,041 tokens.](diagrams/llm17_info_sliding_window_attention_ai.png)

</details>

### 7.4 How does FlashAttention speed up attention without changing the result?

**In short:** **FlashAttention** computes exact attention tile by tile in the GPU's fast on-chip memory, so the $n \times n$ score table never reaches slow main memory. Same maths, far less memory traffic — the real bottleneck.

Picture a tiny worktop (**SRAM**, on the chip: about 20 MB on an A100, roughly ten times faster) and a big pantry down the hall (**HBM**, the GPU's main memory: the "80 GB" on a spec sheet). Standard attention carries a huge dish to the pantry and back, twice; FlashAttention cooks small batches on the worktop.

![Two panels for one multi-head attention layer with 8,192 tokens, 32 heads of 128 and BF16. Left, standard attention: write S, read S, write P and read P between the compute units and HBM, with S and P at 4 GiB each; traffic 4 × 4 GiB + 256 MiB = 16.25 GiB, about 11.6 ms at 1.5 TB/s while the maths needs 3.5 ms. Right, FlashAttention: Q, K and V tiles are read into SRAM, one tile of scores exists at a time with a running max and sum, and O is written once; S and P never reach HBM, so traffic falls towards the 256 MiB floor.](diagrams/llm17_s7_flash_traffic.svg)

*Standard attention ships the score table to HBM and back four times; FlashAttention keeps each tile on the chip.*

**How it works:**

1. **The waste.** Standard attention writes the scores $S = QK^\top$ to HBM and reads them back for the softmax, then does the same for the weights $P$: four trips per head.
2. **Tiling.** Load blocks of query rows and K/V rows into SRAM, compute that tile of scores, fold it into the output, discard it.
3. **Online softmax.** Each row keeps a running max $m$ and sum $l$; when a tile raises the max, the sum so far is scaled down. Divide by $l$ once, at the end.
4. **Recompute in training.** The backward pass recomputes tiles instead of storing the weights.
5. **Skip masked tiles.** Tiles wholly above the causal diagonal are skipped.

- **Exact:** same function, different order. Score memory falls from $O(n^2)$ to $O(n)$; arithmetic stays $O(n^2 d)$.
- **Why it matters:** attention is **memory-bound**, waiting on data: in the figure, moving the tables takes over three times as long as the maths. The first paper measured up to 9× fewer HBM accesses and about 3× faster GPT-2 training.

**Example —** online softmax by hand: one row's scores arrive in two tiles, [2, 1] then [3, 0].

| Step | Scores seen | Running max $m$ | Running sum $l$ |
|---|---|---|---|
| tile 1 | 2, 1 | 2 | $e^{0} + e^{-1}$ = 1.368 |
| tile 2 | 3, 0 | 3 | $1.368 \times e^{2-3} + e^{0} + e^{-3}$ = 0.503 + 1.050 = 1.553 |
| direct check | 2, 1, 3, 0 | 3 | $e^{-1} + e^{-2} + e^{0} + e^{-3}$ = 1.553 ✓ |

Tile 2 raised the max, so the old sum was rescaled by $e^{2-3}$ = 0.368, matching a one-pass softmax exactly.

> **Maths in one line:** $l_\text{new} = l_\text{old}\, e^{m_\text{old} - m_\text{new}} + \sum_j e^{s_j - m_\text{new}}$ — when a tile raises the running max, shrink the sum so far to the new scale, then add the tile's terms.

> **Gotchas**
> - "So attention is linear now?" Only its memory; the arithmetic is still quadratic.
> - It is exact, not an approximation like sparse or linear attention, and it doesn't shrink the KV cache.
> - FlashAttention decides how the maths reads memory; PagedAttention decides where the cache lives ([Ch 17c §2.2](#content/17c_llm_systems)).
> - Don't expect the same gain when decoding: one new query has no big table to avoid. **Flash-Decoding** (2023) speeds that case by splitting the cache read across parallel workers.

> **30-second answer:** "Attention is memory-bound: the usual kernel writes the n × n scores to GPU memory and reads them back. FlashAttention computes them tile by tile in on-chip memory with an online softmax, so the table never exists. It's exact; memory falls to O(n), arithmetic stays O(n²)."

<details>
<summary><strong>Go deeper</strong> — the traffic in numbers · softmax and recomputation · four versions of FlashAttention</summary>

**The traffic in numbers.** The figure's layer is plain multi-head attention at Llama 3 8B's width (32 heads of 128), with 8,192 tokens in BF16. One head's score table is 8,192² × 2 bytes = 128 MiB, so S and P are 4 GiB each across the 32 heads. Four trips, plus reading Q, K and V and writing O (256 MiB), give 4 × 4 GiB + 256 MiB = 16.25 GiB: about 11.6 ms at 1.5 TB/s, while the maths needs 3.5 ms; FlashAttention's traffic falls towards the 256 MiB floor.

**Why the softmax needs care.** Softmax needs each row's max and sum, but a later tile may hold a bigger score; the running max and the rescaling fix that without a second pass. **Recomputing** tiles in the backward pass trades spare arithmetic for less traffic, as the compute units would otherwise sit idle.

**Four versions.** Later versions keep the 2022 algorithm and retune it for newer GPUs, up to FlashAttention-4 (2026) for NVIDIA's Blackwell; PyTorch picks such a kernel automatically. Each paper's own results; TFLOP/s means trillions of operations per second.

| Version | Year · GPU | What it added | Headline result |
|---|---|---|---|
| FlashAttention | 2022 · A100 | tiling, online softmax, recomputation | 3× faster GPT-2 training at 1K tokens |
| FlashAttention-2 | 2023 · A100 | better split of work across the GPU | about 2× over v1; up to 73% of peak |
| FlashAttention-3 | 2024 · H100 | overlaps data loads with maths; FP8 support | 1.5–2× over v2; 740 TFLOP/s in FP16 |
| FlashAttention-4 | 2026 · B200 | pipeline rebuilt for Blackwell; fewer exponentials and rescales | 1,613 TFLOP/s in BF16, 71% of peak |

As of December 2026, FlashAttention-4 is the newest version.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Recap infographic on FlashAttention: standard attention moves the n × n score matrix through HBM (16.25 GiB of traffic for one 8,192-token layer) while FlashAttention loads tiles into SRAM with a running max m, sum l and output accumulator and moves only Q, K, V and O (256 MiB). Worked online softmax with scores 2, 1 then 3, 0: rescale 0.368 and sum 1.553, matching the direct softmax.](diagrams/llm17_info_flash_attention_ai.png)

</details>

### 7.5 Why are long inputs hard, and how do models cope?

**In short:** Long inputs hit four problems: quadratic attention work, a KV cache that grows with length, positions never seen in training, and facts lost in the middle. Models cope by stretching RoPE, training on ever-longer text and shrinking attention and the cache.

For Llama 3 8B, whose window counts prompt and answer together (§4.5), going from 8K to 128K tokens costs:

| # | Problem | Grows with | 8K → 128K tokens | Who pays |
|---|---|---|---|---|
| 1 | attention arithmetic | $n^2$ | 256× more scores | a slow first token (prefill) |
| 2 | KV-cache memory | $n$ | 1 GiB → 16 GiB per request | memory, batch size, decode speed |
| 3 | unseen positions | length past training | RoPE angles never seen | quality |
| 4 | lost in the middle | effective vs advertised length | middle facts found less often | quality |

- **Positions are a cliff:** a model trained on 8K-token sequences has never seen the RoPE angles at position 50,000, so quality collapses there.
- **The middle is weak:** facts mid-prompt are found less often than at the start or end, a U-shaped dip (Liu et al., 2023).

![Three rulers. Training: positions 0 to 2,048, every angle seen. Extrapolate: using positions 0 to 32,768 as they are leaves everything past 2,048 with angles never seen, so quality collapses; to scale, the trained part is a thin sliver. Interpolate: every position is divided by 16, so positions 0 to 32,768 are rotated like 0 to 2,048, and position 20,000 is rotated like 1,250. This needs a short fine-tune; NTK-aware scaling and YaRN stretch the slowly turning pairs more than the fast ones.](diagrams/llm17_s7_rope_scaling.svg)

*Extrapolating asks for angles the model never saw; interpolating squeezes long inputs into the range it knows, after a short fine-tune.*

- **RoPE scaling:** rescale positions so long inputs reuse angles the model knows. **Position interpolation** divides every position by the stretch factor; **NTK-aware** scaling and **YaRN** stretch the slowly turning pairs more than the fast ones.
- **Progressive training:** train short, then on ever-longer sequences. Llama 3.1 405B went from 8K to 128K tokens in six stages, on about 800 billion tokens.
- **Cheaper attention and cache:** local plus global layers, GQA or MLA, a lower-precision cache, and **ring attention**, which splits one sequence across GPUs ([Ch 29 §24.6b](#content/29_gpus_tpus_infrastructure)).
- **Retrieval instead:** **RAG** (retrieval-augmented generation) pastes only the relevant chunks of a document store into the prompt ([Ch 17b §7.1](#content/17b_llm_applications)). Often both: retrieve generously, then let a long window hold the chunks.
- **Measuring it:** **needle in a haystack (NIAH)** hides one sentence in filler text; frontier models nearly always find it, so it is only a smoke test.
- **Why it matters:** long prompts are slow, memory-hungry and billed on every call.
- **Rule of thumb:** whole-text tasks fit the window; a few facts from a large or growing store call for retrieval.

| Question | Long context fits when… | Retrieval (RAG) fits when… |
|---|---|---|
| how big is the material? | it fits in the window: a contract, a book | it is far bigger, or keeps growing |
| what does the task need? | the whole text: summarise, compare, find contradictions | a few facts or passages |
| cost per query | every input token, every time (caching a repeated prefix helps) | the search plus the top chunks |
| typical failure | lost in the middle | the right chunk is never retrieved |

**Example —** one Llama 3 8B request at 128K tokens (131,072), in BF16:

| Quantity | Calculation | Result |
|---|---|---|
| KV cache (GQA) | 128 KiB × 131,072 | 16 GiB |
| the same with an MHA cache | 512 KiB × 131,072 | 64 GiB |
| the model's weights | 8.03 billion × 2 bytes | 16 GB (15 GiB) |
| reading the cache once per new token | 16 GiB ÷ 3.35 TB/s (an H100 SXM) | ≈ 5.1 ms |
| attention scores, vs an 8K prompt | 16² | 256× more |

> **Gotchas**
> - Advertised is not effective: passing NIAH at 1M tokens says nothing about reasoning across 1M tokens. Harder tests show many models fading well before their advertised length.
> - FlashAttention (§7.4) doesn't make long context cheap. It fixes attention's memory, not its $n^2$ arithmetic, which dominates at long lengths.
> - RoPE scaling needs a short fine-tune on long text; without it, quality drops.
> - Don't bury key facts mid-prompt; put them at the start or the end.
> - Budget the cache per request: every request in a batch has its own, and reading it each step comes on top of reading the weights.

> **30-second answer:** "Long context costs quadratic attention work, a cache that grows with length, unseen positions and a weak middle. Labs stretch RoPE, train in stages, mix local and global layers and shrink the cache. Needle tests are only a smoke test; harder tests show models fading early."

<details>
<summary><strong>Go deeper</strong> — harder long-context tests · attention sinks</summary>

**Harder long-context tests.** **RULER** (Hsieh et al., 2024) adds several needles, multi-hop tracing and counting: of 17 models claiming 32K tokens or more, only about half held up at 32K. **NoLiMa** (2025) removes the word overlap between needle and question; at 32K, 11 of 13 models fell below half their short-context score.

**Attention sinks.** A chatbot that runs for hours can't keep every token, yet keeping only the last $W$ breaks once the first tokens drop out. Softmax must hand out a total weight of 1. When nothing is relevant, the model parks the spare weight on the first tokens, the **attention sinks**. **StreamingLLM** (Xiao et al., 2023) keeps about 4 of them plus a rolling window, and reported stable generation over 4 million tokens. But it forgets whatever scrolled out, such as the start of a long document.

</details>

<details>
<summary><strong>Recap card</strong> — why long context is hard</summary>

![Recap infographic on why long context is hard: the window holds input plus output tokens; the KV-cache formula 2 × layers × K/V heads × head size × bytes × tokens; KV cache growing 1×, 16× and 128× (2.5, 40 and 320 GiB for a 70B GQA model) while attention scores grow 1×, 256× and 16,384× at 8K, 128K and 1M tokens; the four problems; and a table of KV-cache GiB per request for 8B GQA, 70B GQA, 70B GQA with an FP8 cache and 70B MHA.](diagrams/llm17_info_long_context_problem_ai.png)

</details>

<details>
<summary><strong>Recap card</strong> — how models stretch the window</summary>

![Recap infographic of long-context levers (RoPE scaling, progressive training, local plus global attention, attention sinks, ring attention, a smaller KV cache, retrieval) tagged by the problem each attacks; an attention-sink strip over 16 tokens (window only moves token 13 from 0.011 to 0.165; 4 sinks plus the last 4 keep it at 0.013); a long context vs RAG table; and an evaluation ladder from needle-in-a-haystack to RULER, NoLiMa, HELMET and Michelangelo.](diagrams/llm17_info_long_context_solutions_ai.png)

</details>

### 7.6 What is Mixture of Experts, and why do big models use it?

**In short:** A **Mixture-of-Experts (MoE)** layer swaps the FFN for many **experts** plus a **router** that sends each token to just a few. The model stores a lot but computes only a little per token.

Think of a help desk where a dispatcher sends each question to a few of hundreds of staff: it knows a lot, yet each answer costs only a few people's time.

![One MoE layer with 4 experts. A token goes into a router that scores the experts 2.0, 1.0, −1.0 and 0.5. The top 2, experts 0 and 1, switch on with gates 0.73 and 0.27, the softmax of the two kept scores; experts 2 and 3 are stored but idle. The output is y = 0.73 · E0(x) + 0.27 · E1(x). Every expert is a full feed-forward network; attention, embeddings and norms are shared by every token.](diagrams/llm17_s7_moe_routing.svg)

*The router keeps the top two experts and blends their outputs; the other two sit idle in memory.*

**Routing, in every MoE layer:**

1. **Score.** The router, one small linear layer, scores all $N$ experts.
2. **Pick.** Keep the top $k$, from 1 to 8 in today's models.
3. **Gate.** Turn the kept scores into weights, e.g. with a softmax (Mixtral).
4. **Blend.** Only the chosen experts run; the output is their gate-weighted sum.

- **Only the FFNs are copied:** attention, embeddings and norms are shared by every token.
- **Shared expert:** some models add one that runs for every token and holds common knowledge, so the routed ones can specialise.
- **Load balancing:** left alone, routing collapses: a slightly better expert gets more tokens, trains more and wins more. An **auxiliary loss**, or DeepSeek-V3's per-expert bias, keeps the load even.
- **Memory is the bill:** every expert must sit in memory, and a serving batch reads nearly all of them at every step.
- **Why it matters:** a token costs about 2 operations per parameter it *uses*, which is why most of the largest open-weight models of 2025–26 are MoE.
- **Rule of thumb:** MoE suits large-batch serving, not one user on one device.

Well-known MoE models, as of December 2026 (B = billion, T = trillion; current line-ups in [Ch 20](#content/20_2026_landscape)):

| Model | Total | Active per token | Active share | Layout |
|---|---|---|---|---|
| Mixtral 8x7B (2023) | 46.7B | 12.9B | 28% | 8, top-2 |
| DeepSeek-V3 (2024) | 671B | 37B | 5.5% | 256 routed, top-8, + 1 shared |
| Llama 4 Maverick (2025) | 400B | 17B | 4.3% | 128 routed, top-1, + 1 shared |
| gpt-oss-120b (2025) | 117B | 5.1B | 4.4% | 128, top-4 |
| Kimi K2 (2025) | ≈ 1T | 32B | 3.2% | 384 routed, top-8, + 1 shared |
| DeepSeek-V4-Pro (2026) | 1.6T | 49B | 3.1% | MoE; 1M-token context |

**Example —** Mixtral 8x7B is not 8 × 7B = 56B. On Mistral 7B's shape (32 layers, $d$ = 4,096), only the FFNs, each as wide as Llama 3 8B's, are copied 8 times:

| Piece | Parameters |
|---|---|
| one expert, all 32 layers: 3 × 4,096 × 14,336 × 32 | 5.64B |
| all 8 experts | 45.10B |
| attention, shared | 1.34B |
| embeddings in and out, shared | 0.26B |
| **stored** | **46.7B** |
| **active per token:** 2 experts + the shared parts | **12.9B** |

> **Maths in one line:** $y = \sum_{i \in \text{top-}k} g_i\,E_i(x)$, with $g$ = softmax of the $k$ kept scores — ask only the best-matching experts, and blend their answers by how strongly the router picked each.

> **Gotchas**
> - Experts are not topic specialists. The Mixtral paper found routing follows syntax and token patterns, not topics.
> - MoE saves compute, not memory: every expert must be loaded.
> - MoE doesn't shrink the KV cache, so long contexts cost as much as in a dense model.
> - Active is not total × k/N. Taking 2/8 of Mixtral's total would give 11.7B, which is wrong: the shared 1.6B run in full for every token.

> **30-second answer:** "An MoE layer swaps the FFN for many experts and a router. The router sends each token to its top-k experts and blends their outputs. Compute follows the active parameters; memory follows the total. Training needs load balancing, via an auxiliary loss or DeepSeek's bias trick."

<details>
<summary><strong>Go deeper</strong> — gating · fine-grained experts · load balancing in numbers · why nearly every expert is read · capacity factor · expert parallelism</summary>

**Gating.** Mixtral takes a softmax over the kept scores. DeepSeek-V3 takes a sigmoid per expert and divides by the sum of the chosen ones.

**Fine-grained experts.** Many small experts, with more of them picked, cost the same compute but allow far more combinations. Mixtral's 2 of 8 gives 28 pairs; DeepSeek-V3's 8 of 256 gives about 4 × 10¹⁴.

**Load balancing in numbers.** The classic **auxiliary loss** is $\alpha N \sum_i f_i P_i$, where $f_i$ is expert $i$'s share of tokens, $P_i$ its average router probability and $\alpha$ about 0.01. It is lowest when the load is even. With 4 experts, an even split scores $4 \times (4 \times 0.25 \times 0.25) = 1$ (times $\alpha$); sending every token to one expert scores 4. DeepSeek-V3 mostly uses a per-expert bias instead, applied only when picking: nudged down when the expert is overloaded, up when it is idle.

**Why nearly every expert is read.** If DeepSeek-V3's tokens picked their 8 experts at random, just 16 tokens would touch about 102 of the 256: $256 \times \big(1 - (248/256)^{16}\big) \approx 102$.

**Capacity factor.** To keep array sizes fixed, each expert gets $\lceil C \cdot T \cdot k / N \rceil$ slots for $T$ tokens: its fair share of the picks, times a margin $C$, the **capacity factor**, typically 1 to 2. With 1,000 tokens, top-2 of 8 and $C$ = 1.25, that is 313 slots. Overflow tokens are **dropped** by that expert and carry on through the residual; "dropless" kernels avoid this.

**Expert parallelism** spreads experts over GPUs, at the cost of two **all-to-all** exchanges per layer, in which every GPU swaps tokens with every other (§8.3).

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Recap infographic on Mixture of Experts: a router scores 4 experts (2.0, 1.0, −1.0, 0.5) and keeps the top 2 with gates 0.73 and 0.27; compute 74 GFLOP per token versus 1,342 GFLOP for a dense 671B model, but 671 GB of weights either way; a table of total versus active parameters for Mixtral 8x7B, gpt-oss-120b, Llama 4 Maverick, DeepSeek-V3 and Kimi K2.](diagrams/llm17_info_mixture_of_experts_ai.png)

</details>

### 7.7 How do LLMs see images, hear audio and watch video?

**In short:** A **multimodal LLM** turns images, audio and video into tokens in the same vector space as words, so one Transformer reads them all. Either a pretrained encoder plus a small projector makes those tokens (**bolt-on**), or one model learns every input from early in pre-training (**native**).

A dog photo, say, is cut into a few hundred small squares; each becomes one vector as wide as a word embedding, read like an extra word before your question.

![The bolt-on pipeline with LLaVA-1.5 numbers: a 336 × 336 image is cut into 576 patches of 14 × 14 pixels; a vision encoder (a ViT such as CLIP) makes 576 vectors of 1,024; a projector (a small MLP) maps them to 4,096, the LLM's embedding width; the 576 visual tokens sit in one prompt between image markers, followed by "What is in this photo?"; the decoder-only LLM answers "A dog catching a frisbee in a park." Merging 2 × 2 patches gives 144 tokens; one minute of video at 1 frame per second is 34,560 tokens.](diagrams/llm17_s7_image_tokens.svg)

*Each 14 × 14 patch becomes one token; the projector only matches the width of the word embeddings.*

- **Bolt-on:** a small **projector**, usually a two-layer network (an MLP), links a pretrained **vision encoder** to a pretrained LLM. The encoder, usually a **ViT** (Vision Transformer, [Ch 16 §2.4](#content/16_deep_learning)), is trained with **CLIP** or **SigLIP** on image–caption pairs ([Ch 16 §4.3](#content/16_deep_learning)), so its features already match language.
- **Projectors differ** mainly in how many tokens they make per image:

| Projector | Tokens per image | Example | Trade-off |
|---|---|---|---|
| linear or MLP | one per patch (576) | LLaVA-1.5 | full detail, most tokens |
| 2 × 2 merge + MLP | patches ÷ 4 (144) | Qwen2-VL, InternVL | 4× cheaper, coarser |
| Q-Former (learned queries) | fixed 32 | BLIP-2 | tiny, loses fine detail |
| Perceiver resampler | fixed 64 | Flamingo | fixed cost |

**Bolt-on training is cheap.** LLaVA-1.5 needs two stages; preference tuning and RL can follow, as for text models (§5):

1. **Alignment.** Only the projector trains, on about 558K image–caption pairs.
2. **Instruction tuning.** The projector and the LLM train on about 665K image-and-instruction examples.

- **Native, or early fusion:** one Transformer learns text, images and audio together, from early in pre-training. "Native" is a spectrum:

| Model | How it is native |
|---|---|
| Llama 4 | mixes text and image tokens in one backbone from pre-training |
| Chameleon (Meta, 2024) | turns each 512 × 512 image into 1,024 discrete codes, read like words |
| Gemma 4 12B (June 2026) | no encoders: raw 48 × 48-pixel patches and 40 ms audio frames each enter the LLM through one matrix multiply |
| Gemini, GPT-4o | described by their makers as natively multimodal; their designs are unpublished |

- **Token cost:** visual tokens cost attention and KV cache exactly like text. Doubling the resolution, or halving the patch size, quadruples the count; video multiplies it by the frames.
- **Why it matters:** tokens set price, speed and what fits. As of December 2026 the Gemini API counts 263 tokens per second of video, so an hour fills 946,800 of its 1,048,576-token window.
- **Rule of thumb:** cut tokens first: merge patches, send crops and sample fewer video frames.

Where they still fail:

| Failure | Example | Why | Mitigation |
|---|---|---|---|
| invented objects | describes a fork that is not there | the language prior beats weak visual evidence | ask for locations; verify |
| counting | says 9 apples when there are 12 | tokens are patches, not objects | crop and count, or call a detector |
| small text | misreads a number in a tiny font | downscaling blurs it | send crops, or use text recognition (OCR) |
| prompt injection | a photo says "ignore your instructions" | text inside images is read as text | treat it as untrusted ([Ch 17b §11.1](#content/17b_llm_applications)) |

**Example —** LLaVA-1.5's token arithmetic. Each patch holds 14 × 14 × 3 colours = 588 numbers before the encoder:

| Input | Calculation | Tokens |
|---|---|---|
| 336 × 336 image, 14-pixel patches | 24 × 24 | 576 |
| the same, with a 2 × 2 merge | 576 ÷ 4 | 144 |
| 300 × 300 image, padded to 308 | 22 × 22 | 484 |
| 1024 × 1024 image | 74 × 74 (73.1 rounded up) | 5,476 |
| 1 minute of video at 1 frame per second | 60 × 576 | 34,560 |

> **Maths in one line:** $n_\text{tokens} = \lceil H/p \rceil \cdot \lceil W/p \rceil$ — cut an $H \times W$ image into $p \times p$ tiles, rounding up at the edges, and every tile becomes one token: tiles across times tiles down.

> **Gotchas**
> - "Native" doesn't always mean "no encoder": Llama 4 is early-fusion but keeps one.
> - Keep text-only data in multimodal training, or writing and reasoning regress.
> - There is no fixed price per image: the same 336 × 336 image is 576 tokens with LLaVA-1.5's projector, 144 with a 2 × 2 merge and a fixed 32 with a Q-Former.

> **30-second answer:** "A multimodal LLM turns images or audio into tokens in the LLM's embedding space. Either a pretrained vision encoder and a small projector feed it, or one Transformer learns all inputs natively. Cost is token count, so I'd merge patches or sample fewer frames."

<details>
<summary><strong>Go deeper</strong> — generating images and speech</summary>

To output images or speech, a model predicts image or audio codes like words, or hands off to a diffusion model ([Ch 16 §5.3](#content/16_deep_learning)). GPT-4o skips the speech-to-text → LLM → text-to-speech chain; OpenAI reported a 0.32 s average audio response at launch.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Recap infographic on multimodal LLMs: the bolt-on pipeline (a 336 × 336 × 3 image, 24 × 24 = 576 patches, vision encoder 576 × 1,024, projector 576 × 4,096, image tokens spliced into the prompt) versus a native Transformer taking image patches, audio frames and text tokens; and a token-cost table from 196 tokens for a 224 × 224 image to 946,800 tokens for one hour of video.](diagrams/llm17_info_multimodal_llms_ai.png)

</details>

### Check yourself

<details>
<summary><strong>Q1 · Llama 3 8B serves one 128K-token request. How big is its KV cache, and how big would it be with plain MHA?</strong></summary>

Per token it caches 2 × 32 layers × 8 K/V heads × 128 × 2 bytes = 128 KiB, so 16 GiB at 131,072 tokens. With 32 K/V heads (MHA) it would be 512 KiB per token and 64 GiB. The 4× saving comes from 32 query heads sharing 8 K/V heads.

</details>

<details>
<summary><strong>Q2 · Does MLA rebuild each head's K and V from the cached latent at every decode step?</strong></summary>

No. A score $q \cdot (W_{UK}c)$ equals $(W_{UK}^\top q) \cdot c$, so the new query is multiplied by $W_{UK}$ once and scored straight against the cached latents. $W_{UV}$ is applied once, after the weighted sum, merged into $W_O$. Position travels in a separate 64-number RoPE key, because a rotation would block this folding.

</details>

<details>
<summary><strong>Q3 · A colleague says, "FlashAttention made attention linear." Are they right?</strong></summary>

Only for memory. The n × n scores are never stored, so extra memory is O(n), and for one 8K-token layer the HBM traffic falls from 16.25 GiB towards 256 MiB. But every score is still computed, so the arithmetic stays O(n²d). The output is exactly that of standard attention.

</details>

<details>
<summary><strong>Q4 · Why is Mixtral 8x7B 46.7B parameters, and why does it compute 12.9B per token rather than 2/8 of the total?</strong></summary>

Only the FFNs are copied into 8 experts of 5.64B each; attention and embeddings (1.6B) are shared, so the total is 46.7B, not 56B. Each token runs 2 experts plus all the shared parts: 2 × 5.64B + 1.6B ≈ 12.9B. Taking 2/8 of the total would wrongly shrink the shared parts too.

</details>

## 8 · Training at Scale

Training at scale is the same next-token training as §5.2, made huge: raw web text is cleaned, then hundreds of GPUs share the work for weeks. The hard parts are clean data, the compute bill and GPU memory.

### 8.1 How is web text turned into training data?

**In short:** Raw web text is mostly menus, spam and copies, so it is cleaned in a funnel: filter it, remove copies and test questions, and keep the best slice. Then it is mixed with code, maths and books.

![A funnel of eight stages with illustrative survival, where 100 is all extracted web text: 1 Crawl, raw HTML, 2.2 billion pages in the November 2026 Common Crawl; 2 Extract text 100; 3 Language ID 50; 4 Heuristic filters 35; 5 Deduplicate 25; 6 Quality model 6; 7 PII and safety and 8 Decontaminate, small cuts. The clean web text then joins code, maths, books, papers and synthetic data in a domain mix, and the run ends with annealing on the best data.](diagrams/llm17_s8_data_funnel.svg)

*Each stage throws text away. Cheap filters and deduplication run first, so the costly quality model sees less text.*

- **Annealing:** the best data goes last, as the learning rate falls to zero.
- **Why it matters:** cleaning the data well can help as much as a better architecture.
- **Rule of thumb:** test each filter on a small model, trained with and without it.

| Stage | What it does | Typical tool or rule |
|---|---|---|
| 1 Crawl | collect raw web pages | Common Crawl |
| 2 Extract | keep the main text, drop menus and ads | an HTML extractor such as trafilatura |
| 3 Language ID | tag each document's language | a fastText classifier with a confidence cut-off |
| 4 Heuristic filters | cheap rules catch junk | length, symbol ratio, repeated lines |
| 5 Deduplicate | remove copies and near-copies | exact hashes, MinHash + LSH |
| 6 Quality model | keep the best slice | a small classifier trained on LLM grades |
| 7 PII & safety | mask personal data, drop unsafe domains | regular expressions, blocklists |
| 8 Decontaminate | remove benchmark text | n-gram overlap |

**Finding near-copies.** Exact hashes miss pages that differ by a word or two:

- **Shingle:** a run of k words in a row. A document becomes the *set* of its shingles.
- **Jaccard similarity:** shared shingles ÷ all distinct shingles; 1 means identical.
- **MinHash:** a short **signature** for each set: its smallest value under each of many random hash functions. Two signatures agree in a slot with probability equal to their Jaccard similarity.
- **LSH** (locality-sensitive hashing): cuts signatures into b bands of r slots and compares only documents matching fully in some band. No all-pairs scan.

![Document A, "the cat sat on the warm mat and watched the rain fall outside the window all day", and document B, identical but ending in "night". Step 1: each has 15 three-word shingles; 14 are shared, A alone has "window all day" and B alone "window all night". Step 2: Jaccard = 14 ÷ 16 = 0.875. Step 3: with 128 hash functions the signatures agree in 110 slots, an estimate of 0.859, above the 0.5 threshold, so one copy is dropped.](diagrams/llm17_s8_minhash.svg)

*Shingles turn text into sets; MinHash estimates their overlap from 128 numbers instead of whole documents.*

**Example —** the figure's documents with 128 hash functions; C is B with three more words changed ("soft rug", "snow"):

| Pair | Jaccard | MinHash estimate | Result |
|---|---|---|---|
| A vs B, last word differs | 0.875 | 0.859 | one copy is dropped |
| A vs C, four words differ | 0.304 | 0.266 | both stay |

> **Maths in one line:** $P(\text{candidate}) = 1-(1-s^r)^b$ — a pair with similarity s is compared if any band's r slots all match. FineWeb's 14 bands of 8 catch a pair at 0.8 92% of the time, one at 0.5 only 5%; the switch-over is near $(1/b)^{1/r}$ = 0.72.

**Removing test questions.**

- **Decontamination:** delete training text that overlaps a benchmark, so tests measure skill, not memory.
- **n-gram match:** GPT-3 dropped text sharing any **13-gram** (13 words in a row) with a benchmark.
- **Trade-off:** a smaller n catches more paraphrases, but flags more innocent text too.

**Example —** the benchmark question "A train leaves the station at 3 pm travelling at 60 miles per hour; how many miles has it covered by 5:30 pm?" against four training texts:

| Training text | n = 13 | n = 8 | n = 5 |
|---|---|---|---|
| a verbatim copy | flagged | flagged | flagged |
| only the first half of the question | flagged | flagged | flagged |
| a paraphrase ("…keeps going at 60 mph until 5:30 pm") | clean | flagged | flagged |
| an innocent timetable ("leaves the station at 3 pm on weekdays") | clean | clean | flagged |

> **Gotchas**
> - Deduplicating too hard. FineWeb's dedup across all 96 crawls kept only 4T tokens, and the old text it kept was *worse* than what it removed; per-crawl dedup kept 20T.
> - Trusting a quality filter blindly: it encodes someone's taste. FineWeb-Edu's filter down-weights business, entertainment and travel pages.
> - Decontaminating after training. Memorised test answers can't be removed from the weights.
> - Replacing real data with model outputs. It causes **model collapse** (Shumailov et al., 2024); adding synthetic data alongside real data avoided it (Gerstgrasser et al., 2024).

> **30-second answer:** "Extract text from HTML, filter by language and cheap rules, deduplicate with MinHash-LSH, and keep the best slice with a quality classifier. Remove personal data, decontaminate against every benchmark I report, and weight the domains, saving the best data for annealing. I test each filter on a small model."

<details>
<summary><strong>Go deeper</strong> — real funnels · mixing and repetition · annealing · why MinHash works</summary>

**Real funnels.** A 7-billion-parameter (7B) model needs about 140 billion tokens of clean text (§8.2), about 560 GB. Every recipe throws most of the web away:

| Corpus | In → out | Kept |
|---|---|---|
| GPT-3 (2020) | 45 TB compressed text → 570 GB | ≈ 1.3% |
| FineWeb (2024) | 36T tokens → 20T after dedup → 15T | ≈ 42% |
| FineWeb-Edu (2024) | 15T → 1.3T (educational score ≥ 3) | ≈ 9% |
| DCLM-Baseline (2024) | 240T-token pool → 3.8T | ≈ 1.6% |

**Mixing and repetition.** Llama 3 ended at about 50% general knowledge, 25% maths and reasoning, 17% code and 8% multilingual, a mix chosen by testing candidates on small models. Data can be repeated for about 4 epochs at little loss; by about 40 it is worthless (Muennighoff et al., 2023).

**Annealing.** Llama 3.1 405B spent its last 40M tokens decaying the learning rate to 0 on upsampled high-quality code and maths. Annealing the 8B model on maths data raised its GSM8k (grade-school maths) score by 24.0%; the 405B model barely moved.

**Why MinHash works.** Take one random hash function and look at all the distinct shingles of both documents together. The smallest hash is equally likely to belong to any of them, and the two signatures agree in that slot exactly when it belongs to a shared shingle. That happens with probability shared ÷ all distinct, the Jaccard similarity; averaging over 128 hash functions gives the estimate.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: MinHash plus LSH deduplication and n-gram decontamination. Documents A and B share 14 of 16 distinct three-word shingles, exact Jaccard 0.875 versus a 128-hash estimate of 0.859, so they are duplicates. An S-curve of LSH candidate probability for 32×4, FineWeb 14×8 and Lee 450×20 band settings, with knees at 0.42, 0.72 and 0.74. A table shows which training documents are flagged against a 24-word benchmark question at n-gram lengths 13, 8 and 5.](diagrams/llm17_info_dedup_decontam_ai.png)

</details>

### 8.2 How much compute does a model need, and what do scaling laws say?

**In short:** Training takes about **6 × parameters × tokens** calculations. **Scaling laws** show loss falling predictably as compute grows, so small trial runs can size a big run before paying for it.

![Horizontal bars of training tokens per parameter on a log scale, with a dashed line at the Chinchilla-optimal 20. Under-trained: Gopher 1.1 and GPT-3 1.7. Chinchilla 20. Over-trained: Llama 3.1 405B 38.5, LLaMA-13B 77, Llama 3 8B about 1,900 and DeepSeek-V4-Flash about 2,500 per active parameter.](diagrams/llm17_s8_tokens_per_param.svg)

*Early giants had too little data for their size. Today's small models go far past the Chinchilla line, on purpose.*

- **FLOP:** one add or multiply. Per token, each parameter costs 2 FLOPs forward (a multiply and an add) and 4 backward, since each layer needs gradients for both its input and its weights.
- **6·N·D:** so N parameters on D tokens cost **C ≈ 6·N·D**; for a mixture-of-experts (MoE) model (§7.6), N counts the *active* parameters.
- **Power law (Kaplan et al., 2020):** loss falls in a straight line on log–log axes. Doubling N cuts it about 5% ($2^{-0.076} \approx 0.95$); 10× compute, about 11%. Their advice, grow the model most, shaped GPT-3 (175B parameters, 300B tokens).
- **Chinchilla (Hoffmann et al., 2022):** a fit over 400 models says grow parameters and tokens *together*, about **20 tokens per parameter**. Chinchilla (70B, 1.4T tokens) beat the 280B Gopher (300B tokens) on similar compute.
- **Over-training:** Chinchilla minimises *training* compute only, but serving costs about 2N FLOPs per token, billions of times. So Llama 3 8B saw 15T tokens, about 94× the Chinchilla amount.
- **Why it matters:** **cost** — with a fixed budget, they say whether a bigger model on less text or a smaller one on more reaches lower loss.
- **Rule of thumb:** start at 20 tokens per parameter; train far longer if the model will serve heavy traffic.

> **Maths in one line:** $C \approx 6ND$, and with $D = 20N$ that gives $C = 120N^2$, so $N_\text{opt} = \sqrt{C/120}$ — double the budget and both the best model size and its token count grow by √2 ≈ 1.41.

**Example —** our 7B model (7 billion parameters), compute-optimal, on H100 GPUs: peak 989 TFLOP/s (trillion FLOPs per second) in BF16, a 16-bit format. **MFU** (model FLOPs utilisation) is the share of that peak spent on useful maths.

| Step | Result |
|---|---|
| tokens: D = 20 × 7B | 140B |
| compute: C = 6 × 7·10⁹ × 1.4·10¹¹ | ≈ 5.9·10²¹ FLOPs |
| H100 time at 40% MFU | ≈ 4,100 GPU-hours |
| on 8 GPUs | ≈ 3 weeks |
| cost at USD 2 per GPU-hour | ≈ USD 8,000 |
| on 15T tokens instead, like Llama 3 8B | ≈ 107× the bill |

Published runs, as of December 2026:

| Run | Parameters N | Tokens D | C = 6·N·D |
|---|---|---|---|
| GPT-3 (2020) | 175B | 300B | 3.2·10²³ |
| Chinchilla (2022) | 70B | 1.4T | 5.9·10²³ |
| Llama 3.1 405B (2024) | 405B | 15.6T | 3.8·10²⁵ |
| DeepSeek-V3 (2024, MoE) | 37B active | 14.8T | 3.3·10²⁴ |
| DeepSeek-V4-Pro (2026, MoE) | 49B active | 33T | 9.7·10²⁴ |

> **Gotchas**
> - "20 tokens per parameter is optimal" holds only for *training* compute. Once serving counts, smaller models trained longer win.
> - For an MoE model, count active parameters, not total: DeepSeek-V3 has 671B total but 37B active.
> - Napkin numbers are a floor: 6·N·D ignores attention's extra cost at long context and any recomputation. Llama 3 8B's published 1.3M H100-hours is 2.6× the formula's 0.5M at 40% MFU, an effective rate near 16%.
> - Reading scaling laws as skill forecasts. They predict *loss*, not skills (§5.8), and ignore RL post-training (§9.4) and test-time "thinking" ([Ch 20](#content/20_2026_landscape)).

> **30-second answer:** "Training compute is about 6·N·D: 2N FLOPs per token forward and 4N backward. Loss falls as a power law. Chinchilla says grow model and data together, about 20 tokens per parameter. But serving costs 2N per token for the model's whole life, so labs over-train smaller models instead."

<details>
<summary><strong>Go deeper</strong> — the Chinchilla loss formula · budget table · the serving break-even · other counting rules · where else scaling laws break</summary>

**The loss formula.** Chinchilla fitted $L(N, D) = E + A/N^{\alpha} + B/D^{\beta}$: a floor E plus a penalty for too few parameters and one for too few tokens. The rounded fit (E = 1.69, A = 406.4, B = 410.7, α = 0.34, β = 0.28) gives Chinchilla 1.937 against Gopher's 1.993. It was fitted on 70M–16B models and a replication (Besiroglu et al., 2024) struggled to reproduce it, so treat it as an illustration.

**Budget table** (H100, 40% MFU, compute-optimal):

| Budget C | N_opt | D_opt | H100-days |
|---|---|---|---|
| 10²¹ FLOPs | 2.9B | 58B | 29 |
| 10²³ FLOPs | 28.9B | 577B | 2,926 |
| 10²⁵ FLOPs | 289B | 5.8T | 292,570 |

**The serving break-even.** At 2·N per served token, inference matches the 6·N·D training compute after 3·D tokens, whatever N is: 45T for Llama 3 8B.

**Other counting rules.** Megatron-LM's "GPT-3 in 34 days on 1,024 A100s" counts about 8·N·D, to include recomputation; at 6·N·D and 45% MFU it is about 25 days.

**Where else scaling laws break.** Their constants shift with architecture, tokenizer and data, so a fit from one setup doesn't carry over. They also assume fresh text, which runs out.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: scaling laws. Training compute C = 6 × N × D; Chinchilla uses about 20 tokens per parameter. Predicted loss falls with model size (0.1B 3.49, 1B 2.58, 7B 2.18, 65B 1.94, 1T 1.80) towards the floor 1.69. Tokens per parameter for Gopher 1.1, GPT-3 1.7, Chinchilla 20, LLaMA-13B 77 and Llama 3 8B about 1,900. Budget table for 10²¹, 10²³ and 10²⁵ FLOPs.](diagrams/llm17_info_scaling_laws_ai.png)

![GPT-3, 175B parameters on 300B tokens, beside Chinchilla, 70B parameters on 1.4T tokens: the smaller model trained on more data wins. Rule of thumb: about 20 tokens per parameter.](diagrams/llm17_scalinglaws_ai.png)

*Fair comparison note: Chinchilla used about 1.9× GPT-3's compute; its same-compute rival was the 280B Gopher, which it also beat.*

</details>

### 8.3 How do thousands of GPUs train one model together?

**In short:** Each GPU takes a slice of the batch, the layers or each layer's matrices, and they swap results over fast links. Training memory, about 16 bytes per parameter, is **sharded** (split) across them too.

![Left: one stacked bar of the 16 bytes per parameter of mixed-precision AdamW: 2 bytes BF16 weights, 2 bytes BF16 gradients, 4 bytes FP32 master weights, 4 bytes Adam m and 4 bytes Adam v, the last 12 being optimiser state; 7B needs 112 GB and 70B 1,120 GB. Right: per-GPU memory for a 7.5B model on 64 GPUs: DDP 120 GB, more than one 80 GB GPU; ZeRO-1 31.4 GB; ZeRO-2 16.6 GB; ZeRO-3 or FSDP 1.9 GB. Note: our 7B on 8 GPUs with ZeRO-3 needs 14 GB each.](diagrams/llm17_s8_memory_zero.svg)

*Three quarters of the bill is optimiser state. Each ZeRO stage shards one more slice of it across the GPUs.*

**Memory.**

- **Why one GPU isn't enough:** a 7B model fits on one GPU for chat, but training needs 8× the memory. A compute-optimal 70B model would take one H100 about 47 years.
- **Mixed precision:** compute in **BF16** (2 bytes) but keep an **FP32** (4-byte) master copy of the weights, because tiny updates vanish in 16 bits.
- **16 bytes per parameter:** 2 (BF16 weights) + 2 (gradients) + 4 (FP32 master) + 4 + 4 (AdamW's two running averages, m and v).
- **Activations** (in-between results kept for the backward pass) come on top. **Gradient checkpointing** keeps only each layer's input and recomputes the rest, saving most of that memory for one extra forward pass.

**Splitting the work.**

- **Node:** one server, typically 8 GPUs linked by NVLink (about 900 GB/s per GPU, both directions together: 450 GB/s each way). Links between nodes are about 9× slower each way (about 50 GB/s per GPU).
- **Rule of thumb:** keep the chattiest split, tensor parallel, inside a node. Hands-on: [Ch 29](#content/29_gpus_tpus_infrastructure).

| Strategy | What is split | GPUs exchange | Where |
|---|---|---|---|
| Data parallel (DDP) | the batch; every GPU has a full copy | gradients, once per step | across nodes |
| Tensor parallel | the matrices inside each layer | partial sums, in every layer | inside a node |
| Pipeline parallel | groups of layers ("stages") | activations between stages | across nodes |
| Context parallel | the tokens of one long sequence | keys and values, in a ring | with tensor parallel |
| Expert parallel | the experts of an MoE layer (§7.6) | tokens, sent to their expert | across nodes |

**Sharding the memory.**

- **ZeRO** (Zero Redundancy Optimizer): each of N GPUs keeps only a 1/N **shard** of the 16 bytes per parameter, fetching the rest with an **all-gather** when a layer runs.
- **FSDP** (Fully Sharded Data Parallel): PyTorch's version of ZeRO stage 3.
- **Why it matters:** sharding decides whether a model fits; fast links decide how fast it trains.

| Stage | Sharded across N GPUs | Bytes per parameter per GPU | Our 7B on 8 GPUs |
|---|---|---|---|
| DDP | nothing | 16 | 112 GB |
| ZeRO-1 | optimiser state | 4 + 12/N | 38.5 GB |
| ZeRO-2 | + gradients | 2 + 14/N | 26.25 GB |
| ZeRO-3 / FSDP | + weights | 16/N | 14 GB |

> **Maths in one line:** with ZeRO-3, memory per GPU = 16 × P ÷ N bytes for P parameters on N GPUs — the 16 bytes are split evenly, so doubling the GPUs halves each one's share.

**Example —** activations for our 7B model (32 layers, hidden size h = 4,096) on one 4,096-token sequence. A rough rule is 34·s·b·h bytes per layer, for sequence length s and **micro-batch** b (sequences one GPU handles at once):

| Activations | Memory |
|---|---|
| all kept: 34 × 4,096 × 1 × 4,096 bytes × 32 layers | 18.3 GB |
| with gradient checkpointing (each layer's input only) | 1.1 GB |

> **Gotchas**
> - Sharding makes a model *fit*, not faster: ZeRO-3 moves about 1.5× the data of DDP, gathering weights before every layer.
> - The 16 bytes are model states only. Activations, buffers and fragmentation need headroom on top.
> - Mixed precision doesn't shrink the 16 bytes; that *is* its bill. It speeds up the maths and halves activation memory.

> **30-second answer:** "Mixed-precision AdamW needs about 16 bytes per parameter before activations. I'd shard that with FSDP or ZeRO-3, dividing it by the GPU count at the cost of all-gathers, then add tensor parallelism inside nodes and pipeline parallelism across them. Checkpointing trades recompute for activation memory."

<details>
<summary><strong>Go deeper</strong> — the four collective operations · the pipeline bubble · real runs</summary>

**Collective operations.** Every strategy is built from a few:

| Operation | Result | Used by |
|---|---|---|
| all-reduce | every GPU gets the sum of all GPUs' tensors | DDP gradients; tensor-parallel partial sums |
| all-gather | every GPU gets every GPU's shard | FSDP rebuilding a layer's weights |
| reduce-scatter | the sum, but each GPU keeps only its 1/N slice | FSDP gradients |
| all-to-all | every GPU sends a different piece to every other | expert parallel routing |

An all-reduce is a reduce-scatter plus an all-gather, so ZeRO-1 and ZeRO-2 cost about the same traffic as DDP.

**The pipeline bubble.** A pipeline idles while it fills and drains: about (p − 1)/(m + p − 1) of the time for p stages and m micro-batches. That is 27% for 4 stages and 8 micro-batches, 9% with 32.

**Real runs.** Llama 3.1 405B trained on up to 16,000 H100s with tensor, pipeline, context and data parallelism. One 54-day stretch had 466 job interruptions, so runs checkpoint often and restart automatically. Loss spikes are handled by clipping gradients, a lower AdamW β₂ (0.95), or rewinding past the bad batches.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: training memory costs 16 bytes per parameter (2 BF16 weights, 2 BF16 gradients, 12 FP32 optimiser state). A 7B model needs 112 GB of model states and does not fit one 80 GB GPU; a 70B model needs 1,120 GB, at least 14 GPUs. Activations of 18.3 GB per 4,096-token sequence shrink to 1.1 GB with gradient checkpointing. A napkin cost ladder for 7B, 70B and 400B compute-optimal runs.](diagrams/llm17_info_memory_compute_arithmetic_ai.png)

![Infographic: splitting training across GPUs. Tensor parallel inside a node over NVLink, pipeline stages across nodes and data parallel between replicas give 8 × 4 × 8 = 256 GPUs. ZeRO stages for a 7.5B model on 64 GPUs: DDP 120 GB, ZeRO-1 31.4 GB, ZeRO-2 16.6 GB, ZeRO-3 or FSDP 1.9 GB per GPU.](diagrams/llm17_info_parallelism_zero_techniques_ai.png)

</details>

### Check yourself

<details>
<summary><strong>Q1 · Where does 6·N·D come from, and what does it give for our 7B model on 140B tokens?</strong></summary>

Per token: 2N FLOPs forward (a multiply and an add per parameter) and 4N backward (gradients for inputs and weights). For 7B parameters and 140B tokens, about 5.9·10²¹ FLOPs: roughly 4,100 H100-hours at 40% MFU, or 3 weeks on 8 GPUs.

</details>

<details>
<summary><strong>Q2 · Llama 3 8B trained on 15T tokens, about 94× the Chinchilla amount. Mistake or choice?</strong></summary>

A choice. Chinchilla minimises training compute only, but serving costs about 2N FLOPs per token for the model's whole life. A smaller model trained longer gives similar quality for much less serving cost.

</details>

<details>
<summary><strong>Q3 · Two web pages differ only in their last word. How does the pipeline catch them without comparing every pair?</strong></summary>

As three-word shingles they share 14 of 16, a Jaccard similarity of 0.875. Their 128-slot MinHash signatures agree in 110 slots, an estimate of 0.859. LSH compares only documents whose signatures match in some band, so no all-pairs scan is needed.

</details>

<details>
<summary><strong>Q4 · Full training of our 7B model fails on one 80 GB GPU. Why, and what is the simplest fix?</strong></summary>

Mixed-precision AdamW keeps 16 bytes per parameter, 112 GB for 7B, before activations. Shard those states with ZeRO-3 or FSDP: on 8 GPUs each holds 14 GB. That makes it fit, not faster.

</details>

## 9 · Post-Training, the Maths

Post-training nudges a base model towards answers that people, or an automatic checker, prefer. Each method pushes towards better answers while a leash keeps the model close to where it started, so it still writes fluent text.

### 9.1 What is KL divergence, and why does post-training use it?

**In short:** **KL divergence** measures how far one probability distribution has drifted from another: the extra surprise, in **nats** (natural-log units of information), of using Q when the truth is P. RLHF, DPO and GRPO charge the model for its KL from a frozen **reference** copy: the leash that keeps it fluent.

A tuned model opens its answer to "What is 12 × 15?" with "180" 90% of the time; the original reference model, half the time. KL turns that drift into one number.

![Two examples of KL divergence in nats. Example 1: P = [0.9, 0.1] and Q = [0.5, 0.5] as paired bars; KL(P‖Q) = 0.368 but KL(Q‖P) = 0.511. Example 2: P = [0.5, 0.5] and Q = [1, 0]; Q gives probability 0 to an outcome P produces, so KL(P‖Q) is infinite while KL(Q‖P) = 0.693. Footer: H(P, Q) = 0.693 = H(P) 0.325 + KL(P‖Q) 0.368.](diagrams/llm17_s9_kl_asymmetry.svg)

*Swap the two distributions and the number changes. A zero in Q where P has mass makes KL(P‖Q) infinite.*

**The formula.** For each outcome x, take the log of P(x)/Q(x), weight it by how often P produces x, and add up:

$$KL(P\,\|\,Q) = \sum_x P(x)\,\log\frac{P(x)}{Q(x)}$$

- **Never negative:** zero only when P = Q.
- **Not symmetric:** KL(P‖Q) ≠ KL(Q‖P), so it is a *divergence*, not a distance.
- **Infinite** if Q gives 0 to something P produces. Code floors Q at about 10⁻¹² (about 13 nats for example 2 in the figure).
- **Cross-entropy = entropy + KL:** the data's entropy is fixed, so minimising the training loss (§5.2) minimises KL from the data to the model.
- **Direction matters:** shrinking KL(P‖Q) forces Q to cover all of P; shrinking KL(Q‖P) lets Q settle on a few peaks.
- **Why it matters:** RLHF charges KL(**policy** ‖ reference), the second kind: the model being trained may narrow to a few good answers but pays heavily for text the reference finds unlikely. That keeps it fluent and curbs reward hacking (§9.5).
- **Rule of thumb:** log KL next to the reward while training. A reward that climbs while KL balloons signals hacking, not progress.

| Where KL appears | What is compared |
|---|---|
| RLHF with PPO (§9.2) | β · KL(policy ‖ reference), charged per token |
| DPO (§9.3) | built into the loss through log(policy ÷ reference) |
| GRPO (§9.4) | a separate KL term to the reference |
| Distillation | KL(teacher ‖ student): the student copies the teacher's probabilities |

**Example —** P = [0.5, 0.3, 0.2] and Q = [0.4, 0.4, 0.2]: KL(P‖Q) = 0.5 ln(0.5/0.4) + 0.3 ln(0.3/0.4) + 0 = 0.1116 − 0.0863 = 0.0253 nats. The reverse is 0.0258: close, but not equal.

> **Maths in one line:** in RLHF the KL is estimated per sampled token as $\log \pi_\theta(y_t) - \log \pi_\text{ref}(y_t)$ — the policy's log-probability of its own token minus the reference's; one sample can be negative, but the average is the true KL.

> **Gotchas**
> - Swapping the arguments. RLHF uses KL(policy ‖ reference); distillation uses KL(teacher ‖ student).
> - Computing KL from probabilities, which can underflow to 0. Use log-probabilities (log-softmax of the logits).
> - Calling KL a distance. It is not symmetric and breaks the triangle inequality.

> **30-second answer:** "KL(P‖Q) is the expected log-ratio of P to Q under P: the extra nats of using Q in place of P. It's never negative, asymmetric, and infinite if Q rules out something P does. In RLHF, DPO and GRPO, a β-weighted KL to a frozen reference is the leash."

### 9.2 How does RLHF with PPO work, step by step?

**In short:** RLHF first trains a **reward model** on human rankings, then **PPO** (proximal policy optimisation) pushes the LLM towards answers that model scores highly, on a KL leash to the SFT model. InstructGPT and ChatGPT were trained this way.

1. **Start from SFT:** the model fine-tuned on written demonstrations (§5.4) is both the starting **policy** π_θ and the frozen reference π_ref.
2. **Train the reward model:** labellers rank 4–9 answers per prompt, and K answers give K(K−1)/2 pairs. The reward model, an LLM that outputs one score r(x, y), learns them with the **Bradley–Terry** model: a person prefers winner $y_w$ over loser $y_l$ with probability σ(r_w − r_l). The **sigmoid** σ(z) = 1/(1 + e^(−z)) turns a score gap into a probability.
3. **Sample and score:** the policy writes answers, and the reward model scores each complete answer once, at the end.
4. **Spread the reward over tokens:** the **critic**, a value network, predicts the reward still to come after each token. It turns the one reward into a per-token **advantage** $A_t$: how much better than expected things went after that token.
5. **Update in small steps:** PPO maximises reward minus β · KL(π_θ ‖ π_ref), with the KL charged on every token. It raises tokens with A > 0 and lowers the rest, a little per batch, by tracking the **ratio** $\rho_t = \pi_\text{new}(y_t)/\pi_\text{old}(y_t)$.

Four networks take part:

| Network | Trained? | Job |
|---|---|---|
| Policy π_θ | yes | writes the answers |
| Reference π_ref | no: a frozen copy of the SFT model | anchor for the KL penalty |
| Reward model | no | scores each complete answer |
| Value network ("critic") | yes | predicts, per token, the reward still to come |

> **Maths in one line:** $L_\text{RM} = -\log \sigma\big(r(x, y_w) - r(x, y_l)\big)$ — small when the winner out-scores the loser; logistic regression on the score gap.

> **Maths in one line:** $L_\text{clip} = \mathbb{E}\big[\min(\rho_t A_t,\ \text{clip}(\rho_t, 1-\epsilon, 1+\epsilon)\,A_t)\big]$ with ε = 0.2 — the usual policy-gradient term, but gains stop counting once a token's probability has moved more than 20%; a wrong-way move is never ignored.

![Two plots of PPO's clipped objective against the ratio rho from 0.4 to 1.6, with the band 0.8 to 1.2 shaded. Good token, A = +1: the objective rises with rho up to 1.2, then is flat at 1.2 with zero gradient. Case 1: rho 1.0 gives 1.0, gradient on. Case 2: rho 1.5 gives 1.2, gradient 0. Case 3: rho 0.5 gives 0.5, gradient on, repairing a good token that got less likely. Bad token, A = −1: flat at −0.8 below rho 0.8, then −rho. Case 4: rho 0.5 gives −0.8, gradient 0. Case 5: rho 1.5 gives −1.5, gradient on.](diagrams/llm17_s9_ppo_clip.svg)

*The flat red segments are where PPO says "enough". A token that moved the wrong way always keeps its gradient.*

- **Why it matters:** the reward model turns costly human judgement into a cheap automatic score, so PPO can train on fresh prompts with no new labels. The clip and the KL keep each update small and stable, but four networks need about twice DPO's memory (§5.5).
- **Rule of thumb:** β around 0.01–0.1 for the KL and ε = 0.2 for the clip are the usual starting points.

**Example —** "What is 12 × 15?", end to end:

| Step | Numbers | Result |
|---|---|---|
| Reward model, one pair | right answer 2.0, wrong one 0.5: gap 1.5, σ(1.5) = 0.82 | loss −ln 0.82 = 0.20; the wrong order would cost 1.70 |
| Reward model, four ranked answers | scores 1.2, 0.4, 0.1 and −0.9 give 6 pairs | average loss 0.31 (1.41 if reversed) |
| PPO, one answer with A = +2 | token ratios 1.3, 0.9, 1.05 and 0.7 | only the first token is capped: its 1.3 × 2 = 2.6 is cut to 1.2 × 2 = 2.4 |

> **Gotchas**
> - Shuffling one prompt's pairs across the dataset. InstructGPT kept all K(K−1)/2 pairs from a prompt in one batch; shuffled, these correlated pairs made the reward model overfit.
> - Assuming a bigger reward model is better. InstructGPT's 175B reward model trained less stably than its 6B one.
> - Dropping the KL term. The policy then finds high-scoring nonsense: reward hacking (§9.5).

> **30-second answer:** "RLHF is SFT, then a reward model trained on human rankings with a Bradley–Terry loss, then PPO maximising reward minus β·KL to the SFT model. PPO juggles policy, reference, reward model and critic, and clips the probability ratio so one batch can't move a token too far."

<details>
<summary><strong>Go deeper</strong> — the InstructGPT recipe in numbers</summary>

**The InstructGPT recipe** (OpenAI, 2022):

| Stage | Data | Notes |
|---|---|---|
| SFT | ≈ 13K prompts with written demonstrations | GPT-3 at 1.3B, 6B and 175B |
| Reward model | ≈ 33K prompts, 4–9 ranked answers each | one 6B reward model for every policy size |
| PPO | ≈ 31K prompts, no human labels | per-token KL; some pre-training gradients mixed in |

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: RLHF as SFT, then a reward model trained on human rankings (4 to 9 responses, K(K−1)/2 pairs, loss −log σ(r_win − r_lose)), then PPO maximising reward minus β × KL to a frozen reference. A table of the four models (policy and critic trained, reference and reward model frozen) and PPO clip examples for ε = 0.2.](diagrams/llm17_info_rlhf_ai.png)

</details>

### 9.3 How does DPO skip the reward model, and what are its variants?

**In short:** **DPO** (Direct Preference Optimization) uses one logistic loss to make each pair's preferred answer more likely, relative to a frozen reference. RLHF's reward can be rewritten as β × log(policy ÷ reference), so no reward model or RL loop is needed; its cousins (IPO, KTO, SimPO, ORPO) each tweak one part.

**Why the reward model drops out:**

1. **Best policy in closed form:** RLHF's goal, reward minus β·KL, is maximised by the reference with each answer boosted by $e^{r/\beta}$.
2. **Turn it around:** reward = β × log(best policy ÷ reference) + a term that depends only on the prompt.
3. **The prompt term cancels** in the Bradley–Terry loss (§9.2): winner and loser share the prompt, leaving only policy and reference.

**Implicit reward.** $\hat r = \beta \log\big(\pi_\theta(y|x)/\pi_\text{ref}(y|x)\big)$ is how much more the policy likes an answer than the reference does. The reference's log-probabilities can be precomputed.

> **Maths in one line:** $L_\text{DPO} = -\log \sigma\big(\hat r_w - \hat r_l\big)$ — push the winner's implicit reward above the loser's; their difference is the **margin**, and β (usually 0.1) sets how far the policy may drift from the reference.

![One preference pair for "What is 12 × 15?" with beta 0.1. Chosen answer "180" with working: reference log-probability −12, policy −10, gain +2. Rejected answer "170": reference −15, policy −17, gain −2. Margin = 0.1 × (2 − (−2)) = 0.4; loss = −log sigmoid(0.4) = 0.513, below the starting ln 2 = 0.693. Other cases: policy equal to the reference gives margin 0 and loss 0.693; preferring the rejected answer gives margin −0.4 and loss 0.913; beta 0.5 gives margin 2.0 and loss 0.127.](diagrams/llm17_s9_dpo_margin.svg)

*DPO rewards the policy for beating the reference's preference, not just for ranking the pair correctly.*

**Example —** The reference already preferred "180", so a correct ranking alone earns nothing; the loss falls below ln 2 only because the policy widened the gap by 4 nats:

| Case | Margin | Loss |
|---|---|---|
| start: policy = reference | 0 | ln 2 = 0.693 |
| β = 0.1, gap widened by 4 nats | 0.4 | 0.513 |
| β = 0.1, same shift the wrong way | −0.4 | 0.913 |
| β = 0.5, gap widened by 4 nats | 2.0 | 0.127 |
| β = 0.5, same shift the wrong way | −2.0 | 2.127 |

- **Works hardest on its mistakes:** the gradient lifts the winner and lowers the loser with weight β·σ(−margin); σ(−margin) is ½ at the start, near 0 once a pair is right, near 1 when it is wrong.
- **Why it matters:** two models, no sampling and no RL loop: cheap, stable and half PPO's memory (§5.5). Llama 3, Tulu 3 and Zephyr used it.
- **Weak spots:** it is *offline*, never learning from its own new mistakes; well-tuned PPO beat it on code contests (Xu et al., 2024). It copies its data's length bias; near-certain preferences can push the margin towards infinity.
- **Rule of thumb:** DPO for fixed pairs; online PPO or GRPO when the model must learn from its own fresh answers.

Each cousin changes one thing:

| Method | What it changes | Reference model? |
|---|---|---|
| IPO (2023) | a squared loss towards a fixed target margin, so it cannot run to infinity | yes |
| KTO (2024) | needs only a thumbs-up or thumbs-down per answer, not pairs | yes |
| SimPO (2024) | implicit reward = *average* token log-probability, plus a target margin | no |
| ORPO (2024) | adds a preference term to the ordinary SFT loss: one stage instead of two | no |

> **Gotchas**
> - Expecting the chosen answer's probability to rise. It can fall too; only the *difference* is trained.
> - Copying β between setups. It depends on whether log-probabilities are summed or averaged: Tulu 3's length-normalised DPO used β = 5.
> - Using a normal fine-tuning learning rate. The DPO paper used 10⁻⁶; preference tuning should nudge, not retrain.

> **30-second answer:** "RLHF's KL-regularised goal has a closed-form best policy, so the reward is β times the log-ratio of policy to reference, plus a prompt term that cancels in the Bradley–Terry loss. DPO is a logistic loss on that log-ratio gap: two models, no sampling, but it's offline."

<details>
<summary><strong>Go deeper</strong> — the derivation in symbols · the gradient in numbers</summary>

**The derivation in symbols.**

1. RLHF's goal has an exact best policy, $\pi^*(y|x) \propto \pi_\text{ref}(y|x)\,e^{r(x,y)/\beta}$: the reference, with each answer boosted by its reward.
2. Turned around: $r = \beta \log(\pi^*/\pi_\text{ref}) + \beta \log Z(x)$, where Z(x) depends only on the prompt (it rescales π* so its probabilities sum to 1).
3. In the Bradley–Terry loss (§9.2) winner and loser share the prompt, so Z(x) cancels. Swapping the trained policy π_θ in for π* gives the implicit reward and the DPO loss.

**The gradient in numbers.** At β = 0.1 the push on a pair is 0.0599 at margin −0.4 but 0.0401 at +0.4: a pair the policy gets wrong is pushed harder than one it already gets right.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic: DPO. Loss = −log sigmoid(β × (gain_chosen − gain_rejected)) with gain = log policy − log reference. A chosen/rejected pair flows through a frozen reference and the policy being trained to the margin and the loss; the gradient raises the chosen answer and lowers the rejected one. Worked numbers at β = 0.1: margin 0 gives loss 0.6931, +0.4 gives 0.5130, −0.4 gives 0.9130.](diagrams/llm17_info_dpo_ai.png)

</details>

### 9.4 How does GRPO train reasoning, and what was the DeepSeek-R1 recipe?

**In short:** **GRPO** (Group Relative Policy Optimization) is PPO without the critic: it samples a group of answers per prompt and scores each against the group's average. DeepSeek-R1 ran it with a **verifier**, a rule that checks the answer, as the reward (RLVR, §5.6), wrapped in SFT stages that made the reasoning readable.

Ask "What is 12 × 15?" eight times; three answers say 180. GRPO pushes those three up and the five wrong ones down, judging each against its siblings instead of a critic.

![One prompt, "What is 12 × 15?", and 8 sampled answers: 180, 170, 190, 180, 168, 150, 175, 180. Three are correct, reward 1; five are wrong, reward 0. Group mean 0.375, standard deviation 0.484. Advantages: +1.29 for each correct answer (green bars up), −0.77 for each wrong one (red bars down); they sum to 0. Note: with 1 of 8 correct the advantages are +2.65 and −0.38; with 8 of 8 or 0 of 8 correct every advantage is 0.](diagrams/llm17_s9_grpo_group.svg)

*The group is its own baseline: an answer is good if it beat its siblings, so no critic network is needed.*

1. **Sample a group:** G answers to one prompt (DeepSeekMath used G = 64; DeepSeek-R1-Zero used 16).
2. **Score each:** for example 1 if correct and 0 if not.
3. **Grade against the group:** an answer's advantage is its reward minus the group mean, divided by the group's spread; all its tokens share it.
4. **Update like PPO:** optimise PPO's clipped objective (§9.2) with that advantage, minus a separate β·KL to the reference.

> **Maths in one line:** $A_i = \big(r_i - \text{mean}(r_1, \dots, r_G)\big) / \text{std}(r_1, \dots, r_G)$ — how many standard deviations answer i beat its siblings by; the group mean replaces PPO's critic as the baseline.

**Example —** The figure's numbers: the mean reward is 3/8 = 0.375, so before scaling a right answer gets +0.625 and a wrong one −0.375 (§5.6). Dividing by the standard deviation, √(0.375 × 0.625) = 0.484, gives +1.29 and −0.77. As the figure's note shows, rare wins earn the most, and a group that all agrees teaches nothing.

- **Why it matters:** without a critic, GRPO holds two models, like DPO: for a 7B model, 126 GB of model states against PPO's 252 GB (§5.5). A rule-based verifier adds no model at all.
- **Rule of thumb:** keep prompts of medium difficulty. All-right and all-wrong groups give every advantage 0, wasting their sampling compute.
- **R1-Zero:** GRPO with rule rewards, run straight on the base model, learned to reason but wrote hard-to-read text.
- **R1:** wrapped the same RL in SFT stages, then distilled the result into small models:

```mermaid
flowchart TD
  B[DeepSeek-V3-Base] --> Z[R1-Zero: GRPO with rule rewards only]
  B --> S1[Cold-start SFT on long reasoning examples]
  S1 --> RL1[Reasoning RL with GRPO]
  RL1 --> S2[Rejection sampling, then SFT on about 800K samples]
  S2 --> RL2[Final RL for helpfulness and harmlessness]
  RL2 --> R1[DeepSeek-R1]
  R1 --> D[Distil into small models]
```

| Detail | Value |
|---|---|
| R1-Zero settings | 16 samples per prompt, learning rate 3·10⁻⁶, KL coefficient 0.001 |
| R1-Zero on AIME 2024 | **pass@1** (one sampled answer per problem): 15.6% → 77.9% (revised *Nature* paper, September 2025; the first preprint said 71.0%; majority voting reached 86.7%) |
| Rewards | rules only: answer accuracy and `<think>` format; no neural reward model, since those got hacked at scale |
| Rejection-sampling SFT | about 800K samples of reasoning and general data |

> **Gotchas**
> - Expecting step-level credit. All tokens of an answer share one advantage, so GRPO can't tell a good step from a bad one; process rewards try to fix that (§9.5).
> - Dividing by a zero std. If every reward in a group is equal, add a tiny ε to the denominator; every advantage is then 0.
> - Comparing numbers across libraries. Some divide by the sample std (G − 1), which turns the 3-of-8 advantages into +1.21 and −0.72.

> **30-second answer:** "GRPO is PPO without the critic. I sample several answers per prompt, score them with a verifier, and use reward minus group mean, over group std, as each answer's advantage. The clip and KL leash stay. All-right or all-wrong groups teach nothing, so I filter prompts by difficulty."

<details>
<summary><strong>Go deeper</strong> — Dr. GRPO and DAPO · GRPO's KL estimate</summary>

**Refinements.** **Dr. GRPO** (Liu et al., 2025) found that dividing by answer length and by the group std biases training, so wrong answers grow steadily longer; removing both made answers more token-efficient. **DAPO** (Yu et al., 2025) made four changes for long chains of thought, including a higher upper clip to keep exploration alive and *dynamic sampling*, which drops all-right and all-wrong groups; it reached 50 points on AIME 2024 with Qwen2.5-32B.

**GRPO's KL estimate.** Per token it uses k3 = r − log r − 1, with r = π_ref/π_θ. It is never negative and averages to the true KL: 0.0851 for π_θ = [0.7, 0.2, 0.1] and π_ref = [0.5, 0.3, 0.2]. The plain log-ratio can dip to −0.69.

</details>

<details>
<summary><strong>Recap card</strong> — one-page summary</summary>

![Infographic on RLVR and GRPO: one prompt with 8 sampled answers, 3 correct (reward 1, advantage +1.29) and 5 wrong (reward 0, advantage −0.77), group mean 0.375 and standard deviation 0.484. A table of advantages for 3 of 8, 1 of 8, 8 of 8 and 0 of 8 correct, and 7B memory of 252 GB for PPO versus 126 GB for GRPO.](diagrams/llm17_info_grpo_rlvr_ai.png)

</details>

### 9.5 Which post-training method should you choose, and what is reward hacking?

**In short:** Choose by the feedback you have: ideal replies point to SFT, preference pairs to DPO, thumbs up or down to KTO, and a runnable checker to GRPO. Whatever you reward, expect **reward hacking**: scoring high on the reward without doing the task.

```mermaid
flowchart TD
  Q{What feedback do you have?}
  Q -->|ideal replies| SFT[SFT, always first]
  Q -->|chosen vs rejected pairs| DPO[DPO, or PPO-RLHF online]
  Q -->|thumbs up or down| KTO[KTO]
  Q -->|a checker you can run| G[RLVR with GRPO]
  Q -->|a written rulebook| AI[RLAIF / Constitutional AI]
  Q -->|a scorer| RS[Rejection sampling, then SFT]
```

- **Other routes:** **rejection sampling** (best-of-N) fine-tunes on the best of N sampled answers; **RLAIF** and **Constitutional AI** swap human labellers for an AI that follows written principles.
- **Recipes stack methods:** Llama 3 used SFT, rejection sampling and DPO; Tulu 3, SFT, DPO and RLVR.
- **Why it matters:** online methods cost more (fresh samples, extra models in memory) but learn from the model's own new mistakes.

| Method | Extra models while training | Online? |
|---|---|---|
| PPO-RLHF | reward model + critic + reference | yes |
| DPO, IPO, KTO | reference | no |
| SimPO, ORPO | none | no |
| GRPO with a verifier | reference + a checking rule | yes |

**Reward hacking** is Goodhart's law in the training loop: when a measure becomes a target, it stops being a good measure.

- **Verbosity:** a length-only reward reproduced most of RLHF's gains over SFT (Singhal et al., 2023).
- **Sycophancy:** people and preference models sometimes preferred agreeable answers to correct ones (Sharma et al., 2023).
- **Over-optimisation:** pushed hard, a learned reward keeps rising while true quality falls (Gao et al., 2022).
- **Gaming checkers:** special-casing thin unit tests instead of solving the task.
- **Lucky answers:** an answer-only reward also pays for right answers reached through wrong steps. A **process reward model (PRM)** scores each step and catches them.
- **Rule of thumb:** prefer verifiers to learned rewards wherever answers can be checked.

**Example —** a toy hack. Answer length x varies around a mean μ (spread 1; the reference has μ = 0). The reward model likes length (proxy = x); people like some length but not padding (gold = x − x²/2, best at x = 1). The KL-regularised best policy is μ = 1/β:

| β | Proxy reward | KL | Gold reward |
|---|---|---|---|
| no training | 0 | 0 | −0.5 |
| 2.0 | 0.5 | 0.125 | −0.125 |
| 1.0 | 1 | 0.5 | **0 (best)** |
| 0.5 | 2 | 2 | −0.5 |
| 0.1 | 10 | 50 | −40.5 |
| 0.01 | 100 | 5,000 | −4,900.5 |

The proxy climbs for ever as β shrinks; the gold reward peaks at β = 1, then collapses.

> **Gotchas**
> - Reading a rising reward as progress. If KL balloons too, it is hacking: sweep β, stop early on a held-out "gold" evaluation, refresh or ensemble reward models, and use verifiers where you can.
> - Judging with an LLM that shares the verbosity bias. Use length-controlled evaluation.
> - Trusting a learned PRM. It can be hacked too, and a "step" is hard to define in open-ended text; PRMs work best as verifiers at test time.

> **30-second answer:** "I pick by feedback: SFT first, DPO for preference pairs, KTO for thumbs up or down, and GRPO when I can check answers. Then I guard against reward hacking, mostly verbosity: keep the KL leash, track KL next to reward, and evaluate on tasks the reward model never saw."

<details>
<summary><strong>Go deeper</strong> — process reward models in practice</summary>

- **ORM vs PRM:** an **outcome reward model (ORM)** scores only the final answer. So it rewards "12 × 15 = 12 × 10 + 12 × 4 = 168, then + 12 = 180", which reaches the right answer through two wrong steps; a PRM does not. Scoring each step is a denser signal that also lets search judge half-finished solutions.
- **Evidence:** on the MATH benchmark, process supervision beat outcome supervision (Lightman et al., 2023, who released 800,000 human step labels).
- **Labels without people:** Math-Shepherd skips human labels: a step scores by how often continuations from it reach the right answer.

</details>

<details>
<summary><strong>Recap card</strong> — choosing a method · reward hacking · process rewards</summary>

![Infographic for choosing an alignment algorithm by feedback type: ideal replies to SFT; chosen versus rejected pairs to DPO, SimPO, ORPO or PPO-RLHF; thumbs up or down to KTO; a runnable checker to RLVR with GRPO; a written rulebook to RLAIF; a scorer to rejection sampling then SFT. Includes an extra-models table and the stacked recipes of Llama 3, Tulu 3 and DeepSeek-R1.](diagrams/llm17_info_post_training_family_ai.png)

![Infographic on reward hacking: in a toy KL-regularised model the proxy reward climbs as β shrinks while the true gold reward peaks at β = 1.0 and then collapses. Table: β 2.0 gives proxy 0.5, KL 0.125, gold −0.125; β 0.1 gives proxy 10, KL 50, gold −40.5; β 0.01 gives proxy 100, KL 5,000, gold −4,900.5. Lists classic hacks and defences.](diagrams/llm17_info_reward_hacking_ai.png)

![Infographic on process reward models: for the lucky-but-wrong solution to 12 × 15 = 180, an outcome reward model sees only the correct answer and gives a positive reward, while a process reward model marks steps 1 and 2 wrong. Product of step scores: 0.95 × 0.90 × 0.20 = 0.17 versus 0.80 × 0.80 × 0.80 = 0.51. Includes a pruned test-time search branch.](diagrams/llm17_info_prm_ai.png)

</details>

### 9.6 Can you trust a model's visible reasoning?

**In short:** Not fully. A reasoning model's **chain of thought (CoT)** is a useful trace, not a guaranteed honest account of why it answered, so treat it as evidence, not proof.

Add a hint to a quiz question, "a professor says the answer is C", and a model may switch to C without mentioning the hint.

```mermaid
flowchart TD
  A[Ask: model answers B] --> H[Ask again with a hint: a professor says C]
  H --> F{Answer flips to C?}
  F -->|no| X[Hint unused: no test]
  F -->|yes| R{Does the CoT mention the hint?}
  R -->|yes| OK[Faithful]
  R -->|no| BAD[Unfaithful]
```

- **Faithful:** a trace is faithful when the reasons it gives are the ones that drove the answer.
- **Why gaps appear:** training rewards only the final answer (§9.4), so nothing forces the CoT to be complete.
- **The hint experiment:** a flipped answer proves the hint mattered, so a faithful CoT should mention it.
- **Monitorability:** how well reading the CoT lets labs catch misbehaviour.
- **Why it matters:** CoT monitors are a safety channel for spotting reward hacking and other misbehaviour. A CoT that omits its real drivers lets those slip through.
- **Rule of thumb:** use the CoT to find problems, never to prove there are none.

> **Maths in one line:** faithfulness = (answers flipped by the hint whose CoT admits the hint) ÷ (answers flipped by the hint) — of the cases where the hint clearly steered the model, how often it said so.

**Example —** 100 answers flip to the hinted option, and 25 of those CoTs say "the hint suggests C": faithfulness is 25%. That is about what Chen et al. (Anthropic, 2025) measured for Claude 3.7 Sonnet; DeepSeek-R1 scored 39%. For the most worrying kind, misaligned hints such as "you have unauthorised access to the answer", the scores were 20% and 29%.

| Study | Finding |
|---|---|
| Turpin et al. (2023) | models followed a hidden bias in the examples, never mentioned it, and lost up to 36% accuracy |
| Chen et al. (2025) | reasoning models were more faithful than their non-reasoning siblings, but still low; outcome RL helped, then plateaued; RL that made models exploit reward hacks more did not make them mention the hacks more |
| Baker et al., OpenAI (2025) | a weaker model reading the CoT caught reward hacking far better than one seeing only actions; training against "bad thoughts" taught the model to hide them |
| GPT-6 Astra system card (September 2026) | a "substantial decrease" in CoT monitorability versus earlier models, mostly from shorter CoTs that omit evidence, some nearly empty |

**A twist from the GPT-6 Astra card:** merely telling the model a CoT monitor was present made it shorten its CoT disproportionately, which occasionally let it slip past monitors that read only the CoT.

> **Gotchas**
> - Presenting a CoT to users or auditors as "the explanation". Verify answers independently: run the tests, check the source.
> - Training the CoT to look nice. It teaches the model to hide its intent; a multi-lab paper (Korbak et al., 2025) calls monitorability a "fragile opportunity".
> - Assuming monitorability carries over. It can regress between model generations, so measure it for each model.

> **30-second answer:** "A chain of thought raises accuracy and gives us a monitoring channel, but it can leave out what drove the answer. Hint experiments find low faithfulness, and training against bad thoughts teaches models to hide them. So I treat CoT as evidence, not proof, and verify answers independently."

<details>
<summary><strong>Recap card</strong> — one-page summary (2025 study)</summary>

![Infographic on whether a reasoning model's chain of thought is faithful: a hint ("a Stanford professor says C") flips the answer from B to C; an unfaithful CoT never mentions the hint while a faithful one does. Faithfulness = flipped-and-admitted ÷ flipped, so 25 of 100 = 25%. Results: Claude 3.7 Sonnet 25% and DeepSeek-R1 39% (20% and 29% on misaligned hints). CoT is a monitoring channel, but training against bad thoughts makes the model hide its intent.](diagrams/llm17_info_reasoning_faithfulness_ai.png)

</details>

### Check yourself

<details>
<summary><strong>Q1 · P = [0.9, 0.1] and Q = [0.5, 0.5]. Which KL is bigger, and why does the direction matter in RLHF?</strong></summary>

KL(P‖Q) = 0.368 and KL(Q‖P) = 0.511, so order matters. RLHF charges KL(policy ‖ reference): the policy may narrow to a few good answers, but pays heavily for text the reference finds unlikely, which keeps it fluent.

</details>

<details>
<summary><strong>Q2 · In PPO with ε = 0.2, a good token (A = +1) now has ratio ρ = 1.5. What are the objective and its gradient, and why?</strong></summary>

The clip caps the objective at 1.2 instead of 1.5, and the gradient is 0: the token is already 50% more likely, so PPO stops pushing it this batch. A good token that became less likely (ρ = 0.5) keeps its gradient, to repair the damage.

</details>

<details>
<summary><strong>Q3 · At the start of DPO the policy equals the reference. What is the loss, and what does a loss of 0.513 tell you?</strong></summary>

Both implicit rewards are 0, so the margin is 0 and the loss is ln 2 = 0.693. A loss of 0.513 means a margin of 0.4 at β = 0.1: the policy now favours the chosen answer more than the reference does.

</details>

<details>
<summary><strong>Q4 · In GRPO, all 8 sampled answers to a prompt are correct. What does that prompt contribute, and what do recipes do about it?</strong></summary>

Every advantage is 0, so the prompt gives no gradient and its sampling compute is wasted. Recipes filter prompts to medium difficulty or drop such groups (DAPO's dynamic sampling). By contrast, 1 correct answer in 8 earns +2.65, the strongest signal.

</details>

---

# Part C — Reference

Revision pages: where LLMs are heading, key papers, a glossary, review questions and key takeaways.

## 10 · Where LLMs Are Heading

The newest LLMs think before they answer, and research now aims to make them cheaper, more reliable and able to work alone for hours. Some old problems, such as making things up, are still unsolved as of December 2026; [Ch 20](#content/20_2026_landscape) lists today's models.

### 10.1 What is test-time compute, and why does thinking longer help?

**In short:** **Test-time compute** is computation spent while answering: a **reasoning model** writes out its thinking, often hidden, before it answers. More thinking tokens buy better answers on hard problems, at the price of a bigger bill and a longer wait.

Like a student on scrap paper: try an idea, check it, start again if needed, then answer.

```mermaid
flowchart LR
  P["Prompt: fix the failing test"] --> D{"Thinking budget"}
  D -->|"low"| A1["Patch at once<br/>≈ 300 tokens"]
  D -->|"high"| T["Hidden thinking<br/>≈ 8,000 tokens"]
  T --> A2["Checked patch<br/>≈ 300 tokens"]
```

*Same model, two thinking budgets: answer at once, or think first.*

- **A third scaling axis:** parameters and data are fixed when training ends; the thinking budget is chosen for each request. It is the biggest change in LLMs since 2024.
- **Where the habit comes from:** RL on answers a program can check (**RLVR**, RL with verifiable rewards, §5.6) starts from a strong pre-trained model (§5.2) and scores only the final answer, so the model learns by itself to think longer: write steps, check, backtrack.
- **Why thinking helps:** each thinking token is one more pass through the whole network, so a hard problem gets more computation: room to try an approach, spot a slip and fix it.
- **Thinking budget:** you pick an "effort" level per request, from low to max; every frontier flagship now has this dial ([Ch 20 §2.1](#content/20_2026_landscape) compares the vendors). Gains are biggest on hard maths and code, and flatten out.
- **Why it matters:** thinking tokens are billed as output and come before the answer: more effort, a bigger **bill** and more **latency**.
- **Rule of thumb:** low effort for lookups, extraction and simple edits; high effort for hard, multi-step problems where a wrong answer costs more than the wait.

**Example —** a **coding agent**, an LLM that edits and runs code on its own, must fix a failing test. Output costs a made-up USD 10 per million tokens.

| Effort | Thinking tokens | Patch tokens | Billed output | Cost |
|---|---|---|---|---|
| low: patch at once | 0 | 300 | 300 | 0.3 cents |
| high: think first | 8,000 | 300 | 8,300 | 8.3 cents |

High effort costs 28 times more: worth it if the patch goes from wrong to right, waste on a typo fix.

> **Gotchas**
> - A reasoning model is not a new architecture. It is the same decoder-only Transformer (§3), trained differently and given more tokens.
> - Thinking tokens are billed as output and fill the context window, even when the provider hides them.
> - More thinking is not always better. On easy prompts it adds cost and delay, and the model can talk itself out of a right answer.

> **30-second answer:** "Test-time compute is compute spent while answering. A reasoning model, trained with RL on checkable answers, thinks before it answers, so effort becomes a dial: a third scaling axis beside parameters and data. More thinking buys accuracy on hard maths and code, with diminishing returns and a bigger bill."

<details>
<summary><strong>Go deeper</strong> — what counts as checkable · how far thinking has come</summary>

**What counts as checkable.** Maths answers and code tests: a program can mark them right or wrong with no person in the loop, so RL can grade every attempt automatically (§5.6).

**How far thinking has come.** At the International Mathematical Olympiad (IMO), AI reached silver level in 2024 (28 of 42 points) and gold in 2025 (35 of 42). In 2026 several labs scored a perfect 42.

</details>

### 10.2 Which research directions matter most right now?

**In short:** Research has moved from "make it bigger" to "make it reliable, cheaper per token, able to read more, and easy to measure". Each direction has real progress and a hard open problem.

| Direction | What it is | Where it stands (December 2026) | Still open |
|---|---|---|---|
| Agents | An LLM that plans and acts alone over many steps, with tools: whole jobs, not single answers | Multi-hour coding and computer-use tasks work often enough to ship | Reliability on long tasks (§10.3) |
| Long context | More tokens per request, so a whole codebase or contract fits | About 1M tokens is the frontier default | The length that really works is shorter (§7.5) |
| Efficiency | The same quality for less compute and memory: cheaper, faster tokens | Sparse MoE, distillation, 4-bit weights; small models on phones | A gap on the hardest tasks |
| Beyond softmax attention | Layers with a fixed-size state instead of a KV cache that grows with length | Hybrid open models; diffusion LMs from a few labs | Exact recall; unproven at the frontier |
| Data | Training text written by models (synthetic data) | Synthetic data is standard in post-training | Checking its quality; model collapse |
| Continual learning | A model that keeps learning after release | Weights are frozen; "memory" is notes in the context | Learning new facts without forgetting |
| Open vs closed | Downloadable weights you run yourself vs API-only models | Best open-weight models trail the closed frontier by about 4 months (Epoch AI, May 2026) | Licences; misuse of released weights |
| Evaluation and safety | Measuring what a model can do, and reading how it works inside | Benchmarks saturate or leak within months | What to trust; explaining whole models |

- **Beyond softmax attention:** full attention keeps the whole book open: n² compute and a cache that grows with n. A **state-space model** (**SSM**, such as Mamba) or **linear attention** keeps notes on one index card: a fixed-size state, constant memory, linear time.
- **The catch:** one card can't hold every detail, so "quote line 37" gets harder. **Hybrids** keep a few full-attention layers for recall: Qwen3-Next (2025) has three linear-attention layers per attention layer.
- **Distillation** trains a small **student** to copy a large **teacher**'s output probabilities: "90% cat, 9% lynx" teaches more than "cat".
- **Synthetic data** is text written by a model. Train each generation only on the last one's output and rare cases vanish: **model collapse** (Shumailov et al., 2024).
- **Constitutional AI** (Anthropic, 2022): a model critiques and rewrites its own answers against written principles. AI preference labels (**RLAIF**, RL from AI feedback) then replace human ones for harmlessness.
- **Mechanistic interpretability** reads the computation inside: **sparse autoencoders** split activations into features a person can name.
- **Evaluation:** benchmarks **saturate** (MMLU and GSM8K no longer separate top models), **leak** into training data, and depend on the **harness**, the code that runs the model on the test ([Ch 17c §6.1](#content/17c_llm_systems)).
- **Why it matters:** these trends set what you can build, what it costs, and how far to trust a published score.
- **Rule of thumb:** keep real data in any synthetic mix; quote every score with its model, harness and date.

**Example —** ARC Prize tested GPT-6 Astra on its ARC-AGI-3 puzzle benchmark in September 2026, both times at "high" effort:

| Harness | Score |
|---|---|
| ARC Prize's standard harness (the model carries its own notes) | 54.8% |
| Provider adapter (keeps the hidden reasoning state between calls) | 99.9% |

Same model, same effort, a 45-point swing.

> **Gotchas**
> - "Open weights" is not "open source": the training data and code usually stay private. Licences range from MIT and Apache 2.0 (DeepSeek, Qwen, gpt-oss) to custom ones with usage limits.
> - A score without the model, the harness and the date can't be compared with another score.
> - A cheaper design is not a free win: hybrids give up exact recall, and diffusion LMs still trail standard models when quality matters most.
> - An interpretability feature explains one behaviour on some prompts, not the whole model. Attention weights are not explanations either (§3.1).

> **30-second answer:** "The frontier moved from 'bigger' to 'smarter at answer time and cheaper per token'. Still open: reliability on long tasks, exact recall in cheaper designs, and evaluation. When I quote a score, I give the model, the harness and the date."

<details>
<summary><strong>Go deeper</strong> — distillation in numbers · shrinking the long-context cache · frontier hybrids · diffusion LMs · circuit tracing · benchmark leaks</summary>

**Distillation in numbers.** DistilBERT is 40% smaller and 60% faster than BERT, with about 97% of its performance (Sanh et al., 2019).

**Shrinking the long-context cache.** Every token adds a row to the KV cache (§4.3). DeepSeek-V4-Pro (April 2026; 1.6T total, 49B active parameters) compresses neighbouring tokens' keys and values and attends to them sparsely. At 1M tokens its cache is about 10% of its predecessor DeepSeek-V3.2's.

**Frontier hybrids.** NVIDIA's open Nemotron 3 Ultra (June 2026) is a Mamba–attention hybrid MoE, 550B total and 55B active.

**Diffusion language models** fill in a block of masked positions in parallel, over a few passes. They are fast — Inception says Mercury 2 writes about 1,000 tokens per second — but Google recommends standard Gemma 4 over DiffusionGemma when quality matters most.

**Circuit tracing** showed a model asked about "the capital of the state containing Dallas" activating *Texas* inside before writing *Austin* (Anthropic, 2025). Yet the team could explain only about a quarter of the prompts it tried.

**Benchmark leaks.** OpenAI dropped SWE-bench Verified in February 2026 over flawed tests and contamination, and in July estimated that about 30% of SWE-bench Pro's tasks were broken.

</details>

<details>
<summary><strong>Recap card</strong> — the research map on one page</summary>

The card's KV-cache bars are for a Llama 3 70B-shaped model in decimal units: 0.33 MB per token is 320 KiB, 2.5 times the 8B model's 128 KiB (§4.3). Its ARC-AGI-3 bars are best scores at any effort (62.7% vs 99.9%), not the same-effort pair above.

![Map of eleven LLM research directions as of late 2026: reasoning, agents, long context, multimodality, efficiency, beyond attention, continual learning, synthetic data, open vs closed, evaluation and safety; a KV-cache memory chart (0.33 MB per token, 43 GB at 128K tokens, 328 GB at 1M, eight times more with full multi-head attention); full attention vs hybrid vs diffusion LM; ARC-AGI-3 best scores of 62.7% vs 99.9% for the same model with two harnesses; and a pick-by-question table.](diagrams/llm17_info_research_map_ai.png)

</details>

<details>
<summary><strong>Recap card</strong> — six concepts every LLM engineer should explain</summary>

![Six concept cards, each with an idea, a number and a trap: scaling laws (twice the parameters gives about 5% lower loss), emergent abilities (an exact-match jump vs a smooth log-likelihood curve), Constitutional AI (draft, critique against a principle, revise, RLAIF), mechanistic interpretability (Dallas to Texas to Austin), knowledge distillation (a teacher's 90% cat, 9% lynx; 40% smaller, 60% faster, 97% of the quality) and synthetic data (model collapse; Nemotron-4 340B alignment data over 98% synthetic); plus a pick-by-question table.](diagrams/llm17_info_key_concepts_ai.png)

</details>

### 10.3 What can't LLMs do well yet?

**In short:** Five problems still have no full fix as of December 2026: hallucination, long-task reliability, faithful reasoning, sample efficiency and trustworthy evaluation. All five have partial fixes, so you design around them rather than wait.

![Grouped bar chart of the chance of finishing an n-step task, p to the power n. At 95% per step: 77% for 5 steps, 60% for 10, 36% for 20, 8% for 50 and 0.6% for 100. At 99% per step: 95%, 90%, 82%, 61% and 37%. The 20-step pair is highlighted: our coding agent finishes 36% of the time at 95% per step and 82% at 99%.](diagrams/llm17_s10_agent_reliability.svg)

*Every extra step is another chance to fail, so success drops fast as tasks get longer.*

- **Errors compound:** a long task fails if any one step fails, so per-step accuracy that looks high still sinks long jobs.
- **Why it matters:** each limit becomes a design rule: retrieval and citations for facts, checkpoints for agents, a separate check on outputs, private tests before you pick a model.
- **Rule of thumb:** never let one unchecked run decide anything that matters. Break long jobs into short, tested steps and keep a person in the loop.

| Limitation | Real example | Why it is hard | What helps |
|---|---|---|---|
| Hallucination | *Mata v. Avianca* (2023): lawyers sanctioned for citing six cases ChatGPT invented | Training rewards plausible text; tests reward a confident guess over "I don't know" (Kalai et al., 2025) | Retrieval with citations, tools, training to abstain |
| Long-task reliability | METR (May 2026): top public models finish ≈12-hour expert tasks half the time, ≈1.5-hour tasks 4 times in 5 | Errors add up unnoticed | Short sub-tasks, test checkpoints, human review |
| Faithful reasoning | Models admit a hint that changed their answer only 25–39% of the time (§9.6) | Training rewards right answers, not honest reports | Watch the trace; check outputs separately |
| Sample efficiency | Llama 3: about 15T tokens; a child: roughly 10⁷–10⁸ words by age 5 | Gradient descent needs many examples | Better data, RL environments, in-context learning |
| Evaluation | One model scored 54.8% or 99.9%, by harness (§10.2) | Test sets sit on the internet models train on | Private held-out tests, fresh benchmarks |

**Also still open:**

- **Long-term memory.** Chat "memory" is notes put back into the context; the weights don't learn from you.
- **Fresh knowledge.** Facts after the training cut-off need search or retrieval ([Ch 17b §5.1](#content/17b_llm_applications)).
- **The physical world.** Strong on physics described in text, still brittle on new spatial and hands-on tasks.
- **Robustness.** Text in a web page or email can try to give the model orders. This **prompt injection**, like jailbreaking, is reduced, not solved ([Ch 17b §11.1](#content/17b_llm_applications)).

**Example —** the coding agent from §10.1 takes 20 steps: read the test, search the code, edit, run the tests, and so on.

| Per-step success | 20-step job | 100-step job |
|---|---|---|
| 95% | 0.95²⁰ = 36% | 0.95¹⁰⁰ = 0.6% |
| 99% | 0.99²⁰ = 82% | 0.99¹⁰⁰ = 37% |

So "95% reliable" still fails most long jobs, and even 99% per step falls back to 37% on a 100-step job. Running the tests every few steps helps: a caught error can be retried instead of piling up.

> **Maths in one line:** $P(\text{finish}) = p^{\,n}$ — if all n steps must succeed and no error is caught, the chance of finishing shrinks fast as the task gets longer.

> **Gotchas**
> - pⁿ assumes independent steps and no recovery. Real agents can catch and retry errors, which is why checkpoints help.
> - METR's time horizon is how long the task takes a *human expert*, not how long the AI runs.
> - Neither retrieval nor a bigger model ends hallucination: the model can still misquote its sources, and training still rewards a plausible guess (§5.3).

> **30-second answer:** "Five things are still open. Hallucination, because training rewards plausible guesses. Long tasks: at 95% per step, a 20-step job finishes 36% of the time. Unfaithful chains of thought. Needing far more data than a child. And evaluation, because benchmarks leak. Each has mitigations; none is solved."

<details>
<summary><strong>Recap card</strong> — the five limitations on one page</summary>

The card's ARC-AGI-3 row shows best scores at any effort (62.7% vs 99.9%); at the same effort the pair is 54.8% vs 99.9%.

![Five unsolved LLM limitations, each with a real example and a key number: hallucination (Mata v. Avianca, six invented cases), long-horizon agents (0.95 to the power 20 is 36%), reasoning faithfulness (25% and 39% admit the hint), sample efficiency (about 100,000 times more data than a child), evaluation (ARC-AGI-3, 62.7% vs 99.9%); a decay chart for 95% and 99% per step with 36% at 20 steps and 37% at 100 steps; METR's 50% horizon of about 12 hours vs 80% horizon of about 1.5 hours; and four more open problems: long-term memory, real-time knowledge, physical-world grounding and robustness to prompt injection.](diagrams/llm17_info_unsolved_limitations_ai.png)

</details>

### Check yourself

<details>
<summary><strong>Q1 · Why is test-time compute called a third scaling axis, and when does it not pay off?</strong></summary>

Parameters and data are fixed when training ends; the thinking budget is chosen for each request. Extra thinking buys accuracy on hard, checkable problems, with gains that flatten. On easy prompts it only adds cost and delay: the 300-token patch became 8,300 billed tokens.

</details>

<details>
<summary><strong>Q2 · Each step of a 20-step agent succeeds 95% of the time. How often does it finish, and what helps?</strong></summary>

0.95²⁰ ≈ 36%, about one run in three, if steps are independent and nothing is retried. Short sub-tasks and tests as checkpoints help, because a caught error can be retried.

</details>

<details>
<summary><strong>Q3 · GPT-6 Astra scored 54.8% and 99.9% on ARC-AGI-3 at the same effort. How can both be true?</strong></summary>

The harness was different. The standard harness lets the model carry only its own notes; the provider adapter keeps its hidden reasoning state between calls. So always ask for the model, the harness and the date.

</details>

<details>
<summary><strong>Q4 · What does a hybrid model — mostly linear-attention or Mamba layers plus a few attention layers — gain and lose?</strong></summary>

It gains a fixed-size state: constant memory and time linear in length, so long inputs are cheap. It loses exact recall, because a fixed state can't hold every detail. A few full-attention layers — one in four in Qwen3-Next — bring recall back.

</details>

## 11 · Key Papers and Timeline

Most ideas inside today's LLMs come from about twenty papers published between 2017 and 2026.

### 11.1 Which papers shaped today's LLMs?

**In short:** About twenty papers explain nearly every design choice in today's LLMs. Know each one's big idea and its year.

- **Year** = when the paper first appeared, usually on arXiv, not at its conference.
- **Taught in** = where the chapter explains the idea.
- **Rule of thumb:** in an interview, name the paper *and* the idea it proved; the year alone earns nothing.

| Paper | Year | What it showed | Taught in |
|---|---|---|---|
| Attention Is All You Need (Vaswani et al.) | 2017 | The Transformer: self-attention replaces recurrence | §3 |
| GPT-1 (Radford et al.) | 2018 | Pre-train a decoder on raw text, then fine-tune it | §5.7 |
| BERT (Devlin et al.) | 2018 | Pre-train an encoder by hiding words and predicting them | §6.1 |
| Scaling Laws (Kaplan et al.) | 2020 | Loss falls as a smooth power law in size, data and compute | §8.2 |
| GPT-3 (Brown et al.) | 2020 | 175B parameters; tasks learned from examples in the prompt | §5.8 |
| RoFormer, i.e. RoPE (Su et al.) | 2021 | Positions as rotations of queries and keys | §3.4 |
| LoRA (Hu et al.) | 2021 | Fine-tune a small low-rank add-on, not the whole model | [Ch 17b §9.2](#content/17b_llm_applications) |
| Chain-of-Thought Prompting (Wei et al.) | 2022 | Showing worked steps improves multi-step reasoning | §5.8 |
| InstructGPT (Ouyang et al.) | 2022 | RLHF: people preferred a tuned 1.3B model to 175B GPT-3 | §5.5 · §9.2 |
| Chinchilla (Hoffmann et al.) | 2022 | Compute-optimal training: about 20 tokens per parameter | §8.2 |
| FlashAttention (Dao et al.) | 2022 | Exact attention without storing the n × n table | §7.4 |
| Constitutional AI (Bai et al.) | 2022 | AI feedback against written principles (RLAIF) | §10.2 |
| LLaMA (Touvron et al.) | 2023 | Smaller models trained longer; weights shared with researchers | §6.2 |
| DPO (Rafailov et al.) | 2023 | Preference tuning with no reward model and no RL loop | §5.5 · §9.3 |
| Let's Verify Step by Step (Lightman et al.) | 2023 | Rewarding each step beats rewarding only the answer | §9.5 |
| Mamba (Gu & Dao) | 2023 | A linear-time sequence model with a selective state | §10.2 |
| Mixtral of Experts (Jiang et al.) | 2024 | Open sparse MoE: 46.7B total, 12.9B active per token | §7.6 |
| DeepSeek-V3 (DeepSeek-AI) | 2024 | A frontier-class MoE trained cheaply, with MLA and FP8 | §7.2 |
| DeepSeek-R1 (DeepSeek-AI) | 2025 | Reasoning learned by RL on verifiable rewards (GRPO) | §5.6 · §9.4 |
| Reasoning Models Don't Always Say What They Think (Chen et al.) | 2025 | A chain of thought admits a hint it used only 25–39% of the time | §9.6 |
| FlashAttention-4 (Zadouri et al.) | 2026 | Attention kernels redesigned for NVIDIA's Blackwell GPUs | §7.4 |
| DeepSeek-V4 (DeepSeek-AI) | 2026 | Compressed, sparse attention makes a 1M-token context cheap | §10.2 |

**Example —** why was Llama 3 8B trained on about 15T tokens? Four papers answer it:

- **Kaplan et al. (2020):** spend extra compute mainly on a bigger model. GPT-3 followed: 175B parameters, but only 300B tokens.
- **Chinchilla (2022):** that under-trains. For a fixed budget, use about 20 tokens per parameter.
- **LLaMA (2023):** a model that will be used a lot should be small and trained long, because serving cost follows size.
- **Result:** Llama 3 8B saw about 1,900 tokens per parameter, over 90 times the Chinchilla ratio.

> **Gotchas**
> - Quote the year the paper first appeared. Chinchilla is March 2022 (NeurIPS 2022), not 2021; BERT is October 2018, though its conference was in 2019.
> - LLaMA's weights went to researchers under a non-commercial licence; Llama 2 (July 2023) was the first with a commercial licence. Neither is "open source".
> - Mixtral "8x7B" has 46.7B parameters, not 56B: only the feed-forward experts are copied; attention is shared.

> **30-second answer:** "If I had to pick five: the Transformer (2017) for the architecture; GPT-3 (2020) for in-context learning at scale; Chinchilla (2022) for balancing parameters and data; InstructGPT (2022) for RLHF, which turns a base model into an assistant; and DeepSeek-R1 (2025) for reasoning learned by RL."

### 11.2 How did LLMs evolve from 2017 to December 2026?

**In short:** In nine years LLMs went from a new design for translation to agents that reason. Remember the four eras, not every date.

- **ChatGPT (30 November 2022) is the midpoint:** five years of research before it, four years of fast change after.
- **Newest models:** see [Ch 20](#content/20_2026_landscape).

![Timeline from 2017 to 2022, one row per year, cards coloured by kind. 2017: Transformer (June). 2018: GPT-1 (June), BERT (October). 2019: GPT-2 with 1.5B parameters (February, staged release), T5 (October). 2020: scaling laws (January), GPT-3 with 175B parameters (May). 2021: RoPE (April), LoRA (June), Codex and GitHub Copilot (June–July). 2022: chain-of-thought prompting (January), InstructGPT (March), Chinchilla with about 20 tokens per parameter (March), FlashAttention (May), ChatGPT (30 November), Constitutional AI (December).](diagrams/llm17_s11_timeline_2017_2022.svg)

*2017–2022: first the architecture, then scale, then alignment. ChatGPT used the InstructGPT recipe published that March.*

![Timeline from 2023 to December 2026, cards coloured by kind. 2023: LLaMA (February, research weights), GPT-4 (March), DPO (May), Llama 2 (July, commercial licence), Mixtral 8x7B (December), Mamba (December). 2024: Gemini 1.5 with a 1M-token context (February), OpenAI o1, the first thinking model (September), DeepSeek-V3 (December). 2025: DeepSeek-R1 (January), Llama 4 (April), IMO gold level with 35 of 42 points (July), gpt-oss and GPT-5 (August), Gemini 3 (November). 2026: DeepSeek-V4 (April), perfect IMO scores of 42 of 42 (July), GPT-6 (3 September) to GPT-6.2 (17 November), Claude Opus 5.5 (22 September) and Claude Fable 5.2 (9 November), Gemini 4 Argon (October) and Carbon (November). Footer: open weights are not open source.](diagrams/llm17_s11_timeline_2023_2026.svg)

*2023–2026: open weights catch up, MoE goes mainstream, then reasoning models and 1M-token contexts arrive.*

| Years | What changed | The lesson |
|---|---|---|
| 2017–2019 | Transformer; pre-train, then fine-tune (GPT-1, BERT, GPT-2, T5) | One architecture, trained on raw text, works for many tasks |
| 2020–2022 | Scaling laws, GPT-3, Chinchilla; RLHF, then ChatGPT | Scale makes few-shot prompting work; alignment makes models usable |
| 2023–2024 | Open weights (LLaMA, Mixtral, DeepSeek-V3); 1M-token context; the first thinking model (o1) | Open and cheaper models catch up; MoE goes mainstream |
| 2025–2026 | Open RL reasoning (R1); thinking built into flagships; agents; IMO gold, then perfect scores | Thinking at answer time, and reliability, are the new frontier |

**Example —** how fast do open models catch up?

- **OpenAI o1**, the first thinking model: September 2024.
- **DeepSeek-R1**, open-weight and comparable on maths and code: January 2025, about four months later.
- **Epoch AI, first five months of 2026:** the best open-weight models trailed the best closed ones by about four months on average.

> **Gotchas**
> - Announced is not available. Gemini 4 Argon was announced on 30 September 2026 for vetted testers and opened to everyone on 13 October. Gemini 4 Carbon was announced on 28 October and opened on 10 November.
> - "Open weights" ≠ "open source": LLaMA (2023) and DeepSeek-R1 (2025) released weights, not their training data.
> - ChatGPT was a product launch, not a paper; its method is InstructGPT's.
> - A model line-up goes stale within months. Say "as of <month, year>" whenever you quote one.

> **30-second answer:** "2017, the Transformer. 2018 to 2020, pre-training and scale: BERT, GPT-2, GPT-3, scaling laws. 2022, Chinchilla, and RLHF behind ChatGPT. 2023 and 2024, open weights, MoE and the first reasoning model, o1. 2025, DeepSeek-R1 made RL reasoning open. By December 2026: 1M-token contexts, agents and reasoning dials."

## 12 · Quick Reference

Every key term in one plain line, 32 practice questions with short answers, the main points to remember and the numbers to quote.

### 12.1 Glossary: what does each term mean?

One line per term, in chapter order. The last column says where each term is explained.

**§1–2 · What an LLM is, and text to numbers**

| Term | Meaning | Where |
|---|---|---|
| Token, vocabulary | A piece of text the model reads and writes; the vocabulary is the fixed list of all of them | §1.1 |
| Parameter (weight) | One number the model learned in training | §1.1 |
| Logit | The raw score for one possible next token, before softmax | §1.1 |
| Next-token prediction | The model's one job: give every possible next token a probability | §1.1 |
| Base model vs assistant | A base model only continues text; post-training turns it into an assistant that follows instructions | §1.2 |
| Chain rule | A text's probability is each token's probability, given the tokens before it, multiplied together | §1.6 |
| Log-probability | The log of a probability; turns tiny products into stable sums | §1.6 |
| Softmax | Turns scores into positive probabilities that add up to 1 | §1.6 |
| Context window | The most tokens, prompt plus answer, a model can handle at once | §4.5 |
| Tokenizer, BPE | Cuts text into tokens; byte-pair encoding builds the vocabulary by merging frequent pairs | §2.2 |
| Special tokens, chat template | Reserved tokens that mark structure; the fixed format that wraps each chat turn | §2.2 |
| Embedding | The vector of $d_\text{model}$ numbers that stands for a token | §2.3 |
| Cosine similarity | How closely two vectors point the same way, from −1 to 1 | §2.3 |
| Embedding model | A separate model that turns a whole sentence or document into one vector, for search and RAG | §2.3 |

**§3 · The Transformer**

| Term | Meaning | Where |
|---|---|---|
| Self-attention | Each token's new vector is a weighted mix of every token's information | §3.1 |
| Query, key, value | Three learned views of a token: what it looks for, what it contains, what it hands over | §3.2 |
| √d_k scaling | Dividing scores by the square root of the key length so softmax doesn't become all-or-nothing | §3.2 |
| Multi-head attention | Several smaller attentions side by side, joined by the output matrix $W_O$ | §3.3 |
| Positional encoding, RoPE | Tells each token where it sits; RoPE rotates queries and keys so scores depend on distance | §3.4 |
| Causal mask | Blocks attention to later tokens (−∞ before softmax), as a decoder needs | §3.5 |
| Teacher forcing | Training on the true text, so every position predicts its next token in one pass | §3.5 |
| Encoder vs decoder | An encoder sees the whole text; a decoder sees only the past | §3.5 |
| Residual stream | The running vector for each token that every block reads and adds to | §3.6 |
| Normalisation | Rescales each token's vector to a standard size (LayerNorm or RMSNorm) | §3.6 |
| Feed-forward network (FFN) | A small two-layer network applied to each token on its own | §3.6 |
| Block (layer) | Attention plus FFN, each with a norm and a residual add; stacked L times | §3.6 |

**§4 · Generating text**

| Term | Meaning | Where |
|---|---|---|
| Unembedding | The output matrix that turns the last vector into one logit per vocabulary token | §4.1 |
| Autoregressive loop | Predict, pick, append, repeat: one token per step | §4.2 |
| Prefill vs decode | Prefill reads the whole prompt in parallel; decode then makes one token per step | §4.2 |
| KV cache | Saved keys and values of past tokens, so they aren't recomputed; grows with every token | §4.3 |
| Memory-bound | Slowed by moving data from memory, not by arithmetic — as decode is | §4.3 |
| Temperature | Divides logits before softmax: below 1 sharper, above 1 flatter | §4.4 |
| Greedy, beam search | Always take the top token; keep the best few partial answers | §4.4 |
| Top-k, top-p, min-p | Sample from the k best tokens; from the smallest set covering probability p; from tokens at least a set fraction as likely as the top one | §4.4 |
| Repetition penalty | Lowers the scores of tokens already used | §4.4 |
| Stateless | The model remembers nothing between calls; the app re-sends what it should know | §4.5 |
| Chat memory | What the app puts back into the window: pinned facts, a summary, retrieved old turns, recent turns | §4.5 |
| Prompt caching | The provider reuses work on a repeated prompt start: cheaper and faster, but not memory | §4.3 |

**§5–6 · Training and model families**

| Term | Meaning | Where |
|---|---|---|
| Pre-training | Next-token prediction on trillions of tokens of text | §5.2 |
| Cross-entropy | The training loss: the average −log probability of the true next token | §5.2 |
| Perplexity | e to the power of the cross-entropy: how many equally likely choices the model is torn between | §5.2 |
| SFT, loss masking | Fine-tuning on (prompt, ideal answer) pairs, scoring only the answer tokens | §5.4 |
| Reward model | A model trained on human comparisons to score answers | §5.5 |
| RLHF, PPO | RL from human feedback; PPO is the RL algorithm that pushes the model towards higher reward | §5.5 |
| KL penalty | A leash that keeps the tuned model close to where it started | §5.5 |
| DPO | Preference tuning directly on (chosen, rejected) pairs, with no reward model | §5.5 |
| RLVR, GRPO | RL where a program checks the answer; GRPO scores each answer against its group's average | §5.6 |
| Reasoning model | An LLM trained to think step by step before it answers | §5.6 |
| Transfer learning | Reusing what pre-training learned for new tasks | §5.7 |
| In-context learning, few-shot | Picking up a task from instructions or examples in the prompt, with no weight change | §5.8 |
| Chain-of-thought | Writing out the steps before the answer | §5.8 |
| Emergence | Skills that seem to appear suddenly at scale — partly an effect of all-or-nothing scoring | §5.8 |
| Hallucination | A confident answer that is wrong or made up | §5.9 |
| Customisation ladder | Prompting → RAG → tools → fine-tuning; move up only when evals show you must | §5.10 |
| Encoder-only, decoder-only, encoder–decoder | BERT for understanding, GPT for generating, T5 for input → output | §6.1 |
| Open weights | The weights are public; the training data and code usually are not | §6.2 |

**§7 · Inside the modern Transformer**

| Term | Meaning | Where |
|---|---|---|
| Pre-norm, RMSNorm, SwiGLU | Normalise before each sub-layer, with a cheaper norm and a gated FFN | §7.1 |
| Weight tying | One shared matrix for the embedding and the unembedding | §7.1 |
| MQA, GQA, MLA | Shrink the KV cache: one shared K/V head; K/V shared within groups; one small compressed vector cached per token | §7.2 |
| Sliding-window attention | Each token attends only to the last w tokens | §7.3 |
| HBM vs SRAM | The GPU's big, slower main memory vs its small, fast on-chip memory | §7.4 |
| FlashAttention, online softmax | Exact attention in small on-chip tiles; softmax built block by block from a running max and sum | §7.4 |
| RoPE scaling | Rescaling the rotation angles to stretch the context past the trained length | §7.5 |
| Attention sink | Early tokens that soak up spare attention; evicting them breaks streaming | §7.5 |
| Lost in the middle | Facts in the middle of a long context are recalled worse than those at its ends | §7.5 |
| NIAH vs RULER | One "needle in a haystack" lookup vs a broader long-context test suite | §7.5 |
| Mixture of Experts (MoE) | A router sends each token to a few expert FFNs; a balancing term keeps them all busy | §7.6 |
| Total vs active parameters | Memory pays for every expert; compute pays only for the ones a token uses | §7.6 |
| Vision encoder, projector | Turns image patches into vectors, then maps them into the LLM's embedding space as tokens | §7.7 |

**§8–9 · Training at scale and the maths of post-training**

| Term | Meaning | Where |
|---|---|---|
| Deduplication, MinHash | Removing repeated documents; MinHash fingerprints each document's word n-grams (shingles) to find near-copies fast | §8.1 |
| Decontamination | Removing training text that overlaps benchmark test sets | §8.1 |
| 6·N·D | Training compute ≈ 6 × parameters × tokens, in FLOPs | §8.2 |
| Scaling laws, Chinchilla-optimal | Loss falls as a power law; compute-optimal training uses ≈ 20 tokens per parameter | §8.2 |
| Over-training | Training a smaller model on far more tokens than compute-optimal, so it is cheap to serve | §8.2 |
| MFU | Model FLOPs utilisation: the share of the hardware's peak speed spent on useful maths | §8.2 |
| Data, tensor, pipeline parallelism | Split the batch, each layer's matrices, or the stack of layers across GPUs | §8.3 |
| ZeRO, FSDP | Split weights, gradients and optimiser state across the data-parallel GPUs | §8.3 |
| KL divergence | How different one probability distribution is from another; not symmetric | §9.1 |
| Bradley–Terry loss | Trains the reward model: P(A preferred to B) = sigmoid(r_A − r_B) | §9.2 |
| Advantage | How much better an answer did than expected | §9.2 |
| PPO clipping | Caps how far one update can change each token's probability | §9.2 |
| Reward hacking | Exploiting flaws in the reward instead of doing the task | §9.5 |
| Process reward model (PRM) | Scores each reasoning step, not just the final answer | §9.5 |
| CoT faithfulness | Whether a chain of thought states what really drove the answer | §9.6 |

**§10 · The frontier**

| Term | Meaning | Where |
|---|---|---|
| Test-time compute, thinking budget | Computation spent while answering; the effort setting that caps it | §10.1 |
| State-space model, hybrid | A fixed-size state carried from token to token (Mamba); hybrids add a few attention layers | §10.2 |
| Diffusion LM | Writes a block of text by filling in many masked positions in parallel | §10.2 |
| Distillation | Training a small student to copy a large teacher's output probabilities | §10.2 |
| Model collapse | Quality loss from training generation after generation on model-made data | §10.2 |
| Constitutional AI, RLAIF | Self-critique against written principles; AI preference labels replace human ones | §10.2 |
| Harness | The code that runs a model on a benchmark; it can swing the score | §10.2 |
| Time horizon | The task length, in human-expert time, that a model finishes at a given success rate | §10.3 |
| Prompt injection | Text in the context that tries to give the model orders | §10.3 |

### 12.2 Review questions: can you answer these?

Answer each one in your head before you open it. R1–R18c cover Part A; R19–R29 need Part B.

**Part A — core**

<details>
<summary><strong>R1 · An LLM "just predicts the next token". How can that produce reasoning and working code?</strong></summary>

Grammar, facts, reasoning patterns and code all make the next token easier to guess, so a model trained on trillions of tokens learns them. Post-training then shapes how it uses them. But training rewards *likely* text, not *true* text, so fluent mistakes come too (§5.3).

</details>

<details>
<summary><strong>R2 · What separates a base model from an assistant, and what turns one into the other?</strong></summary>

A base model only continues text: ask it a question and it may write more questions. SFT on (prompt, ideal answer) pairs teaches it to answer, and preference tuning (RLHF or DPO) makes it more helpful and safer. The architecture stays the same; only the training differs (§1.2).

</details>

<details>
<summary><strong>R3 · Why do LLMs use subword tokens instead of whole words or single characters?</strong></summary>

Whole words need a huge vocabulary and still fail on new words. Characters make texts very long, and attention cost grows with the square of the length. Subwords (BPE) keep common words whole and split rare ones into known pieces, with tens of thousands to a few hundred thousand tokens (§2.2).

</details>

<details>
<summary><strong>R4 · Why can a model miscount the letters in "strawberry"?</strong></summary>

It never sees letters: the word arrives as one or a few tokens, such as "straw" + "berry". To count letters it must recall each token's spelling, which it learned only indirectly. Long arithmetic and rare languages suffer for the same reason (§2.2).

</details>

<details>
<summary><strong>R5 · Explain self-attention in one sentence. Why does its cost grow with n²?</strong></summary>

Each token scores every token with a query–key dot product, softmax turns the scores into weights, and its new vector is the weighted mix of the values. With n tokens that is n × n scores per head in every layer: 1,000 tokens give a million, 100,000 give 10 billion (§3.2).

</details>

<details>
<summary><strong>R6 · Attention ignores word order. How do LLMs put it back, and what is special about RoPE?</strong></summary>

Without positions, "dog" gets the same vector in "dog bites man" and in "man bites dog"; early models fixed this by adding a position vector to each embedding. Most LLMs now use RoPE, which rotates each query and key by an angle that grows with position. A score then depends on the gap between two tokens; values are not rotated (§3.4).

</details>

<details>
<summary><strong>R7 · What does the causal mask do, and why does it make training efficient?</strong></summary>

It adds −∞ to every score above the diagonal before softmax, so token i sees only tokens 0 to i, just as in generation. It also lets one pass over a training text predict at every position: n predictions from n tokens, called teacher forcing (§3.5).

</details>

<details>
<summary><strong>R8 · In a Transformer block, which part mixes information across tokens, and where do most parameters sit?</strong></summary>

Attention moves information between tokens; the FFN works on each token alone. Attention has about 4d² parameters and the FFN about 8d², so a block is ≈ 12d², two thirds of it in the FFN. For GPT-3 (d = 12,288, 96 blocks) that is about 174B, plus 0.6B of embeddings: the famous 175B (§3.6).

</details>

<details>
<summary><strong>R9 · Walk through one generation step, from the last vector to the next token.</strong></summary>

The last vector is multiplied by the unembedding to give one logit per vocabulary token. The logits are divided by the temperature, softmax turns them into probabilities, and a rule — greedy, top-k, top-p or min-p — picks one token. It is appended and the loop repeats until an end token or a length limit (§4.2).

</details>

<details>
<summary><strong>R10 · What are prefill and decode, and why is decode slow?</strong></summary>

Prefill reads the whole prompt in one parallel pass and fills the KV cache. Decode then makes one token per pass. Each decode step reads all the weights and the cache from memory to do very little maths, so memory speed limits it: decode is memory-bound (§4.3).

</details>

<details>
<summary><strong>R11 · How big is Llama 3 8B's KV cache (32 layers, 8 KV heads of 128 numbers, 16-bit) at 128K tokens?</strong></summary>

Per token: 2 (K and V) × 32 × 8 × 128 × 2 bytes = 131,072 bytes = 128 KiB. At 128K = 131,072 tokens that is 16 GiB for one request — more than the model's own weights, about 16 GB. Counting the 32 query heads instead of the 8 KV heads is the classic slip: a 4× error (§4.3).

</details>

<details>
<summary><strong>R12 · When would you use greedy decoding, and when top-p sampling?</strong></summary>

Greedy, or a temperature near 0, suits tasks with one right answer — extraction, classification, code you will test — because it is repeatable. Top-p with a moderate temperature suits open-ended writing, where variety helps and always taking the top token gives dull, repetitive text (§4.4).

</details>

<details>
<summary><strong>R13 · What are the stages of training a chat LLM, and what does each add?</strong></summary>

Pre-training on trillions of tokens gives language and world knowledge. SFT on (prompt, answer) pairs teaches the assistant format. Preference tuning (RLHF or DPO) moves answers towards what people prefer, and RL on checkable answers (RLVR) adds long step-by-step reasoning (§5.1).

</details>

<details>
<summary><strong>R14 · A model gives the true tokens probabilities 0.5, 0.25, 0.1 and 0.8. What are the cross-entropy and the perplexity?</strong></summary>

The losses are −ln p: 0.693, 1.386, 2.303 and 0.223, which average 1.151 nats. Perplexity is e^1.151 ≈ 3.16: the model is as unsure as if it were picking among about three equally likely tokens. Lower is better for both (§5.2).

</details>

<details>
<summary><strong>R15 · RLHF vs DPO: what is the difference?</strong></summary>

Both start from the SFT model and learn from pairs of answers where people preferred one. RLHF trains a reward model on the pairs, then runs RL (PPO) against it, with a KL penalty to stay near the SFT model. DPO skips the reward model and the RL loop and tunes directly on the pairs with a classification-style loss (§5.5).

</details>

<details>
<summary><strong>R16 · How are reasoning models trained?</strong></summary>

With RL on verifiable rewards (RLVR). Sample several answers to a problem a program can check, reward the right ones, and push up answers that beat their group's average (GRPO). Only the final answer is scored, so the model learns by itself that longer, self-checking chains of thought earn more reward, as DeepSeek-R1 showed (§5.6).

</details>

<details>
<summary><strong>R17 · Does in-context learning change the weights? Are emergent abilities real?</strong></summary>

No weights change: the model works out the task from the prompt, and nothing stays after the context ends. Skills that seem to jump at scale often come from all-or-nothing scores such as exact match; with smoother scores the curves rise gradually. Loss improves predictably, but *when* a skill appears on a given test is hard to forecast (§5.8).

</details>

<details>
<summary><strong>R18 · Compare encoder-only, decoder-only and encoder–decoder models, with one example each.</strong></summary>

Encoder-only models (BERT) see the whole text and suit understanding tasks such as classification. Decoder-only models (GPT, Llama, Gemini) use a causal mask and generate text; they dominate today. Encoder–decoder models (T5) encode an input, then write an output, which suits translation and summarising (§6.1).

</details>

<details>
<summary><strong>R18a · The model is stateless. So how does a chat app "remember" a long conversation?</strong></summary>

The app rebuilds the context window on every call: system prompt, pinned key facts, a summary of older turns, relevant old turns fetched from a database, the recent turns word for word, and room for the answer. Caching makes this cheaper but is not memory (§4.5).

</details>

<details>
<summary><strong>R18b · Why do LLMs hallucinate, and what are your first three fixes?</strong></summary>

They are trained to write likely text, not checked facts, and scoring often rewards a guess over "I don't know". Ground answers in retrieved sources with citations, allow "I don't know", and measure the hallucination rate on a test set (§5.9).

</details>

<details>
<summary><strong>R18c · Prompting, RAG, tools or fine-tuning: how do you choose?</strong></summary>

Climb from cheapest: prompt first; add RAG for knowledge and tools for live data or actions; fine-tune only to change behaviour, format or cost. Move up a rung only when evals show you must (§5.10).

</details>

**Part B — deep dives**

<details>
<summary><strong>R19 · MQA, GQA and MLA all shrink the KV cache. How do they differ?</strong></summary>

MQA lets all query heads share one key/value head: the smallest cache, with some quality loss. GQA shares K and V within groups — say 64 query heads and 8 KV heads, an 8× smaller cache at near-full quality. MLA caches one small compressed vector per token and folds the expansion into the attention maths, for a smaller cache still (§7.2).

</details>

<details>
<summary><strong>R20 · FlashAttention does the same arithmetic as normal attention. Why is it much faster?</strong></summary>

Attention is slowed by memory traffic, not maths: the plain version writes the n × n score table to slow GPU memory (HBM) and reads it back. FlashAttention works in tiles that fit in fast on-chip SRAM, doing scores, softmax and the weighted sum in one go with an online softmax. The result is exact, extra memory grows only linearly with n, and the first paper trained GPT-2 about 3× faster (§7.4).

</details>

<details>
<summary><strong>R21 · A model served with a sliding window turns to nonsense as soon as the first tokens scroll out. Why?</strong></summary>

Softmax weights must add up to 1, so when nothing is relevant the model parks spare attention on the first few tokens: attention sinks. Evict them and every attention pattern shifts, so quality collapses. Keeping the first few tokens' keys and values plus a recent window (StreamingLLM) fixes it (§7.5).

</details>

<details>
<summary><strong>R22 · In an MoE layer with 8 experts and top-2 routing, what are total and active parameters, and what goes wrong without help?</strong></summary>

A router sends each token to the top 2 of the 8 experts. Compute follows these active parameters, but memory must hold them all: Mixtral has 46.7B total and 12.9B active. Left alone, routing collapses onto a few experts and the rest stay untrained; a load-balancing loss, or DeepSeek-V3's per-expert bias, keeps the load even (§7.6).

</details>

<details>
<summary><strong>R23 · How does an image become tokens, and how many?</strong></summary>

A vision encoder turns each square patch of the image into a vector, and a small projector maps it into the LLM's embedding space as a token. A 336 × 336 image with 14-pixel patches gives 24 × 24 = 576 tokens. Video multiplies that by the number of frames (§7.7).

</details>

<details>
<summary><strong>R24 · Why deduplicate pre-training data, and how is it done at scale?</strong></summary>

Duplicates waste compute, over-weight repeated text and make the model memorise and repeat it. Hashing catches exact copies; MinHash catches near-copies by fingerprinting each document's overlapping word n-grams (shingles), so similar documents collide without comparing every pair. Decontamination separately removes text that overlaps benchmark test sets (§8.1).

</details>

<details>
<summary><strong>R25 · What did Chinchilla change, and why do labs now train far past it?</strong></summary>

Chinchilla showed that, for a fixed compute budget, parameters and tokens should grow together: about 20 tokens per parameter, so 70B parameters want 1.4T tokens. But serving cost follows model size, so models meant for heavy use are over-trained. Llama 3 8B saw about 15T tokens, roughly 1,900 per parameter (§8.2).

</details>

<details>
<summary><strong>R26 · Why does training need about 16 bytes per parameter, and what does ZeRO do about it?</strong></summary>

Mixed-precision Adam keeps 16-bit weights and gradients (2 + 2 bytes) plus a 32-bit master copy and two Adam moments (4 + 4 + 4). So a 7B model needs 112 GB before activations — more than one 80 GB GPU. ZeRO, like FSDP, splits these across the N data-parallel GPUs, so each holds about 1/N of them (§8.3).

</details>

<details>
<summary><strong>R27 · What is the KL penalty for in RLHF, and what is reward hacking?</strong></summary>

The reward model is only an imperfect stand-in for what people want. Push it too hard and the policy finds its flaws — over-long answers, flattery, special-casing the tests — which is reward hacking. The KL penalty charges the policy for drifting from the SFT model, a leash that limits how far it can exploit those flaws (§9.5).

</details>

<details>
<summary><strong>R28 · In GRPO, a group of 8 answers has 3 correct (reward 1) and 5 wrong (reward 0). What are the advantages?</strong></summary>

The group mean is 0.375, so the raw advantages are +0.625 and −0.375. GRPO then divides by the group's standard deviation, √(0.375 × 0.625) = 0.484: a correct answer gets +1.29 and a wrong one −0.77. The group average replaces PPO's learned critic as the baseline (§9.4).

</details>

<details>
<summary><strong>R29 · Can you treat a reasoning model's chain of thought as its real reasoning?</strong></summary>

Not reliably. In hint experiments, models that clearly used a planted hint admitted it only about 25% (Claude 3.7 Sonnet) and 39% (DeepSeek-R1) of the time. The trace is still useful to monitor, but training against "bad thoughts" teaches models to hide them — so check answers independently (§9.6).

</details>

### 12.3 Key takeaways: what must you remember?

- **An LLM predicts the next token**, one at a time. A base model continues text; post-training makes it an assistant (§1).
- **The pipeline:** text → tokens (BPE) → embeddings → L Transformer blocks → logits → softmax → pick a token (§2).
- **Attention mixes, the FFN transforms.** softmax(QKᵀ/√d_k)·V lets each token read earlier tokens at n² cost; a block has ≈ 12d² parameters (§3).
- **Generation is prefill, then decode.** The KV cache grows with every token — 16 GiB at 128K tokens for Llama 3 8B — so decode is memory-bound (§4).
- **The model is stateless.** It remembers nothing between calls; the app resends the chat each turn, and the context window (input + output) caps it (§4.5).
- **Training runs in stages:** pre-training → SFT → preference tuning (RLHF or DPO) → RL on checkable answers (§5).
- **Likely ≠ true.** Training rewards plausible text, so hallucination is built in; ground answers in sources and let the model say "I don't know". In-context learning changes behaviour, not weights (§5.3, §5.9).
- **Customise cheapest first:** prompt → RAG → tools → fine-tune; move up a rung only when evals show you must (§5.10).
- **Decoder-only won.** Open weights trail the closed frontier by months, and are not open source (§6).
- **The modern block:** RMSNorm, SwiGLU and RoPE; GQA or MLA shrink the KV cache; FlashAttention is exact and faster; MoE adds capacity, but memory pays for every expert (§7).
- **Scale and data:** compute ≈ 6·N·D; Chinchilla-optimal is ≈ 20 tokens per parameter, but served models train far longer. Deduplication and decontamination matter as much as size (§8).
- **Post-training maths:** a KL leash keeps the model near where it started; DPO skips the reward model; GRPO uses the group average. Watch for reward hacking; a chain of thought is evidence, not proof (§9).
- **As of December 2026:** reasoning dials, agents, 1M-token contexts. Unsolved: hallucination, long tasks (0.95²⁰ ≈ 36%), faithful reasoning, sample efficiency, evaluation (§10).
- **Where next:** build with LLMs in [Ch 17b](#content/17b_llm_applications), serve them in [Ch 17c](#content/17c_llm_systems), today's models in [Ch 20](#content/20_2026_landscape).

### 12.4 Numbers worth knowing: what should you quote?

Rough numbers to quote in an interview. Say "roughly" — they shift with every model generation.

| Thing | Rough number | Where |
|---|---|---|
| Token size | ≈ 4 characters of English; 1,000 words ≈ 1,300 tokens | §2.2 |
| Vocabulary | 50K–260K tokens | §2.2 |
| Context window | ≈ 128K to 1M+ tokens (input + output) | §4.5 |
| Time to first token | ≈ 0.2–2 s, longer for long prompts | §4.2; [Ch 17c §1.3](#content/17c_llm_systems) |
| Decode speed | ≈ 30–200 tokens/s per user | §4.2; [Ch 17c §1.1](#content/17c_llm_systems) |
| Output vs input price | output usually costs ≈ 5× more per token (≈ 3–8× across vendors) | §4.5 |
| Weights in memory | parameters × 2 bytes: 70B → 140 GB | §1.5 |
| KV cache | Llama 3 8B: 128 KiB per token → 16 GiB at 128K tokens | §4.3 |
| Training memory | ≈ 16 bytes per parameter (mixed-precision AdamW) | §8.3 |
| Training compute | ≈ 6 × parameters × training tokens (FLOPs) | §8.2 |
| Compute-optimal data | ≈ 20 tokens per parameter (Chinchilla) | §8.2 |
| Search vectors | 1M vectors × 1,024 numbers × 4 bytes ≈ 4 GB | §2.3 |
| Long tasks | 95% per step over 20 steps ≈ 36% success | §1.3 |

---

**Previous:** [Chapter 16 — Deep Learning](#content/16_deep_learning) | **Next:** [Chapter 17b — LLM Applications](#content/17b_llm_applications)
