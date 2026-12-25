# Contextual follow-ups

Adds a compact **Suggested follow-ups** card below the latest completed answer in DeepSeek Harness (DSH). It uses the session's own model to pick up to three concrete next questions from the latest turn, then lets you send one with a click or send all of them as one numbered message.

## Install

Install the npm package from DSH's plugin manager, or from the CLI:

```sh
dsh plugin add dsh-contextual-followups
```

- Requires DSH `^0.3.0-rc.4` (tested with DSH 0.3.0-rc.5 on Windows Desktop).
- No runtime dependencies, build step, or API key of its own.

## Usage

After an assistant answer completes, the card shows one of three states: loading, the suggested questions, or a short failure message with a retry entry.

- Clicking a question sends it as an ordinary user message through DSH's session prompt queue. It does not overwrite an unsent draft in the composer.
- **Ask all** sends the displayed questions as one numbered message.
- **Regenerate** asks for another batch, avoiding questions already shown for the same answer.
- **Hide this turn** hides the card for the current answer only.
- Suggestions belong to the answer that generated them. Starting a new turn makes the old card stale and stops it from sending.

The plugin reads the latest completed turn, recent context, tool names, referenced or modified files, and short tool-action labels. It sends that bounded context to the session's current model as an auxiliary request. The request is separate from the conversation history, uses a small output budget, and does not call tools.

## Configuration

Override the `contextual-followups` row in the profile's `cordis.patch.yml`:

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
| `enabled` | `true` | boolean | Generate suggestions automatically when an answer completes. |
| `maxSuggestions` | `3` | 1–5 | Maximum number of questions kept for one answer. |
| `maxOutputTokens` | `1024` | 128–4096 | Output budget for the auxiliary model call. |
| `timeoutMs` | `25000` | 2000–120000 | Timeout for one generation. |
| `previousTurns` | `2` | 0–5 | Earlier turns included as brief context. |
| `maxContextChars` | `12000` | 2000–30000 | Context budget sent to the auxiliary call. |

## Permissions, data, and cost

- Uses DSH's built-in session, model, and session-prompt services. It declares no filesystem or network permissions of its own and does not read files directly.
- Like any other model turn, generating suggestions consumes model usage on the current route. The card is cache-first: reopening a session or switching back does not regenerate it.
- Results, answered/dismissed state, and the cache live in the Host's memory only. A Host restart or plugin reload clears them, and a later visit may generate suggestions again. The plugin does not write to the conversation log or disk.
- Subagent sessions, running turns, and turns without a finalized text answer are not eligible.

See [docs/DETAIL.md](docs/DETAIL.md) for the detailed behavior and boundary notes in Chinese.

## Development

```sh
npm test
npm pack --dry-run
```

The runtime is plain ESM JavaScript with no dependencies. The Host half lives in `index.js` and `core.js`; the browser half is `client.js`.

## 中文简介

在最新一轮已完成的回答下方显示「推荐追问」。插件根据该轮用户消息、最终回答、工具活动摘要与最近两轮上下文，让会话当前模型精选最多 3 条具体追问：点击即可作为普通用户消息发送，也可「全都问」；支持换一批与本轮隐藏。

安装：在 DSH 插件页安装 npm 包 `dsh-contextual-followups`，或运行 `dsh plugin add dsh-contextual-followups`。

插件不直接读写文件，只读取当前会话的快照并通过 DSH 的模型服务发起一次辅助请求；缓存与隐藏状态只保存在 Host 内存中，Host 重启或插件重载后会丢失。生成会消耗少量模型用量。

## License

MIT
