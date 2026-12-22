import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import type { HistoryEvent } from "@/data/events";
import {
  PEOPLE,
  PEOPLE_BY_ID,
  PERSON_CATEGORIES,
  personCategory,
  type Person,
  type PersonCategory,
} from "@/data/people";
import { formatDate, yearOf, type Release } from "@/data/releases";
import type { BipEntry } from "@/lib/archive-index";
import {
  BIPS_BY_PERSON,
  EVENTS_BY_PERSON,
  RELEASES_BY_PERSON,
  UNIQUE_SOURCE_COUNT,
} from "@/lib/archive-index";
import { TONES } from "@/components/tones";
import { GlossaryText } from "@/components/glossary-text";
import { SiteHeader } from "@/components/site-header";
import {
  FilterChip,
  NotesFooter,
  PageHero,
  SearchField,
  StatCell,
  TerminalBlock,
} from "@/components/archive-ui";

export const Route = createFileRoute("/people")({
  head: () =>
    pageHead({
      title: "People — The Bitcoin Archive",
      description: `The people who made, explained and shaped Bitcoin: ${PEOPLE.length} people and pseudonyms linked to the archive’s dates, releases and BIPs, with sources.`,
      path: "/people",
    }),
  component: PeoplePage,
});

type CategoryFilter = "all" | PersonCategory;

type IndexedPerson = {
  person: Person;
  haystack: string;
  events: HistoryEvent[];
  releases: Release[];
  bips: BipEntry[];
};

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const PEOPLE_SORTED = [...PEOPLE].sort((a, b) =>
  normalize(a.name).localeCompare(normalize(b.name), "en"),
);

/**
 * Each person with dates, releases and BIPs resolved and a normalized search string.
 * The index is ordered alphabetically by the name as displayed (not by surname).
 */
const INDEX: IndexedPerson[] = PEOPLE_SORTED.map((person) => {
  const category = personCategory(person.category);
  const events = EVENTS_BY_PERSON.get(person.id) ?? [];
  const releases = RELEASES_BY_PERSON.get(person.id) ?? [];
  const bips = BIPS_BY_PERSON.get(person.id) ?? [];
  const haystack = normalize(
    [
      person.name,
      person.role,
      category.label,
      category.plural,
      person.years ?? "",
      person.country ?? "",
      person.summary,
      ...person.facts.flatMap((fact) => [fact.label, fact.value]),
      ...events.map((event) => event.title),
      ...releases.map((release) => `${release.version} ${release.kicker}`),
      ...bips.map((bip) => `bip ${bip.number} ${bip.title}`),
      ...person.sources.map((source) => source.label),
    ].join(" "),
  );
  return { person, haystack, events, releases, bips };
});

