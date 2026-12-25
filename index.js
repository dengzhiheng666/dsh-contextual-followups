/**
 * Host half of contextual follow-ups.
 *
 * The service reads only the latest settled turn, asks the session's own model
 * route to rank a small set of concrete next messages, caches the result per
 * closing-assistant seq, and admits a chosen question through the ordinary
 * Session prompt path.
 */

import { randomUUID } from 'node:crypto'
import { extractLatestContext, buildPrompt, parseQuestions, buildAskText } from './core.js'

const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods'
const NAMESPACE = 'followupSuggestions'
const CACHE_LIMIT = 32

/** Required Host services; all three ship with DSH's Web and Desktop profiles. */
export const inject = ['sessions', 'llm', 'sessionController']

function codedError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

function isSessionId(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 512
}

function isSeq(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function integerSetting(value, fallback, min, max) {
  return Number.isInteger(value) ? Math.max(min, Math.min(max, value)) : fallback
}

function failureReason(error) {
  switch (error?.code) {
    case 'FOLLOWUP_TIMEOUT': return 'timeout'
    case 'FOLLOWUP_CANCELLED': return 'cancelled'
    case 'FOLLOWUP_BAD_OUTPUT': return 'invalid-output'
    case 'FOLLOWUP_EMPTY_OUTPUT': return 'empty-output'
    case 'FOLLOWUP_TRUNCATED': return 'truncated'
    case 'FOLLOWUP_PROVIDER': return 'provider-error'
    default: return 'generation-failed'
  }
}

class TextAccumulator {
  constructor() {
    this.parts = new Map()
  }

  push(chunk) {
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') {
      this.parts.set(chunk.index, (this.parts.get(chunk.index) ?? '') + chunk.text)
    } else if (chunk?.type === 'block-end' && chunk.block?.type === 'text' && typeof chunk.block.text === 'string') {
      this.parts.set(chunk.index, chunk.block.text)
    }
  }

  text() {
    return [...this.parts.values()].join('\n').trim()
  }
}

/**
 * Host service backing the `followupSuggestions/*` source-mode Remote methods
 * and the browser card's cache. It is also the single owner of the lifetime of
 * auxiliary model calls.
 */
class FollowupSuggestionsService {
  constructor(ctx, config = {}) {
    this.ctx = ctx
    this.settings = {
      enabled: config.enabled !== false,
      maxSuggestions: integerSetting(config.maxSuggestions, 3, 1, 5),
      maxOutputTokens: integerSetting(config.maxOutputTokens, 1024, 128, 4096),
      timeoutMs: integerSetting(config.timeoutMs, 25000, 2000, 120000),
      previousTurns: integerSetting(config.previousTurns, 2, 0, 5),
      maxContextChars: integerSetting(config.maxContextChars, 12000, 2000, 30000),
    }
    this.entries = new Map()
    this.disposalController = new AbortController()
    ctx.effect(() => () => {
      this.disposalController.abort(codedError('FOLLOWUP_CANCELLED', 'follow-up plugin disposed'))
      this.entries.clear()
    }, 'contextual-followups: cancel pending generation')
  }

  key(sessionId, throughSeq) {
    return `${sessionId}\u0000${throughSeq}`
  }

  warn(message) {
    try {
      this.ctx.logger?.warn?.(`[contextual-followups] ${message}`)
    } catch {
      // Diagnostics must never affect the conversation.
    }
  }

  prune() {
    while (this.entries.size > CACHE_LIMIT) {
      let removed = false
      for (const [key, entry] of this.entries) {
        if (entry.status === 'generating') continue
        this.entries.delete(key)
        removed = true
        break
      }
      if (!removed) break
    }
  }

  defaultRoute() {
    const selection = this.ctx.get('agentDefaultModel')?.currentSelection?.()
    if (typeof selection?.provider === 'string' && selection.provider.length > 0
      && typeof selection?.model === 'string' && selection.model.length > 0) {
      return { provider: selection.provider, model: selection.model }
    }
    return undefined
  }

  responseOf(entry, throughSeq) {
    if (entry.dismissed) return { status: 'dismissed', throughSeq }
    if (entry.answered) return { status: 'answered', throughSeq }
    if (entry.status === 'ready') {
      return {
        status: 'ok',
        throughSeq,
        questions: [...entry.questions],
        generatedAt: entry.generatedAt,
      }
    }
    if (entry.status === 'error') return { status: 'error', reason: entry.failureReason ?? 'generation-failed' }
    return { status: 'loading' }
  }

