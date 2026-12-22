import { BIPS, BIP_LAYERS, bipTitle, bipUrl, type BipInfo, type BipLayer } from "@/data/bips";
import { RELEASES, type Release, type Removal } from "@/data/releases";
import { EVENTS, type HistoryEvent } from "@/data/events";
import { PEOPLE, PEOPLE_BY_ID, type Person } from "@/data/people";
import { CAPABILITIES, CAPABILITY_GROUPS, type Capability } from "@/data/capabilities";

/**
 * Derived indices for the archive. Everything here is computed from the data files
 * (`releases.ts`, `events.ts`, `bips.ts`, `people.ts`), which remain the single source
 * of truth. No list in this module should be maintained by hand when it can be derived.
 */

// ── Releases ↔ dates / removals ──────────────────────────────────────────────

export type ReleaseRef = { release: Release; note?: string };

export const RELEASES_BY_ID = new Map(RELEASES.map((release) => [release.id, release]));
export const RELEASE_ORDER = new Map(RELEASES.map((release, index) => [release.id, index]));

export const EVENTS_BY_RELEASE = new Map<string, HistoryEvent[]>();
for (const event of EVENTS) {
  if (!event.releaseId) continue;
  const list = EVENTS_BY_RELEASE.get(event.releaseId) ?? [];
  list.push(event);
  EVENTS_BY_RELEASE.set(event.releaseId, list);
}

export type RemovalOrigin = { removal: Removal; removedIn: Release };

/** Things that entered a release and no longer exist, indexed by the release they came from. */
export const REMOVALS_BY_ORIGIN = new Map<string, RemovalOrigin[]>();
for (const release of RELEASES) {
  for (const removal of release.removed ?? []) {
    if (!removal.origin) continue;
    const list = REMOVALS_BY_ORIGIN.get(removal.origin) ?? [];
    list.push({ removal, removedIn: release });
    REMOVALS_BY_ORIGIN.set(removal.origin, list);
  }
}

/** Releases between two release ids (inclusive of `to`, exclusive of `from`). */
export function releasesBetween(fromId: string, toId: string): Release[] {
  const from = RELEASE_ORDER.get(fromId);
  const to = RELEASE_ORDER.get(toId);
  if (from === undefined || to === undefined || from >= to) return [];
  return RELEASES.slice(from + 1, to + 1);
}

// ── BIPs ─────────────────────────────────────────────────────────────────────

export type BipReleaseCitation = { release: Release; note?: string };

export type BipEntry = {
  number: number;
  info: BipInfo;
  label: string;
  title: string;
  url: string;
  layer: BipLayer;
  /** Release entries that cite this BIP, in release order. */
  releases: BipReleaseCitation[];
  /** Historical dates that cite this BIP, in date order. */
  events: HistoryEvent[];
  /** First release entry that cites the BIP — the release where it enters the archive. */
  introduced: BipReleaseCitation | null;
  /** Further release entries that list the same BIP (e.g. a later reassignment). */
  alsoCited: BipReleaseCitation[];
  authors: { name: string; person?: Person }[];
  /** Authors that exist in the people index, in BIP author order. */
  persons: Person[];
  /** Years in which the BIP is cited, sorted. */
  years: number[];
};

const bipCitations = new Map<number, { releases: BipReleaseCitation[]; events: HistoryEvent[] }>();
for (const number of Object.keys(BIPS).map(Number)) {
  bipCitations.set(number, { releases: [], events: [] });
}
for (const release of RELEASES) {
  for (const bip of release.bips) {
    const bucket = bipCitations.get(bip.number);
    if (!bucket) continue;
    bucket.releases.push({ release, note: bip.note });
  }
}
for (const event of EVENTS) {
  for (const number of event.bips ?? []) {
    bipCitations.get(number)?.events.push(event);
  }
}

