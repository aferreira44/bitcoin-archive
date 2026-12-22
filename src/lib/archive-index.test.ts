import assert from "node:assert/strict";
import test from "node:test";
import { BIPS, BIP_LAYERS } from "@/data/bips";
import { BOOKMARKS, BOOKMARKS_BY_ID, BOOKMARK_CATEGORIES, BOOKMARK_HOSTS } from "@/data/bookmarks";
import { CAPABILITIES, CAPABILITY_GROUPS } from "@/data/capabilities";
import { EVENTS, EVENT_CATEGORIES } from "@/data/events";
import { GLOSSARY, GLOSSARY_CATEGORIES } from "@/data/glossary";
import { PEOPLE, PEOPLE_BY_ID, PERSON_CATEGORIES } from "@/data/people";
import { BRANCHES, ERAS, RELEASES } from "@/data/releases";
import {
  ARCHIVE_STATS,
  BIP_AUTHORS,
  BIP_ENTRIES,
  BIP_ENTRIES_BY_NUMBER,
  BIPS_BY_PERSON,
  CITED_BIP_ENTRIES,
  ENTRIES_WITHOUT_SOURCES,
  EQUIVALENT_SOURCE_GROUPS,
  EVENTS_BY_PERSON,
  EVENTS_BY_RELEASE,
  INVALID_SOURCES,
  RELEASES_BY_ID,
  RELEASES_BY_PERSON,
  RELEASE_ORDER,
  REMOVALS_BY_ORIGIN,
  SELF_REPEATED_SOURCE_GROUPS,
  SOURCE_CITATION_COUNT,
  UNCITED_BIP_ENTRIES,
  compareReleases,
  normalizeSourceUrl,
} from "@/lib/archive-index";

function duplicates(ids: Iterable<string>): string[] {
  const seen = new Set<string>();
  const repeated: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) repeated.push(id);
    seen.add(id);
  }
  return repeated;
}

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

test("dataset ids are unique", () => {
  assert.deepEqual(duplicates(RELEASES.map((release) => release.id)), []);
  assert.deepEqual(duplicates(EVENTS.map((event) => event.id)), []);
  assert.deepEqual(duplicates(PEOPLE.map((person) => person.id)), []);
  assert.deepEqual(duplicates(GLOSSARY.map((term) => term.id)), []);
  assert.deepEqual(duplicates(CAPABILITIES.map((capability) => capability.id)), []);
  assert.deepEqual(duplicates(BOOKMARKS.map((bookmark) => bookmark.id)), []);
  assert.deepEqual(
    duplicates(BIP_ENTRIES.map((entry) => String(entry.number))),
    [],
    "BIP numbers must be unique",
  );
});

