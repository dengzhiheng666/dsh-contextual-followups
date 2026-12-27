<div align="center">

<a href="docs/assets/readme/hero.en.jpg">
  <img src="docs/assets/readme/hero.en.jpg" alt="dsh-contextual-followups in DeepSeek Harness: checkbox suggestions for learning questions and best next steps, several checked, a Recommended marker, Send selected and Ask all buttons, and Show more." width="100%" />
</a>

# dsh-contextual-followups

**Your next question, already in mind.** A small DeepSeek Harness plugin that turns the latest completed turn into two groups of concrete follow-ups: up to three **learning questions** that resolve genuine uncertainty, and up to three **best next steps** with the recommended option marked first. Check any mix of items, send them together in one clearly sectioned message, or ask the model for more suggestions on demand. An optional switch can auto-run the recommended best step up to three times.

<a href="https://www.npmjs.com/package/dsh-contextual-followups"><img src="https://img.shields.io/npm/v/dsh-contextual-followups?color=426FE0&amp;logo=npm&amp;logoColor=white" alt="npm version"></a>
<a href="#quality"><img src="https://img.shields.io/badge/tests-23%20passing-16A34A" alt="23 tests passing"></a>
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

> **In one sentence:** it reads the answer you just received — the request, the visible reply, the files and tools involved, and a little recent context — then offers a checklist of what you may still need to understand and what is worth doing next.

---

## Why this exists

A useful next move usually takes one of two forms: **“can I trust this?”** and **“what should I do now?”**. Mixing them into one flat list makes both harder to scan — and forcing one click per suggestion slows you down when several questions belong together.

- **Grounded in this turn.** It sees the latest user message, final answer text, a summary of tool activity and recent turns — not just the last sentence.
- **Two groups, not one list.** *Learn & clarify* targets uncertain definitions, assumptions, evidence, scope, limitations and missing details. *Best next steps* proposes concrete optimization actions, ordered best-first.
- **Recommended first.** One best next step is marked **Recommended** and placed at the front. It is the only step auto-run can send.
- **Check several, send once.** Every suggestion is a checkbox. **Send selected** sends only what you checked; **Ask all** still sends all loaded suggestions in one click.
- **More when you need it.** **Show more** asks the model for another batch and appends it without replacing what is already there. Up to three more per group are added per click, capped at nine per group, and checked items stay checked.
- **Yours to choose — or optionally automatic.** Nothing is sent while you are checking or expanding. Auto-run is off by default; when enabled it sends only the recommended best next step, at most three times per activation. Checking an item or choosing **Show more** switches it off automatically.
- **Finite by design.** The initial batch and each expansion are isolated auxiliary model calls with no tools and no plugin API key. Results, appended suggestions and expansion state are cached in Host memory.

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
2. When the answer finishes, look below it for **Suggested follow-ups**. The two groups show their current counts, and every item has a checkbox.
3. Check as many items as you like. **Send selected** becomes active and shows the checked count. Or click **Ask all** to send every loaded suggestion without checking anything.
4. Click **Show more** to append more suggestions from the model. Checked items remain checked; the button disappears once both groups are full or a round adds nothing new.
5. Optional: switch on **Auto best step ×3**. The header shows how many automatic sends remain. Checking an item or clicking **Show more** turns it off again.
6. Not quite right? **Regenerate** starts a new batch and clears the checks. The × button hides the card for this turn.

### Sending checked suggestions

Checking a box only stages the suggestion — it never sends by itself.

- **Send selected** sends one message containing just the checked items. It is disabled while nothing is checked.
- **Ask all** sends one message containing every suggestion currently loaded on the card, including items appended by **Show more**.
- Both messages are split into clearly labeled sections, each with its own numbered list: **Learning questions** first, then **Next steps to execute**. If only one group is selected, only that section appears.
- The section titles follow DSH’s active UI language (for example `[Learning questions]` and `[Next steps to execute]`, or `[学习与确认问题]` and `[要执行的下一步]`). Suggestions themselves follow the language of your latest message.
- The message goes through DSH’s normal prompt queue, so it does not replace text in the composer. A manual send stops auto-run.

### Show more on demand

**Show more** is the single button at the card’s bottom-right. Each click is a separate auxiliary model call:

- it asks for up to three more **Learning questions** and up to three more **Best next steps**;
- new items are appended after the existing items and de-duplicated across both groups;
- existing order, the single **Recommended** marker and every checkbox stay exactly where they are;
- each group stops at **nine** suggestions. **Show more** disappears once both groups reach that cap or a round produces no new items, and the card says **All follow-ups loaded**;
- if generation fails, the existing suggestions and checks remain in place and you can try **Show more** again.