export const BIP_ENTRIES: BipEntry[] = Object.keys(BIPS)
  .map(Number)
  .sort((a, b) => a - b)
  .map((number) => {
    const info = BIPS[number];
    const bucket = bipCitations.get(number) ?? { releases: [], events: [] };
    const events = [...bucket.events].sort((a, b) =>
      a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
    );
    const authors = info.authors.map((author) => ({
      name: author.name,
      person: author.personId ? PEOPLE_BY_ID.get(author.personId) : undefined,
    }));
    const persons: Person[] = [];
    for (const author of authors) {
      if (author.person && !persons.some((person) => person.id === author.person!.id)) {
        persons.push(author.person);
      }
    }
    const years = [
      ...new Set([
        ...bucket.releases.map(({ release }) => Number(release.date.slice(0, 4))),
        ...events.map((event) => Number(event.date.slice(0, 4))),
      ]),
    ].sort((a, b) => a - b);
    return {
      number,
      info,
      label: `BIP ${number}`,
      title: bipTitle(number),
      url: bipUrl(number),
      layer: info.layer,
      releases: bucket.releases,
      events,
      introduced: bucket.releases[0] ?? null,
      alsoCited: bucket.releases.slice(1),
      authors,
      persons,
      years,
    };
  });

export const BIP_ENTRIES_BY_NUMBER = new Map(BIP_ENTRIES.map((entry) => [entry.number, entry]));

/** BIPs cited in at least one release or historical date. */
export const CITED_BIP_ENTRIES = BIP_ENTRIES.filter(
  (entry) => entry.releases.length > 0 || entry.events.length > 0,
);

/** BIPs that are in the reference list but not cited in any archive entry. */
export const UNCITED_BIP_ENTRIES = BIP_ENTRIES.filter(
  (entry) => entry.releases.length === 0 && entry.events.length === 0,
);

/** Person id → BIPs authored, derived from `BipAuthor.personId`. */
export const BIPS_BY_PERSON = new Map<string, BipEntry[]>();
for (const entry of BIP_ENTRIES) {
  for (const person of entry.persons) {
    const list = BIPS_BY_PERSON.get(person.id) ?? [];
    list.push(entry);
    BIPS_BY_PERSON.set(person.id, list);
  }
}

export type BipAuthorSummary = {
  name: string;
  person?: Person;
  bips: BipEntry[];
};

/** Every author listed in the BIP headers, with the BIPs they authored and their profile, if any. */
export const BIP_AUTHORS: BipAuthorSummary[] = (() => {
  const byName = new Map<string, BipAuthorSummary>();
  for (const entry of BIP_ENTRIES) {
    for (const author of entry.authors) {
      const current = byName.get(author.name) ?? {
        name: author.name,
        person: author.person,
        bips: [],
      };
      if (!current.person && author.person) current.person = author.person;
      current.bips.push(entry);
      byName.set(author.name, current);
    }
  }
  return [...byName.values()].sort(
    (a, b) => b.bips.length - a.bips.length || a.name.localeCompare(b.name, "en"),
  );
})();

export const BIPS_BY_LAYER = BIP_LAYERS.map((layer) => ({
  layer,
  entries: BIP_ENTRIES.filter((entry) => entry.layer === layer),
})).filter((group) => group.entries.length > 0);

export const BIP_STATUSES = [...new Set(BIP_ENTRIES.map((entry) => entry.info.status))].sort();

/** BIP numbers cited by a release, in archive order. */
export function bipsIntroducedIn(release: Release): BipEntry[] {
  return release.bips.flatMap((ref) => BIP_ENTRIES_BY_NUMBER.get(ref.number) ?? []);
}

/** BIPs whose first cited release is the given release. */
export function bipsEnteringIn(release: Release): BipEntry[] {
  return release.bips.flatMap((ref) => {
    const entry = BIP_ENTRIES_BY_NUMBER.get(ref.number);
    return entry?.introduced?.release.id === release.id ? [entry] : [];
  });
}

// ── People ↔ dates / releases ────────────────────────────────────────────────