test("every internal reference resolves", () => {
  const eraIds = new Set<string>(ERAS.map((era) => era.id));
  const eventCategories = new Set(EVENT_CATEGORIES.map((category) => category.id));
  const personCategories = new Set(PERSON_CATEGORIES.map((category) => category.id));
  const glossaryCategories = new Set(GLOSSARY_CATEGORIES.map((category) => category.id));
  const capabilityGroups = new Set(CAPABILITY_GROUPS.map((group) => group.id));
  const bookmarkCategories = new Set(BOOKMARK_CATEGORIES.map((category) => category.id));
  const glossaryIds = new Set(GLOSSARY.map((term) => term.id));
  const bipNumbers = new Set(BIP_ENTRIES.map((entry) => entry.number));

  for (const release of RELEASES) {
    assert.ok(eraIds.has(release.era), `release ${release.id}: unknown era ${release.era}`);
    for (const bip of release.bips) {
      assert.ok(bipNumbers.has(bip.number), `release ${release.id}: unknown BIP ${bip.number}`);
    }
    for (const personId of release.peopleIds ?? []) {
      assert.ok(PEOPLE_BY_ID.has(personId), `release ${release.id}: unknown person ${personId}`);
    }
    for (const removal of release.removed ?? []) {
      if (removal.origin) {
        assert.ok(
          RELEASES_BY_ID.has(removal.origin),
          `release ${release.id}: removal origin ${removal.origin} is not a release`,
        );
      }
    }
  }

  for (const event of EVENTS) {
    assert.ok(eventCategories.has(event.category), `event ${event.id}: unknown category`);
    assert.ok(eraIds.has(event.era), `event ${event.id}: unknown era ${event.era}`);
    if (event.releaseId) {
      assert.ok(
        RELEASES_BY_ID.has(event.releaseId),
        `event ${event.id}: unknown release ${event.releaseId}`,
      );
    }
    for (const bip of event.bips ?? []) {
      assert.ok(bipNumbers.has(bip), `event ${event.id}: unknown BIP ${bip}`);
    }
    for (const personId of event.people ?? []) {
      assert.ok(PEOPLE_BY_ID.has(personId), `event ${event.id}: unknown person ${personId}`);
    }
  }

  for (const person of PEOPLE) {
    assert.ok(
      personCategories.has(person.category),
      `person ${person.id}: unknown category ${person.category}`,
    );
  }

  for (const [key, info] of Object.entries(BIPS)) {
    assert.equal(info.number, Number(key), `BIP ${key}: number does not match its key`);
    assert.ok(BIP_LAYERS.includes(info.layer), `BIP ${key}: unknown layer ${info.layer}`);
    for (const author of info.authors) {
      if (author.personId) {
        assert.ok(
          PEOPLE_BY_ID.has(author.personId),
          `BIP ${key}: author ${author.name} references unknown person ${author.personId}`,
        );
      }
    }
  }

  for (const term of GLOSSARY) {
    assert.ok(glossaryCategories.has(term.category), `term ${term.id}: unknown category`);
    if (term.releaseId) {
      assert.ok(
        RELEASES_BY_ID.has(term.releaseId),
        `term ${term.id}: unknown release ${term.releaseId}`,
      );
    }
    for (const related of term.related ?? []) {
      assert.ok(glossaryIds.has(related), `term ${term.id}: unknown related term ${related}`);
    }
    for (const bip of term.bips ?? []) {
      assert.ok(bipNumbers.has(bip), `term ${term.id}: unknown BIP ${bip}`);
    }
  }

  for (const capability of CAPABILITIES) {
    assert.ok(
      capabilityGroups.has(capability.group),
      `capability ${capability.id}: unknown group ${capability.group}`,
    );
    assert.ok(
      RELEASES_BY_ID.has(capability.introduced),
      `capability ${capability.id}: unknown introduction ${capability.introduced}`,
    );
    if (capability.removed) {
      assert.ok(
        RELEASES_BY_ID.has(capability.removed),
        `capability ${capability.id}: unknown removal ${capability.removed}`,
      );
      assert.ok(
        RELEASE_ORDER.get(capability.introduced)! < RELEASE_ORDER.get(capability.removed)!,
        `capability ${capability.id}: removed before it was introduced`,
      );
    }
    for (const change of capability.changes) {
      assert.ok(
        RELEASES_BY_ID.has(change.release),
        `capability ${capability.id}: unknown change release ${change.release}`,
      );
    }
    for (const bip of capability.bips) {
      assert.ok(bipNumbers.has(bip), `capability ${capability.id}: unknown BIP ${bip}`);
    }
  }

  for (const bookmark of BOOKMARKS) {
    assert.ok(
      bookmarkCategories.has(bookmark.category),
      `bookmark ${bookmark.id}: unknown category ${bookmark.category}`,
    );
  }
});

test("branch states and dates are valid and dates are ordered", () => {
  const branchStates = new Set(["current", "maintained", "ended"]);
  for (const branch of BRANCHES) {
    assert.ok(branchStates.has(branch.state), `branch ${branch.version}: invalid state`);
    assert.ok(isIsoDate(branch.date), `branch ${branch.version}: invalid ISO date ${branch.date}`);
  }

  for (const release of RELEASES) {
    assert.ok(isIsoDate(release.date), `release ${release.id}: invalid ISO date ${release.date}`);
  }
  for (let i = 1; i < RELEASES.length; i += 1) {
    assert.ok(
      RELEASES[i - 1].date <= RELEASES[i].date,
      `releases out of order: ${RELEASES[i - 1].id} before ${RELEASES[i].id}`,
    );
  }

  for (const event of EVENTS) {
    assert.ok(isIsoDate(event.date), `event ${event.id}: invalid ISO date ${event.date}`);
  }
  for (let i = 1; i < EVENTS.length; i += 1) {
    assert.ok(
      EVENTS[i - 1].date <= EVENTS[i].date,
      `events out of order: ${EVENTS[i - 1].id} before ${EVENTS[i].id}`,
    );
  }
});

