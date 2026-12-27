/**
 * Host half of contextual follow-ups.
 *
 * The service reads only the latest settled turn, asks the session's own model
 * route to rank a small set of concrete next messages, caches the result per
 * closing-assistant seq, and admits a chosen question through the ordinary
 * Session prompt path.
 */

import { randomUUID } from 'node:crypto'
import {
  extractLatestContext,
  buildPrompt,
  parseSuggestions,
  buildSelectionText,
  mergeSuggestions,
  SUGGESTION_GROUPS,
} from './core.js'

const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods'
const NAMESPACE = 'followupSuggestions'
const CACHE_LIMIT = 32
const AUTO_RUN_LIMIT = 3
const AUTO_RUN_SESSION_LIMIT = 64
const MORE_BATCH_SIZE = 3
const MORE_GROUP_LIMIT = 9
const AVOID_LIMIT = 24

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

function isSelectionShape(value) {
  if (value === null) return true
  if (value === undefined || typeof value !== 'object' || Array.isArray(value)) return false
  return SUGGESTION_GROUPS.every(group =>
    value[group] === undefined
    || (Array.isArray(value[group]) && value[group].every(Number.isInteger)))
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
    this.autoRuns = new Map()
    this.disposalController = new AbortController()
    ctx.effect(() => () => {
      this.disposalController.abort(codedError('FOLLOWUP_CANCELLED', 'follow-up plugin disposed'))
      this.entries.clear()
      this.autoRuns.clear()
    }, 'contextual-followups: cancel pending generation')
  }

  key(sessionId, throughSeq) {
    return `${sessionId}\u0000${throughSeq}`
  }

  autoRunState(sessionId) {
    const state = this.autoRuns.get(sessionId)
    const remaining = Number.isInteger(state?.remaining)
      ? Math.max(0, Math.min(AUTO_RUN_LIMIT, state.remaining))
      : AUTO_RUN_LIMIT
    return { enabled: state?.enabled === true, remaining, limit: AUTO_RUN_LIMIT }
  }

  stopAutoRun(sessionId) {
    const state = this.autoRuns.get(sessionId)
    if (state !== undefined) state.enabled = false
  }

  pruneAutoRuns(keepSessionId) {
    if (this.autoRuns.size <= AUTO_RUN_SESSION_LIMIT) return
    for (const sessionId of [...this.autoRuns.keys()]) {
      if (this.autoRuns.size <= AUTO_RUN_SESSION_LIMIT) break
      if (sessionId !== keepSessionId) this.autoRuns.delete(sessionId)
    }
  }

  async sendPrompt(sessionId, text) {
    // The Session controller owns admission, persistence, and agent wakeup.
    // A fresh signal keeps this host-side call equivalent to the owner's UI.
    await this.ctx.sessionController.prompt({
      requestId: randomUUID(),
      sessionId,
      mode: 'queue',
      content: [{ type: 'text', text }],
    }, new AbortController().signal)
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
        if (entry.status === 'generating' || entry.expanding === true) continue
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

  routeFor(extracted) {
    if (extracted.provider !== undefined && extracted.model !== undefined) {
      return { provider: extracted.provider, model: extracted.model }
    }
    return this.defaultRoute()
  }

  questionAvoidList(items) {
    const seen = new Set()
    const output = []
    for (const item of items) {
      if (typeof item !== 'string') continue
      const normalized = item.trim().toLocaleLowerCase()
      if (normalized.length === 0 || seen.has(normalized)) continue
      seen.add(normalized)
      output.push(item)
    }
    return output
  }

  rememberSeen(entry, items) {
    entry.seenQuestions = this.questionAvoidList([
      ...(entry.seenQuestions ?? []),
      ...items,
    ]).slice(-AVOID_LIMIT)
  }

  moreState(entry) {
    const learnCount = entry?.suggestions?.learn?.length ?? 0
    const nextCount = entry?.suggestions?.nextSteps?.length ?? 0
    const used = Number.isInteger(entry?.moreRounds) ? entry.moreRounds : 0
    const unavailable = entry?.status !== 'ready' || entry?.dismissed === true || entry?.answered === true
    const canExpand = !unavailable && entry?.moreExhausted !== true
      && (learnCount < MORE_GROUP_LIMIT || nextCount < MORE_GROUP_LIMIT)
    return {
      used,
      batchSize: MORE_BATCH_SIZE,
      groupLimit: MORE_GROUP_LIMIT,
      canExpand,
      exhausted: entry?.moreExhausted === true,
    }
  }

  responseOf(sessionId, entry, throughSeq) {
    const autoRun = this.autoRunState(sessionId)
    if (entry.dismissed) return { status: 'dismissed', throughSeq, autoRun }
    if (entry.answered) return { status: 'answered', throughSeq, autoRun }
    if (entry.status === 'ready') {
      return {
        status: 'ok',
        throughSeq,
        learn: [...entry.suggestions.learn],
        nextSteps: [...entry.suggestions.nextSteps],
        recommended: entry.suggestions.recommended,
        generatedAt: entry.generatedAt,
        more: this.moreState(entry),
        autoRun,
      }
    }
    if (entry.status === 'error') return { status: 'error', reason: entry.failureReason ?? 'generation-failed', autoRun }
    return { status: 'loading', autoRun }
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
    if (!this.settings.enabled) return { status: 'unavailable', reason: 'disabled', autoRun: this.autoRunState(sessionId) }
    const session = this.ctx.sessions.get(sessionId)
    if (session === undefined) return { status: 'unavailable', reason: 'not-live', autoRun: this.autoRunState(sessionId) }
    if (session.header?.origin === 'subagent' || (session.header?.delegationDepth ?? 0) > 0) {
      return { status: 'unavailable', reason: 'unsupported-session', autoRun: this.autoRunState(sessionId) }
    }
    const extracted = extractLatestContext(session.snapshotEvents(), {
      previousTurns: this.settings.previousTurns,
      cwd: session.header?.cwd,
    })
    if (extracted.status !== 'ready') return { status: 'unavailable', reason: extracted.reason, autoRun: this.autoRunState(sessionId) }
    if (extracted.throughSeq !== throughSeq) return { status: 'unavailable', reason: 'stale', autoRun: this.autoRunState(sessionId) }

    const key = this.key(sessionId, throughSeq)
    let existing = this.entries.get(key)
    if (existing?.status === 'generating') {
      try {
        await existing.promise
      } catch {
        // Its entry carries the classified failure for every waiter.
      }
      return this.responseOf(sessionId, existing, throughSeq)
    }
    if (existing !== undefined && !forceFlag) return this.responseOf(sessionId, existing, throughSeq)

    const route = this.routeFor(extracted)
    if (route === undefined) return { status: 'unavailable', reason: 'no-model', autoRun: this.autoRunState(sessionId) }

    const previous = existing?.status === 'ready' ? existing : undefined
    const previousQuestions = previous === undefined
      ? []
      : [...previous.suggestions.learn, ...previous.suggestions.nextSteps]
    const avoid = this.questionAvoidList(previous === undefined
      ? []
      : [...(previous.seenQuestions ?? []), ...previousQuestions])
    const recentAvoid = avoid.slice(-AVOID_LIMIT)
    const entry = {
      status: 'generating',
      suggestions: { learn: [], nextSteps: [], recommended: '' },
      seenQuestions: recentAvoid,
      dismissed: false,
      answered: false,
      sending: false,
      expanding: false,
      moreRounds: 0,
      moreExhausted: false,
      createdAt: Date.now(),
    }
    this.entries.delete(key)
    this.entries.set(key, entry)
    this.prune()
    entry.promise = this.generate(extracted, route, recentAvoid).then(
      (suggestions) => {
        entry.suggestions = suggestions
        this.rememberSeen(entry, [...suggestions.learn, ...suggestions.nextSteps])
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
      return this.responseOf(sessionId, entry, throughSeq)
    } catch {
      return { status: 'error', reason: entry.failureReason ?? 'generation-failed', autoRun: this.autoRunState(sessionId) }
    }
  }

  async generate(extracted, route, avoid, maxSuggestions = this.settings.maxSuggestions) {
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
        maxSuggestions,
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
      const suggestions = parseSuggestions(text.text(), maxSuggestions)
      const suggestionCount = suggestions.learn.length + suggestions.nextSteps.length
      if (suggestionCount === 0) {
        if (finish?.kind === 'max-tokens') {
          throw codedError('FOLLOWUP_TRUNCATED', 'follow-up generation reached the output-token limit before returning valid JSON')
        }
        throw codedError('FOLLOWUP_BAD_OUTPUT', `follow-up generation returned no usable suggestions (finish: ${finish?.kind ?? 'unknown'})`)
      }
      return suggestions
    } catch (error) {
      if (timedOut) throw codedError('FOLLOWUP_TIMEOUT', 'follow-up generation timed out')
      if (this.disposalController.signal.aborted) throw codedError('FOLLOWUP_CANCELLED', 'follow-up generation was cancelled')
      throw error
    } finally {
      clearTimeout(timer)
    }
  }

  /**
   * Admit checked suggestions, or every loaded suggestion, as one ordinary
   * user message. A null selection means all. Manual sends stop auto-run.
   */
  async ask(sessionId, throughSeq, selection, labels) {
    if (!isSessionId(sessionId) || !isSeq(throughSeq) || !isSelectionShape(selection)) {
      return { status: 'error', reason: 'invalid-request' }
    }
    if (!this.settings.enabled) return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    const session = this.ctx.sessions.get(sessionId)
    if (session === undefined) return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    const extracted = extractLatestContext(session.snapshotEvents(), { previousTurns: 0, cwd: session.header?.cwd })
    if (extracted.status !== 'ready' || extracted.throughSeq !== throughSeq) {
      return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    }
    const entry = this.entries.get(this.key(sessionId, throughSeq))
    const count = entry?.suggestions === undefined
      ? 0
      : entry.suggestions.learn.length + entry.suggestions.nextSteps.length
    if (entry === undefined || entry.status !== 'ready' || count === 0) {
      return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    }
    if (entry.dismissed) return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    if (entry.answered) return { status: 'answered', autoRun: this.autoRunState(sessionId) }
    if (entry.sending || entry.expanding) return { status: 'pending', autoRun: this.autoRunState(sessionId) }
    let text
    try {
      text = buildSelectionText(entry.suggestions, selection, labels)
    } catch {
      return { status: 'error', reason: 'invalid-request', autoRun: this.autoRunState(sessionId) }
    }
    // A manual choice takes over from automation for this session.
    this.stopAutoRun(sessionId)
    entry.sending = true
    try {
      await this.sendPrompt(sessionId, text)
      entry.answered = true
      return { status: 'accepted', autoRun: this.autoRunState(sessionId) }
    } catch (error) {
      this.warn(`could not send suggestion: ${String(error?.message ?? error).slice(0, 300)}`)
      return { status: 'error', reason: 'send-failed', autoRun: this.autoRunState(sessionId) }
    } finally {
      entry.sending = false
    }
  }

  /**
   * Generate and append another batch (up to three per group) for the same
   * closing answer. Existing suggestions and selection indexes stay stable, and
   * each group stops at nine entries. Expanding is a manual interaction, so it
   * turns automatic execution off.
   */
  async expand(sessionId, throughSeq) {
    if (!isSessionId(sessionId) || !isSeq(throughSeq)) {
      return { status: 'error', reason: 'invalid-request' }
    }
    if (!this.settings.enabled) return { status: 'unavailable', reason: 'disabled', autoRun: this.autoRunState(sessionId) }
    const session = this.ctx.sessions.get(sessionId)
    if (session === undefined) return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    const extracted = extractLatestContext(session.snapshotEvents(), {
      previousTurns: this.settings.previousTurns,
      cwd: session.header?.cwd,
    })
    if (extracted.status !== 'ready' || extracted.throughSeq !== throughSeq) {
      return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    }
    const key = this.key(sessionId, throughSeq)
    const entry = this.entries.get(key)
    const count = entry?.suggestions === undefined
      ? 0
      : entry.suggestions.learn.length + entry.suggestions.nextSteps.length
    if (entry === undefined || entry.status !== 'ready' || count === 0) {
      return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    }
    if (entry.dismissed) return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    if (entry.answered) return { status: 'answered', autoRun: this.autoRunState(sessionId) }
    if (entry.sending || entry.expanding) {
      return { status: 'pending', autoRun: this.autoRunState(sessionId), more: this.moreState(entry) }
    }
    const more = this.moreState(entry)
    if (!more.canExpand) {
      return { status: 'exhausted', throughSeq, autoRun: this.autoRunState(sessionId), more }
    }

    this.stopAutoRun(sessionId)
    const route = this.routeFor(extracted)
    if (route === undefined) {
      return { status: 'error', reason: 'no-model', autoRun: this.autoRunState(sessionId), more }
    }
    const avoid = this.questionAvoidList([
      ...(entry.seenQuestions ?? []),
      ...entry.suggestions.learn,
      ...entry.suggestions.nextSteps,
    ]).slice(-AVOID_LIMIT)
    entry.expanding = true
    try {
      const batch = await this.generate(extracted, route, avoid, MORE_BATCH_SIZE)
      if (this.entries.get(key) !== entry) {
        return { status: 'stale', autoRun: this.autoRunState(sessionId) }
      }
      if (entry.dismissed) return { status: 'stale', autoRun: this.autoRunState(sessionId) }
      if (entry.answered) return { status: 'answered', autoRun: this.autoRunState(sessionId) }
      const merged = mergeSuggestions(entry.suggestions, batch, { groupLimit: MORE_GROUP_LIMIT })
      entry.suggestions = {
        learn: merged.learn,
        nextSteps: merged.nextSteps,
        recommended: merged.recommended,
      }
      entry.moreRounds = (Number.isInteger(entry.moreRounds) ? entry.moreRounds : 0) + 1
      if (merged.added.learn + merged.added.nextSteps === 0) entry.moreExhausted = true
      this.rememberSeen(entry, [...merged.learn, ...merged.nextSteps])
      return {
        status: 'ok',
        throughSeq,
        learn: [...merged.learn],
        nextSteps: [...merged.nextSteps],
        recommended: merged.recommended,
        added: merged.added,
        autoRun: this.autoRunState(sessionId),
        more: this.moreState(entry),
      }
    } catch (error) {
      this.warn(`could not expand suggestions: ${String(error?.message ?? error).slice(0, 300)}`)
      return {
        status: 'error',
        reason: failureReason(error),
        autoRun: this.autoRunState(sessionId),
        more: this.moreState(entry),
      }
    } finally {
      entry.expanding = false
    }
  }

  /**
   * Turn automatic best-next-step mode on or off. Enabling resets the budget
   * to three automatic sends; disabling stops further auto-run immediately.
   */
  setAutoRun(sessionId, enabled) {
    if (!isSessionId(sessionId) || typeof enabled !== 'boolean') {
      return { status: 'error', reason: 'invalid-request' }
    }
    if (!this.settings.enabled) {
      return { status: 'unavailable', reason: 'disabled', autoRun: this.autoRunState(sessionId) }
    }
    if (enabled) {
      this.autoRuns.set(sessionId, { enabled: true, remaining: AUTO_RUN_LIMIT })
    } else {
      const state = this.autoRuns.get(sessionId)
      if (state === undefined) this.autoRuns.set(sessionId, { enabled: false, remaining: AUTO_RUN_LIMIT })
      else state.enabled = false
    }
    this.pruneAutoRuns(sessionId)
    return { status: 'ok', autoRun: this.autoRunState(sessionId) }
  }

  /**
   * Send the recommended best next step (the first item of nextSteps) for the
   * current answer. The card calls this after the auto-run switch is enabled;
   * each successful call consumes one of the three automatic steps.
   */
  async autoAdvance(sessionId, throughSeq) {
    if (!isSessionId(sessionId) || !isSeq(throughSeq)) {
      return { status: 'error', reason: 'invalid-request' }
    }
    const live = this.autoRuns.get(sessionId)
    if (live === undefined || live.enabled !== true || live.remaining <= 0) {
      return { status: 'inactive', autoRun: this.autoRunState(sessionId) }
    }
    if (!this.settings.enabled) {
      this.stopAutoRun(sessionId)
      return { status: 'inactive', autoRun: this.autoRunState(sessionId) }
    }
    const session = this.ctx.sessions.get(sessionId)
    if (session === undefined) {
      this.stopAutoRun(sessionId)
      return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    }
    const extracted = extractLatestContext(session.snapshotEvents(), { previousTurns: 0, cwd: session.header?.cwd })
    if (extracted.status !== 'ready' || extracted.throughSeq !== throughSeq) {
      return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    }
    const entry = this.entries.get(this.key(sessionId, throughSeq))
    if (entry === undefined || entry.status !== 'ready' || entry.dismissed) {
      return { status: 'stale', autoRun: this.autoRunState(sessionId) }
    }
    if (entry.answered) return { status: 'answered', autoRun: this.autoRunState(sessionId) }
    if (entry.sending || entry.expanding) return { status: 'pending', autoRun: this.autoRunState(sessionId) }
    if (!Array.isArray(entry.suggestions.nextSteps) || entry.suggestions.nextSteps.length === 0) {
      this.stopAutoRun(sessionId)
      return { status: 'error', reason: 'no-next-step', autoRun: this.autoRunState(sessionId) }
    }
    const text = entry.suggestions.nextSteps[0]
    if (typeof text !== 'string' || text.length === 0) {
      this.stopAutoRun(sessionId)
      return { status: 'error', reason: 'invalid-request', autoRun: this.autoRunState(sessionId) }
    }
    entry.sending = true
    try {
      await this.sendPrompt(sessionId, text)
      entry.answered = true
      live.remaining = Math.max(0, live.remaining - 1)
      if (live.remaining === 0) live.enabled = false
      return { status: 'accepted', autoRun: this.autoRunState(sessionId) }
    } catch (error) {
      this.warn(`could not auto-run the recommended next step: ${String(error?.message ?? error).slice(0, 300)}`)
      this.stopAutoRun(sessionId)
      return { status: 'error', reason: 'send-failed', autoRun: this.autoRunState(sessionId) }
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
        suggestions: { learn: [], nextSteps: [], recommended: '' },
        dismissed: true,
        answered: false,
        sending: false,
        expanding: false,
        moreRounds: 0,
        moreExhausted: false,
        createdAt: Date.now(),
        generatedAt: Date.now(),
      }
      this.entries.set(key, entry)
      this.prune()
    } else {
      entry.dismissed = true
    }
    this.stopAutoRun(sessionId)
    return { status: 'dismissed', autoRun: this.autoRunState(sessionId) }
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

// Plain-JavaScript equivalent of decorating the six Remote methods. The
// Gateway's source mode reads these markers and the methods' identifier
// parameter lists, so no build step or generated Remote bundle is required.
Object.defineProperty(FollowupSuggestionsService.prototype, REMOTE_METHOD_DESCRIPTOR, {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze([
      Object.freeze({ method: 'recommend', invocation: Object.freeze({ kind: 'direct' }) }),
      Object.freeze({ method: 'ask', invocation: Object.freeze({ kind: 'direct' }) }),
      Object.freeze({ method: 'expand', invocation: Object.freeze({ kind: 'direct' }) }),
      Object.freeze({ method: 'dismiss', invocation: Object.freeze({ kind: 'direct' }) }),
      Object.freeze({ method: 'setAutoRun', invocation: Object.freeze({ kind: 'direct' }) }),
      Object.freeze({ method: 'autoAdvance', invocation: Object.freeze({ kind: 'direct' }) }),
    ]),
  }),
})