export const EVENTS_BY_PERSON = new Map<string, HistoryEvent[]>();
for (const event of EVENTS) {
  for (const id of event.people ?? []) {
    const list = EVENTS_BY_PERSON.get(id) ?? [];
    list.push(event);
    EVENTS_BY_PERSON.set(id, list);
  }
}
for (const list of EVENTS_BY_PERSON.values()) {
  list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export const RELEASES_BY_PERSON = new Map<string, Release[]>();
for (const release of RELEASES) {
  for (const id of release.peopleIds ?? []) {
    const list = RELEASES_BY_PERSON.get(id) ?? [];
    list.push(release);
    RELEASES_BY_PERSON.set(id, list);
  }
}
for (const list of RELEASES_BY_PERSON.values()) {
  list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

// ── Sources ──────────────────────────────────────────────────────────────────

export type SourceKind = "release" | "event" | "person";

export type SourceCitation = {
  kind: SourceKind;
  id: string;
  /** Title of the entry that cites the link (release version + kicker, date title, person name). */
  title: string;
  /** Optional context, like the label used by the entry. */
  label: string;
  /** URL exactly as written in the data file. */
  url: string;
};

export type InvalidSource = {
  citation: SourceCitation;
  reason: string;
};

export type SourceGroup = {
  /** Normalized URL used as the grouping key. */
  key: string;
  /** URLs exactly as written in the data files (more than one means equivalent forms). */
  rawUrls: string[];
  citations: SourceCitation[];
  count: number;
  labels: string[];
  hosts: string[];
  /** True when the same entry cites this URL more than once. */
  repeatedWithinEntry: boolean;
};

/**
 * Normalizes a URL for grouping: lowercases the host, drops `www.`, fragments, `utm_*`
 * parameters and trailing slashes, sorts the remaining query parameters and treats
 * `http://` and `https://` as the same link. No network request is made.
 */
export function normalizeSourceUrl(raw: string): { key: string; host: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const params = [...url.searchParams.entries()]
    .filter(([name]) => !name.toLowerCase().startsWith("utm_"))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const search = new URLSearchParams(params).toString();
  let pathname = url.pathname.replace(/\/+$/, "");
  if (!pathname) pathname = "/";
  const key = `${host}${pathname}${search ? `?${search}` : ""}`;
  return { key, host };
}

const SOURCE_CITATIONS: SourceCitation[] = [
  ...RELEASES.flatMap((release) =>
    release.sources.map((source) => ({
      kind: "release" as const,
      id: release.id,
      title: `${release.product} ${release.version} — ${release.kicker}`,
      label: source.label,
      url: source.url,
    })),
  ),
  ...EVENTS.flatMap((event) =>
    event.sources.map((source) => ({
      kind: "event" as const,
      id: event.id,
      title: event.title,
      label: source.label,
      url: source.url,
    })),
  ),
  ...PEOPLE.flatMap((person) =>
    person.sources.map((source) => ({
      kind: "person" as const,
      id: person.id,
      title: person.name,
      label: source.label,
      url: source.url,
    })),
  ),
];

export const SOURCE_GROUPS: SourceGroup[] = (() => {
  const groups = new Map<string, SourceGroup>();
  for (const citation of SOURCE_CITATIONS) {
    const normalized = normalizeSourceUrl(citation.url);
    if (!normalized) continue;
    let group = groups.get(normalized.key);
    if (!group) {
      group = {
        key: normalized.key,
        rawUrls: [],
        citations: [],
        count: 0,
        labels: [],
        hosts: [normalized.host],
        repeatedWithinEntry: false,
      };
      groups.set(normalized.key, group);
    }
    group.citations.push(citation);
    group.count += 1;
    if (!group.rawUrls.includes(citation.url)) group.rawUrls.push(citation.url);
    if (!group.labels.includes(citation.label)) group.labels.push(citation.label);
  }
  for (const group of groups.values()) {
    const seen = new Set<string>();
    for (const citation of group.citations) {
      const id = `${citation.kind}:${citation.id}`;
      if (seen.has(id)) {
        group.repeatedWithinEntry = true;
        break;
      }
      seen.add(id);
    }
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key, "en"));
})();

export const INVALID_SOURCES: InvalidSource[] = (() => {
  const invalid: InvalidSource[] = [];
  for (const citation of SOURCE_CITATIONS) {
    if (normalizeSourceUrl(citation.url)) continue;
    invalid.push({
      citation,
      reason: citation.url.trim() ? "Not a valid http(s) URL" : "Empty URL",
    });
  }
  return invalid;
})();

export const SOURCE_GROUPS_BY_KEY = new Map(SOURCE_GROUPS.map((group) => [group.key, group]));

/** Groups whose original URLs differ only after normalization. */
export const EQUIVALENT_SOURCE_GROUPS = SOURCE_GROUPS.filter((group) => group.rawUrls.length > 1);

/** Groups cited more than once. */
export const REPEATED_SOURCE_GROUPS = SOURCE_GROUPS.filter((group) => group.count > 1);

/** Groups where a single entry cites the same URL twice. */
export const SELF_REPEATED_SOURCE_GROUPS = SOURCE_GROUPS.filter(
  (group) => group.repeatedWithinEntry,
);

export type EntryWithoutSources = {
  kind: SourceKind;
  id: string;
  title: string;
};

export const ENTRIES_WITHOUT_SOURCES: EntryWithoutSources[] = [
  ...RELEASES.filter((release) => release.sources.length === 0).map((release) => ({
    kind: "release" as const,
    id: release.id,
    title: `${release.product} ${release.version} — ${release.kicker}`,
  })),
  ...EVENTS.filter((event) => event.sources.length === 0).map((event) => ({
    kind: "event" as const,
    id: event.id,
    title: event.title,
  })),
  ...PEOPLE.filter((person) => person.sources.length === 0).map((person) => ({
    kind: "person" as const,
    id: person.id,
    title: person.name,
  })),
];

export const SOURCE_CITATION_COUNT = SOURCE_CITATIONS.length;
export const UNIQUE_SOURCE_COUNT = SOURCE_GROUPS.length;

// ── Archive summary ──────────────────────────────────────────────────────────

export const ARCHIVE_STATS = {
  releases: RELEASES.length,
  events: EVENTS.length,
  people: PEOPLE.length,
  bips: BIP_ENTRIES.length,
  citedBips: CITED_BIP_ENTRIES.length,
  uncitedBips: UNCITED_BIP_ENTRIES.length,
  bipAuthors: BIP_AUTHORS.length,
  linkedBipAuthors: BIP_AUTHORS.filter((author) => author.person).length,
  sourceCitations: SOURCE_CITATION_COUNT,
  uniqueSources: UNIQUE_SOURCE_COUNT,
  repeatedSourceGroups: REPEATED_SOURCE_GROUPS.length,
  equivalentSourceGroups: EQUIVALENT_SOURCE_GROUPS.length,
  invalidSources: INVALID_SOURCES.length,
  entriesWithoutSources: ENTRIES_WITHOUT_SOURCES.length,
} as const;

export { PEOPLE_BY_ID };

// ── Release comparator ───────────────────────────────────────────────────────

export type CapabilityState = "Added" | "Removed" | "Changed" | "Unchanged";

export type CapabilityRow = {
  capability: Capability;
  inA: boolean;
  inB: boolean;
  state: CapabilityState;
  /** Changes recorded for the capability in the releases between A and B. */
  changes: { release: Release; note: string }[];
  /** Present when the capability was introduced in the interval (or defines its baseline). */
  introducedIn?: Release;
  removedIn?: Release;
  /** BIPs defining the capability, resolved against the BIP table. */
  bips: BipEntry[];
};

export type BipInRange = { entry: BipEntry; release: Release; note?: string };

export type RemovalInRange = { removal: Removal; release: Release };

export type ReleaseComparison = {
  a: Release;
  b: Release;
  /** True when B is the same release as or later than A. */
  forward: boolean;
  /** Releases between the two, including the later one and excluding the earlier one. */
  windowReleases: Release[];
  rows: CapabilityRow[];
  counts: Record<CapabilityState, number>;
  /** BIPs whose first cited release is in the window. */
  bipsEntered: BipInRange[];
  /** Items removed in the releases of the window. */
  removals: RemovalInRange[];
};

const GROUP_ORDER = new Map(CAPABILITY_GROUPS.map((group, index) => [group.id, index]));

const CAPABILITIES_SORTED = [...CAPABILITIES].sort((a, b) => {
  const ga = GROUP_ORDER.get(a.group) ?? 99;
  const gb = GROUP_ORDER.get(b.group) ?? 99;
  if (ga !== gb) return ga - gb;
  return a.label.localeCompare(b.label, "en");
});

/** Whether a capability is part of the client in a given release. */
export function capabilityPresent(capability: Capability, release: Release): boolean {
  const index = RELEASE_ORDER.get(release.id);
  const intro = RELEASE_ORDER.get(capability.introduced);
  if (index === undefined || intro === undefined) return false;
  if (index < intro) return false;
  if (capability.removed) {
    const removed = RELEASE_ORDER.get(capability.removed);
    if (removed !== undefined && index >= removed) return false;
  }
  return true;
}

/**
 * Compares two releases: which capabilities are added, removed, changed or unchanged between
 * them, plus the BIPs that enter and the removals recorded in the releases in between.
 */
export function compareReleases(a: Release, b: Release): ReleaseComparison {
  const ia = RELEASE_ORDER.get(a.id) ?? 0;
  const ib = RELEASE_ORDER.get(b.id) ?? 0;
  const forward = ib >= ia;
  // Releases between the two, keeping the later one (the one that brought the changes).
  const low = Math.min(ia, ib);
  const high = Math.max(ia, ib);
  const windowReleases = RELEASES.slice(low + 1, high + 1);
  const windowIds = new Set(windowReleases.map((release) => release.id));

  const counts: Record<CapabilityState, number> = {
    Added: 0,
    Removed: 0,
    Changed: 0,
    Unchanged: 0,
  };

  const rows: CapabilityRow[] = CAPABILITIES_SORTED.map((capability) => {
    const inA = capabilityPresent(capability, a);
    const inB = capabilityPresent(capability, b);
    const changes = capability.changes
      .filter((change) => windowIds.has(change.release))
      .flatMap((change) => {
        const release = RELEASES_BY_ID.get(change.release);
        return release ? [{ release, note: change.note }] : [];
      });
    let state: CapabilityState;
    if (!inA && inB) state = "Added";
    else if (inA && !inB) state = "Removed";
    else if (inA && inB) state = changes.length > 0 ? "Changed" : "Unchanged";
    else state = "Unchanged";
    counts[state] += 1;

    const introRelease = RELEASES_BY_ID.get(capability.introduced);
    const removedRelease = capability.removed ? RELEASES_BY_ID.get(capability.removed) : undefined;
    return {
      capability,
      inA,
      inB,
      state,
      changes,
      introducedIn:
        introRelease && windowIds.has(introRelease.id)
          ? introRelease
          : state === "Unchanged"
            ? introRelease
            : undefined,
      removedIn: removedRelease && windowIds.has(removedRelease.id) ? removedRelease : undefined,
      bips: capability.bips.flatMap((number) => BIP_ENTRIES_BY_NUMBER.get(number) ?? []),
    };
  });

  const bipsEntered: BipInRange[] = CITED_BIP_ENTRIES.filter(
    (entry) => entry.introduced !== null && windowIds.has(entry.introduced.release.id),
  ).map((entry) => ({
    entry,
    release: entry.introduced!.release,
    note: entry.introduced!.note,
  }));

  const removals: RemovalInRange[] = windowReleases.flatMap((release) =>
    (release.removed ?? []).map((removal) => ({ removal, release })),
  );

  return { a, b, forward, windowReleases, rows, counts, bipsEntered, removals };
}

/** Resolves a release id from a query string, falling back to the provided default. */
export function releaseFromParam(value: string | undefined, fallbackId: string): Release {
  if (value && RELEASES_BY_ID.has(value)) return RELEASES_BY_ID.get(value)!;
  return RELEASES_BY_ID.get(fallbackId) ?? RELEASES[0];
}