test("derived relationship indices stay in sync with the data", () => {
  for (const event of EVENTS) {
    for (const personId of event.people ?? []) {
      assert.ok(
        EVENTS_BY_PERSON.get(personId)?.includes(event),
        `${event.id} missing for ${personId}`,
      );
    }
    if (event.releaseId) {
      assert.ok(
        EVENTS_BY_RELEASE.get(event.releaseId)?.includes(event),
        `${event.id} missing from release ${event.releaseId}`,
      );
    }
  }

  for (const release of RELEASES) {
    for (const personId of release.peopleIds ?? []) {
      assert.ok(
        RELEASES_BY_PERSON.get(personId)?.includes(release),
        `release ${release.id} missing for ${personId}`,
      );
    }
    for (const removal of release.removed ?? []) {
      if (!removal.origin) continue;
      assert.ok(
        REMOVALS_BY_ORIGIN.get(removal.origin)?.some(
          (entry) => entry.removal === removal && entry.removedIn === release,
        ),
        `removal from ${release.id} is not indexed under ${removal.origin}`,
      );
      assert.ok(
        RELEASE_ORDER.get(removal.origin)! < RELEASE_ORDER.get(release.id)!,
        `removal of ${release.id} points forward to ${removal.origin}`,
      );
    }
  }

  assert.equal(BIP_ENTRIES.length, Object.keys(BIPS).length);
  assert.equal(CITED_BIP_ENTRIES.length + UNCITED_BIP_ENTRIES.length, BIP_ENTRIES.length);
  for (const entry of BIP_ENTRIES) {
    assert.equal(BIP_ENTRIES_BY_NUMBER.get(entry.number), entry);
    for (const citation of entry.releases) {
      assert.ok(citation.release.bips.some((bip) => bip.number === entry.number));
    }
    for (const person of entry.persons) {
      assert.ok(BIPS_BY_PERSON.get(person.id)?.includes(entry));
    }
  }
  for (const author of BIP_AUTHORS) {
    if (author.person) {
      assert.ok(BIPS_BY_PERSON.has(author.person.id));
    }
  }
});

test("source audit is clean", () => {
  assert.equal(INVALID_SOURCES.length, 0, "all cited URLs must be valid http(s) URLs");
  assert.equal(ENTRIES_WITHOUT_SOURCES.length, 0, "every entry must cite at least one source");
  assert.equal(SELF_REPEATED_SOURCE_GROUPS.length, 0, "no entry should repeat one URL");
  assert.equal(EQUIVALENT_SOURCE_GROUPS.length, 0, "no equivalent URL forms should be duplicated");
  assert.equal(
    SOURCE_CITATION_COUNT,
    RELEASES.reduce((total, release) => total + release.sources.length, 0) +
      EVENTS.reduce((total, event) => total + event.sources.length, 0) +
      PEOPLE.reduce((total, person) => total + person.sources.length, 0),
  );
});

test("archive summary matches the datasets and comparison is total", () => {
  assert.equal(ARCHIVE_STATS.releases, RELEASES.length);
  assert.equal(ARCHIVE_STATS.events, EVENTS.length);
  assert.equal(ARCHIVE_STATS.people, PEOPLE.length);
  assert.equal(ARCHIVE_STATS.bips, Object.keys(BIPS).length);
  assert.equal(ARCHIVE_STATS.bipAuthors, BIP_AUTHORS.length);
  assert.equal(ARCHIVE_STATS.sourceCitations, SOURCE_CITATION_COUNT);
  assert.equal(ARCHIVE_STATS.invalidSources, 0);
  assert.equal(ARCHIVE_STATS.entriesWithoutSources, 0);

  const first = RELEASES[0];
  const last = RELEASES[RELEASES.length - 1];
  const comparison = compareReleases(first, last);
  assert.equal(comparison.rows.length, CAPABILITIES.length);
  assert.equal(comparison.windowReleases.length, RELEASES.length - 1);
  assert.equal(
    Object.values(comparison.counts).reduce((total, count) => total + count, 0),
    CAPABILITIES.length,
  );
});

test("source URL normalization is deterministic", () => {
  assert.deepEqual(
    normalizeSourceUrl("HTTP://WWW.Example.com/path/?utm_source=test&b=2&a=1#fragment"),
    { key: "example.com/path?a=1&b=2", host: "example.com" },
  );
  assert.equal(
    normalizeSourceUrl("https://example.com/")?.key,
    normalizeSourceUrl("http://www.example.com")?.key,
  );
  assert.equal(normalizeSourceUrl("ftp://example.com/file"), null);
  assert.equal(normalizeSourceUrl("not a url"), null);
});

test("bookmarks are well formed", () => {
  assert.equal(BOOKMARKS_BY_ID.size, BOOKMARKS.length);
  assert.ok(BOOKMARK_HOSTS.length > 0);

  for (const bookmark of BOOKMARKS) {
    assert.equal(BOOKMARKS_BY_ID.get(bookmark.id), bookmark);
    assert.ok(bookmark.name.trim().length > 0, `bookmark ${bookmark.id}: empty name`);
    assert.ok(bookmark.description.trim().length > 0, `bookmark ${bookmark.id}: empty description`);
    assert.ok(bookmark.tags.length > 0, `bookmark ${bookmark.id}: no tags`);
    const url = new URL(bookmark.url);
    assert.ok(
      url.protocol === "http:" || url.protocol === "https:",
      `bookmark ${bookmark.id}: not an http(s) URL`,
    );
    assert.ok(
      BOOKMARK_HOSTS.includes(url.hostname.replace(/^www\./, "")),
      `bookmark ${bookmark.id}: host missing from BOOKMARK_HOSTS`,
    );
  }
});
