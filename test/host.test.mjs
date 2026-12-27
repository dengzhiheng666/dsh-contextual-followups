import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../index.js'

const route = { provider: 'test-provider', model: 'test-model' }
const labels = { learn: 'Learning questions', nextSteps: 'Next steps to execute' }

function sectionText(learn, nextSteps) {
  const sections = []
  if (learn.length > 0) {
    sections.push([
      '[Learning questions]',
      ...learn.map((item, index) => `${index + 1}. ${item}`),
    ].join('\n'))
  }
  if (nextSteps.length > 0) {
    sections.push([
      '[Next steps to execute]',
      ...nextSteps.map((item, index) => `${index + 1}. ${item}`),
    ].join('\n'))
  }
  return sections.join('\n\n')
}

function appendTurn(events, turn, seqBase, userText, answerText) {
  events.push({ type: 'turn/start', seq: seqBase, data: { turn } })
  events.push({
    type: 'user/message',
    seq: seqBase + 1,
    time: seqBase + 1,
    data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: userText }] },
  })
  const closingSeq = seqBase + 2
  events.push({
    type: 'assistant/message',
    seq: closingSeq,
    time: closingSeq,
    data: {
      turn,
      step: 1,
      message: {
        role: 'assistant',
        content: [{ type: 'text', text: answerText }],
        source: { kind: 'model', ...route },
      },
      stream: [],
    },
  })
  events.push({ type: 'turn/end', seq: seqBase + 3, data: { turn, reason: { kind: 'completed' } } })
  return closingSeq
}

function groupedOutput(call) {
  return {
    learn: [`假设${call}是什么？`, `证据${call}覆盖哪里？`, `边界${call}如何确认？`],
    nextSteps: [`步骤${call}确认`, `步骤${call}优化`, `步骤${call}验证`],
    recommended: call % 3,
  }
}

function createHarness(options = {}) {
  const prompts = []
  const cleanups = []
  const sessions = new Map()
  const reflect = {}
  let callCount = 0
  const ctx = {
    effect(callback) {
      const cleanup = callback()
      if (typeof cleanup === 'function') cleanups.push(cleanup)
    },
    sessions,
    sessionController: {
      async prompt(request) {
        if (options.failPrompts === true) throw new Error('queue unavailable')
        prompts.push(request)
      },
    },
    llm: {
      async prepareCall(config) {
        return {
          config: { provider: config.provider, model: config.model, maxTokens: config.maxTokens },
          async* stream() {
            callCount += 1
            const produced = typeof options.output === 'function'
              ? options.output(callCount)
              : (options.output ?? groupedOutput(callCount))
            yield {
              type: 'block-end',
              index: 0,
              block: { type: 'text', text: typeof produced === 'string' ? produced : JSON.stringify(produced) },
            }
            yield { type: 'finish', reason: { kind: 'stop' } }
          },
        }
      },
    },
    logger: { warn() {} },
    get() { return undefined },
    reflect: {
      provide(name, service) {
        reflect.service = service
        reflect.namespace = name
      },
    },
  }
  apply(ctx, {})
  const session = (id, events) => sessions.set(id, {
    header: { cwd: 'C:/repo' },
    snapshotEvents: () => events,
  })
  return {
    service: reflect.service,
    namespace: reflect.namespace,
    prompts,
    calls: () => callCount,
    session,
    async close() {
      for (const cleanup of cleanups) cleanup()
      cleanups.length = 0
      await Promise.resolve()
    },
  }
}

test('recommend returns both groups with the recommended best next step first', async (t) => {
  const harness = createHarness()
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '帮我检查这个方案。', '方案已检查，可以先补验证。')
  harness.session('s1', events)

  const result = await harness.service.recommend('s1', seq, false)
  assert.equal(harness.namespace, 'followupSuggestions')
  assert.equal(result.status, 'ok')
  assert.deepEqual(result.learn, ['假设1是什么？', '证据1覆盖哪里？', '边界1如何确认？'])
  assert.deepEqual(result.nextSteps, ['步骤1优化', '步骤1确认', '步骤1验证'])
  assert.equal(result.recommended, '步骤1优化')
  assert.deepEqual(result.autoRun, { enabled: false, remaining: 3, limit: 3 })
  assert.deepEqual(result.more, {
    used: 0, batchSize: 3, groupLimit: 9, canExpand: true, exhausted: false,
  })
  assert.equal('questions' in result, false)
  assert.equal(harness.prompts.length, 0)

  const cached = await harness.service.recommend('s1', seq, false)
  assert.equal(cached.status, 'ok')
  assert.deepEqual(cached.nextSteps, result.nextSteps)
  assert.equal(harness.calls(), 1)
})

