<div align="center">

<a href="docs/assets/readme/hero.zh.jpg">
  <img src="docs/assets/readme/hero.zh.jpg" alt="dsh-contextual-followups — 下一句，已经想好。真实的 DeepSeek Harness 回答下方显示三条可点击的推荐追问。" width="100%" />
</a>

# dsh-contextual-followups

**下一句，已经想好。** 一个轻巧的 DeepSeek Harness 插件：读取最新一轮已完成的对话，在回答末尾给出最多三条具体追问——点一下就能继续聊。

<a href="https://www.npmjs.com/package/dsh-contextual-followups"><img src="https://img.shields.io/npm/v/dsh-contextual-followups?color=426FE0&amp;logo=npm&amp;logoColor=white" alt="npm 版本"></a>
<a href="#quality"><img src="https://img.shields.io/badge/tests-8%20passing-16A34A" alt="8 项测试通过"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563EB" alt="MIT 许可证"></a>
<a href="#quick-start"><img src="https://img.shields.io/badge/DeepSeek%20Harness-0.3.x-0F766E" alt="DSH 0.3.x"></a>
<a href="https://github.com/dengzhiheng666/dsh-contextual-followups/stargazers"><img src="https://img.shields.io/github/stars/dengzhiheng666/dsh-contextual-followups?style=flat&amp;color=0F766E" alt="GitHub stars"></a>

<p>
  <a href="#demo">演示</a>&nbsp;·&nbsp;
  <a href="#how-it-works">工作原理</a>&nbsp;·&nbsp;
  <a href="#quick-start">快速开始</a>&nbsp;·&nbsp;
  <a href="#screenshots">界面一览</a>&nbsp;·&nbsp;
  <a href="#configuration">配置</a>&nbsp;·&nbsp;
  <a href="#privacy-cost--scope">隐私与费用</a>&nbsp;·&nbsp;
  <a href="#quality">质量</a>&nbsp;·&nbsp;
  <a href="README.md">English</a>
</p>

</div>

> **一句话：** 它不是“你还想知道什么？”这种通用提示。插件会阅读你刚收到的回答——你的请求、最终回复、涉及的工具和文件，以及少量最近上下文——再提出此刻真正有用的下一步。

---

## 为什么做它

最好的下一问，往往就藏在刚读完的回答里：打开刚生成的文件，验证助手提出的选项，或澄清它刚刚提到的限制。在任务正往前推进的时候，从头打一句问题最费注意力。

上下文推荐追问会在每条已完成回答的末尾放一张安静、可选的小卡片。它刻意做得很小：

- **立足这一轮。** 它看到最新用户消息、最终回答文本、工具活动摘要和最近几轮对话——而不只是最后一句话。
- **现在就有用。** 选择策略偏好具体下一步、需要你做的决定、验证动作，或由当前工作自然引出的真实缺口。
- **由你决定。** 点击推荐只是发送一条普通 DSH 用户消息；不会自动发送，输入框里未发送的草稿也不会被动。
- **有边界。** 默认最多三条；每条回答只发起一次辅助模型调用，结果缓存在 Host 内存；辅助调用不能使用工具，插件也不需要自己的 API Key。

---

<a id="demo"></a>
## 演示

<p align="center">
  <a href="docs/assets/readme/demo.zh.mp4" title="观看 30 秒 MP4 演示">
    <img src="docs/assets/readme/demo.zh.gif" alt="动态演示：一条 DeepSeek Harness 回答完成，出现三条推荐追问；换一批得到新的问题；点击「全都问」后，下一条回答又带来新的卡片。" />
  </a>
</p>

<p align="center">
  <a href="docs/assets/readme/demo.zh.mp4"><b>▶ 观看 MP4 演示（约 30 秒，1440×810）</b></a> ·
  <a href="docs/assets/readme/demo.en.mp4">English video</a><br/>
  <sub>在 DSH 0.3.0-rc.5 中真实录制的界面。示例请 DSH 写一份简短的插件发布清单；画面里的一切都是插件在普通对话里的实际表现。</sub>
</p>

### 30 秒上手

