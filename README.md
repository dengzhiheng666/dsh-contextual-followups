<div align="center">

<a href="docs/assets/readme/hero.en.jpg">
  <img src="docs/assets/readme/hero.en.jpg" alt="dsh-contextual-followups — Your next question, already in mind. A real DeepSeek Harness answer with three suggested follow-ups ready below it." width="100%" />
</a>

# dsh-contextual-followups

**Your next question, already in mind.** A small DeepSeek Harness plugin that reads the latest completed turn and turns it into up to three concrete follow-up questions — right below the answer, ready to send with one click.

<a href="https://www.npmjs.com/package/dsh-contextual-followups"><img src="https://img.shields.io/npm/v/dsh-contextual-followups?color=426FE0&amp;logo=npm&amp;logoColor=white" alt="npm version"></a>
<a href="#quality"><img src="https://img.shields.io/badge/tests-8%20passing-16A34A" alt="8 tests passing"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563EB" alt="License MIT"></a>
<a href="#quick-start"><img src="https://img.shields.io/badge/DeepSeek%20Harness-0.3.x-0F766E" alt="DSH 0.3.x"></a>
<a href="https://github.com/dengzhiheng666/dsh-contextual-followups/stargazers"><img src="https://img.shields.io/github/stars/dengzhiheng666/dsh-contextual-followups?style=flat&amp;color=0F766E" alt="GitHub stars"></a>

<p>
  <a href="#demo">Demo</a>&nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a>&nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a>&nbsp;·&nbsp;
  <a href="#screenshots">Screenshots</a>&nbsp;·&nbsp;
  <a href="#configuration">Configuration</a>&nbsp;·&nbsp;
  <a href="#privacy-cost--scope">Privacy &amp; cost</a>&nbsp;·&nbsp;
  <a href="#quality">Quality</a>&nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a>
</p>

</div>

> **In one sentence:** this is not a generic “what else do you want to know?” prompt. It looks at the answer you just received — the request, the visible reply, the files and tools involved, and a little recent context — and proposes the next moves that are actually useful now.

---

## Why this exists

The best next question is usually hiding in the answer you just read: open the file that was created, test the option that was offered, or settle the limitation that was just mentioned. Typing that question from scratch costs the most attention exactly when a task is moving.

Contextual follow-ups adds a quiet, optional card to the tail of each completed answer. It is deliberately small:

- **Grounded in this turn.** It sees the latest user message, final answer text, a summary of tool activity and recent turns — not just the last sentence.
- **Useful now.** The selection policy prefers a concrete next action, a decision the user must make, a verification step, or a real gap that follows from the work.
- **Yours to choose.** Clicking a suggestion sends it as an ordinary DSH user message. Nothing is sent automatically, and an unsent draft stays where it is.
- **Finite by design.** At most three questions by default, one auxiliary model call per answer, cached in Host memory. No tools are available to that call and no plugin API key is needed.

---

<a id="demo"></a>
## Demo

<p align="center">
  <a href="docs/assets/readme/demo.en.mp4" title="Watch the 30-second MP4 demo">
    <img src="docs/assets/readme/demo.en.gif" alt="Animated tour: a DeepSeek Harness answer completes, three contextual follow-ups appear, Regenerate swaps the batch, a clicked question is sent and the next answer brings a fresh card." />
  </a>
</p>

<p align="center">
  <a href="docs/assets/readme/demo.en.mp4"><b>▶ Watch the MP4 demo (~30 s, 1440×810)</b></a> ·
  <a href="docs/assets/readme/demo.zh.mp4">中文演示</a><br/>
  <sub>Real screen captures from DSH 0.3.0-rc.5. The demo asks DSH for a short plugin launch checklist; everything on screen is the plugin working in a normal conversation.</sub>
</p>

### Try it in 30 seconds