test('autoAdvance sends the recommended step three times per activation and then stops', async (t) => {
  const harness = createHarness()
  t.after(() => harness.close())
  const events = []
  let seq = appendTurn(events, 1, 1, '第一问', '第一答')
  harness.session('s1', events)
  assert.equal((await harness.service.recommend('s1', seq, false)).status, 'ok')

  assert.deepEqual(harness.service.setAutoRun('s1', true), {
    status: 'ok', autoRun: { enabled: true, remaining: 3, limit: 3 },
  })
  const expected = ['步骤1优化', '步骤2验证', '步骤3确认']
  for (let round = 1; round <= 3; round++) {
    if (round > 1) {
      seq = appendTurn(events, round, (round - 1) * 10 + 1, `第${round}次自动推进`, `回答${round}`)
      assert.equal((await harness.service.recommend('s1', seq, false)).status, 'ok')
    }
    const result = await harness.service.autoAdvance('s1', seq)
    assert.equal(result.status, 'accepted')
    assert.equal(result.autoRun.remaining, 3 - round)
    assert.equal(result.autoRun.enabled, round < 3)
    assert.equal(harness.prompts.at(-1).content[0].text, expected[round - 1])
  }
  assert.equal(harness.prompts.length, 3)
  for (const prompt of harness.prompts) {
    assert.equal(prompt.sessionId, 's1')
    assert.equal(prompt.mode, 'queue')
    assert.equal(typeof prompt.requestId, 'string')
    assert.equal(prompt.content[0].type, 'text')
  }

  seq = appendTurn(events, 4, 31, '第四次请求', '第四个回答')
  assert.equal((await harness.service.recommend('s1', seq, false)).status, 'ok')
  const exhausted = await harness.service.autoAdvance('s1', seq)
  assert.equal(exhausted.status, 'inactive')
  assert.deepEqual(exhausted.autoRun, { enabled: false, remaining: 0, limit: 3 })
  assert.equal(harness.prompts.length, 3)

  assert.deepEqual(harness.service.setAutoRun('s1', true), {
    status: 'ok', autoRun: { enabled: true, remaining: 3, limit: 3 },
  })
  const restarted = await harness.service.autoAdvance('s1', seq)
  assert.equal(restarted.status, 'accepted')
  assert.deepEqual(restarted.autoRun, { enabled: true, remaining: 2, limit: 3 })
  assert.equal(harness.prompts.at(-1).content[0].text, '步骤4优化')
  assert.equal(harness.prompts.length, 4)
})

test('auto-run starts off, can be stopped, and refuses stale turn references', async (t) => {
  const harness = createHarness()
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先检查方案', '检查完成')
  harness.session('s1', events)
  assert.equal((await harness.service.recommend('s1', seq, false)).status, 'ok')

  const inactive = await harness.service.autoAdvance('s1', seq)
  assert.equal(inactive.status, 'inactive')
  assert.equal(inactive.autoRun.enabled, false)
  assert.equal(harness.prompts.length, 0)

  harness.service.setAutoRun('s1', true)
  const stale = await harness.service.autoAdvance('s1', seq + 1)
  assert.equal(stale.status, 'stale')
  assert.equal(stale.autoRun.enabled, true)
  assert.equal(harness.prompts.length, 0)

  assert.deepEqual(harness.service.setAutoRun('s1', false), {
    status: 'ok', autoRun: { enabled: false, remaining: 3, limit: 3 },
  })
  const stopped = await harness.service.autoAdvance('s1', seq)
  assert.equal(stopped.status, 'inactive')
  assert.equal(harness.prompts.length, 0)
})