  /**
   * Return the turn's cached recommendations, or generate them once.
   * @param {string} sessionId - target Session.
   * @param {number} throughSeq - closing assistant seq the card belongs to.
   * @param {boolean} forceFlag - request a fresh batch.
   */
  async recommend(sessionId, throughSeq, forceFlag) {
    if (!isSessionId(sessionId) || !isSeq(throughSeq) || typeof forceFlag !== 'boolean') {
      return { status: 'error', reason: 'invalid-request' }
    }
    if (!this.settings.enabled) return { status: 'unavailable', reason: 'disabled' }
    const session = this.ctx.sessions.get(sessionId)
    if (session === undefined) return { status: 'unavailable', reason: 'not-live' }
    if (session.header?.origin === 'subagent' || (session.header?.delegationDepth ?? 0) > 0) {
      return { status: 'unavailable', reason: 'unsupported-session' }
    }
    const extracted = extractLatestContext(session.snapshotEvents(), {
      previousTurns: this.settings.previousTurns,
      cwd: session.header?.cwd,
    })
    if (extracted.status !== 'ready') return { status: 'unavailable', reason: extracted.reason }
    if (extracted.throughSeq !== throughSeq) return { status: 'unavailable', reason: 'stale' }

    const key = this.key(sessionId, throughSeq)
    let existing = this.entries.get(key)
    if (existing?.status === 'generating') {
      try {
        await existing.promise
      } catch {
        // Its entry carries the classified failure for every waiter.
      }
      return this.responseOf(existing, throughSeq)
    }
    if (existing !== undefined && !forceFlag) return this.responseOf(existing, throughSeq)

    const route = extracted.provider !== undefined && extracted.model !== undefined
      ? { provider: extracted.provider, model: extracted.model }
      : this.defaultRoute()
    if (route === undefined) return { status: 'unavailable', reason: 'no-model' }

    const previous = existing?.status === 'ready' ? existing : undefined
    const avoid = []
    const seenKeys = new Set()
    for (const question of previous === undefined
      ? []
      : [...(previous.seenQuestions ?? []), ...previous.questions]) {
      const normalized = question.trim().toLocaleLowerCase()
      if (normalized.length === 0 || seenKeys.has(normalized)) continue
      seenKeys.add(normalized)
      avoid.push(question)
    }
    const recentAvoid = avoid.slice(-18)
    const entry = {
      status: 'generating',
      questions: [],
      seenQuestions: recentAvoid,
      dismissed: false,
      answered: false,
      sending: false,
      createdAt: Date.now(),
    }
    this.entries.delete(key)
    this.entries.set(key, entry)
    this.prune()
    entry.promise = this.generate(extracted, route, recentAvoid).then(
      (questions) => {
        entry.questions = questions
        entry.status = 'ready'
        entry.generatedAt = Date.now()
        return entry
      },
      (error) => {
        entry.status = 'error'
        entry.failureReason = failureReason(error)
        if (this.entries.get(key) === entry) {
          this.entries.delete(key)
          if (previous !== undefined && !previous.dismissed && !previous.answered) {
            this.entries.set(key, previous)
          }
        }
        this.warn(`generation failed (${entry.failureReason}): ${String(error?.message ?? error).slice(0, 300)}`)
        throw error
      },
    )
    try {
      await entry.promise
      return this.responseOf(entry, throughSeq)
    } catch {
      return { status: 'error', reason: entry.failureReason ?? 'generation-failed' }
    }
  }