const LINKED_EVENTS = new Set(INDEX.flatMap((entry) => entry.events.map((event) => event.id)));
const LINKED_RELEASES = new Set(
  INDEX.flatMap((entry) => entry.releases.map((release) => release.id)),
);
const LINKED_BIPS = new Set(INDEX.flatMap((entry) => entry.bips.map((bip) => bip.number)));

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToId(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function PeoplePage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);

  /** Arrived from the timeline with `#person`: clear filters, highlight and scroll to the card. */
  useEffect(() => {
    function readHash() {
      const raw = window.location.hash.replace(/^#/, "");
      let id: string;
      try {
        id = decodeURIComponent(raw);
      } catch {
        id = raw;
      }
      if (id && PEOPLE_BY_ID.has(id)) {
        setCategory("all");
        setQuery("");
        setActiveId(id);
        setPendingTarget(id);
      } else {
        setActiveId(null);
      }
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  useEffect(() => {
    if (!pendingTarget) return;
    const target = document.getElementById(pendingTarget);
    const frame = requestAnimationFrame(() => {
      if (target) {
        const reduce = prefersReducedMotion();
        target.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      }
      setPendingTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingTarget]);

  const tokens = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);

  const matchesQuery = useMemo(
    () =>
      tokens.length === 0
        ? INDEX
        : INDEX.filter((entry) => tokens.every((token) => entry.haystack.includes(token))),
    [tokens],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<PersonCategory, number>();
    for (const entry of matchesQuery) {
      counts.set(entry.person.category, (counts.get(entry.person.category) ?? 0) + 1);
    }
    return counts;
  }, [matchesQuery]);

  const visible = useMemo(
    () =>
      category === "all"
        ? matchesQuery
        : matchesQuery.filter((entry) => entry.person.category === category),
    [matchesQuery, category],
  );

  const groups = useMemo(() => {
    const result: { letter: string; entries: IndexedPerson[] }[] = [];
    for (const entry of visible) {
      const letter = normalize(entry.person.name).charAt(0).toUpperCase() || "#";
      const last = result[result.length - 1];
      if (last && last.letter === letter) last.entries.push(entry);
      else result.push({ letter, entries: [entry] });
    }
    return result;
  }, [visible]);

  const letters = groups.map((group) => group.letter);
  const activeCategory = category === "all" ? null : personCategory(category);
  const filtersActive = query.trim().length > 0 || category !== "all";

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  function jumpTo(letter: string) {
    scrollToId(`letter-${letter}`);
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader
        kicker="Client archive // People index"
        search={
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search: Saylor, Lightning, BIP 174…"
            label="Search for a person, a role or a topic"
          />
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHero
          kicker={`Who made, explained and shaped it // ${PEOPLE.length} profiles`}
          title="The people behind the protocol."
          description={
            <p>
              An index of those who made, explained and shaped Bitcoin: from the ancestors of
              cryptography to those who got the network running, from protocol engineers to the
              Lightning and Ordinals teams, from those who moved the market or ended up in court to
              those who investigated and explained it in public. Each profile says what the person
              did, lists the BIPs they authored, the dates and releases where they appear and
              gathers the sources to verify.
            </p>
          }
          meta={`${PEOPLE.length} people · ${LINKED_BIPS.size} BIPs · ${LINKED_EVENTS.size} dates · ${LINKED_RELEASES.size} releases · ${UNIQUE_SOURCE_COUNT} unique sources`}
          actions={
            <>
              <Link
                to="/"
                className="btn-primary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                <span aria-hidden>←</span> Timeline
              </Link>
              <button
                type="button"
                onClick={() => scrollToId("index")}
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                Explore the index <span aria-hidden>↓</span>
              </button>
            </>
          }
          aside={
            <>
              <div>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  The index in numbers
                </p>
                <p className="mt-3 font-display text-6xl leading-none font-semibold tracking-display text-on-surface tabular-nums">
                  {PEOPLE.length}
                </p>
                <p className="mt-2 font-mono text-xs tracking-wider text-on-surface-variant uppercase">
                  people and pseudonyms
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-plate">
                  <StatCell label="BIPs authored" value={LINKED_BIPS.size} />
                  <StatCell label="Dates with a face" value={LINKED_EVENTS.size} />
                  <StatCell label="Releases with names" value={LINKED_RELEASES.size} />
                  <StatCell label="Categories" value={PERSON_CATEGORIES.length} />
                </dl>
              </div>
              <TerminalBlock command="people --list --with-sources">
                {PEOPLE.length} profiles · {PERSON_CATEGORIES.length} categories ·{" "}
                {UNIQUE_SOURCE_COUNT} unique sources
              </TerminalBlock>
            </>
          }
        />

        <section id="index" className="mt-8 scroll-mt-48 lg:scroll-mt-32" aria-label="People index">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-plate" role="group" aria-label="Filter by category">
              <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
                All
                <span className="tabular-nums opacity-70">{matchesQuery.length}</span>
              </FilterChip>
              {PERSON_CATEGORIES.map((item) => {
                const tone = TONES[item.tone];
                return (
                  <FilterChip
                    key={item.id}
                    active={category === item.id}
                    onClick={() => setCategory(item.id)}
                    activeClass={tone.chipActive}
                  >
                    <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
                    {item.plural}
                    <span className="tabular-nums opacity-70">
                      {categoryCounts.get(item.id) ?? 0}
                    </span>
                  </FilterChip>
                );
              })}
            </div>

            <p className="flex items-start gap-2 text-sm leading-body text-on-surface-variant">
              {activeCategory ? (
                <>
                  <span
                    className={`mt-2 size-1.5 shrink-0 rounded-full ${TONES[activeCategory.tone].dot}`}
                    aria-hidden
                  />
                  <span>
                    <span className="text-on-surface">{activeCategory.plural}:</span>{" "}
                    {activeCategory.blurb}
                  </span>
                </>
              ) : (
                <>
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-primary-container"
                    aria-hidden
                  />
                  <span>
                    <span className="text-on-surface">All categories:</span> those who came before
                    Bitcoin, those who built it, those who explained it, those who put it into
                    circulation — and those who ended up in court because of it.
                  </span>
                </>
              )}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/15 pt-4">
              {letters.length > 0 ? (
                <div className="flex flex-wrap gap-1" role="group" aria-label="Jump to letter">
                  {letters.map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => jumpTo(letter)}
                      aria-label={`Go to letter ${letter}`}
                      className="archive-motion flex size-9 items-center justify-center bg-surface-container-low font-mono text-xs text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
                  No results
                </span>
              )}
              <p
                className="font-mono text-xs text-on-surface-variant tabular-nums"
                aria-live="polite"
              >
                {visible.length} of {PEOPLE.length} people
                {filtersActive ? " · filters active" : ""}
              </p>
            </div>
          </div>

          {groups.length === 0 ? (
            <div className="mt-8 bg-surface-container-low px-5 py-10 text-left">
              <p className="text-sm text-on-surface-variant">
                No one matches this filter. Try another name or go back to “All”.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="btn-secondary archive-motion mt-4 h-10 px-4 font-mono text-xs tracking-wider uppercase"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-10">
              {groups.map((group) => (
                <section
                  key={group.letter}
                  id={`letter-${group.letter}`}
                  aria-labelledby={`letter-${group.letter}-title`}
                  className="scroll-mt-48 lg:scroll-mt-32"
                >
                  <div className="flex items-center gap-4">
                    <h2
                      id={`letter-${group.letter}-title`}
                      className="font-mono text-3xl leading-none font-semibold text-primary-container tabular-nums"
                    >
                      {group.letter}
                    </h2>
                    <span className="h-px flex-1 bg-surface-container-highest" aria-hidden />
                    <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase tabular-nums">
                      {group.entries.length} {group.entries.length === 1 ? "person" : "people"}
                    </span>
                  </div>
                  <ul className="mt-4 flex flex-col gap-plate">
                    {group.entries.map((entry) => (
                      <li key={entry.person.id}>
                        <PersonCard entry={entry} active={activeId === entry.person.id} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </section>

        <NotesFooter
          kicker="Index notes"
          title="How to read these profiles"
          notes={[
            <>
              <span className="text-on-surface">Who is included.</span> Only names with documented
              work or a documented role in Bitcoin’s history: those who wrote code and rules, those
              who founded companies and institutions, those who investigated and explained it in
              public and those who were central to legal cases involving the currency. When that
              role touches a date, a release or a BIP in the archive, the profile links straight to
              it.
            </>,
            <>
              <span className="text-on-surface">Pseudonyms and speculation.</span> Satoshi Nakamoto,
              domo and NewLibertyStandard appear under their pseudonyms, because that is the name
              they sign with. Nick Szabo, Hal Finney, Wei Dai, Adam Back, Dave Kleiman and Craig
              Wright have been named as Satoshi without proof; the English court concluded in 2024
              that Wright is not. Each profile records what the person actually did.
            </>,
            <>
              <span className="text-on-surface">How to verify.</span> Each profile’s sources are
              linked at the end — white paper, BIPs, GitHub, Department of Justice releases, the
              FBI, courts and the press. When a profile has linked dates or releases, each chip
              opens the corresponding entry in the{" "}
              <Link
                to="/"
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
              >
                timeline
              </Link>
              , where the same names appear next to the facts.
            </>,
          ]}
        />
      </main>
    </div>
  );
}

function PersonCard({ entry, active }: { entry: IndexedPerson; active: boolean }) {
  const { person, events, releases, bips } = entry;
  const category = personCategory(person.category);
  const tone = TONES[category.tone];

  return (
    <article
      id={person.id}
      className={`scroll-mt-48 plate border-l-4 p-5 transition-colors sm:p-6 lg:scroll-mt-32 ${
        tone.border
      } ${active ? "bg-surface-container-high" : ""}`}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p
            className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-label tracking-blueprint uppercase ${tone.text}`}
          >
            <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
            {category.label}
            {person.years ? (
              <span className="text-on-surface-variant">· {person.years}</span>
            ) : null}
          </p>
          <h3 className="mt-2 font-display text-2xl leading-tight font-semibold tracking-display text-on-surface sm:text-3xl">
            {person.name}
          </h3>
          <p className="mt-1.5 text-sm leading-snug text-on-surface-variant">{person.role}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          {active ? (
            <span className="bg-primary-container px-2 py-0.5 font-mono text-label tracking-wider text-on-primary-fixed uppercase">
              In focus
            </span>
          ) : null}
          {person.country ? (
            <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
              {person.country}
            </span>
          ) : null}
        </div>
      </header>

      <p className="mt-4 max-w-3xl text-sm leading-body text-on-surface-variant sm:text-base">
        <GlossaryText text={person.summary} />
      </p>

      <dl className="mt-5 grid gap-plate sm:grid-cols-2 lg:grid-cols-3">
        {person.facts.map((fact) => (
          <div key={fact.label} className="bg-surface-container-lowest px-3 py-2.5">
            <dt className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
              {fact.label}
            </dt>
            <dd className="mt-1 text-sm leading-snug text-on-surface">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {bips.length > 0 ? (
        <div className="mt-5">
          <h4 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
            BIPs authored
          </h4>
          <ul className="mt-2 flex flex-wrap gap-plate">
            {bips.map((bip) => (
              <li key={bip.number} className="max-w-full min-w-0">
                <a
                  href={`/bips#bip-${bip.number}`}
                  title={`BIP ${bip.number} · ${bip.title}`}
                  className="archive-motion inline-flex max-w-full items-start gap-2 bg-surface-container-lowest px-3 py-2 text-left text-sm leading-snug text-on-surface hover:bg-surface-container-highest hover:text-primary"
                >
                  <span className="shrink-0 pt-px font-mono text-label tracking-wider text-primary-container uppercase tabular-nums">
                    {bip.number}
                  </span>
                  <span className="min-w-0">
                    {bip.title}
                    {bip.introduced ? (
                      <span className="ml-2 font-mono text-label text-on-surface-variant tabular-nums">
                        v{bip.introduced.release.version}
                      </span>
                    ) : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {events.length > 0 || releases.length > 0 ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {events.length > 0 ? (
            <div>
              <h4 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
                Linked dates
              </h4>
              <ul className="mt-2 flex flex-wrap gap-plate">
                {events.map((event) => (
                  <li key={event.id} className="max-w-full min-w-0">
                    <Link
                      to="/"
                      hash={`tl-event-${event.id}`}
                      title={event.dateLabel ?? formatDate(event.date)}
                      className="archive-motion inline-flex max-w-full items-start gap-2 bg-surface-container-lowest px-3 py-2 text-left text-sm leading-snug text-on-surface hover:bg-surface-container-highest hover:text-primary"
                    >
                      <span className="shrink-0 pt-px font-mono text-label tracking-wider text-primary-container uppercase tabular-nums">
                        {yearOf(event.date)}
                      </span>
                      <span className="min-w-0">{event.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {releases.length > 0 ? (
            <div>
              <h4 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
                Linked releases
              </h4>
              <ul className="mt-2 flex flex-wrap gap-plate">
                {releases.map((release) => (
                  <li key={release.id} className="max-w-full min-w-0">
                    <Link
                      to="/"
                      hash={`tl-release-${release.id}`}
                      title={`${release.product} ${release.version} · ${formatDate(release.date)}`}
                      className="archive-motion inline-flex max-w-full items-start gap-2 bg-surface-container-lowest px-3 py-2 text-left text-sm leading-snug text-on-surface hover:bg-surface-container-highest hover:text-primary"
                    >
                      <span className="shrink-0 pt-px font-mono text-label tracking-wider text-primary-container uppercase tabular-nums">
                        v{release.version}
                      </span>
                      <span className="min-w-0">{release.kicker}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 border-t border-outline-variant/15 pt-4">
        <h4 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
          Sources
        </h4>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
          {person.sources.map((source) => (
            <li key={source.url} className="max-w-full min-w-0">
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-1 text-sm leading-snug text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
              >
                <span className="min-w-0 break-words">{source.label}</span>
                <ArrowUpRight className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