test('manual choices stop automatic execution without consuming the automatic budget', async (t) => {
  const harness = createHarness()
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先检查方案', '检查完成')
  harness.session('s1', events)
  const suggestions = await harness.service.recommend('s1', seq, false)
  assert.equal(suggestions.status, 'ok')
  harness.service.setAutoRun('s1', true)

  const chosen = await harness.service.ask('s1', seq, { learn: [1], nextSteps: [] }, labels)
  assert.equal(chosen.status, 'accepted')
  assert.deepEqual(chosen.autoRun, { enabled: false, remaining: 3, limit: 3 })
  assert.equal(harness.prompts.at(-1).content[0].text, sectionText([suggestions.learn[1]], []))

  const afterManual = await harness.service.autoAdvance('s1', seq)
  assert.equal(afterManual.status, 'inactive')
  assert.equal(harness.prompts.length, 1)
})

test('ask sends only checked groups with clear sections, and null sends all loaded suggestions', async (t) => {
  const harness = createHarness()
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先检查方案', '检查完成')
  harness.session('s1', events)
  const suggestions = await harness.service.recommend('s1', seq, false)
  assert.equal(suggestions.status, 'ok')

  const invalidShape = await harness.service.ask('s1', seq, { learn: 'bad' }, labels)
  assert.deepEqual(invalidShape, { status: 'error', reason: 'invalid-request' })
  const invalidIndex = await harness.service.ask('s1', seq, { learn: [9] }, labels)
  assert.equal(invalidIndex.status, 'error')
  assert.equal(invalidIndex.reason, 'invalid-request')
  assert.equal(harness.prompts.length, 0)

  const result = await harness.service.ask('s1', seq, null, labels)
  assert.equal(result.status, 'accepted')
  assert.equal(harness.prompts[0].content[0].text, sectionText(suggestions.learn, suggestions.nextSteps))
  assert.equal('autoRun' in result, true)
  assert.deepEqual(result.autoRun, { enabled: false, remaining: 3, limit: 3 })
  assert.equal(harness.prompts.length, 1)
})