Expanded suggestions live in the same Host cache entry for the answer. **Regenerate** starts a new batch and clears expanded items and checks.

### Auto best step ×3

The switch is **off by default**. Turning it on resets that session’s automatic-send budget to three. After a short pause, the card sends the recommended best next step — the first item in **Best next steps** — through DSH’s normal prompt queue. When the new answer completes, its fresh card continues with its own recommended best next step. Every successful automatic send consumes one of the three, and the third turns the switch off.

Checking any checkbox or choosing **Show more** switches auto-run off immediately without losing your checks. You can turn it on again manually; doing so starts a fresh three-send budget. **Send selected**, **Ask all**, hiding the card, switching off, a missing next step or a failed send also stop automation. A message already admitted is an ordinary DSH turn and cannot be recalled. Auto-run is driven by the open conversation card and Host-memory state; it does not schedule background work after the app is closed.

---

<a id="screenshots"></a>
## Screenshots

Real captures from the built-in DeepSeek Harness interface. Click either image to open it at full resolution.

<p align="center">
  <a href="docs/assets/readme/suggestions.en.jpg"><img src="docs/assets/readme/suggestions.en.jpg" alt="A Suggested follow-ups card with checkboxes for three Learn & clarify questions and three Best next steps, a Recommended badge, Send selected, Ask all, and Show more." width="100%" /></a>
  <br/><sub><b>Checkboxes, not tripwires</b> — select any mix from both groups, or send everything with Ask all.</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/multi-select.en.jpg"><img src="docs/assets/readme/multi-select.en.jpg" alt="The card after Show more appended more questions, with one learning question and one next step checked, Send selected showing two, and Ask all showing every loaded suggestion." width="100%" /></a>
  <br/><sub><b>Check several, expand on demand</b> — more suggestions append without losing the checks you already made.</sub>
</p>

---

## What you get

| | |
| --- | --- |
| **Two different questions** | **Learn & clarify** names the assumptions, evidence, scope and open uncertainties behind the answer. **Best next steps** proposes concrete optimization actions. |
| **Recommended first** | The best safe next step carries a **Recommended** badge and sits first. Auto-run uses exactly that item. |
| **Multi-select** | Each suggestion is a native checkbox. Clicking toggles selection; nothing sends until you choose **Send selected** or **Ask all**. |
| **One message, two sections** | Checked items across both groups go out as one message with a **Learning questions** section followed by **Next steps to execute**. Numbers restart in each section. |
| **Ask all remains** | One click sends every currently loaded suggestion, learning questions first, in the same two-section format. No checking required. |
| **Show more** | Ask for another batch whenever the first one is not enough. Up to three more items per group per click, capped at nine per group, de-duplicated and appended with selections preserved. |
| **Bounded auto-run** | Optionally advance only the recommended next step up to three times per activation. Checking an item or expanding switches it off; **Send selected**, **Ask all**, hiding the card or switching off stops it. |
| **Regenerate & hide** | Regenerate asks for a different batch that avoids previously shown suggestions from both groups and clears checks. Hide dismisses the card for the current answer only. |
| **Honest stale state** | Suggestions belong to the answer that produced them. A new turn makes the old card inactive; a stale request cannot send. |
| **Cache-first** | Reopening a session or switching back uses the cached card — including appended suggestions — instead of calling the model again. Only the first view of a new answer, Regenerate, Retry or Show more triggers a new auxiliary call. |
| **Host-memory only** | Suggestions, expansion state, dismissed/answered state, cache and auto-run budgets live in Host memory. A Host restart or plugin reload clears them. |
| **Accessible by default** | Native checkboxes and switch, real buttons, clear focus rings, ARIA labels and a polite live region for status; respects `prefers-reduced-motion`. |
| **Eight UI locales** | Card labels and the two message section titles ship in English, Chinese, Japanese, Spanish, French, German, Russian and Portuguese. Suggestions themselves follow the language of the latest user message. |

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

### 3. Ask the session’s own model once per batch

The Host sends an **isolated auxiliary request** to the route that produced the latest answer, falling back to the last request header and then the profile’s default model. The request is separate from the conversation history, carries no tools, uses a low reasoning tier where the model exposes one, is capped at 1,024 output tokens by default and times out after 25 seconds by default.

The system policy asks for two groups in strict JSON:

```json
{
  "learn": ["Up to three questions that reduce genuine uncertainty."],
  "nextSteps": ["Up to three optimization actions, ordered best-first."],
  "recommended": 0
}
```

