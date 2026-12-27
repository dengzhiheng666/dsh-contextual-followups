<div align="center">

<a href="docs/assets/readme/hero.en.jpg">
  <img src="docs/assets/readme/hero.en.jpg" alt="dsh-contextual-followups in DeepSeek Harness: three learning questions and three best next steps, with the recommended option marked first and an auto-run switch." width="100%" />
</a>

# dsh-contextual-followups

**Your next question, already in mind.** A small DeepSeek Harness plugin that turns the latest completed turn into two groups of concrete follow-ups: up to three **learning questions** that resolve genuine uncertainty, and up to three **best next steps** with the recommended option marked first. Send one with a click, ask all, or switch on auto-run to advance the recommended best step up to three times.

<a href="https://www.npmjs.com/package/dsh-contextual-followups"><img src="https://img.shields.io/npm/v/dsh-contextual-followups?color=426FE0&amp;logo=npm&amp;logoColor=white" alt="npm version"></a>
<a href="#quality"><img src="https://img.shields.io/badge/tests-17%20passing-16A34A" alt="17 tests passing"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563EB" alt="License MIT"></a>
<a href="#quick-start"><img src="https://img.shields.io/badge/DeepSeek%20Harness-0.4.x-0F766E" alt="DSH 0.4.x"></a>
<a href="https://github.com/dengzhiheng666/dsh-contextual-followups/stargazers"><img src="https://img.shields.io/github/stars/dengzhiheng666/dsh-contextual-followups?style=flat&amp;color=0F766E" alt="GitHub stars"></a>

<p>
  <a href="#quick-start">Quick start</a>&nbsp;·&nbsp;
  <a href="#screenshots">Screenshots</a>&nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a>&nbsp;·&nbsp;
  <a href="#configuration">Configuration</a>&nbsp;·&nbsp;
  <a href="#privacy-cost--scope">Privacy &amp; cost</a>&nbsp;·&nbsp;
  <a href="#quality">Quality</a>&nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a>
</p>

</div>

> **In one sentence:** it reads the answer you just received — the request, the visible reply, the files and tools involved, and a little recent context — then separates the next move into what you need to understand and what is worth doing next.

---

## Why this exists

A useful next question usually takes one of two forms: **“can I trust this?”** and **“what should I do now?”**. Mixing them into one flat list makes both harder to scan. Contextual follow-ups gives each group its own place below every completed answer.

- **Grounded in this turn.** It sees the latest user message, final answer text, a summary of tool activity and recent turns — not just the last sentence.
- **Two groups, not one list.** *Learn & clarify* targets uncertain definitions, assumptions, evidence, scope, limitations and missing details. *Best next steps* proposes concrete optimization actions, ordered best-first.
- **Recommended first.** One best next step is marked **Recommended** and placed at the front. It is the only step auto-run can send.
- **Yours to choose — or optionally automatic.** Clicking a suggestion sends it as an ordinary DSH user message. Auto-run is off by default; when enabled, it sends only the recommended best next step and stops after three automatic sends per activation.
- **Finite by design.** Up to three entries per group by default, one auxiliary model call per answer, cached in Host memory. No tools are available to that call and no plugin API key is needed.

---

<a id="quick-start"></a>
## Quick start

**Requirement:** DeepSeek Harness `^0.4.0-rc.1`. Verified with DSH **0.4.0-rc.1** on Windows.

Install from the DSH plugin manager, or with the CLI:

```sh
dsh plugin add dsh-contextual-followups
```

That is the whole setup. There are no runtime dependencies, no build step and no API key of its own. The plugin uses the session’s current DSH model and permissions.

**When a card appears:** only for the latest turn when it has completed normally and contains a visible text answer. Subagent sessions, in-progress turns, failed or aborted turns and answerless turns do not request a card. Starting a new turn makes the previous card stale; it will not send.

### Try it in 30 seconds

1. Send any prompt that produces a text answer.
2. When the answer finishes, look below it for **Suggested follow-ups**. The card shows **Learn & clarify** and **Best next steps**, each with its own count.
3. Click any suggestion to send it. Click **Ask all** to send every displayed suggestion as one numbered message, learning questions first.
4. Optional: switch on **Auto best step ×3**. The header shows how many automatic sends remain, and **Recommended** marks the exact step it will send.
5. Not quite right? **Regenerate** asks for a fresh batch that avoids repeating suggestions already shown for this answer; the × button hides the card for this turn.

### Auto best step ×3

The switch is **off by default**. Turning it on resets that session’s automatic-send budget to three. After a short pause, the card sends the recommended best next step — the first item in **Best next steps** — through DSH’s normal prompt queue. When the new answer completes, its fresh card continues with its own recommended best next step. Every successful automatic send consumes one of the three, and the third turns the switch off.

