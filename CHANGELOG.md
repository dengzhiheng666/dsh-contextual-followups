# Changelog

All notable changes to dsh-contextual-followups are documented here. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
uses [Semantic Versioning](https://semver.org/).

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