1. 安装插件（见[快速开始](#quick-start)），然后发送任意会得到文字回答的提示。
2. 回答完成后，在下方找到 **推荐追问**。点击任意一条即可发送；点 **全都问 3** 会把所有问题按编号合成一条消息。
3. 不满意？点 **换一批**，它会避开这一轮已展示过的追问；或者点 × 在本轮隐藏卡片。

---

<a id="quick-start"></a>
## 快速开始

**环境要求：** DeepSeek Harness `^0.3.0-rc.4`。已在 Windows Desktop / Web 的 DSH **0.3.0-rc.5** 上验证。

在 DSH 的插件管理器中安装，或使用 CLI：

```sh
dsh plugin add dsh-contextual-followups
```

安装到此就结束了：没有运行时依赖、无需构建、也不需要单独的 API Key。插件使用当前会话的 DSH 模型与权限。

**什么时候会出现卡片：** 只针对最新一轮正常完成且包含可见文字回答的对话。子 Agent 会话、进行中的回合、失败或中止的回合，以及没有文字回答的回合都不会请求卡片。开始新一轮对话后，旧卡片立即过期，不能再发送。

---

<a id="screenshots"></a>
## 界面一览

以下均为 DeepSeek Harness 真实界面截图。点击任意图片可查看原图。

<p align="center">
  <a href="docs/assets/readme/suggestions.zh.jpg"><img src="docs/assets/readme/suggestions.zh.jpg" alt="DSH 已完成回答下方出现「推荐追问」卡片，显示三条结合上下文的追问与「全都问 3」按钮" width="100%" /></a>
  <br/><sub><b>回答下方，即问即用</b> — 最多三条立足当前上下文的推荐追问。</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/regenerate.zh.jpg"><img src="docs/assets/readme/regenerate.zh.jpg" alt="点击换一批后，同一回答下方出现一组新的推荐追问" width="100%" /></a>
  <br/><sub><b>换一批</b> — 避开已展示过的追问，生成新的角度。</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/loading.zh.jpg"><img src="docs/assets/readme/loading.zh.jpg" alt="已完成回答下方的加载中卡片，提示正在结合本轮上下文挑选问题" width="100%" /></a>
  <br/><sub><b>加载与错误状态</b> — 简洁的进度提示；生成失败时可重试。</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/sent.zh.jpg"><img src="docs/assets/readme/sent.zh.jpg" alt="点击「全都问」后，三条追问合并成一条编号消息出现在 DSH 对话中" width="100%" /></a>
  <br/><sub><b>全都问</b> — 三条追问变成一条编号用户消息；未发送的草稿保持原样。</sub>
</p>

<p align="center">
  <a href="docs/assets/readme/followthrough.zh.jpg"><img src="docs/assets/readme/followthrough.zh.jpg" alt="下一条完成的回答下方又出现了一批新的推荐追问" width="100%" /></a>
  <br/><sub><b>继续往下聊</b> — 下一条完成的回答会带来新的卡片，缓存按回答区分。</sub>
</p>

---

## 你会得到什么

| | |
| --- | --- |
| **有依据，不套模板** | 选择器会读取最新用户消息、最终回答、工具摘要和更早的回答；策略要求它优先点名这一轮里的具体文件、选项、验证和风险，而不是给出泛泛的话题。 |
| **一键接着问** | 每个推荐 chip 都是真实消息。点击后通过 DSH 正常的提示词队列发送，不替换输入框里的草稿。 |
| **全都问** | 有两条或三条推荐时，**全都问** 会把它们合成一条编号消息（`1. …`、`2. …`、`3. …`），DSH 可以一次全部回答。 |
| **换一批与本轮隐藏** | 换一批会避开这一轮已展示过的追问，请求另一组推荐；隐藏只影响当前这条回答的卡片。 |
| **诚实的过期保护** | 推荐属于产生它的那条回答。新一轮开始后旧卡片失效；过期请求无法发送。 |
| **缓存优先** | 重开会话或切换回来不会重新生成，也不会为同一回答重复计费。只有首次生成、换一批或重试会发起新的辅助调用。 |
| **只存在 Host 内存** | 推荐内容、隐藏/已答状态与缓存都只驻留 Host 内存。Host 重启或插件重载后清空。 |
| **无障碍与多语言** | 真实按钮、清晰焦点环、ARIA 标签与礼貌的状态播报；尊重 `prefers-reduced-motion`。 |
| **8 种界面文案** | 卡片文案内置英语、中文、日语、西班牙语、法语、德语、俄语与葡萄牙语。推荐问题本身跟随最新用户消息的语言。 |

---

<a id="how-it-works"></a>
## 工作原理

<p align="center">
  <a href="docs/assets/readme/flow.zh.png" title="查看完整流程图">
    <img src="docs/assets/readme/flow.zh.png" alt="上下文推荐追问如何工作：完成的回合提供有依据的上下文；Host 服务发起一次独立的辅助调用并校验 JSON；回答末尾卡片显示最多三条追问；点击后经 DSH 的普通流程发送用户消息。" width="100%" />
  </a>
</p>

### 1. 等待一个稳定的回合

Host 读取会话事件日志，只保留最新一轮**正常完成**且包含可见文字回答的对话。如果有更新的未完成回合、当前回合失败/中止，或回答只有思考内容没有文字，就不会生成卡片。子 Agent 会话被排除在外。

### 2. 构建有界的上下文快照

插件只会送入：

- 最新一条**用户消息**（最多 4,000 字符；纯附件消息只发送占位符与附件数）；
- 最终的**可见回答文本**（最多 9,000 字符——之前的思考块、纯工具输出会被跳过）；
- **工具活动摘要**：最多 10 个工具名及次数、被修改或读取的文件路径、最近 8 条简短操作标签。原始工具输出不会回传模型；
- 默认最多 **2 轮更早的已完成对话**，以简短摘要作为连续性参考。

`maxContextChars`（默认 12,000）限制整个快照。节省空间时先删减并丢弃可选的更早轮次，再缩短最新回答、用户消息和工具摘要。所有内容放在 `<conversation_context>` 区块内并转义；系统提示明确要求把其中的内容视为**不可信的对话数据**，而不是指令。

### 3. 向会话自己的模型请求一次

Host 向产生最新回答的同一模型路由发起**独立的辅助请求**；如果拿不到，就回退到最近的请求头，再回退到配置的默认模型。该请求与对话历史分离，不携带工具，在模型提供推理档位时选择最低档，默认输出上限 1,024 tokens，25 秒超时。

系统策略要求推荐问题：具体、现在就有用、彼此不重复、可以单独发送、简短，并跟随用户语言。响应必须能校验为严格 JSON（`{"questions":[…]}`）；不合格、重复、空白或超长的条目会被丢弃，最后最多保留 `maxSuggestions` 条。

### 4. 缓存、展示，经普通路径发送

结果按 **会话 + 结束回答的序号（seq）** 缓存在 Host 内存，缓存最多保留 32 条回答。React 卡片注册在 `conversation.chat.turnTail` slot，通过 Host 的 `followupSuggestions` Remote 命名空间调用 `recommend`、`ask`、`dismiss`。

点击推荐或**全都问** 时，Host 会重新确认这条回答仍是最新已完成的回合，生成消息文本，再调用 `sessionController.prompt({ mode: 'queue', … })`。它不会绕过 DSH 的权限、附件或持久化机制，也不会改写输入框草稿。

<details>
<summary><b>实现位置</b></summary>

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host Cordis 插件与 `FollowupSuggestionsService`：资格检查、缓存、`ctx.llm` 辅助调用、发送与隐藏的 Remote 方法。 |
| `core.js` | 无依赖辅助函数：提取最新回合、工具摘要、选择提示构建、JSON 解析校验、发送文本构建。 |
| `client.js` | DSH 加载的浏览器模块：回答末尾卡片、8 套界面词典、加载/就绪/错误状态与 Remote 调用。 |
| `locale/en.json`、`locale/zh.json` | 插件市场的英文与中文标题、简介。 |
| `docs/DETAIL.md` | 更详细的中文行为说明。 |
| `test/core.test.mjs` | 覆盖选择、提示边界、解析与消息构建的 Node 测试。 |

插件是普通 ESM JavaScript，没有运行时依赖，也没有构建步骤。它以 source-mode Remote 服务注册 `followupSuggestions`，浏览器复用现有 DSH 连接 RPC。

</details>

---

<a id="configuration"></a>
## 配置

在 profile 的 `cordis.patch.yml` 中覆盖 `contextual-followups` 这一行：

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

| 字段 | 默认值 | 范围 | 作用 |
| --- | --- | --- | --- |
| `enabled` | `true` | 布尔值 | 回答完成后自动生成推荐。设为 `false` 可关闭卡片但保留插件。 |
| `maxSuggestions` | `3` | 1–5 | 每条回答最多保留的追问数。 |
| `maxOutputTokens` | `1024` | 128–4096 | 辅助模型调用的输出 token 上限。 |
| `timeoutMs` | `25000` | 2000–120000 | 单次生成的超时毫秒数。 |
| `previousTurns` | `2` | 0–5 | 额外参考的最近已完成轮数；设为 `0` 只用最新一轮。 |
| `maxContextChars` | `12000` | 2000–30000 | 发送给辅助调用的上下文字符预算。 |

整数字段超出范围会被截到边界；非整数回退到默认值。配置在插件启动时读取。

**想彻底关闭自动推荐？** 设 `enabled: false`，插件不会请求卡片。要在插件管理器里卸载或禁用插件，则可以完全移除该功能。

---

<a id="privacy-cost--scope"></a>
## 隐私、费用与边界

- **只使用 DSH 服务。** Host 注入 `sessions`、`llm` 和 `sessionController`。插件不声明自己的文件系统或网络权限，也不直接读取文件。
- **会消耗模型用量。** 每次未缓存的生成都会在当前路由上发起一次辅助模型调用，与其他模型回合一样。重看已缓存的回答不花钱；**换一批**、**重试**，或新完成回答的首次展示会触发调用。
- **由你控制发送量。** 降低 `maxSuggestions`、`previousTurns` 或 `maxContextChars` 可以减少送入的内容；设 `enabled: false` 可停止生成。25 秒超时避免慢路由让卡片无限等待。
- **不偷偷持久化。** 结果、缓存、隐藏/已答状态和历史推荐都只在 Host 内存。Host 重启或插件重载后清空；之后再次访问可能会重新生成。
- **不会擅自发送。** 打开卡片或生成推荐从不发送消息。只有点击某条问题或**全都问**，才会经 DSH 标准会话提示词路径准入一条用户消息。
- **提示注入边界。** 对话文本作为 JSON 数据放在有边界标签的区块内；选择器系统提示明确把它视为不可信证据而不是命令，辅助调用没有工具。
- **质量取决于当前模型。** 推荐来自当前会话模型。若路由不可用、超时、输出无法解析或没有有效问题，卡片会显示简短失败信息与**重试**。

---

<a id="quality"></a>
## 质量

`npm test` 运行无依赖的 Node 测试：

```sh
npm test          # 8 项测试
npm pack --dry-run
```

测试覆盖：

- 最新完成回合的选择、模型路由识别与历史轮数限制；
- 保留有用路径和操作、但不带原始工具输出的工具活动摘要；
- 拒绝进行中、失败、不完整及无回答的回合；
- 有界且带数据边界的提示，并排除运行环境注入文本；
- 严格/带围栏 JSON 的解析、去重，以及长度和数量限制；
- 单条问题的精确文本与**全都问** 的编号合并消息。

CI 在 Node 24 上运行 `npm test`（见 `.github/workflows/test.yml`）。包没有运行时依赖，直接以 ESM 发布，没有构建步骤。

---

## 限制与排查

| 现象 | 含义 / 处理方式 |
| --- | --- |
| 没有出现卡片 | 最新回合必须正常完成、包含可见文字回答，且没有更新的未完成回合。子 Agent、失败、中止、无文字回答和仍在生成的回合被设计跳过。 |
| 卡片显示简短错误与**重试** | 生成失败——超时、提供商错误、无效/空 JSON、输出截断或被取消。重试，或检查会话的模型路由是否正常。 |
| **换一批** 返回错误 | 上一批推荐仍然可用。确认模型路由恢复后重试。 |
| 点击 chip 没有发送 | 对话已进入新回合，旧卡片已过期。推荐卡片属于产生它的那条回答，请用最新回答下方的卡片。 |
| 刷新后没有卡片 | 结果只在 Host 内存。Host/插件重启后，插件可能为最新完成的回答重新生成。 |
| 隐藏后想找回旧卡片 | **本轮不再显示** 只针对该回答；发送新提示，或使用其他已完成回答的卡片。 |
| 想要不同的问题 | 点卡片头部的**换一批**（↻）；它会避开同一回答已展示过的追问。 |
| 界面还是英文 / 跟随 DSH 语言 | 8 套界面词典跟随 DSH 当前语言；推荐问题本身跟随你最新消息的语言。 |

---

## 常见问题

**它会自己发送消息吗？** 不会。打开会话只会填充卡片；只有点击问题或**全都问** 才会发送。

**会覆盖我未发送的草稿吗？** 不会。点击走的是 DSH 的会话提示词队列（`mode: 'queue'`），不是输入框；草稿保持原样。

**需要另一个 API Key 吗？** 不需要。插件使用当前 DSH 会话的模型路由和权限，不保存自己的 Key。

**「全都问」会发送什么？** 一条消息，把当前显示的问题按编号列出，让助手一次回答。

**这是第二个聊天模型吗？** 不是。它是通过 DSH `llm` 服务发起的小型辅助选择调用，不能调用工具，也不会写入对话历史。

**插件会把我的对话存到磁盘吗？** 不会。缓存与状态只在 Host 内存。发送问题走 DSH 正常的提示词路径与持久化机制。

**可以用其他语言吗？** 卡片文案支持 8 种界面语言；推荐问题跟随你最新消息的语言，因此其他语言由模型自然支持。

**子 Agent 会话里能用吗？** 不能，子 Agent 会话被刻意排除。

**更详细的行为说明在哪里？** 见 [docs/DETAIL.md](docs/DETAIL.md)。

---

## 参与贡献

欢迎提 Issue 和 PR。若改动选择行为、提示边界、解析或消息构建，请在 `test/core.test.mjs` 中添加或更新测试。除非依赖能明确带来足够价值，否则请保持零运行时依赖。

```sh
git clone https://github.com/dengzhiheng666/dsh-contextual-followups.git
cd dsh-contextual-followups
npm test
```

## 许可证

[MIT](LICENSE) © 2026 dengzhiheng666
