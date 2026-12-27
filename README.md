# The Bitcoin Archive

![The Bitcoin Archive timeline](docs/screenshots/timeline.png)

[![CI](https://github.com/aferreira44/bitcoin-archive/actions/workflows/ci.yml/badge.svg)](https://github.com/aferreira44/bitcoin-archive/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%3E%3D26-5FA04E?logo=nodedotjs&logoColor=white)

**Live site:** [bitcoin-archive.vercel.app](https://bitcoin-archive.vercel.app)

**From Satoshi to Core** — a sourced, read-only archive of Bitcoin client history, from the
pre-git code archives and Satoshi's 0.1 client in 2009 to Bitcoin Core 32.1.

Bitcoin's early history is scattered across release notes, GitHub tags, mailing lists, BIP headers
and forum archives. This project puts the verifiable record in one place: **39 releases**, **55
historical dates**, **101 people**, **77 BIPs**, **59 glossary terms**, **35 comparable
capabilities**, **61 curated bookmarks** and a local audit of **486 source citations** (395 unique
URLs).

It is a TanStack Start + React + Tailwind CSS v4 application. All content lives in typed
TypeScript data files; there is no database, accounts, API keys or required environment
configuration.

## Quickstart

Prerequisites: **Node.js 26 LTS or newer** and npm.

```sh
npm ci
npm run dev        # http://localhost:8080
```

Run the same checks used before publishing:

```sh
npm run typecheck    # strict TypeScript, no emit
npm run lint         # ESLint, zero errors or warnings
npm run format:check # Prettier formatting check
npm audit --audit-level=high # dependency audit
npm test             # archive data invariants
npm run build        # prerenders all routes and writes static files to dist/client
npm run test:e2e     # builds and runs Playwright smoke tests (desktop + mobile)
npm run preview      # serves the production build at http://127.0.0.1:8081
```

`npm test` runs against the real datasets and fails if an ID is duplicated, a release, person,
BIP, removal or glossary reference does not resolve, a date is invalid or out of order, a citation
fails the local source audit, or a bookmark is malformed. `npm run test:e2e` checks all seven pages
in Chromium at 1440×900 and 390×844 for titles, headings, console errors and horizontal overflow,
plus comparator query strings, timeline filters, entry deep links and people/bookmark hash links.

## Deployment

The site is live at [bitcoin-archive.vercel.app](https://bitcoin-archive.vercel.app) and is fully
static. `npm run build` uses TanStack Start prerendering for all seven routes and writes the
deployable site to `dist/client`; the server bundle in `dist/server` is not required.

Vercel is configured in `vercel.json`:

- install command: `npm ci`
- build command: `npm run build`
- output directory: `dist/client`
- clean URLs for routes such as `/people` and `/bookmarks`

No environment variables, secrets or server runtime are needed. To deploy manually, link the
project and run `vercel --prod` from the repository root.

For the GitHub repository card, upload `docs/github-social-preview.jpg` (1280×640) under
**Settings → Social preview**. `public/og.jpg` remains the 1200×630 Open Graph image served by the
site.

## Tests and CI

- `.github/workflows/ci.yml` runs on pushes to `main` and pull requests: install, dependency audit,
  typecheck, lint, formatting check, data-invariant tests, static build, and Playwright smoke tests
  on Node 26 LTS.
- `.github/workflows/link-check.yml` runs weekly and on demand. It exports every external URL from
  the data files and checks them with lychee; it never runs on pull requests.
- `.github/dependabot.yml` keeps npm packages and GitHub Actions up to date.

## Pages

| Route        | What it contains                                                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`          | The timeline: releases and historical dates interleaved by date, with era/type/incident filters, search, supported branches, release details, BIPs, removals, people and sources, plus the pre-git origin section. |
| `/people`    | 101 profiles and pseudonyms in 8 categories, with multi-term search, A–Z index, BIPs authored, linked dates and releases, and direct profile links such as `/people#ava-chow`.                                     |
| `/bips`      | 77 BIPs (71 cited in the archive) with layer, status, authors linked to profiles, first release, later citations and links to the proposal text.                                                                   |
| `/glossary`  | 59 terms across 7 categories with aliases, tooltip definitions, longer explanations, related terms, BIPs and release links. Inline annotations appear in entry text on desktop and link to the glossary on mobile. |
| `/compare`   | A two-release comparator with shareable query strings such as `/compare?a=0.13.0&b=32.1`, BIPs entering the interval, removals and a curated capability matrix.                                                    |
| `/sources`   | All 486 citations grouped into 395 normalized URLs, with local checks for missing, invalid, duplicated and equivalent URLs. The audit makes no network requests.                                                   |
| `/bookmarks` | 61 curated tools and websites in 10 categories, with search, tags, usage notes and direct links such as `/bookmarks#bookmark-sparrow-wallet`. No affiliate or referral links.                                      |

## Architecture and invariants

```text
src/data/*.ts                  single source of truth
      │
      ▼
src/lib/archive-index.ts       derived indices, relationships, source audit
      │
      ├──────────────┐
      ▼              ▼
src/routes/*     src/components/*
(7 pages)        (shared UI)
```

The data files are the only place records are maintained. `src/lib/archive-index.ts` derives every
cross-reference instead of storing duplicate lists:

- **People ↔ timeline** — events list person IDs in `people`; releases list them in `peopleIds`.
  Profiles and indices derive every linked date and release from those two fields.
- **BIPs ↔ people ↔ releases** — BIP metadata comes from proposal headers, with optional
  `personId` links to profiles. Release citations and dates are aggregated by BIP number.
- **Removals** — a removal records the release where it happened and an optional `origin` pointing
  to the release that introduced it. The origin shows it under “No longer exists” and the removal
  shows under “Removed in this release”.
- **Sources** — URLs are normalized locally (lowercase host, drop `www.`, fragments, `utm_*`
  parameters and trailing slashes, sort query parameters, treat `http` and `https` as equivalent)
  and grouped without any network request.
- **BIP attribution** — follows Bitcoin Core's own `doc/bips.md` from tag `v32.1`, cross-checked
  against each tag. Before `v0.11.0`, the list comes from the release notes; divergences are called
  out in the entry.
- **Capabilities** — the 35-row comparator matrix is curated, not inferred from source code. Each
  row points to release IDs and BIP numbers that are validated by the test suite.
- **Bookmarks** — a separate curated shelf, not part of the audited citation graph; links carry no
  affiliate or referral parameters.

Intentional non-goals: this is not the official Bitcoin Core site, it does not distribute binaries
or source archives, and it does not claim to check external links for liveness. The `/sources` audit
is deterministic and local; the scheduled link-check workflow in `.github/workflows/link-check.yml`
is separate and never blocks pull requests.

## Project structure

```text
src/
  components/
    archive-app.tsx      # timeline page: hero, branches, timeline, detail views
    archive-ui.tsx       # shared hero, filters, search, stat cells, footer
    glossary-text.tsx    # inline glossary annotations
    origin-section.tsx   # pre-git code archives and first commits
    site-header.tsx      # brand, search and section navigation
    tooltip.tsx          # accessible tooltip primitive
    tones.ts             # semantic tone classes
  data/
    releases.ts          # releases: text, links, BIPs, removals, people
    events.ts            # historical dates: category, facts, sources, people
    bips.ts              # BIP metadata: title, layer, status, authors
    people.ts            # profiles, categories, facts and sources
    glossary.ts          # terms, aliases, categories and cross-references
    capabilities.ts      # curated capability matrix for /compare
    bookmarks.ts         # curated tools and websites for /bookmarks
    history.ts           # pre-git archives, first commits and repository links
  lib/
    archive-index.ts     # derived indices, source audit and comparison logic
    archive-index.test.ts # data-invariant tests
    error-component.tsx  # route error boundary
    glossary-text.ts     # pure glossary segmentation logic
  routes/
    __root.tsx           # document head, fonts and page shell
    index.tsx            # timeline (/)
    people.tsx           # people index (/people)
    bips.tsx             # BIPs index (/bips)
    glossary.tsx         # glossary (/glossary)
    compare.tsx          # release comparator (/compare)
    sources.tsx          # source audit (/sources)
    bookmarks.tsx        # curated links (/bookmarks)
  router.tsx             # TanStack Router setup and query-string handling
  styles.css             # Tailwind v4 theme and design tokens
docs/
  origin-2008-2009.md    # full investigation of the pre-git archives
  github-social-preview.jpg # 1280×640 GitHub social preview asset
  screenshots/           # screenshots used in this README
scripts/
  export-external-links.ts # collects every external URL for the link checker
tests/e2e/
  smoke.spec.ts          # desktop and mobile Playwright smoke tests
  interactions.spec.ts   # filters, comparator query strings and deep links
public/
  favicon.svg
  og.jpg                 # 1200×630 Open Graph card
.github/
  workflows/ci.yml       # typecheck, lint, format, tests, build, Playwright
  workflows/link-check.yml # scheduled external link audit
  ISSUE_TEMPLATE/data-correction.yml
  dependabot.yml
CONTRIBUTING.md
SECURITY.md
playwright.config.ts
vercel.json              # static Vercel deployment configuration
DESIGN.md                # visual system specification
CHANGELOG.md             # release history
```

To change release text, edit `src/data/releases.ts`; for a historical date, `src/data/events.ts`;
for a person, `src/data/people.ts`; for a glossary term, `src/data/glossary.ts`; for a bookmark,
`src/data/bookmarks.ts`. New BIPs go in `src/data/bips.ts`, and comparator rows in
`src/data/capabilities.ts`. Run `npm test` after any data change.

## A short history of the origin

For almost a year Bitcoin had no public repository. It travelled by email and through archives
that were lost and reappeared years later:

- **Oct 31, 2008** — the white paper is published on the Cryptography mailing list.
- **Jan 9, 2009** — the v0.1.0 client is released; Satoshi announces it the day before.
- **Aug 30, 2009** — SVN r1 and GitHub's root commit `4405b78` import the v0.1.5 snapshot in
  Martti Malmi's first commit. It is not Satoshi's first code; Satoshi's first surviving commit is
  `5210998` on Oct 21, 2009.
- **Sep 13, 2011** — SourceForge SVN closes at r252: “Development has moved to github”.

The full investigation, with hashes, file counts and primary sources, is in
[`docs/origin-2008-2009.md`](docs/origin-2008-2009.md).

## Sources

- [Satoshi Nakamoto Institute — code](https://satoshi.nakamotoinstitute.org/code/)
- [v0.1.0 announcement, Jan 8, 2009](https://www.metzdowd.com/pipermail/cryptography/2009-January/014994.html)
- [BitcoinTalk — November 2008 pre-release](https://bitcointalk.org/index.php?topic=382374.0)
- [BitcoinTalk — Hal Finney's copy of v0.1.0](https://bitcointalk.org/index.php?topic=68121.0)
- [SVN r1 on SourceForge](https://sourceforge.net/p/bitcoin/code/1/tree/)
- [Root commit on GitHub](https://github.com/bitcoin/bitcoin/commit/4405b78d6059e536c36974088a8ed4d9f0f29898)
- [bitcoin/bips — BIP texts and headers](https://github.com/bitcoin/bips)

## Contributing

Corrections with sources are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the data model,
source requirements and local checks. For security issues, follow [SECURITY.md](SECURITY.md) rather
than opening a public issue.

## License and provenance

The code and original prose in this repository are released under the [MIT License](LICENSE).
Quoted release notes, BIP texts and other third-party material remain the property of their
respective authors and are attributed with links to their original sources. Bitcoin Core binaries
and source archives are not distributed here; the local `sources/` directory used during research
is ignored and is not part of the repository.