Switch it off before the next send to stop. Clicking any suggestion, **Ask all**, or hiding the card also stops automation. A message that has already been admitted is an ordinary DSH turn and cannot be recalled by the switch. Auto-run is driven by the open conversation card and Host-memory state; it does not schedule background work after the app is closed.

---

<a id="screenshots"></a>
## Screenshots

Real captures from the built-in DeepSeek Harness interface. Click either image to open it at full resolution.

<p align="center">
  <a href="docs/assets/readme/suggestions.en.jpg"><img src="docs/assets/readme/suggestions.en.jpg" alt="A Suggested follow-ups card with three Learn & clarify questions, three Best next steps, a Recommended badge on the first step, and an off switch for auto-run." width="100%" /></a>
  <br/><sub><b>Two groups, one recommended first</b> — learning questions for uncertainty; ordered optimization steps for action.</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/auto-run.en.jpg"><img src="docs/assets/readme/auto-run.en.jpg" alt="The same card with the auto best step switch on and three automatic sends remaining." width="100%" /></a>
  <br/><sub><b>Auto best step ×3</b> — off by default, then advances only the recommended next step with visible remaining count.</sub>
</p>

---

## What you get

| | |
| --- | --- |
| **Two different questions** | **Learn & clarify** names the assumptions, evidence, scope and open uncertainties behind the answer. **Best next steps** proposes concrete optimization actions. |
| **Recommended first** | The best safe next step is highlighted with a **Recommended** badge and shown first. Auto-run uses exactly that item. |
| **One-click continuation** | Each chip is a real message. Clicking it sends the suggestion through DSH’s normal prompt queue without replacing text in the composer. |
| **Ask all** | With more than one suggestion, **Ask all** sends every displayed item as one numbered message, learning questions followed by next steps. |
| **Bounded auto-run** | Optionally advance the recommended next step automatically up to three times per activation. The switch shows remaining sends; click a card suggestion, **Ask all**, hide the card, or switch off to stop. |
| **Regenerate & hide** | Regenerate asks for a different batch while avoiding previously shown suggestions from both groups. Hide dismisses the card for the current answer only. |
| **Honest stale state** | Suggestions belong to the answer that produced them. A new turn makes the old card inactive; a stale request cannot send. |
| **Cache-first** | Reopening a session or switching back does not regenerate or recharge the same answer. Only an uncached generation, Regenerate or Retry triggers a new auxiliary model call. |
| **Host-memory only** | Suggestions, dismissed/answered state, cache and auto-run budgets live in Host memory. A Host restart or plugin reload clears them. |
| **Accessible by default** | Real buttons, a native switch, clear focus rings, ARIA labels and a polite live region for status; respects `prefers-reduced-motion`. |
| **Eight UI locales** | Card labels ship in English, Chinese, Japanese, Spanish, French, German, Russian and Portuguese. Suggestions themselves follow the language of the latest user message. |

---

<a id="how-it-works"></a>
## How it works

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

The system policy asks for two groups in strict JSON:

```json
{
  "learn": ["Up to three questions that reduce genuine uncertainty."],
  "nextSteps": ["Up to three optimization actions, ordered best-first."],
  "recommended": 0
}
```

It aims to fill each group to `maxSuggestions` when enough grounded candidates exist, avoids generic filler, and enforces specificity, distinctness and variety across both groups. The response is validated and cleaned: malformed, duplicate, empty and oversized entries are dropped, each group is capped separately, and the `recommended` index is resolved to a real next step. That step is then moved to the front, so index 0 is always the safe default. Legacy single-list responses are rejected rather than guessed at.

### 4. Cache, show, and send through the normal path

Results are cached per **session + closing answer sequence** (`seq`) in Host memory, with a bounded cache of 32 answers. The React card registers into the `conversation.chat.turnTail` slot and calls the Host’s `followupSuggestions` Remote namespace: `recommend`, `ask`, `dismiss`, `setAutoRun` and `autoAdvance`.

Clicking a chip sends its group and index; **Ask all** sends both groups in order. The Host re-checks that the same answer is still the latest settled turn, builds the message text, and calls `sessionController.prompt({ mode: 'queue', … })`. It does not bypass DSH permissions, attachments or persistence, and it does not edit the composer draft.

Auto-run is a small state machine on top of the same path. The Host keeps an off-by-default budget per session (`3` sends). When the card’s switch is on and its recommended step is visible, the card calls `autoAdvance`; the Host verifies the latest turn, sends only the cached first item of **Best next steps**, and consumes one send. The budget survives the next answer only to continue the same activation. Reaching zero, a missing next step, a send failure, an explicit manual choice or hiding the card turns automation off.

