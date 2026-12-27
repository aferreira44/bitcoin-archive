# Changelog

Notable changes to The Bitcoin Archive. Releases follow semantic versioning and are tagged on
GitHub.

## [Unreleased]

### Added

- Playwright interaction tests in `tests/e2e/interactions.spec.ts` covering comparator query
  strings, timeline filters, entry deep links and people/bookmark hash links.

### Changed

- Refreshed `docs/screenshots/timeline.png` after the v0.2.0 timeline refinement.
- Rewrote the `DESIGN.md` overview as a factual specification instead of a manifesto.

## [0.2.0] - 2026-12-26

### Added

- Sticky timeline command bar with `All / Releases / Events` scope, era jump navigation,
  scroll-spy, `Topics` popover, single sort toggle and visible counter.
- Conditional active-filter sub-row with wrapping pills and Reset.
- Shallow URL state for shareable entries and active filters without reloading or losing scroll
  position.
- Era-grouped timeline with fixed year alignment, J/K navigation and preserved mobile sheet.

### Changed

- Graphite surface palette with Bitcoin Orange primary actions and dark detail scrollbars.
- Upgraded `lucide-react` and `@vitejs/plugin-react`.

## [0.1.0] - 2026-12-22

### Added

- Initial release: 39 client releases, 55 historical dates, 101 people, 77 BIPs, 59 glossary
  terms, 35 comparator capabilities, 61 curated bookmarks and 486 source citations.
- Seven routes: timeline, people, BIPs, glossary, comparator, source audit and bookmarks.
- Static prerendering for all routes with Vercel configuration in `vercel.json`.
- Data-invariant tests, desktop and mobile Playwright smoke tests, CI on Node.js 26 LTS with
  dependency audit, weekly external link checking and Dependabot.