  async generate(extracted, route, avoid) {
    const timeoutController = new AbortController()
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      timeoutController.abort(codedError('FOLLOWUP_TIMEOUT', 'follow-up generation timed out'))
    }, this.settings.timeoutMs)
    timer.unref?.()
    const signal = AbortSignal.any([this.disposalController.signal, timeoutController.signal])
    try {
      const prompt = buildPrompt(extracted.context, {
        maxSuggestions: this.settings.maxSuggestions,
        maxContextChars: this.settings.maxContextChars,
        avoid,
      })
      const call = await this.ctx.llm.prepareCall({
        provider: route.provider,
        model: route.model,
        maxTokens: this.settings.maxOutputTokens,
      }, signal, (controls, model) => {
        const effort = model?.reasoning?.efforts?.[0]?.id
        return effort === undefined ? controls : { ...controls, reasoningEffort: effort }
      })
      const text = new TextAccumulator()
      let finish
      for await (const chunk of call.stream({
        ...call.config,
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt.user }] }],
        system: prompt.system,
        maxTokens: call.config.maxTokens ?? this.settings.maxOutputTokens,
        signal,
        purpose: 'followup-suggestions',
      })) {
        if (signal.aborted) throw signal.reason ?? codedError('FOLLOWUP_CANCELLED', 'follow-up generation aborted')
        text.push(chunk)
        if (chunk.type === 'finish') finish = chunk.reason
      }
      if (signal.aborted) throw signal.reason ?? codedError('FOLLOWUP_CANCELLED', 'follow-up generation aborted')
      if (finish?.kind === 'error' || finish?.kind === 'aborted') {
        throw codedError('FOLLOWUP_PROVIDER', finish.failure?.message ?? `follow-up generation ended with ${finish.kind}`)
      }
      const questions = parseQuestions(text.text(), this.settings.maxSuggestions)
      if (questions.length === 0) {
        if (finish?.kind === 'max-tokens') {
          throw codedError('FOLLOWUP_TRUNCATED', 'follow-up generation reached the output-token limit before returning valid JSON')
        }
        throw codedError('FOLLOWUP_BAD_OUTPUT', `follow-up generation returned no usable questions (finish: ${finish?.kind ?? 'unknown'})`)
      }
      return questions
    } catch (error) {
      if (timedOut) throw codedError('FOLLOWUP_TIMEOUT', 'follow-up generation timed out')
      if (this.disposalController.signal.aborted) throw codedError('FOLLOWUP_CANCELLED', 'follow-up generation was cancelled')
      throw error
    } finally {
      clearTimeout(timer)
    }
  }

  /**
   * Admit one cached suggestion, or every suggestion in order, as an ordinary
   * user turn. `index` is ignored in all mode. A stale seq is always refused.
   */
  async ask(sessionId, throughSeq, index, mode) {
    if (!isSessionId(sessionId) || !isSeq(throughSeq) || !Number.isInteger(index)
      || (mode !== 'one' && mode !== 'all')) {
      return { status: 'error', reason: 'invalid-request' }
    }
    if (!this.settings.enabled) return { status: 'stale' }
    const session = this.ctx.sessions.get(sessionId)
    if (session === undefined) return { status: 'stale' }
    const extracted = extractLatestContext(session.snapshotEvents(), { previousTurns: 0, cwd: session.header?.cwd })
    if (extracted.status !== 'ready' || extracted.throughSeq !== throughSeq) return { status: 'stale' }
    const entry = this.entries.get(this.key(sessionId, throughSeq))
    if (entry === undefined || entry.status !== 'ready' || entry.questions.length === 0) return { status: 'stale' }
    if (entry.dismissed) return { status: 'stale' }
    if (entry.answered) return { status: 'answered' }
    if (entry.sending) return { status: 'pending' }
    let text
    try {
      text = buildAskText(entry.questions, index, mode)
    } catch {
      return { status: 'error', reason: 'invalid-request' }
    }
    entry.sending = true
    try {
      // The Session controller owns admission, persistence, and agent wakeup.
      // A fresh signal keeps this host-side call equivalent to the owner's UI.
      await this.ctx.sessionController.prompt({
        requestId: randomUUID(),
        sessionId,
        mode: 'queue',
        content: [{ type: 'text', text }],
      }, new AbortController().signal)
      entry.answered = true
      return { status: 'accepted' }
    } catch (error) {
      this.warn(`could not send suggestion: ${String(error?.message ?? error).slice(0, 300)}`)
      return { status: 'error', reason: 'send-failed' }
    } finally {
      entry.sending = false
    }
  }

  /** Hide this turn's card without generating or sending anything. */
  dismiss(sessionId, throughSeq) {
    if (!isSessionId(sessionId) || !isSeq(throughSeq)) return { status: 'error', reason: 'invalid-request' }
    const key = this.key(sessionId, throughSeq)
    let entry = this.entries.get(key)
    if (entry === undefined) {
      entry = {
        status: 'ready',
        questions: [],
        dismissed: true,
        answered: false,
        sending: false,
        createdAt: Date.now(),
        generatedAt: Date.now(),
      }
      this.entries.set(key, entry)
      this.prune()
    } else {
      entry.dismissed = true
    }
    return { status: 'dismissed' }
  }
}

/**
 * Cordis entry. The service is self-contained plain JavaScript so it installs
 * from any local directory without a build step or package-manager dependency.
 */
export function apply(ctx, config = {}) {
  const service = new FollowupSuggestionsService(ctx, config ?? {})
  service.typertRemote = Object.freeze({
    service,
    serviceKey: NAMESPACE,
    namespace: NAMESPACE,
  })
  ctx.reflect.provide(NAMESPACE, service)
}

// Plain-JavaScript equivalent of decorating the three Remote methods. The
// Gateway's source mode reads these markers and the methods' identifier
// parameter lists, so no build step or generated Remote bundle is required.
Object.defineProperty(FollowupSuggestionsService.prototype, REMOTE_METHOD_DESCRIPTOR, {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze([
      Object.freeze({ method: 'recommend', invocation: Object.freeze({ kind: 'direct' }) }),
      Object.freeze({ method: 'ask', invocation: Object.freeze({ kind: 'direct' }) }),
      Object.freeze({ method: 'dismiss', invocation: Object.freeze({ kind: 'direct' }) }),
    ]),
  }),
})