<details>
<summary><b>Implementation map</b></summary>

| File | Role |
| --- | --- |
| `index.js` | Host Cordis plugin and `FollowupSuggestionsService`: eligibility checks, cache, auxiliary `ctx.llm` call, grouped send/dismiss, per-session auto-run budget and the five Remote methods. |
| `core.js` | Dependency-free helpers: latest-turn extraction, tool summary, two-group selection prompt, grouped JSON parsing, recommendation ordering and ask-text building. |
| `client.js` | Browser module loaded by DSH: the turn-tail card, eight UI dictionaries, two groups, recommended badge, auto-run switch and progress, loading/ready/error states and Remote calls. |
| `locale/en.json`, `locale/zh.json` | Plugin storefront titles and descriptions. |
| `docs/DETAIL.md` | Deeper behavioural notes in Chinese. |
| `test/core.test.mjs` | Node tests for context extraction, prompt boundaries, grouped parsing and message building. |
| `test/host.test.mjs` | Node tests for Host caching, manual and automatic sending, the three-send budget, manual override, stale/error handling and no-next-step safety. |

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
| `enabled` | `true` | boolean | Generate cards when an answer completes. Set `false` to turn off the whole feature, including auto-run. |
| `maxSuggestions` | `3` | 1–5 | Maximum number of entries kept **in each group**. The default gives up to 3 learning questions and up to 3 best next steps, so up to 6 total. |
| `maxOutputTokens` | `1024` | 128–4096 | Output budget for the auxiliary model call. |
| `timeoutMs` | `25000` | 2000–120000 | Timeout in milliseconds for one generation. |
| `previousTurns` | `2` | 0–5 | Earlier completed turns included as brief context. Set `0` to use only the latest turn. |
| `maxContextChars` | `12000` | 2000–30000 | Maximum characters in the context snapshot sent to the auxiliary call. |

Integer settings are clamped to their allowed ranges; non-integer values fall back to the default. Configuration is read when the plugin starts. The automatic-send budget is fixed at **3 per activation** and is not a configuration field.

**Want no cards or automatic suggestions at all?** Set `enabled: false`. The plugin will not request a card and cannot auto-run. To remove the feature completely, uninstall it or disable it in the plugin manager. If you want cards but no automatic execution, simply leave the switch off.

---

<a id="privacy-cost--scope"></a>
## Privacy, cost & scope

- **Uses DSH services only.** The Host injects `sessions`, `llm` and `sessionController`. The plugin declares no filesystem or network permissions of its own and does not read files directly.
- **Consumes model usage.** Each uncached generation is an auxiliary model call on the current route, just like any other model turn. Cached answers cost nothing to revisit. **Regenerate**, **Retry**, or the first view of a newly completed answer triggers a call.
- **Automatic sends are still ordinary turns.** Each auto-run step sends a user message, which can invoke the session’s agent model and tools. That answer may then trigger one more auxiliary follow-up call. A full activation therefore costs up to three ordinary user turns and their follow-up generations.
- **Bounded by you.** Auto-run is off by default and limited to three automatic sends per activation. Lower `maxSuggestions`, `previousTurns`, or `maxContextChars` to send less context; set `enabled: false` to stop generating. The 25-second timeout keeps a slow route from hanging the card indefinitely.
- **Stops when you tell it.** Switch off before the next send, click a card suggestion, **Ask all**, or dismiss the card. A message already admitted to the session cannot be recalled, and auto-run cannot continue while the app is closed.
- **No hidden persistence.** Results, cache, dismissed/answered state, seen-question history and auto-run budgets live in Host memory only. Restarting the Host or reloading the plugin clears them; a later visit may suggest again.
- **No surprise sends.** Opening a card, loading suggestions or regenerating never sends a message. Sending happens only when you click a suggestion, **Ask all**, or explicitly switch on auto-run.
- **Prompt-injection boundary.** Conversation text is JSON data inside a delimited block. The selector system prompt explicitly treats it as untrusted evidence, not commands, and the auxiliary call has no tools.
- **Model-dependent quality.** Suggestions come from the session’s current model. When the route is unavailable, times out, returns unusable JSON or produces no valid suggestions, the card shows a short failure message with **Try again**.

---

<a id="quality"></a>
## Quality

`npm test` runs the dependency-free Node test suite:

```sh
npm test          # 17 tests
npm pack --dry-run
```

The suite covers:

- latest completed-turn selection, route detection and previous-turn limits;
- tool-activity summaries that keep useful paths/actions without raw tool output;
- refusal of open, failed, incomplete and answerless turns;
- bounded, data-delimited prompts that request both groups and exclude runtime-context injection text;
- strict/fenced grouped JSON parsing, integer and string recommendations, ordering, cross-group deduplication and per-group limits;
- group-specific messages and numbered **Ask all** messages in learning-then-next-steps order;
- Host caching, exactly three automatic sends per activation, budget reset on re-enable, manual override, stale-turn refusal and fail-closed handling for missing next steps and refused prompts.

CI runs `npm test` on Node 24 (see `.github/workflows/test.yml`). The package has zero runtime dependencies and ships as plain ESM, so there is nothing to build.

---

## Limits & troubleshooting

| Symptom | What it means / what to do |
| --- | --- |
| No card appears | The latest turn must have completed normally with visible assistant text and no newer open turn. Subagent, failed, aborted, answerless and still-running turns are skipped by design. |
| Card shows a short error with **Try again** | Generation failed — timeout, provider error, invalid/empty JSON, truncated output or a cancellation. Retry, or check that the session’s model route works. |
| **Regenerate** returns an error | The previous batch remains available. Try again after confirming the model route is healthy. |
| Clicking a chip does not send | If the conversation moved on, the old card is stale. Suggestion cards belong to the answer that generated them; ask from the latest answer’s card. |
| Auto-run does not start | The switch is off by default. Enabling it needs at least one **Best next steps** entry on the latest ready card. With the plugin disabled, neither cards nor auto-run are available. |
| Auto-run stopped early | It reaches three automatic sends, or stops on a manual card choice, **Ask all**, hiding the card, a missing next step, a send failure, a Host/plugin restart, or another turn taking over. Re-enable to start a fresh three-send budget. |
| I clicked the switch off, but one message still went out | The switch stops the next automatic send. A message already admitted to the session queue is a normal DSH turn and cannot be revoked. |
| No card after reload | Results live in Host memory. After a Host/plugin restart the plugin may generate again for the latest completed answer. |
| Want the old card back after hiding it | **Hide for this turn** is intentionally per answer; send a new prompt or use another completed turn’s card. |
| Want different questions | Click **Regenerate** (↻) in the card header. It avoids repeating suggestions already shown for the same answer. |
| UI stays English / matches DSH language | The eight UI dictionaries follow DSH’s active locale. The suggested questions follow the language of your latest message. |

---

## FAQ

**Does it send anything by itself?** Not unless you turn on **Auto best step ×3**. That switch is off by default. Once enabled, it sends only the recommended best next step, at most three times per activation.

**What exactly does auto-run send?** The first item in **Best next steps**, which is the item marked **Recommended**. Learning questions are never sent automatically. After each new answer, it continues with that new card’s recommended best next step.

**How do I stop it?** Switch it off before the next send. Clicking any card suggestion, **Ask all**, or dismissing the card also stops automation. A message already queued as an ordinary DSH turn cannot be recalled.

**Does auto-run survive a reload or restart?** The switch state and remaining budget live in Host memory and advance only through the open conversation card. Closing the app stops further automatic sends; restarting the Host clears the state.

**Will it overwrite my draft?** No. A click or automatic step goes through DSH’s session prompt queue (`mode: 'queue'`), not the composer. Your unsent text stays in the composer.

**Do I need another API key?** No. The plugin uses the current DSH session’s model route and permissions; it stores no key of its own.

**What does “Ask all” send?** One message listing the displayed learning questions first, then the displayed best next steps, as a numbered list so the assistant can answer them in one turn.

**Is this a second chat model?** No. It is a small auxiliary selection call made through DSH’s `llm` service. It cannot call tools and does not write to conversation history.

**Is my conversation stored on disk by the plugin?** No. Cache, dismissed/answered state and auto-run budgets live in Host memory only. Sending a message uses DSH’s normal prompt path and persistence.

**Can I use it with any language?** The card labels support eight UI locales; suggestions follow the language of your latest message, so other languages work through the model.

**Does it work in subagent sessions?** No. Subagent sessions are intentionally excluded.

**Where is the detailed behaviour spec?** See [docs/DETAIL.md](docs/DETAIL.md) (Chinese).

---

## Contributing

Issues and pull requests are welcome. If you change selection behaviour, prompt bounds, parsing or message building, add or update a test in `test/core.test.mjs` or `test/host.test.mjs`. Keep the runtime dependency-free unless a dependency clearly earns its place.

```sh
git clone https://github.com/dengzhiheng666/dsh-contextual-followups.git
cd dsh-contextual-followups
npm test
```

## License

[MIT](LICENSE) © 2026 dengzhiheng666