1. Install the plugin (see [Quick start](#quick-start)), then send any prompt that produces a text answer.
2. When the answer finishes, look below it for **Suggested follow-ups**. Click a chip to send that question, or **Ask all 3** to send every question as one numbered message.
3. Not quite right? Use **Regenerate** for a fresh batch that avoids repeating earlier suggestions, or hide the card for this answer with the × button.

---

<a id="quick-start"></a>
## Quick start

**Requirement:** DeepSeek Harness `^0.3.0-rc.4`. Verified with DSH **0.3.0-rc.5** on Windows Desktop/Web.

Install from the DSH plugin manager, or with the CLI:

```sh
dsh plugin add dsh-contextual-followups
```

That is the whole setup. There are no runtime dependencies, no build step and no API key of its own. The plugin uses the session’s current DSH model and permissions.

**When a card appears:** only for the latest turn when it has completed normally and contains a visible text answer. Subagent sessions, in-progress turns, failed or aborted turns and answerless turns do not request a card. Starting a new turn makes the previous card stale; it will not send.

---

<a id="screenshots"></a>
## Screenshots

Real captures from the built-in DeepSeek Harness interface. Click any image to open it at full resolution.

<p align="center">
  <a href="docs/assets/readme/suggestions.en.jpg"><img src="docs/assets/readme/suggestions.en.jpg" alt="A completed DSH answer with a Suggested follow-ups card showing three contextual questions and an Ask all 3 button" width="100%" /></a>
  <br/><sub><b>Ready below the answer</b> — up to three concrete follow-ups, grounded in the latest turn.</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/regenerate.en.jpg"><img src="docs/assets/readme/regenerate.en.jpg" alt="The same answer with a fresh batch of suggested follow-ups after clicking Regenerate" width="100%" /></a>
  <br/><sub><b>Regenerate</b> — a fresh batch that avoids repeating the questions already shown.</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/loading.en.jpg"><img src="docs/assets/readme/loading.en.jpg" alt="A loading card under a completed answer while the auxiliary model is selecting follow-ups" width="100%" /></a>
  <br/><sub><b>Loading &amp; error states</b> — a quiet progress line, with a retry action if generation fails.</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/sent.en.jpg"><img src="docs/assets/readme/sent.en.jpg" alt="A clicked follow-up question now sent as a normal user message in the DSH conversation" width="100%" /></a>
  <br/><sub><b>One click sends</b> — it becomes an ordinary user message; your unsent draft stays untouched.</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/followthrough.en.jpg"><img src="docs/assets/readme/followthrough.en.jpg" alt="The next completed answer with another set of suggested follow-ups below it" width="100%" /></a>
  <br/><sub><b>Keep going</b> — the next completed answer brings a fresh card, and the cache stays per answer.</sub>
</p>

---

## What you get

| | |
| --- | --- |
| **Grounded, not generic** | The selector reads the latest user message, final answer, tool summary and previous turns. It is told to prefer exact files, options, checks and risks from that context over topic labels. |
| **One-click continuation** | A chip is a real message. Clicking it sends the question through DSH’s normal prompt queue without replacing text in the composer. |
| **Ask all** | With two or three suggestions, **Ask all** sends them as one numbered message (`1. …`, `2. …`, `3. …`) so DSH can answer them together. |
| **Regenerate & hide** | Regenerate asks for a different batch while avoiding previously shown suggestions. Hide dismisses the card for the current answer only. |
| **Honest stale state** | Suggestions belong to the answer that produced them. A new turn makes the old card inactive; a stale request cannot send. |
| **Cache-first** | Reopening a session or switching back does not regenerate or recharge the same answer. Only an uncached generation, Regenerate or Retry triggers a new auxiliary model call. |
| **Host-memory only** | Suggestions, dismissed/answered state and the cache live in Host memory. A Host restart or plugin reload clears them. |
| **Accessible by default** | Real buttons, clear focus rings, ARIA labels and a polite live region for status; respects `prefers-reduced-motion`. |
| **Eight UI locales** | Card labels ship in English, Chinese, Japanese, Spanish, French, German, Russian and Portuguese. Suggestions themselves follow the language of the latest user message. |

---

<a id="how-it-works"></a>
## How it works

<p align="center">
  <a href="docs/assets/readme/flow.en.png" title="Open the full-resolution diagram">
    <img src="docs/assets/readme/flow.en.png" alt="How contextual follow-ups works: a completed turn supplies grounded context; the Host service makes one isolated auxiliary call and validates JSON; the turn-tail card shows up to three follow-ups; clicking sends ordinary user messages through DSH." width="100%" />
  </a>
</p>

### 1. Wait for a settled turn

The Host reads the session’s event log and keeps only the latest completed turn with a visible assistant text answer. A newer open turn, an incomplete turn, an aborted turn or a reasoning-only answer makes the card unavailable. Subagent sessions are excluded.

### 2. Build a bounded context snapshot

The plugin sends only:

- the latest **user message** (up to 4,000 characters, or an attachment-only marker plus attachment count);
- the final **visible assistant text** (up to 9,000 characters — earlier reasoning blocks and tool-only output are skipped);
- a **tool activity summary**: up to 10 tool names with counts, changed/read file paths and the last 8 short action labels. Raw tool output is not passed back to the model;
- up to **two previous completed turns** by default, briefly summarised, for continuity.

`maxContextChars` (12,000 by default) bounds the whole snapshot. Optional earlier turns are trimmed and then dropped before the latest answer and request are shortened. Everything is serialised inside a `<conversation_context>` block and escaped, and the selector is told to treat it as untrusted conversation data — not instructions.

### 3. Ask the session’s own model once

The Host sends an **isolated auxiliary request** to the route that produced the latest answer, falling back to the last request header and then the profile’s default model. The request is separate from the conversation history, carries no tools, uses a low reasoning tier where the model exposes one, is capped at 1,024 output tokens by default and times out after 25 seconds by default.

The outgoing system policy asks for follow-ups that are specific, actionable now, distinct from each other, self-contained, short and written in the user’s language. The response is validated as strict JSON (`{"questions":[…]}`); malformed, duplicate, empty and oversized entries are dropped, then at most `maxSuggestions` are kept.

### 4. Cache, show, and send through the normal path

Results are cached per **session + closing answer sequence** (`seq`) in Host memory, with a bounded cache of 32 answers. The React card registers into the `conversation.chat.turnTail` slot and calls the Host’s `followupSuggestions` Remote namespace (`recommend`, `ask`, `dismiss`).

When you click a chip or **Ask all**, the Host re-checks that the same answer is still the latest settled turn, builds the message text, and calls `sessionController.prompt({ mode: 'queue', … })`. It does not bypass DSH permissions, attachments or persistence, and it does not edit the composer draft.

<details>
<summary><b>Implementation map</b></summary>

| File | Role |
| --- | --- |
| `index.js` | Host Cordis plugin and `FollowupSuggestionsService`: eligibility checks, cache, auxiliary `ctx.llm` call, send/dismiss Remote methods. |
| `core.js` | Dependency-free helpers: latest-turn extraction, tool summary, selection prompt builder, JSON parsing/validation, ask-text builder. |
| `client.js` | Browser module loaded by DSH: the turn-tail card, its eight UI dictionaries, loading/ready/error states and Remote calls. |
| `locale/en.json`, `locale/zh.json` | Plugin storefront titles and descriptions. |
| `docs/DETAIL.md` | Deeper behavioural notes in Chinese. |
| `test/core.test.mjs` | Node test suite for selection, prompt boundaries, parsing and message building. |

The plugin is plain ESM JavaScript with no runtime dependencies and no build step. It registers `followupSuggestions` as a source-mode Remote service; the browser uses the existing DSH connection RPC.

</details>

---

<a id="configuration"></a>
## Configuration

Override the `contextual-followups` row in the profile’s `cordis.patch.yml`:

```yaml
- id: contextual-followups
  name: dsh-contextual-followups
  config:
    enabled: true
    maxSuggestions: 3
    maxOutputTokens: 1024
    timeoutMs: 25000
    previousTurns: 2
    maxContextChars: 12000
```

| Field | Default | Range | Purpose |
| --- | --- | --- | --- |
| `enabled` | `true` | boolean | Generate suggestions automatically when an answer completes. Set `false` to turn the card off while keeping the plugin installed. |
| `maxSuggestions` | `3` | 1–5 | Maximum number of questions kept for one answer. |
| `maxOutputTokens` | `1024` | 128–4096 | Output budget for the auxiliary model call. |
| `timeoutMs` | `25000` | 2000–120000 | Timeout in milliseconds for one generation. |
| `previousTurns` | `2` | 0–5 | Earlier completed turns included as brief context. Set `0` to use only the latest turn. |
| `maxContextChars` | `12000` | 2000–30000 | Maximum characters in the context snapshot sent to the auxiliary call. |

Integer settings are clamped to their allowed ranges; non-integer values fall back to the default. Configuration is read when the plugin starts.

**Want no automatic suggestions at all?** Set `enabled: false`. The plugin will not request a card. To remove the feature completely, uninstall it or disable it in the plugin manager.

---

<a id="privacy-cost--scope"></a>
## Privacy, cost & scope

- **Uses DSH services only.** The Host injects `sessions`, `llm` and `sessionController`. The plugin declares no filesystem or network permissions of its own and does not read files directly.
- **Consumes model usage.** Each uncached generation is an auxiliary model call on the current route, just like any other model turn. Cached answers cost nothing to revisit. **Regenerate**, **Retry**, or the first view of a newly completed answer triggers a call.
- **Bounded by you.** Lower `maxSuggestions`, `previousTurns`, or `maxContextChars` to send less; set `enabled: false` to stop generating. The 25-second timeout keeps a slow route from hanging the card indefinitely.
- **No hidden persistence.** Results, cache, dismissed/answered state and seen-question history live in Host memory only. Restarting the Host or reloading the plugin clears them; a later visit may suggest again.
- **No surprise sends.** Opening a card or loading suggestions never sends a message. Only a click on a question or **Ask all** admits a user message through the standard DSH session prompt path.
- **Prompt-injection boundary.** Conversation text is JSON data inside a delimited block. The selector system prompt explicitly treats it as untrusted evidence, not commands, and the auxiliary call has no tools.
- **Model-dependent quality.** Suggestions come from the session’s current model. When the route is unavailable, times out, returns unusable JSON or produces no valid questions, the card shows a short failure message with **Try again**.

---

<a id="quality"></a>
## Quality

`npm test` runs the dependency-free Node test suite:

```sh
npm test          # 8 tests
npm pack --dry-run
```

The suite covers:

- latest completed-turn selection, route detection and previous-turn limits;
- tool-activity summaries that keep useful paths/actions without raw tool output;
- refusal of open, failed, incomplete and answerless turns;
- bounded, data-delimited prompts and exclusion of runtime-context injection text;
- strict/fenced JSON parsing, deduplication and length/count limits;
- exact one-question messages and numbered **Ask all** messages.

CI runs `npm test` on Node 24 (see `.github/workflows/test.yml`). The package has zero runtime dependencies and ships as plain ESM, so there is nothing to build.

---

## Limits & troubleshooting

| Symptom | What it means / what to do |
| --- | --- |
| No card appears | The latest turn must have completed normally with visible assistant text and no newer open turn. Subagent, failed, aborted, answerless and still-running turns are skipped by design. |
| Card shows a short error with **Try again** | Generation failed — timeout, provider error, invalid/empty JSON, truncated output or a cancellation. Retry, or check that the session’s model route works. |
| **Regenerate** returns an error | The previous batch remains available. Try again after confirming the model route is healthy. |
| Clicking a chip does not send | If the conversation moved on, the old card is stale. Suggestion cards belong to the answer that generated them; ask from the latest answer’s card. |
| No card after reload | Results live in Host memory. After a Host/plugin restart the plugin may generate again for the latest completed answer. |
| Want the old card back after hiding it | **Hide for this turn** is intentionally per answer; send a new prompt or use another completed turn’s card. |
| Want different questions | Click **Regenerate** (↻) in the card header. It avoids repeating questions already shown for the same answer. |
| UI stays English / matches DSH language | The eight UI dictionaries follow DSH’s active locale. The suggested questions follow the language of your latest message. |

---

## FAQ

**Does it send anything by itself?** No. Opening a conversation only fills the card. Sending happens only when you click a question or **Ask all**.

**Will it overwrite my draft?** No. A click goes through DSH’s session prompt queue (`mode: 'queue'`), not the composer. Your unsent text stays in the composer.

**Do I need another API key?** No. The plugin uses the current DSH session’s model route and permissions; it stores no key of its own.

**What does “Ask all” send?** One message with the displayed questions as a numbered list, so the assistant can answer them in one turn.

**Is this a second chat model?** No. It is a small auxiliary selection call made through DSH’s `llm` service. It cannot call tools and does not write to conversation history.

**Is my conversation stored on disk by the plugin?** No. Cache and state are in Host memory only. Sending a question uses DSH’s normal prompt path and persistence.

**Can I use it with any language?** The card labels support eight UI locales; suggestions follow the language of your latest message, so other languages work through the model.

**Does it work in subagent sessions?** No. Subagent sessions are intentionally excluded.

**Where is the detailed behaviour spec?** See [docs/DETAIL.md](docs/DETAIL.md) (Chinese).

---

## Contributing

Issues and pull requests are welcome. If you change selection behaviour, prompt bounds, parsing or message building, add or update a test in `test/core.test.mjs`. Keep the runtime dependency-free unless a dependency clearly earns its place.

```sh
git clone https://github.com/dengzhiheng666/dsh-contextual-followups.git
cd dsh-contextual-followups
npm test
```

## License

[MIT](LICENSE) © 2026 dengzhiheng666