It aims to fill each group to the requested count when enough grounded candidates exist, avoids generic filler, and enforces specificity, distinctness and variety across both groups. The response is validated and cleaned: malformed, duplicate, empty and oversized entries are dropped, each group is capped separately, and the `recommended` index is resolved to a real next step. That step is then moved to the front, so index 0 is always the safe default. Legacy single-list responses are rejected rather than guessed at.

**Show more** calls the same selector for a fresh batch of at most three per group, excluding every suggestion already shown on that card. The Host merges the new batch into the existing suggestions rather than replacing them.

### 4. Cache, show, and send through the normal path

Results are cached per **session + closing answer sequence** (`seq`) in Host memory, with a bounded cache of 32 answers. The React card registers into the `conversation.chat.turnTail` slot and calls the Host’s `followupSuggestions` Remote namespace: `recommend`, `ask`, `expand`, `dismiss`, `setAutoRun` and `autoAdvance`.

**Selection and sending.** Checking a box is local UI state until you send. **Send selected** passes the checked group/index lists; **Ask all** passes `null` for “everything loaded”. The Host re-checks that the same answer is still the latest settled turn, validates both selections and indices, builds the sectioned message with the current UI labels, and calls `sessionController.prompt({ mode: 'queue', … })`. It does not bypass DSH permissions, attachments or persistence, and it does not edit the composer draft.

**Expansion.** `expand` verifies the same live answer, takes a snapshot-wide avoid list, generates a batch of at most three per group, and merges it with the existing suggestions under a hard cap of nine per group. The merge keeps existing order, skips duplicates across both groups, preserves the first recommended next step, and never changes the indexes the checkboxes use. It is a separate Host memory state (how many batches were used, the group cap and whether expansion is exhausted) on that answer; Regenerate or a Host restart resets it.

**Auto-run.** The Host keeps an off-by-default budget per session (`3` sends). When the card’s switch is on and its recommended step is visible, the card calls `autoAdvance`; the Host verifies the latest turn, sends only the cached first item of **Best next steps**, and consumes one send. The budget survives the next answer only to continue the same activation. Reaching zero, a missing next step, a send failure, an explicit manual choice or hiding the card turns automation off. Checking an item or choosing **Show more** turns it off through `setAutoRun(false)`; a manual re-enable starts a fresh budget.

<details>
<summary><b>Implementation map</b></summary>

| File | Role |
| --- | --- |
| `index.js` | Host Cordis plugin and `FollowupSuggestionsService`: eligibility checks, cache, auxiliary `ctx.llm` call, sectioned send, batch expansion, per-session auto-run budget and the six Remote methods. |
| `core.js` | Dependency-free helpers: latest-turn extraction, tool summary, two-group selection prompt, grouped JSON parsing, recommendation ordering, sectioned selection messages and the append/merge/cap logic. |
| `client.js` | Browser module loaded by DSH: turn-tail card, eight UI dictionaries, native checkboxes, multi-select toolbar, Show more progress/state, auto-run switch and progress. |
| `locale/en.json`, `locale/zh.json` | Plugin storefront titles and descriptions. |
| `docs/DETAIL.md` | Deeper behavioural notes in Chinese. |
| `test/core.test.mjs` | Node tests for context extraction, prompt boundaries, grouped parsing, sectioned messages and expansion merging. |
| `test/host.test.mjs` | Node tests for Host caching, selected/all sends, expansion limits and retries, the three-send budget, manual override, stale/error handling and no-next-step safety. |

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
| `maxSuggestions` | `3` | 1–5 | Maximum entries per group for the **initial or regenerated batch**. The default gives up to 3 learning questions and up to 3 best next steps. |
| `maxOutputTokens` | `1024` | 128–4096 | Output budget for each auxiliary model call. |
| `timeoutMs` | `25000` | 2000–120000 | Timeout in milliseconds for one generation. |
| `previousTurns` | `2` | 0–5 | Earlier completed turns included as brief context. Set `0` to use only the latest turn. |
| `maxContextChars` | `12000` | 2000–30000 | Maximum characters in the context snapshot sent to the auxiliary call. |

Integer settings are clamped to their allowed ranges; non-integer values fall back to the default. Configuration is read when the plugin starts.

**Fixed limits in this version:** each **Show more** click requests at most 3 additional items per group and the merged card is capped at 9 per group; auto-run is limited to 3 sends per activation. Lower `maxSuggestions` to reduce the initial batch.

**Want no cards or automatic suggestions at all?** Set `enabled: false`. The plugin will not request a card and cannot auto-run. To remove the feature completely, uninstall it or disable it in the plugin manager. If you want cards but no automatic execution, leave the switch off.

