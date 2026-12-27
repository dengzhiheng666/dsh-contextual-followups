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
      loading: 'Choosing learning questions and best next steps…',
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
      learnTitle: 'Learn & clarify',
      nextTitle: 'Best next steps',
      recommended: 'Recommended',
      autoRun: 'Auto best step ×3',
      autoRunProgress: 'Auto · {count} left',
      autoRunHint: 'Automatically send the recommended best next step, up to 3 times. Switch off to stop.',
      autoRunAria: 'Auto-run the recommended best next step, up to 3 times',
      autoRunAriaOn: 'Stop auto-running',
      autoRunAnnounce: 'Auto-run on. {count} automatic steps remaining.',
      autoSentAnnounce: 'Sending the recommended best next step.',
      autoRunFailed: 'Could not auto-run the next step.',
    }
    const zh = {
      title: '推荐追问',
      hint: '基于最新上下文',
      loading: '正在整理学习追问与最佳下一步…',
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
      learnTitle: '学习与确认',
      nextTitle: '最佳下一步',
      recommended: '推荐首选',
      autoRun: '自动最佳下一步 ×3',
      autoRunProgress: '自动推进 · 剩 {count} 次',
      autoRunHint: '自动发送推荐首选的最佳下一步，最多 3 次；关闭即可停止。',
      autoRunAria: '自动执行推荐首选的最佳下一步，最多 3 次',
      autoRunAriaOn: '停止自动执行',
      autoRunAnnounce: '已开启自动执行，剩余 {count} 次。',
      autoSentAnnounce: '正在自动发送推荐首选下一步。',
      autoRunFailed: '没能自动执行下一步。',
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
      learnTitle: '学びと確認',
      nextTitle: '最良の次のステップ',
      recommended: 'おすすめ',
      autoRun: '最良の次の一手を自動 ×3',
      autoRunProgress: '自動実行中 · 残り {count} 回',
      autoRunHint: 'おすすめの次の一手を最大3回まで自動で送信します。オフにすると停止します。',
      autoRunAria: 'おすすめの次の一手を最大3回自動実行',
      autoRunAriaOn: '自動実行を停止',
      autoRunAnnounce: '自動実行をオンにしました。残り {count} 回です。',
      autoSentAnnounce: 'おすすめの次の一手を送信しています。',
      autoRunFailed: '次の一手を自動実行できませんでした。',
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
      learnTitle: 'Aprender y aclarar',
      nextTitle: 'Mejores próximos pasos',
      recommended: 'Recomendado',
      autoRun: 'Auto: mejor paso ×3',
      autoRunProgress: 'Auto · quedan {count}',
      autoRunHint: 'Envía automáticamente el siguiente paso recomendado hasta 3 veces. Desactiva el interruptor para detenerlo.',
      autoRunAria: 'Ejecutar automáticamente el mejor siguiente paso recomendado hasta 3 veces',
      autoRunAriaOn: 'Detener la ejecución automática',
      autoRunAnnounce: 'Ejecución automática activada. Quedan {count} pasos.',
      autoSentAnnounce: 'Enviando el siguiente paso recomendado.',
      autoRunFailed: 'No se pudo ejecutar automáticamente el siguiente paso.',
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
      learnTitle: 'Apprendre et clarifier',
      nextTitle: 'Meilleures étapes suivantes',
      recommended: 'Recommandé',
      autoRun: 'Auto : meilleure étape ×3',
      autoRunProgress: 'Auto · {count} restant(s)',
      autoRunHint: 'Envoie automatiquement la meilleure étape suivante recommandée, jusqu’à 3 fois. Désactivez l’interrupteur pour arrêter.',
      autoRunAria: 'Exécuter automatiquement la meilleure étape suivante recommandée, jusqu’à 3 fois',
      autoRunAriaOn: 'Arrêter l’exécution automatique',
      autoRunAnnounce: 'Exécution automatique activée. Il reste {count} étape(s).',
      autoSentAnnounce: 'Envoi de l’étape suivante recommandée.',
      autoRunFailed: 'Impossible d’exécuter automatiquement l’étape suivante.',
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
      learnTitle: 'Lernen & klären',
      nextTitle: 'Beste nächste Schritte',
      recommended: 'Empfohlen',
      autoRun: 'Auto: bester Schritt ×3',
      autoRunProgress: 'Auto · noch {count}',
      autoRunHint: 'Sendet den empfohlenen nächsten Schritt automatisch bis zu 3-mal. Zum Stoppen ausschalten.',
      autoRunAria: 'Empfohlenen besten nächsten Schritt bis zu 3-mal automatisch ausführen',
      autoRunAriaOn: 'Automatisches Ausführen stoppen',
      autoRunAnnounce: 'Automatisches Ausführen aktiviert. Noch {count} Schritte.',
      autoSentAnnounce: 'Empfohlener nächster Schritt wird gesendet.',
      autoRunFailed: 'Der nächste Schritt konnte nicht automatisch ausgeführt werden.',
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
      learnTitle: 'Изучить и уточнить',
      nextTitle: 'Лучшие следующие шаги',
      recommended: 'Рекомендуется',
      autoRun: 'Авто: лучший шаг ×3',
      autoRunProgress: 'Авто · осталось {count}',
      autoRunHint: 'Автоматически отправляет рекомендуемый следующий шаг до 3 раз. Выключите, чтобы остановить.',
      autoRunAria: 'Автоматически выполнять рекомендуемый лучший следующий шаг до 3 раз',
      autoRunAriaOn: 'Остановить автозапуск',
      autoRunAnnounce: 'Автозапуск включён. Осталось шагов: {count}.',
      autoSentAnnounce: 'Отправка рекомендуемого следующего шага.',
      autoRunFailed: 'Не удалось автоматически выполнить следующий шаг.',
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
      learnTitle: 'Aprender e esclarecer',
      nextTitle: 'Melhores próximos passos',
      recommended: 'Recomendado',
      autoRun: 'Auto: melhor passo ×3',
      autoRunProgress: 'Auto · {count} restantes',
      autoRunHint: 'Envia automaticamente o próximo passo recomendado até 3 vezes. Desative para parar.',
      autoRunAria: 'Executar automaticamente o melhor próximo passo recomendado até 3 vezes',
      autoRunAriaOn: 'Parar execução automática',
      autoRunAnnounce: 'Execução automática ativada. Restam {count} passos.',
      autoSentAnnounce: 'Enviando o próximo passo recomendado.',
      autoRunFailed: 'Não foi possível executar automaticamente o próximo passo.',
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
      '.dsh-fu-head{flex-wrap:wrap;row-gap:4px;}',
      '.dsh-fu-auto{position:relative;display:inline-flex;align-items:center;gap:6px;max-width:100%;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:3px 9px 3px 4px;font-size:11px;line-height:1.4;font-weight:600;color:var(--dsw-alias-label-secondary);cursor:pointer;user-select:none;transition:border-color .15s ease,color .15s ease,background .15s ease;white-space:nowrap;}',
      '.dsh-fu-auto:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);}',
      '.dsh-fu-auto.is-on{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary);}',
      '.dsh-fu-auto input{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;}',
      '.dsh-fu-switch{position:relative;display:inline-block;width:26px;height:15px;border-radius:999px;background:var(--dsw-alias-border-l2);flex:0 0 auto;transition:background .16s ease;}',
      '.dsh-fu-switch:after{content:"";position:absolute;left:2px;top:2px;width:11px;height:11px;border-radius:50%;background:var(--dsw-alias-bg-layer-1);box-shadow:0 1px 2px rgba(0,0,0,.18);transition:transform .16s ease;}',
      '.dsh-fu-auto input:checked + .dsh-fu-switch{background:var(--dsw-alias-brand-primary);}',
      '.dsh-fu-auto input:checked + .dsh-fu-switch:after{transform:translateX(11px);background:#fff;}',
      '.dsh-fu-auto input:focus-visible + .dsh-fu-switch{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;}',
      '.dsh-fu-auto input:disabled + .dsh-fu-switch{opacity:.6;}',
      '.dsh-fu-auto.is-disabled{opacity:.65;cursor:default;}',
      '.dsh-fu-groups{display:flex;flex-direction:column;gap:11px;}',
      '.dsh-fu-grouptitle{display:flex;align-items:center;gap:6px;margin:0 0 6px 2px;font-size:11px;font-weight:700;line-height:1.4;color:var(--dsw-alias-label-secondary);letter-spacing:.02em;}',
      '.dsh-fu-grouptitle-next{color:var(--dsw-alias-brand-primary);}',
      '.dsh-fu-groupcount{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:1;font-weight:600;}',
      '.dsh-fu-grouptitle-next .dsh-fu-groupcount{color:var(--dsw-alias-brand-primary);}',
      '.dsh-fu-chiprecommended{display:inline-flex;align-items:flex-start;gap:6px;border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,var(--dsw-alias-bg-layer-1));font-weight:500;}',
      '.dsh-fu-chiprecommended:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 11%,var(--dsw-alias-bg-layer-1));}',
      '.dsh-fu-chiptext{min-width:0;}',
      '.dsh-fu-rec{display:inline-flex;align-items:center;gap:3px;flex:0 0 auto;color:var(--dsw-alias-brand-primary);font-size:11px;font-weight:700;line-height:1.5;white-space:nowrap;margin-top:1px;}',
      '.dsh-fu-rec svg{width:11px;height:11px;flex:none;}',
      '.dsh-fu-allrow{display:flex;align-items:center;margin-top:10px;}',
      '@media(max-width:640px){.dsh-fu-auto{padding-right:7px;}.dsh-fu-rec{font-size:10.5px;}}',
      '@media(prefers-reduced-motion:reduce){.dsh-fu-auto,.dsh-fu-switch,.dsh-fu-switch:after{transition:none;}}',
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

    function StarIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 12, height: 12, fill: 'currentColor', 'aria-hidden': true, focusable: 'false',
      },
      h('path', { d: 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.3 6.2 20.4l1.1-6.4L2.6 9.4l6.5-.9L12 2.6Z' }))
    }

    function Spinner() {
      return h('span', { className: 'dsh-fu-spinner', 'aria-hidden': true })
    }

    const AUTO_RUN_LIMIT = 3
    const AUTO_RUN_DELAY_MS = 1500
    const AUTO_RUN_CACHE_LIMIT = 64
    const autoRunCache = new Map()

    function normalizeAutoRun(value) {
      if (value === null || typeof value !== 'object') return null
      const limit = Number.isInteger(value.limit) ? Math.max(1, Math.min(10, value.limit)) : AUTO_RUN_LIMIT
      const remaining = Number.isInteger(value.remaining)
        ? Math.max(0, Math.min(limit, value.remaining))
        : limit
      return { enabled: value.enabled === true, remaining, limit }
    }

    function rememberAutoRun(sessionId, value) {
      const state = normalizeAutoRun(value)
      if (state === null) return null
      autoRunCache.delete(sessionId)
      autoRunCache.set(sessionId, state)
      while (autoRunCache.size > AUTO_RUN_CACHE_LIMIT) {
        autoRunCache.delete(autoRunCache.keys().next().value)
      }
      return state
    }

    function cachedAutoRun(sessionId) {
      return autoRunCache.get(sessionId) ?? null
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
      const [autoRun, setAutoRun] = useState(() => cachedAutoRun(sessionId))
      const [autoToggling, setAutoToggling] = useState(false)

      const applyAutoRun = (value) => {
        const next = rememberAutoRun(sessionId, value)
        if (next !== null) setAutoRun(next)
        return next
      }

      const failClosedAutoRun = () => {
        applyAutoRun({
          enabled: false,
          remaining: autoRun?.remaining ?? AUTO_RUN_LIMIT,
          limit: autoRun?.limit ?? AUTO_RUN_LIMIT,
        })
        Promise.resolve()
          .then(() => api.setAutoRun(false))
          .then((stopped) => {
            if (stopped?.autoRun) applyAutoRun(stopped.autoRun)
          })
          .catch(() => {})
      }

      useEffect(() => {
        setAutoRun(cachedAutoRun(sessionId))
      }, [sessionId])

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
            if (result.autoRun && typeof result.autoRun === 'object') applyAutoRun(result.autoRun)
            if (result.status === 'ok') {
              const learn = Array.isArray(result.learn) ? result.learn : []
              const nextSteps = Array.isArray(result.nextSteps) ? result.nextSteps : []
              if (learn.length + nextSteps.length > 0) {
                setData({
                  status: 'ok',
                  throughSeq: seq,
                  learn,
                  nextSteps,
                  recommended: typeof result.recommended === 'string' ? result.recommended : '',
                })
                setAnnouncement({ key: 'ready', count: learn.length + nextSteps.length })
                return
              }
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

      useEffect(() => {
        if (!active || loading || busy !== null || error !== null || autoToggling) return undefined
        if (visible?.status !== 'ok' || autoRun?.enabled !== true || autoRun.remaining <= 0) return undefined
        if (!Array.isArray(visible.nextSteps) || visible.nextSteps.length === 0) return undefined
        const throughSeq = visible.throughSeq
        const timer = setTimeout(() => {
          setBusy('auto')
          setAskError(null)
          setAnnouncement({ key: 'autoSentAnnounce', count: 0 })
          Promise.resolve()
            .then(() => api.autoAdvance(throughSeq))
            .then((result) => {
              if (result?.autoRun) applyAutoRun(result.autoRun)
              if (result?.status === 'accepted' || result?.status === 'answered') {
                setAnnouncement(null)
                setData({ status: 'answered', throughSeq })
              } else if (result?.status === 'stale') {
                setAnnouncement(null)
                setData({ status: 'unavailable', throughSeq })
              } else if (result?.status === 'inactive') {
                setAnnouncement(null)
                if (!result?.autoRun) {
                  applyAutoRun({ enabled: false, remaining: autoRun.remaining, limit: autoRun.limit })
                }
              } else if (result?.status === 'pending') {
                setAnnouncement(null)
              } else {
                setAnnouncement(null)
                setAskError('autoRunFailed')
                if (!result?.autoRun || result.autoRun.enabled === true) failClosedAutoRun()
              }
            })
            .catch(() => {
              setAnnouncement(null)
              setAskError('autoRunFailed')
              failClosedAutoRun()
            })
            .finally(() => setBusy(null))
        }, AUTO_RUN_DELAY_MS)
        return () => clearTimeout(timer)
      }, [active, loading, busy, error, autoToggling, visible, autoRun, seq, sessionId])

      if (!active) return null
      if (visible !== null && (visible.status === 'dismissed' || visible.status === 'answered' || visible.status === 'unavailable')) {
        return null
      }

      const dismiss = () => {
        if (busy !== null || autoToggling) return
        setData({ status: 'dismissed', throughSeq: seq })
        setAskError(null)
        if (autoRun?.enabled) {
          applyAutoRun({ enabled: false, remaining: autoRun.remaining, limit: autoRun.limit })
        }
        Promise.resolve(api.dismiss(seq))
          .then((result) => {
            if (result?.autoRun) applyAutoRun(result.autoRun)
          })
          .catch(() => {})
      }

      const refresh = () => {
        if (loading || busy !== null || autoToggling) return
        setLoading(true)
        setError(null)
        setAskError(null)
        setAnnouncement({ key: 'refreshing', count: 0 })
        setRequest(current => ({ force: true, nonce: current.nonce + 1 }))
      }

      const retry = () => {
        if (loading || autoToggling) return
        setLoading(true)
        setError(null)
        setAskError(null)
        setAnnouncement({ key: 'refreshing', count: 0 })
        setRequest(current => ({ force: true, nonce: current.nonce + 1 }))
      }

      const ask = (group, index, mode) => {
        if (loading || busy !== null || autoToggling) return
        setBusy(mode === 'all' ? 'all' : `${group}:${index}`)
        setAskError(null)
        Promise.resolve()
          .then(() => api.ask(seq, group, index, mode))
          .then((result) => {
            if (result?.autoRun) applyAutoRun(result.autoRun)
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

      const toggleAuto = (next) => {
        if (autoToggling || busy !== null) return
        if (next) {
          if (loading || error !== null || visible?.status !== 'ok') return
          if (!Array.isArray(visible.nextSteps) || visible.nextSteps.length === 0) return
        }
        setAutoToggling(true)
        setAskError(null)
        Promise.resolve()
          .then(() => api.setAutoRun(next))
          .then((result) => {
            if (result?.autoRun) applyAutoRun(result.autoRun)
            else if (!next && autoRun?.enabled) {
              applyAutoRun({ enabled: false, remaining: autoRun.remaining, limit: autoRun.limit })
            }
            if (result?.status !== 'ok') {
              setAskError('autoRunFailed')
              if (!result?.autoRun || (next === false && result.autoRun.enabled === true)) failClosedAutoRun()
              return
            }
            if (next) {
              setAnnouncement({ key: 'autoRunAnnounce', count: result.autoRun?.remaining ?? AUTO_RUN_LIMIT })
            } else {
              setAnnouncement(null)
            }
          })
          .catch(() => {
            setAskError('autoRunFailed')
            failClosedAutoRun()
          })
          .finally(() => setAutoToggling(false))
      }

      const showAutoRun = visible?.status === 'ok' || autoRun?.enabled === true
      const canAutoRun = visible?.status === 'ok'
        && Array.isArray(visible.nextSteps) && visible.nextSteps.length > 0
      const autoDisabled = autoToggling || busy !== null
        || (autoRun?.enabled !== true && (loading || error !== null || !canAutoRun))
      const header = h('div', { className: 'dsh-fu-head' },
        h('span', { className: 'dsh-fu-spark' }, h(SparkleIcon)),
        h('span', { className: 'dsh-fu-title' }, t('title')),
        h('span', { className: 'dsh-fu-hint' }, t('hint')),
        h('span', { className: 'dsh-fu-grow' }),
        showAutoRun
          ? h('label', {
              className: `dsh-fu-auto${autoRun?.enabled ? ' is-on' : ''}${autoDisabled ? ' is-disabled' : ''}`,
              title: t('autoRunHint'),
            },
            h('input', {
              type: 'checkbox', role: 'switch', checked: autoRun?.enabled === true, disabled: autoDisabled,
              'aria-label': t(autoRun?.enabled ? 'autoRunAriaOn' : 'autoRunAria'),
              onChange: event => toggleAuto(event.target.checked),
            }),
            h('span', { className: 'dsh-fu-switch', 'aria-hidden': true }),
            h('span', null, autoRun?.enabled ? t('autoRunProgress', { count: autoRun.remaining }) : t('autoRun')))
          : null,
        visible?.status === 'ok'
          ? h('button', {
              type: 'button', className: 'dsh-fu-iconbtn',
              title: loading ? t('refreshing') : t('refresh'),
              'aria-label': loading ? t('refreshing') : t('refresh'),
              'aria-disabled': loading || busy !== null || autoToggling ? 'true' : undefined,
              disabled: busy !== null || autoToggling,
              onClick: refresh,
            }, loading ? h(Spinner) : h(RefreshIcon))
          : null,
        h('button', {
          type: 'button', className: 'dsh-fu-iconbtn', title: t('dismiss'), 'aria-label': t('dismiss'),
          disabled: busy !== null || autoToggling, onClick: dismiss,
        }, h(CloseIcon)),
      )

      if (visible?.status === 'ok') {
        const learn = Array.isArray(visible.learn) ? visible.learn : []
        const nextSteps = Array.isArray(visible.nextSteps) ? visible.nextSteps : []
        const total = learn.length + nextSteps.length
        const disabled = loading || busy !== null || autoToggling
        return h('section', {
          className: 'dsh-fu-card dsh-fu-reveal', 'aria-label': t('title'),
          'aria-busy': loading || autoToggling ? 'true' : undefined,
          'data-contextual-followups': String(seq),
        },
        h('style', null, css),
        h('span', {
          className: 'dsh-fu-sr', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
        }, announcement === null ? '' : t(announcement.key, announcement.count > 0 ? { count: announcement.count } : undefined)),
        header,
        h('div', { className: 'dsh-fu-body' },
          h('div', { className: 'dsh-fu-groups' },
            learn.length > 0
              ? h('div', {
                  className: 'dsh-fu-group', role: 'group', 'aria-label': t('learnTitle'), 'data-group': 'learn',
                },
                h('div', { className: 'dsh-fu-grouptitle' },
                  t('learnTitle'), h('span', { className: 'dsh-fu-groupcount' }, String(learn.length))),
                h('div', { className: 'dsh-fu-chips' },
                  ...learn.map((question, index) => h('button', {
                    key: `${index}:${question}`, type: 'button', className: 'dsh-fu-chip', disabled,
                    onClick: () => ask('learn', index, 'one'),
                  }, question))))
              : null,
            nextSteps.length > 0
              ? h('div', {
                  className: 'dsh-fu-group', role: 'group', 'aria-label': t('nextTitle'), 'data-group': 'nextSteps',
                },
                h('div', { className: 'dsh-fu-grouptitle dsh-fu-grouptitle-next' },
                  t('nextTitle'), h('span', { className: 'dsh-fu-groupcount' }, String(nextSteps.length))),
                h('div', { className: 'dsh-fu-chips' },
                  ...nextSteps.map((question, index) => h('button', {
                    key: `${index}:${question}`, type: 'button',
                    className: `dsh-fu-chip${index === 0 ? ' dsh-fu-chiprecommended' : ''}`,
                    'data-recommended': index === 0 ? 'true' : undefined,
                    disabled, onClick: () => ask('nextSteps', index, 'one'),
                  },
                  index === 0
                    ? h('span', { className: 'dsh-fu-rec' }, h(StarIcon), h('span', null, t('recommended')))
                    : null,
                  h('span', { className: 'dsh-fu-chiptext' }, question)))))
              : null,
          ),
          total > 1
            ? h('div', { className: 'dsh-fu-allrow' },
                h('button', {
                  type: 'button', className: 'dsh-fu-chip dsh-fu-chipall', disabled,
                  'aria-label': t('askAllAria', { count: total }), onClick: () => ask(null, -1, 'all'),
                }, h(AskAllIcon), h('span', null, t('askAll')), h('span', { className: 'dsh-fu-count' }, String(total))))
            : null,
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
            ask: (throughSeq, group, index, mode) =>
              callHost(ctx, 'ask', { sessionId, throughSeq, group, index, mode }),
            dismiss: (throughSeq) =>
              callHost(ctx, 'dismiss', { sessionId, throughSeq }),
            setAutoRun: (enabled) =>
              callHost(ctx, 'setAutoRun', { sessionId, enabled }),
            autoAdvance: (throughSeq) =>
              callHost(ctx, 'autoAdvance', { sessionId, throughSeq }),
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