test('auto-run stops safely when a turn has no next step or the prompt is refused', async (t) => {
  const noNext = createHarness({
    output: { learn: ['核对假设'], nextSteps: [], recommended: '' },
  })
  t.after(() => noNext.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先解释结论', '结论依赖一个假设')
  noNext.session('s1', events)
  assert.equal((await noNext.service.recommend('s1', seq, false)).status, 'ok')
  noNext.service.setAutoRun('s1', true)
  const stopped = await noNext.service.autoAdvance('s1', seq)
  assert.equal(stopped.status, 'error')
  assert.equal(stopped.reason, 'no-next-step')
  assert.deepEqual(stopped.autoRun, { enabled: false, remaining: 3, limit: 3 })
  assert.equal(noNext.prompts.length, 0)

  const refused = createHarness({ failPrompts: true })
  t.after(() => refused.close())
  const refusedEvents = []
  const refusedSeq = appendTurn(refusedEvents, 1, 1, '先检查方案', '检查完成')
  refused.session('s2', refusedEvents)
  assert.equal((await refused.service.recommend('s2', refusedSeq, false)).status, 'ok')
  refused.service.setAutoRun('s2', true)
  const failed = await refused.service.autoAdvance('s2', refusedSeq)
  assert.equal(failed.status, 'error')
  assert.equal(failed.reason, 'send-failed')
  assert.deepEqual(failed.autoRun, { enabled: false, remaining: 3, limit: 3 })
  assert.equal(refused.prompts.length, 0)
})

test('expand appends batches, stops auto-run, and caps each group at nine', async (t) => {
  const harness = createHarness()
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先检查方案', '检查完成')
  harness.session('s1', events)
  const initial = await harness.service.recommend('s1', seq, false)
  assert.equal(initial.status, 'ok')
  assert.equal(harness.calls(), 1)
  harness.service.setAutoRun('s1', true)

  const first = await harness.service.expand('s1', seq)
  assert.equal(first.status, 'ok')
  assert.equal(first.learn.length, 6)
  assert.equal(first.nextSteps.length, 6)
  assert.deepEqual(first.learn.slice(0, 3), initial.learn)
  assert.equal(first.learn[3], '假设2是什么？')
  assert.deepEqual(first.nextSteps.slice(0, 3), initial.nextSteps)
  assert.deepEqual(first.added, { learn: 3, nextSteps: 3 })
  assert.equal(first.recommended, '步骤1优化')
  assert.deepEqual(first.autoRun, { enabled: false, remaining: 3, limit: 3 })
  assert.deepEqual(first.more, {
    used: 1, batchSize: 3, groupLimit: 9, canExpand: true, exhausted: false,
  })
  assert.equal(harness.prompts.length, 0)
  assert.equal(harness.calls(), 2)

  const second = await harness.service.expand('s1', seq)
  assert.equal(second.status, 'ok')
  assert.equal(second.learn.length, 9)
  assert.equal(second.nextSteps.length, 9)
  assert.deepEqual(second.added, { learn: 3, nextSteps: 3 })
  assert.equal(second.recommended, '步骤1优化')
  assert.equal(second.more.canExpand, false)
  assert.equal(second.more.used, 2)
  assert.equal(second.more.exhausted, false)
  assert.equal(harness.calls(), 3)

  const exhausted = await harness.service.expand('s1', seq)
  assert.equal(exhausted.status, 'exhausted')
  assert.equal(exhausted.more.canExpand, false)
  assert.equal(harness.calls(), 3)
  assert.equal(harness.prompts.length, 0)
})

test('expand stops cleanly when a generation adds no new suggestions', async (t) => {
  const fixed = {
    learn: ['L1', 'L2', 'L3'],
    nextSteps: ['N1', 'N2', 'N3'],
    recommended: 0,
  }
  const harness = createHarness({ output: () => fixed })
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先检查方案', '检查完成')
  harness.session('s1', events)
  const initial = await harness.service.recommend('s1', seq, false)
  assert.equal(initial.status, 'ok')

  const result = await harness.service.expand('s1', seq)
  assert.equal(result.status, 'ok')
  assert.deepEqual(result.added, { learn: 0, nextSteps: 0 })
  assert.deepEqual(result.learn, initial.learn)
  assert.deepEqual(result.nextSteps, initial.nextSteps)
  assert.equal(result.more.used, 1)
  assert.equal(result.more.exhausted, true)
  assert.equal(result.more.canExpand, false)
  assert.equal(harness.calls(), 2)

  const repeated = await harness.service.expand('s1', seq)
  assert.equal(repeated.status, 'exhausted')
  assert.equal(harness.calls(), 2)
})

test('expand keeps current suggestions after a failed batch and can be retried', async (t) => {
  const outputs = [groupedOutput(1), 'not json', groupedOutput(3)]
  const harness = createHarness({ output: call => outputs[call - 1] })
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先检查方案', '检查完成')
  harness.session('s1', events)
  const initial = await harness.service.recommend('s1', seq, false)
  assert.equal(initial.status, 'ok')
  harness.service.setAutoRun('s1', true)

  const failed = await harness.service.expand('s1', seq)
  assert.equal(failed.status, 'error')
  assert.equal(failed.reason, 'invalid-output')
  assert.equal(failed.autoRun.enabled, false)
  assert.equal(failed.more.canExpand, true)
  assert.equal(failed.more.used, 0)
  assert.equal(harness.calls(), 2)
  const unchanged = await harness.service.recommend('s1', seq, false)
  assert.deepEqual(unchanged.learn, initial.learn)
  assert.deepEqual(unchanged.nextSteps, initial.nextSteps)

  const retried = await harness.service.expand('s1', seq)
  assert.equal(retried.status, 'ok')
  assert.deepEqual(retried.added, { learn: 3, nextSteps: 3 })
  assert.equal(harness.calls(), 3)
})

test('expand can supply a recommended next step when the first batch had none', async (t) => {
  const outputs = [
    { learn: ['先核对假设'], nextSteps: [], recommended: '' },
    { learn: ['再检查边界'], nextSteps: ['补充测试', '更新文档'], recommended: 1 },
  ]
  const harness = createHarness({ output: call => outputs[call - 1] })
  t.after(() => harness.close())
  const events = []
  const seq = appendTurn(events, 1, 1, '先解释结论', '结论依赖一个假设')
  harness.session('s1', events)
  const initial = await harness.service.recommend('s1', seq, false)
  assert.equal(initial.status, 'ok')
  assert.deepEqual(initial.nextSteps, [])
  assert.equal(initial.more.canExpand, true)

  const expanded = await harness.service.expand('s1', seq)
  assert.equal(expanded.status, 'ok')
  assert.deepEqual(expanded.learn, ['先核对假设', '再检查边界'])
  assert.deepEqual(expanded.nextSteps, ['更新文档', '补充测试'])
  assert.equal(expanded.recommended, '更新文档')
  assert.deepEqual(expanded.added, { learn: 1, nextSteps: 2 })
})