---

<a id="privacy-cost--scope"></a>
## Privacy, cost & scope

- **Uses DSH services only.** The Host injects `sessions`, `llm` and `sessionController`. The plugin declares no filesystem or network permissions of its own and does not read files directly.
- **Consumes model usage.** Each uncached batch is an auxiliary model call on the current route, just like any other model turn. Cached answers cost nothing to revisit; **Regenerate**, **Retry**, the first view of a newly completed answer, or each **Show more** click triggers a call. A Show more round that finds no new valid items still made its model call.
- **Manual sends are ordinary turns.** **Send selected** and **Ask all** each send one user message — which can invoke the session’s agent model and tools. Composer drafts remain untouched.
- **Automatic sends are still ordinary turns.** Each auto-run step sends a user message, which can invoke the session’s agent model and tools. That answer may then trigger one more auxiliary follow-up call. A full activation therefore costs up to three ordinary user turns and their follow-up generations.
- **Bounded by you.** Auto-run is off by default and limited to three automatic sends per activation. Up to 9 suggestions per group per answer are retained; **Show more** makes at most 3 more per group per click. Lower `maxSuggestions`, `previousTurns`, or `maxContextChars` to send less context; set `enabled: false` to stop generating. The 25-second timeout keeps a slow route from hanging a batch indefinitely.
- **Stops when you tell it.** Switch off before the next send, check a box or choose **Show more** (both switch it off for you), or use **Send selected**, **Ask all** or hide the card. A message already admitted to the session cannot be recalled, and auto-run cannot continue while the app is closed.
- **No hidden persistence.** Results, appended suggestions, expansion state, cache, dismissed/answered state, seen-question history and auto-run budgets live in Host memory only. Restarting the Host or reloading the plugin clears them.
- **No surprise sends.** Opening a card, loading suggestions, checking boxes, expanding, or regenerating never sends a message. Sending happens only when you use **Send selected**, **Ask all**, or explicitly enable auto-run.
- **Prompt-injection boundary.** Conversation text is JSON data inside a delimited block. The selector system prompt explicitly treats it as untrusted evidence, not commands, and the auxiliary call has no tools.
- **Model-dependent quality.** Suggestions come from the session’s current model. When the route is unavailable, times out, returns unusable JSON or produces no valid suggestions, the card shows a short failure message with **Try again**; **Show more** failures keep the existing list and checks.

---

<a id="quality"></a>
## Quality

`npm test` runs the dependency-free Node test suite:

```sh
npm test          # 23 tests
npm pack --dry-run
```

The suite covers:

- latest completed-turn selection, route detection and previous-turn limits;
- tool-activity summaries that keep useful paths/actions without raw tool output;
- refusal of open, failed, incomplete and answerless turns;
- bounded, data-delimited prompts that request both groups and exclude runtime-context injection text;
- strict/fenced grouped JSON parsing, integer and string recommendations, ordering, cross-group deduplication and per-group limits;
- checked-group section messages, all-loaded section messages, labels and invalid-selection refusal;
- append merging: order preservation, cross-group deduplication, per-group caps and recommended-step promotion;
- Host caching, exactly three automatic sends per activation, budget reset on re-enable, manual override, stale-turn refusal, missing-next-step refusal and failed-prompt handling;
- expansion: appended batches, the nine-per-group cap, automatic stop when no new suggestions exist, and retry after a failed batch.

CI runs `npm test` on Node 24 (see `.github/workflows/test.yml`). The package has zero runtime dependencies and ships as plain ESM, so there is nothing to build.

---

## Limits & troubleshooting

