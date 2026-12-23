# Contributing

The Bitcoin Archive is a static, data-driven site. Corrections, additional sources, and missing
entries are welcome when they can be verified.

## Data changes

The TypeScript files in `src/data/` are the single source of truth. Use the existing schema and
keep IDs stable so links and cross-references continue to resolve:

| File                       | What it contains                                          |
| -------------------------- | --------------------------------------------------------- |
| `src/data/releases.ts`     | Client releases, release notes, BIPs, removals and people |
| `src/data/events.ts`       | Historical dates, facts, sources, BIPs and people         |
| `src/data/people.ts`       | Profiles, categories, facts and sources                   |
| `src/data/bips.ts`         | BIP titles, layers, statuses, authors and profile links   |
| `src/data/glossary.ts`     | Terms, aliases, definitions, related terms and BIPs       |
| `src/data/capabilities.ts` | Curated rows for the release comparator                   |
| `src/data/bookmarks.ts`    | Curated tools and websites for the bookmarks page         |
| `src/data/history.ts`      | Pre-git archives, first commits and repository links      |

A few rules keep the derived indices honest:

- Link people to an event through `people` and to a release through `peopleIds`; do not maintain
  separate per-person lists.
- Link a BIP author to a profile with `personId`; BIP authorship is derived from that field.
- A removal’s optional `origin` must point to the release where the item was introduced.
- Every release, event and person entry should cite at least one valid `http(s)` source.
- Bookmark links must not contain affiliate or referral parameters, and bookmarks are separate from
  the cited sources audited on `/sources`.
- Do not commit Bitcoin Core binaries, source archives or other large third-party files.

## Local checks

Prerequisites: Node.js 26 LTS or newer and npm.

```sh
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run test:e2e
```

`npm run test:e2e` builds the static site and runs the Playwright smoke tests in desktop and mobile
viewports. Run `npm run format` if Prettier reports formatting differences.

## Pull requests

- Keep each pull request focused on one correction or feature.
- Include the source URLs for every factual change in the pull request description.
- Run the checks above before requesting review.
- If a change affects the public UI, include a screenshot or a short description of the affected
  routes.

For security reports, please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.
