# Changelog

All notable changes to dsh-contextual-followups are documented here. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
uses [Semantic Versioning](https://semver.org/).

## [1.2.0] - 2026-12-27

### Added

- Split the turn-tail card into **Learn & clarify** and **Best next steps**,
  each requesting up to `maxSuggestions` entries (three by default): questions
  that reduce genuine knowledge uncertainty, and optimization actions ordered
  best-first.
- Mark the single best next step as **Recommended** and place it at the front.
- Add an off-by-default **Auto best step ×3** switch. When enabled, the card
  sends only the recommended next step, continues with each new answer's
  recommendation, shows the remaining automatic sends, and stops after three
  successful sends per activation. Switching off, a manual card choice, Ask
  all or hiding the card stops future automatic sends.
- Add Host `setAutoRun` and `autoAdvance` Remote methods with a per-session
  in-memory budget. Auto-run advances only while a ready card is active for the
  latest completed turn.
- Add Host tests for the grouped cache, three-send budget, budget reset,
  manual override, stale turns, no-next-step state and refused prompts.
- Add fresh English and Chinese card captures and redesigned README heroes for
  the grouped card and active auto-run state.

### Changed

- The auxiliary model now returns strict JSON with `learn`, `nextSteps` and
  `recommended`. The parser deduplicates across both groups, limits each group
  separately, resolves integer or string recommendations, moves the chosen
  step to the front, and rejects the legacy single-list shape.
- `maxSuggestions` now limits each group rather than the total. **Ask all**
  sends learning questions first, then best next steps, as one numbered
  message.
- Manual card sends stop automation without consuming the automatic budget.
- Updated README, Chinese README, deep-dive notes, storefront copy and
  screenshots. Removed the outdated single-list demo video, flow diagrams and
  superseded captures.
- Test suite is now 17 tests across grouped core behaviour and Host auto-run.

## [1.1.0] - 2026-12-27

### Changed

- Added DeepSeek Harness 0.4 support. `engines.dsh` is now `^0.4.0-rc.1`
  (previously `^0.3.0-rc.4`).
- Verified the Host service, the turn-tail card, model-selected follow-ups and
  sending a chosen question through the session prompt queue on DSH 0.4.0-rc.1.
- Updated README compatibility badges, requirements and flow diagram labels for
  DSH 0.4; removed version-specific claims from demo capture captions.

### Notes

- Reviewed the installed DSH 0.4 upgrade guides. The Host and browser surfaces
  this plugin uses remain compatible; no runtime source changes were required.

## [1.0.1] - 2026-12-26

### Changed

- Rebuilt the README as a professional English document and added a matching
  Simplified Chinese version (`README.zh-CN.md`).
- Added real bilingual UI captures, a "How it works" diagram, hero banners, a
  30-second MP4 demo and GIF preview for both languages.
- Added a raster storefront icon (`assets/icon-180.png`) and `screenshots.json`
  with five curated English captures; included the new docs and metadata in the
  npm file list.
- Fixed the garbled characters in the original README’s configuration ranges and
  Chinese summary.

The runtime, defaults and public behaviour are unchanged from 1.0.0.

## [1.0.0] - 2026-12-25

### Added

- Initial release: up to three context-aware follow-up suggestions below the
  latest completed DSH answer, with one-click send, Ask all, Regenerate and Hide
  for this turn.
- Host-side selection service, dependency-free selection helpers and the
  `conversation.chat.turnTail` browser card in eight UI locales.