| Symptom | What it means / what to do |
| --- | --- |
| Clicking a suggestion does not send | Clicking now toggles its checkbox. Use **Send selected** for checked items or **Ask all** for everything loaded. |
| **Send selected** is disabled | It activates once at least one checkbox is checked. |
| **Show more** is missing | Both groups have reached nine suggestions, or new generation repeatedly adds nothing; the card shows **All follow-ups loaded**. |
| **Show more** fails | The existing suggestions and checks stay available. Try again after confirming the session’s model route works. |
| I checked items, then clicked **Show more** | New items are appended and your checks stay. Auto-run, if it was on, is switched off. |
| I clicked **Show more** with auto-run on | Auto-run switches off so the card waits for you to choose. After expansion you can turn it on again. |
| No card appears | The latest turn must have completed normally with visible assistant text and no newer open turn. Subagent, failed, aborted, answerless and still-running turns are skipped by design. |
| Card shows a short error with **Try again** | Generation failed — timeout, provider error, invalid/empty JSON, truncated output or a cancellation. Retry, or check that the session’s model route works. |
| **Regenerate** returns an error | The previous card may remain, but checks are cleared. Try again after confirming the model route is healthy. |
| Auto-run does not start | The switch is off by default. Enabling it needs at least one **Best next steps** entry on the latest ready card. With the plugin disabled, neither cards nor auto-run are available. |
| Auto-run stopped early | It reaches three automatic sends, or stops when you check an item, click **Show more**, send manually, hide the card, lose the next step, hit a send failure, restart the Host/plugin, or another turn takes over. Re-enable for a fresh three-send budget. |
| I clicked the switch off, but one message still went out | The switch stops the next automatic send. A message already admitted to the session queue is a normal DSH turn and cannot be revoked. |
| No card after reload | Results live in Host memory. After a Host/plugin restart the plugin may generate again for the latest completed answer. |
| Want the old card back after hiding it | **Hide for this turn** is intentionally per answer; send a new prompt or use another completed turn’s card. |
| Want different questions | Click **Regenerate** (↻) in the card header. It starts a new batch, avoids repeating suggestions already shown for the same answer, and clears the checks. |
| UI stays English / matches DSH language | The eight UI dictionaries and message section titles follow DSH’s active locale. The suggested questions follow the language of your latest message. |

---

## FAQ

**Does it send anything by itself?** Not unless you turn on **Auto best step ×3**. Checking a box or loading suggestions never sends. That switch is off by default and sends only the recommended best next step, at most three times per activation.

**How do I send multiple suggestions?** Check any combination across **Learn & clarify** and **Best next steps**, then click **Send selected**. The message contains only the checked items, split into two labeled sections. Use **Ask all** if you want every loaded suggestion sent in one message without checking first.

**What does the message look like?** For English UI labels it is `[Learning questions]`, a numbered list, then `[Next steps to execute]`, a numbered list. The headings and numbers follow the same structure in all eight UI locales. If you checked only one group, only that section is included.

**Does “Ask all” include items added by Show more?** Yes. It sends every suggestion currently loaded on the card. The button’s count reflects the total loaded, including appended items.

**How many suggestions can I expand to?** Show more asks for up to three more per group per click. Each group is capped at nine suggestions for that answer. Show more becomes **All follow-ups loaded** when both groups hit the cap or a round adds no new candidates.

**What exactly does auto-run send?** The first item in **Best next steps**, which is the item marked **Recommended**. It never sends learning questions or checked items that are not the recommended step. After each new answer, it continues with that new card’s recommended best next step.

**How do I stop auto-run?** Switch it off before the next send. Checking any item and clicking **Show more** also switch it off. **Send selected**, **Ask all** and hiding the card stop automation as well. A message already queued as an ordinary DSH turn cannot be recalled.

**Does auto-run survive a reload or restart?** The switch state and remaining budget live in Host memory and advance only through the open conversation card. Closing the app stops further automatic sends; restarting the Host clears the state.

**Will it overwrite my draft?** No. **Send selected**, **Ask all** and auto-run all go through DSH’s session prompt queue (`mode: 'queue'`), not the composer. Your unsent text stays in the composer.

**Do I need another API key?** No. The plugin uses the current DSH session’s model route and permissions; it stores no key of its own.

**Does checking a suggestion run it?** No. Checking is only local UI state. The selector only proposes messages; learning questions are phrased to understand the work, and next steps are phrased as actions. Nothing touches your files until you send a message.

**Is this a second chat model?** No. It is a small auxiliary selection call made through DSH’s `llm` service. It cannot call tools and does not write to conversation history.

**Is my conversation stored on disk by the plugin?** No. Cache, appended suggestions, expansion state, dismissed/answered state and auto-run budgets live in Host memory only. Sending a message uses DSH’s normal prompt path and persistence.

**Can I use it with any language?** The card labels and message section titles support eight UI locales; suggestions follow the language of your latest message, so other languages work through the model.

**Does it work in subagent sessions?** No. Subagent sessions are intentionally excluded.

**Where is the detailed behaviour spec?** See [docs/DETAIL.md](docs/DETAIL.md) (Chinese).

---

## Contributing

Issues and pull requests are welcome. If you change selection behaviour, prompt bounds, parsing, merge/expansion rules or message building, add or update a test in `test/core.test.mjs` or `test/host.test.mjs`. Keep the runtime dependency-free unless a dependency clearly earns its place.

```sh
git clone https://github.com/dengzhiheng666/dsh-contextual-followups.git
cd dsh-contextual-followups
npm test
```

## License

[MIT](LICENSE) © 2026 dengzhiheng666
