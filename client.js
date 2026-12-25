/* Browser half of contextual follow-ups: a small turn-tail card that talks to
 * the source-mode Host Remote methods through the existing Connection RPC. */
window.__ModuleLoader__.load({
  id: 'dsh-contextual-followups',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useState } = React

    const NS = 'followupSuggestionsUi'

    const en = {
      title: 'Suggested follow-ups',
      hint: 'From the latest context',
      loading: 'Choosing the best questions from this turn…',
      refreshing: 'Refreshing…',
      ready: '{count} new follow-ups ready.',
      loadFailed: 'Could not generate follow-ups.',
      refreshFailed: 'Could not refresh suggestions.',
      retry: 'Try again',
      refresh: 'Regenerate',
      dismiss: 'Hide for this turn',
      askAll: 'Ask all',
      askAllAria: 'Ask all {count} suggested follow-ups',
      sendFailed: 'Could not send. Please try again.',
    }
    const zh = {
      title: '推荐追问',
      hint: '基于最新上下文',
      loading: '正在结合本轮上下文挑选最值得问的问题…',
      refreshing: '正在换一批…',
      ready: '已更新 {count} 条推荐追问。',
      loadFailed: '没能生成推荐追问。',
      refreshFailed: '没能刷新推荐追问。',
      retry: '重试',
      refresh: '换一批',
      dismiss: '本轮不再显示',
      askAll: '全都问',
      askAllAria: '一次问完这 {count} 个推荐追问',
      sendFailed: '没能发送，请重试。',
    }
    const ja = {
      title: 'おすすめの質問',
      hint: '最新の文脈から',
      loading: 'この回答に合う質問を選んでいます…',
      refreshing: '更新中…',
      ready: '{count} 件の質問を更新しました。',
      loadFailed: '質問を生成できませんでした。',
      refreshFailed: '候補を更新できませんでした。',
      retry: '再試行',
      refresh: '候補を更新',
      dismiss: 'この回答では表示しない',
      askAll: 'すべて質問',
      askAllAria: 'おすすめの {count} 件をまとめて質問',
      sendFailed: '送信できませんでした。もう一度お試しください。',
    }
    const es = {
      title: 'Preguntas sugeridas',
      hint: 'Según el contexto más reciente',
      loading: 'Eligiendo las mejores preguntas de este turno…',
      refreshing: 'Actualizando…',
      ready: '{count} preguntas actualizadas.',
      loadFailed: 'No se pudieron generar las preguntas.',
      refreshFailed: 'No se pudieron actualizar las sugerencias.',
      retry: 'Reintentar',
      refresh: 'Regenerar',
      dismiss: 'No mostrar en este turno',
      askAll: 'Preguntar todo',
      askAllAria: 'Preguntar las {count} sugerencias',
      sendFailed: 'No se pudo enviar. Inténtalo de nuevo.',
    }
    const fr = {
      title: 'Questions suggérées',
      hint: 'D’après le contexte le plus récent',
      loading: 'Sélection des meilleures questions pour ce tour…',
      refreshing: 'Actualisation…',
      ready: '{count} questions mises à jour.',
      loadFailed: 'Impossible de générer les questions.',
      refreshFailed: 'Impossible d’actualiser les suggestions.',
      retry: 'Réessayer',
      refresh: 'Régénérer',
      dismiss: 'Ne plus afficher pour ce tour',
      askAll: 'Tout demander',
      askAllAria: 'Poser les {count} questions suggérées',
      sendFailed: 'Échec de l’envoi. Veuillez réessayer.',
    }
    const de = {
      title: 'Vorgeschlagene Folgefragen',
      hint: 'Aus dem neuesten Kontext',
      loading: 'Die besten Fragen aus diesem Durchgang werden ausgewählt…',
      refreshing: 'Wird aktualisiert…',
      ready: '{count} Folgefragen sind bereit.',
      loadFailed: 'Folgefragen konnten nicht erstellt werden.',
      refreshFailed: 'Vorschläge konnten nicht aktualisiert werden.',
      retry: 'Erneut versuchen',
      refresh: 'Neu generieren',
      dismiss: 'Für diesen Durchgang ausblenden',
      askAll: 'Alle fragen',
      askAllAria: 'Alle {count} vorgeschlagenen Fragen stellen',
      sendFailed: 'Senden fehlgeschlagen. Bitte erneut versuchen.',
    }
    const ru = {
      title: 'Рекомендуемые вопросы',
      hint: 'По последнему контексту',
      loading: 'Выбираю лучшие вопросы по этому ходу…',
      refreshing: 'Обновление…',
      ready: 'Обновлено вопросов: {count}.',
      loadFailed: 'Не удалось создать вопросы.',
      refreshFailed: 'Не удалось обновить подсказки.',
      retry: 'Повторить',
      refresh: 'Обновить',
      dismiss: 'Не показывать для этого ответа',
      askAll: 'Спросить обо всём',
      askAllAria: 'Задать все {count} вопроса',
      sendFailed: 'Не удалось отправить. Попробуйте ещё раз.',
    }
    const pt = {
      title: 'Perguntas sugeridas',
      hint: 'Do contexto mais recente',
      loading: 'Escolhendo as melhores perguntas deste turno…',
      refreshing: 'Atualizando…',
      ready: '{count} perguntas atualizadas.',
      loadFailed: 'Não foi possível gerar as perguntas.',
      refreshFailed: 'Não foi possível atualizar as sugestões.',
      retry: 'Tentar novamente',
      refresh: 'Gerar novamente',
      dismiss: 'Não mostrar neste turno',
      askAll: 'Perguntar tudo',
      askAllAria: 'Perguntar as {count} sugestões',
      sendFailed: 'Não foi possível enviar. Tente novamente.',
    }
    const dictionaries = { en, zh, ja, es, fr, de, ru, pt }

    const css = [
      '.dsh-fu-card{margin:4px 0 0;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-family:inherit;box-sizing:border-box;}',
      '.dsh-fu-card *{box-sizing:border-box;}',
      '.dsh-fu-head{display:flex;align-items:center;gap:7px;min-height:26px;}',
      '.dsh-fu-spark{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;color:var(--dsw-alias-brand-primary);}',
      '.dsh-fu-title{font-size:13px;font-weight:600;line-height:1.4;white-space:nowrap;}',
      '.dsh-fu-hint{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary);margin-left:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.dsh-fu-grow{flex:1 1 auto;min-width:4px;}',
      '.dsh-fu-iconbtn{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);width:26px;height:26px;padding:0;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;transition:background .15s ease,color .15s ease;}',
      '.dsh-fu-iconbtn:hover:not(:disabled):not([aria-disabled="true"]){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}',
      '.dsh-fu-iconbtn:disabled,.dsh-fu-iconbtn[aria-disabled="true"]{cursor:default;opacity:.65;}',
      '.dsh-fu-body{margin-top:10px;}',
      '.dsh-fu-chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}',
      '.dsh-fu-chip{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.5;padding:7px 12px;border-radius:999px;text-align:left;cursor:pointer;max-width:100%;overflow-wrap:anywhere;transition:border-color .15s ease,background .15s ease,transform .08s ease;}',
      '.dsh-fu-chip:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-2));}',
      '.dsh-fu-chip:active:not(:disabled){transform:translateY(.5px);}',
      '.dsh-fu-chip:disabled{opacity:.6;cursor:default;}',
      '.dsh-fu-chipall{display:inline-flex;align-items:center;gap:6px;border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-brand-primary);font-weight:600;}',
      '.dsh-fu-chipall:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-1));}',
      '.dsh-fu-count{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 5px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent);color:var(--dsw-alias-brand-primary);font-size:11px;line-height:1;font-weight:600;}',
      '.dsh-fu-status{display:flex;align-items:center;gap:8px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);}',
      '.dsh-fu-status-inline{margin-top:8px;}',
      '.dsh-fu-error{color:var(--dsw-alias-state-error-primary);}',
      '.dsh-fu-retry{appearance:none;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-weight:600;padding:2px 4px;border-radius:4px;cursor:pointer;flex:0 0 auto;}',
      '.dsh-fu-retry:hover{text-decoration:underline;}',
      '.dsh-fu-spinner{width:14px;height:14px;border:1.5px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:dsh-fu-spin .8s linear infinite;flex:0 0 auto;}',
      '.dsh-fu-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}',
      '.dsh-fu-reveal{animation:dsh-fu-in .18s ease-out;}',
      '.dsh-fu-chip:focus-visible,.dsh-fu-iconbtn:focus-visible,.dsh-fu-retry:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}',
      '@keyframes dsh-fu-spin{to{transform:rotate(360deg);}}',
      '@keyframes dsh-fu-in{from{opacity:0;transform:translateY(3px);}to{opacity:1;transform:translateY(0);}}',
      '@media(max-width:640px){.dsh-fu-hint{display:none;}.dsh-fu-card{padding:11px 12px;}.dsh-fu-chip{font-size:12.5px;padding:6px 10px;}}',
      '@media(prefers-reduced-motion:reduce){.dsh-fu-reveal{animation:none;}.dsh-fu-spinner{animation:none;}.dsh-fu-chip,.dsh-fu-iconbtn{transition:none;}}',
    ].join('')

    function SparkleIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 16, height: 16, fill: 'currentColor', 'aria-hidden': true, focusable: 'false',
      },
      h('path', { d: 'M10.1 3.7 11.6 7.9 15.8 9.4 11.6 10.9 10.1 15.1 8.6 10.9 4.4 9.4 8.6 7.9 10.1 3.7Z' }),
      h('path', { d: 'm17.4 13.3.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z' }))
    }

    function RefreshIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false',
      },
      h('path', { d: 'M20 11a8 8 0 1 0-2.3 5.7' }),
      h('path', { d: 'M20 4v7h-7' }))
    }

    function CloseIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true, focusable: 'false',
      },
      h('path', { d: 'M6 6l12 12M18 6L6 18' }))
    }

    function AskAllIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false',
      },
      h('path', { d: 'm5 6 6 6-6 6M13 6l6 6-6 6' }))
    }

    function Spinner() {
      return h('span', { className: 'dsh-fu-spinner', 'aria-hidden': true })
    }

    function FollowupTail(props) {
      const { turn, seq, sessionId, api, t, useChat } = props
      const closing = turn?.data?.get?.('turn-tail')?.closing ?? null
      const latest = useChat(snapshot => snapshot.timeline.turnOrder.at(-1) === turn.turn)
      const active = latest === true && turn.end !== undefined
        && turn.end.data?.reason?.kind === 'completed' && closing !== null

      const [data, setData] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(null)
      const [askError, setAskError] = useState(null)
      const [busy, setBusy] = useState(null)
      const [announcement, setAnnouncement] = useState(null)
      const [request, setRequest] = useState({ force: false, nonce: 0 })

      useEffect(() => {
        if (!active) return undefined
        const controller = new AbortController()
        setLoading(true)
        setError(null)
        setAskError(null)
        setAnnouncement({ key: request.force ? 'refreshing' : 'loading', count: 0 })
        Promise.resolve()
          .then(() => api.recommend(seq, request.force, controller.signal))
          .then((result) => {
            if (controller.signal.aborted) return
            setLoading(false)
            if (!result || typeof result !== 'object') {
              setError('loadFailed')
              setAnnouncement(null)
              return
            }
            if (result.status === 'ok' && Array.isArray(result.questions) && result.questions.length > 0) {
              setData({ status: 'ok', throughSeq: seq, questions: result.questions })
              setAnnouncement({ key: 'ready', count: result.questions.length })
              return
            }
            if (result.status === 'dismissed' || result.status === 'answered' || result.status === 'unavailable') {
              setData({ status: result.status, throughSeq: seq })
              setAnnouncement(null)
              return
            }
            setError('loadFailed')
            setAnnouncement(null)
          })
          .catch(() => {
            if (controller.signal.aborted) return
            setLoading(false)
            setError('loadFailed')
            setAnnouncement(null)
          })
        return () => controller.abort()
        // `api` is supplied once per Session binding; request state drives reloads.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [active, seq, sessionId, request.force, request.nonce])

      const visible = data !== null && data.throughSeq === seq ? data : null

      if (!active) return null
      if (visible !== null && (visible.status === 'dismissed' || visible.status === 'answered' || visible.status === 'unavailable')) {
        return null
      }

      const dismiss = () => {
        setData({ status: 'dismissed', throughSeq: seq })
        setAskError(null)
        setBusy(null)
        Promise.resolve(api.dismiss(seq)).catch(() => {})
      }

      const refresh = () => {
        if (loading || busy !== null) return
        setLoading(true)
        setError(null)
        setAskError(null)
        setAnnouncement({ key: 'refreshing', count: 0 })
        setRequest(current => ({ force: true, nonce: current.nonce + 1 }))
      }

      const retry = () => {
        if (loading) return
        setLoading(true)
        setError(null)
        setAskError(null)
        setAnnouncement({ key: 'refreshing', count: 0 })
        setRequest(current => ({ force: true, nonce: current.nonce + 1 }))
      }

      const ask = (index, mode) => {
        if (loading || busy !== null) return
        setBusy(mode === 'all' ? 'all' : String(index))
        setAskError(null)
        Promise.resolve()
          .then(() => api.ask(seq, index, mode))
          .then((result) => {
            if (result?.status === 'accepted' || result?.status === 'answered') {
              setData({ status: 'answered', throughSeq: seq })
            } else if (result?.status === 'stale') {
              setData({ status: 'unavailable', throughSeq: seq })
            } else {
              setAskError('sendFailed')
            }
          })
          .catch(() => setAskError('sendFailed'))
          .finally(() => setBusy(null))
      }

      const header = h('div', { className: 'dsh-fu-head' },
        h('span', { className: 'dsh-fu-spark' }, h(SparkleIcon)),
        h('span', { className: 'dsh-fu-title' }, t('title')),
        h('span', { className: 'dsh-fu-hint' }, t('hint')),
        h('span', { className: 'dsh-fu-grow' }),
        visible?.status === 'ok'
          ? h('button', {
              type: 'button', className: 'dsh-fu-iconbtn',
              title: loading ? t('refreshing') : t('refresh'),
              'aria-label': loading ? t('refreshing') : t('refresh'),
              'aria-disabled': loading || busy !== null ? 'true' : undefined,
              disabled: busy !== null,
              onClick: refresh,
            }, loading ? h(Spinner) : h(RefreshIcon))
          : null,
        h('button', {
          type: 'button', className: 'dsh-fu-iconbtn', title: t('dismiss'), 'aria-label': t('dismiss'), onClick: dismiss,
        }, h(CloseIcon)),
      )

      if (visible?.status === 'ok') {
        const questions = visible.questions
        const disabled = loading || busy !== null
        return h('section', {
          className: 'dsh-fu-card dsh-fu-reveal', 'aria-label': t('title'), 'aria-busy': loading ? 'true' : undefined,
          'data-contextual-followups': String(seq),
        },
        h('style', null, css),
        h('span', {
          className: 'dsh-fu-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
        }, announcement === null ? '' : t(announcement.key, announcement.count > 0 ? { count: announcement.count } : undefined)),
        header,
        h('div', { className: 'dsh-fu-body' },
          h('div', { className: 'dsh-fu-chips' },
            ...questions.map((question, index) => h('button', {
              key: `${index}:${question}`, type: 'button', className: 'dsh-fu-chip', disabled,
              onClick: () => ask(index, 'one'),
            }, question)),
            questions.length > 1
              ? h('button', {
                  type: 'button', className: 'dsh-fu-chip dsh-fu-chipall', disabled,
                  'aria-label': t('askAllAria', { count: questions.length }), onClick: () => ask(-1, 'all'),
                }, h(AskAllIcon), h('span', null, t('askAll')), h('span', { className: 'dsh-fu-count' }, String(questions.length)))
              : null,
          ),
          error !== null
            ? h('div', { className: 'dsh-fu-status dsh-fu-status-inline dsh-fu-error', role: 'alert' },
                h('span', null, t('refreshFailed')),
                h('button', { type: 'button', className: 'dsh-fu-retry', disabled: loading, onClick: retry }, t('retry')))
            : null,
          askError !== null
            ? h('div', { className: 'dsh-fu-status dsh-fu-status-inline dsh-fu-error', role: 'alert' }, t(askError))
            : null,
        ))
      }

      if (error !== null) {
        return h('section', {
          className: 'dsh-fu-card dsh-fu-reveal', 'aria-label': t('title'), 'data-contextual-followups': String(seq),
        },
        h('style', null, css),
        header,
        h('div', { className: 'dsh-fu-body' },
          h('div', { className: 'dsh-fu-status dsh-fu-error', role: 'alert' },
            h('span', null, t(error)),
            h('button', { type: 'button', className: 'dsh-fu-retry', disabled: loading, onClick: retry }, t('retry')))))
      }

      return h('section', {
        className: 'dsh-fu-card dsh-fu-reveal', 'aria-label': t('title'), 'aria-busy': 'true',
        'data-contextual-followups': String(seq),
      },
      h('style', null, css),
      header,
      h('div', { className: 'dsh-fu-body' },
        h('div', { className: 'dsh-fu-status', role: 'status', 'aria-live': 'polite' },
          h(Spinner),
          h('span', null, t('loading')))))
    }

    async function callHost(ctx, method, args, signal) {
      const connection = ctx.get('connection')
      if (connection === undefined || typeof connection?.rpc?.call !== 'function') {
        throw new Error('contextual-followups: connection RPC is unavailable')
      }
      const result = await connection.rpc.call('/api', `followupSuggestions/${method}`, { args }, signal)
      if (result?.ok !== true) {
        throw new Error(result?.error?.message ?? `contextual-followups: ${method} failed`)
      }
      return result.value
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, dictionaries), 'contextual-followups: locale')
      ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
        name: 'conversation.chat.turnTail',
        id: 'contextual-followups',
        order: 12,
        locale: NS,
        inject: (sessionId) => ({
          sessionId,
          api: {
            recommend: (throughSeq, forceFlag, signal) =>
              callHost(ctx, 'recommend', { sessionId, throughSeq, forceFlag }, signal),
            ask: (throughSeq, index, mode) =>
              callHost(ctx, 'ask', { sessionId, throughSeq, index, mode }),
            dismiss: (throughSeq) =>
              callHost(ctx, 'dismiss', { sessionId, throughSeq }),
          },
        }),
      }, FollowupTail))
    }

    return {
      inject: ['slots', 'locale', 'connection'],
      apply,
    }
  },
})
