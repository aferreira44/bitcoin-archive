import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import {
  BRANCHES,
  ERAS,
  RELEASES,
  formatDate,
  yearOf,
  type EraId,
  type Release,
} from "@/data/releases";
import {
  EVENTS,
  EVENT_CATEGORIES,
  eventCategory,
  type EventCategory,
  type HistoryEvent,
} from "@/data/events";
import { PEOPLE_BY_ID } from "@/data/people";
import { bipLabel, bipTitle, bipUrl } from "@/data/bips";
import { OriginSection } from "@/components/origin-section";
import { Tooltip } from "@/components/tooltip";
import { TONES } from "@/components/tones";
import { GlossaryText } from "@/components/glossary-text";
import { SiteHeader } from "@/components/site-header";
import { FilterChip, NotesFooter, SearchField } from "@/components/archive-ui";
import { EVENTS_BY_RELEASE, REMOVALS_BY_ORIGIN } from "@/lib/archive-index";

type EraFilter = EraId | "all";
type Order = "oldest" | "newest";
type CategoryFilter = "all" | "releases" | EventCategory;
type Selection = { kind: "release" | "event"; id: string };

type TimelineItem =
  | { kind: "release"; id: string; date: string; era: EraId; release: Release }
  | { kind: "event"; id: string; date: string; era: EraId; event: HistoryEvent };

type Reveal = (kind: Selection["kind"], id: string) => void;

const CURRENT = RELEASES[RELEASES.length - 1];

const TIMELINE: TimelineItem[] = [
  ...RELEASES.map((release): TimelineItem => ({
    kind: "release",
    id: release.id,
    date: release.date,
    era: release.era,
    release,
  })),
  ...EVENTS.map((event): TimelineItem => ({
    kind: "event",
    id: event.id,
    date: event.date,
    era: event.era,
    event,
  })),
].sort((a, b) => {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  // On the same day, the historical date comes before the release: what happened, then what the client changed.
  if (a.kind !== b.kind) return a.kind === "event" ? -1 : 1;
  return 0;
});

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const RELEASE_SEARCH = new Map(
  RELEASES.map((release) => [
    release.id,
    normalize(
      [
        release.version,
        release.product,
        release.kicker,
        release.summary,
        release.people ?? "",
        ...release.highlights,
        ...release.bips.flatMap((bip) => [
          `bip ${bip.number}`,
          bipTitle(bip.number),
          bip.note ?? "",
        ]),
        ...(release.peopleIds ?? []).flatMap((id) => {
          const person = PEOPLE_BY_ID.get(id);
          return person ? [person.name, person.role] : [];
        }),
        release.bipsNote ?? "",
        ...(release.removed ?? []).flatMap((item) => [item.what, item.fate]),
        ...release.sources.map((source) => source.label),
      ].join(" "),
    ),
  ]),
);

const EVENT_SEARCH = new Map(
  EVENTS.map((event) => [
    event.id,
    normalize(
      [
        eventCategory(event.category).label,
        eventCategory(event.category).plural,
        event.title,
        event.dateLabel ?? "",
        event.summary,
        ...(event.facts ?? []).map((fact) => `${fact.label} ${fact.value}`),
        ...(event.bips ?? []).map((bip) => `bip ${bip}`),
        ...(event.people ?? []).flatMap((id) => {
          const person = PEOPLE_BY_ID.get(id);
          return person ? [person.name, person.role] : [];
        }),
        ...event.sources.map((source) => source.label),
      ].join(" "),
    ),
  ]),
);

const INCIDENT_CATEGORIES: EventCategory[] = ["bug", "scam", "arrest", "death"];

export function ArchiveApp() {
  const [era, setEra] = useState<EraFilter>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [order, setOrder] = useState<Order>("oldest");
  const [query, setQuery] = useState("");
  const [incidentsOnly, setIncidentsOnly] = useState(false);
  const [selection, setSelection] = useState<Selection>({ kind: "release", id: CURRENT.id });
  const [sheet, setSheet] = useState(false);
  const [pendingReveal, setPendingReveal] = useState<{
    kind: Selection["kind"];
    id: string;
  } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const asideRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    const list = TIMELINE.filter((item) => {
      if (era !== "all" && item.era !== era) return false;
      if (category === "releases" && item.kind !== "release") return false;
      if (category !== "all" && category !== "releases") {
        if (item.kind !== "event" || item.event.category !== category) return false;
      }
      if (incidentsOnly) {
        const ok =
          item.kind === "release"
            ? Boolean(item.release.incident)
            : INCIDENT_CATEGORIES.includes(item.event.category);
        if (!ok) return false;
      }
      if (!q) return true;
      const haystack =
        item.kind === "release" ? RELEASE_SEARCH.get(item.id) : EVENT_SEARCH.get(item.id);
      return Boolean(haystack?.includes(q));
    });
    return order === "newest" ? [...list].reverse() : list;
  }, [era, category, order, query, incidentsOnly]);

  const counts = useMemo(() => {
    let versions = 0;
    let dates = 0;
    for (const item of visible) {
      if (item.kind === "release") versions += 1;
      else dates += 1;
    }
    return { versions, dates };
  }, [visible]);

  const selected = useMemo<TimelineItem>(() => {
    if (selection.kind === "release") {
      const release = RELEASES.find((item) => item.id === selection.id);
      if (release) {
        return { kind: "release", id: release.id, date: release.date, era: release.era, release };
      }
    } else {
      const event = EVENTS.find((item) => item.id === selection.id);
      if (event) return { kind: "event", id: event.id, date: event.date, era: event.era, event };
    }
    return {
      kind: "release",
      id: CURRENT.id,
      date: CURRENT.date,
      era: CURRENT.era,
      release: CURRENT,
    };
  }, [selection]);

  useEffect(() => {
    if (!sheet) return;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  useEffect(() => {
    asideRef.current?.scrollTo({ top: 0 });
  }, [selection]);

  useEffect(() => {
    if (!pendingReveal) return;
    const target = document.getElementById(`tl-${pendingReveal.kind}-${pendingReveal.id}`);
    const frame = requestAnimationFrame(() => {
      if (target) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      }
      setPendingReveal(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingReveal]);

  /** Links from the people index carry `#tl-event-…` or `#tl-release-…`: open and highlight the entry. */
  useEffect(() => {
    function openFromHash() {
      const match = /^tl-(event|release)-(.+)$/.exec(window.location.hash.slice(1));
      if (!match) return;
      const kind = match[1] as Selection["kind"];
      const id = decodeURIComponent(match[2]);
      const exists =
        kind === "event"
          ? EVENTS.some((event) => event.id === id)
          : RELEASES.some((item) => item.id === id);
      if (!exists) return;
      setEra("all");
      setCategory("all");
      setIncidentsOnly(false);
      setQuery("");
      setSelection({ kind, id });
      if (isMobile()) {
        setSheet(true);
      } else {
        requestAnimationFrame(() => {
          document
            .getElementById(`tl-${kind}-${id}`)
            ?.scrollIntoView({ block: "center", behavior: "smooth" });
        });
      }
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  function isMobile() {
    return window.matchMedia("(max-width: 1023px)").matches;
  }

  function openFromList(kind: Selection["kind"], id: string) {
    setSelection({ kind, id });
    if (isMobile()) setSheet(true);
  }

  /** Jump between entries (release ↔ date, origin ↔ removal): clear filters and show the target. */
  function reveal(kind: Selection["kind"], id: string) {
    setEra("all");
    setCategory("all");
    setIncidentsOnly(false);
    setQuery("");
    setSelection({ kind, id });
    if (isMobile()) setSheet(true);
    else setPendingReveal({ kind, id });
  }

  function openRelease(id: string) {
    openFromList("release", id);
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader
        kicker="Client archive // 2009—2026"
        search={
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search: Pizza Day, BIP 174…"
            label="Search for a release, a date, a person or a topic"
          />
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="grid items-stretch gap-plate lg:grid-cols-5 lg:gap-6">
          <div className="flex flex-col justify-center bg-blueprint-grid p-6 lg:col-span-3 lg:p-8">
            <p className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
              2009 — 2026 · Mainnet
            </p>
            <h1 className="mt-4 font-display text-4xl leading-none font-semibold tracking-display text-on-surface sm:text-5xl lg:text-6xl">
              Seventeen years of a single program.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-body text-on-surface-variant sm:text-lg">
              From the Windows binary Satoshi published in January 2009 to Bitcoin Core 32.1, still
              the reference implementation of the network. Here are the major releases and the
              patches that changed history — and, between them, the dates that changed Bitcoin: the
              white paper, the halvings, the market bubbles, the soft forks and hard forks, the
              inscriptions, the Runes, Lightning, the bugs, the scams, the arrests and the deaths.
            </p>
            <p className="mt-4 font-mono text-label tracking-blueprint text-on-surface-variant uppercase tabular-nums">
              {RELEASES.length} releases · {EVENTS.length} historical dates
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#timeline"
                className="btn-primary archive-motion inline-flex h-12 items-center px-5 font-mono text-xs tracking-widest uppercase"
              >
                View the timeline
              </a>
              <a
                href="#origins"
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                <span>Origins · 2008</span> <span aria-hidden>↓</span>
              </a>
              <Link
                to="/people"
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                <span>People</span> <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          <article className="ambient-glow flex flex-col justify-between bg-surface-container-high p-5 sm:p-6 lg:col-span-2">
            <div>
              <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                Current release
              </p>
              <p className="mt-3 font-mono text-5xl leading-none tracking-tight text-on-surface tabular-nums">
                {CURRENT.version}
              </p>
              <p className="mt-3 font-mono text-xs text-on-surface-variant tabular-nums">
                {formatDate(CURRENT.date)} · Bitcoin Core
              </p>
            </div>
            <p className="mt-6 text-sm leading-body text-on-surface-variant">
              The project maintains the last three major versions. Today they are 32, 31 and 30.
              When a new one ships, the oldest of the three stops receiving fixes.
            </p>
            <div className="terminal-block mt-5 px-3 py-2 text-xs leading-relaxed">
              <p className="text-tertiary">$ bitcoind --version</p>
              <p className="text-on-surface-variant">
                Bitcoin Core version v<span className="text-on-surface">{CURRENT.version}</span>
              </p>
            </div>
            <button
              type="button"
              className="btn-primary archive-motion mt-5 h-12 w-full font-mono text-xs tracking-widest uppercase lg:hidden"
              onClick={() => openRelease(CURRENT.id)}
            >
              Read the {CURRENT.version} entry
            </button>
          </article>
        </section>

        <section className="mt-section" aria-label="Supported branches">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold tracking-display text-on-surface">
              Supported branches
            </h2>
            <p className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
              Lifecycle // Oct 2026
            </p>
          </div>
          <div className="mt-5 grid gap-plate sm:grid-cols-2 lg:grid-cols-4">
            {BRANCHES.map((branch) => (
              <article key={branch.version} className="plate plate-hover p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-mono text-lg text-on-surface tabular-nums">{branch.version}</p>
                  <SupportPill state={branch.state} note={branch.note} />
                </div>
                <p className="mt-1 font-mono text-xs text-on-surface-variant tabular-nums">
                  {formatDate(branch.date)}
                </p>
                <p className="mt-3 text-sm leading-body text-on-surface-variant">{branch.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="timeline" className="mt-section scroll-mt-28">
          <div className="flex flex-col gap-4">
            <div>
              <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                Timeline
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-display text-on-surface sm:text-4xl">
                The releases and dates that changed the network.
              </h2>
            </div>
            <div className="flex gap-plate overflow-x-auto" role="tablist" aria-label="Era">
              {ERAS.map((item) => {
                const active = era === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setEra(item.id)}
                    className={`archive-motion h-11 shrink-0 px-4 font-mono text-xs tracking-wider uppercase ${
                      active
                        ? "btn-primary"
                        : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`ml-2 tabular-nums ${
                        active ? "text-on-primary-fixed/70" : "text-on-surface-variant"
                      }`}
                    >
                      {item.years}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-plate" role="group" aria-label="Timeline entry type">
              <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
                All
              </FilterChip>
              <FilterChip active={category === "releases"} onClick={() => setCategory("releases")}>
                Releases
              </FilterChip>
              {EVENT_CATEGORIES.map((item) => {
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
                  </FilterChip>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-plate">
              <button
                type="button"
                aria-pressed={order === "oldest"}
                onClick={() => setOrder("oldest")}
                className={`archive-motion h-11 px-4 font-mono text-xs tracking-wider uppercase ${
                  order === "oldest"
                    ? "bg-surface-container-highest text-primary"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                From 2009
              </button>
              <button
                type="button"
                aria-pressed={order === "newest"}
                onClick={() => setOrder("newest")}
                className={`archive-motion h-11 px-4 font-mono text-xs tracking-wider uppercase ${
                  order === "newest"
                    ? "bg-surface-container-highest text-primary"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                Newest
              </button>
              <button
                type="button"
                aria-pressed={incidentsOnly}
                onClick={() => setIncidentsOnly((value) => !value)}
                className={`archive-motion h-11 px-4 font-mono text-xs tracking-wider uppercase ${
                  incidentsOnly
                    ? "bg-surface-container-highest text-primary"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                Incidents only
              </button>
              <p
                className="ml-auto font-mono text-xs text-on-surface-variant tabular-nums"
                aria-live="polite"
              >
                {counts.versions} {counts.versions === 1 ? "release" : "releases"} · {counts.dates}{" "}
                {counts.dates === 1 ? "date" : "dates"}
              </p>
            </div>
          </div>

          <div className="mt-8 lg:grid lg:grid-cols-5 lg:gap-8">
            <div className="lg:col-span-3">
              {visible.length === 0 ? (
                <p className="bg-surface-container-low px-5 py-10 text-left text-sm text-on-surface-variant">
                  Nothing matches this filter. Clear the search or go back to “All”.
                </p>
              ) : (
                <ol className="flex flex-col gap-plate">
                  {visible.map((item, index) => {
                    const previous = visible[index - 1];
                    const showYear = !previous || yearOf(previous.date) !== yearOf(item.date);
                    const showEra = era === "all" && (!previous || previous.era !== item.era);
                    const chapter = ERAS.find((entry) => entry.id === item.era);
                    const active = selection.kind === item.kind && selection.id === item.id;
                    return (
                      <li
                        key={`${item.kind}-${item.id}`}
                        id={`tl-${item.kind}-${item.id}`}
                        className="scroll-mt-28"
                      >
                        {showEra && chapter ? (
                          <div className="mt-8 mb-4 first:mt-0">
                            <h3 className="font-display text-2xl font-semibold tracking-display text-on-surface">
                              {chapter.label}
                            </h3>
                            <p className="mt-1 max-w-lg text-sm leading-body text-on-surface-variant">
                              {chapter.chapter}
                            </p>
                          </div>
                        ) : null}
                        <div className="flex gap-3 sm:gap-4">
                          <div className="w-10 shrink-0 pt-4 text-right sm:w-14">
                            {showYear ? (
                              <time
                                dateTime={yearOf(item.date)}
                                className="font-mono text-xs text-on-surface-variant tabular-nums"
                              >
                                {yearOf(item.date)}
                              </time>
                            ) : null}
                          </div>
                          {item.kind === "release" ? (
                            <button
                              type="button"
                              onClick={() => openFromList("release", item.id)}
                              aria-pressed={active}
                              className={`archive-motion plate plate-hover min-w-0 flex-1 border-l-4 px-4 py-4 text-left ${
                                active
                                  ? "border-primary-container bg-surface-container-high"
                                  : "border-transparent"
                              }`}
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                <p className="font-mono text-lg text-on-surface tabular-nums">
                                  {item.release.version}
                                </p>
                                <time
                                  dateTime={item.release.date}
                                  className="font-mono text-xs text-on-surface-variant tabular-nums"
                                >
                                  {formatDate(item.release.date)}
                                </time>
                              </div>
                              <p className="mt-2 font-display text-xl leading-snug font-medium tracking-display text-on-surface">
                                {item.release.kicker}
                              </p>
                              <p className="mt-1 text-sm text-on-surface-variant">
                                {item.release.product}
                                {item.release.incident ? (
                                  <span className="ml-2 font-mono text-label tracking-wider text-primary-container uppercase">
                                    · incident
                                  </span>
                                ) : null}
                              </p>
                            </button>
                          ) : (
                            <EventRow
                              event={item.event}
                              active={active}
                              onSelect={() => openFromList("event", item.id)}
                            />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <aside className="hidden lg:col-span-2 lg:block">
              <div
                ref={asideRef}
                className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-4"
              >
                <Detail item={selected} onReveal={reveal} />
              </div>
            </aside>
          </div>
        </section>

        <OriginSection />

        <NotesFooter
          kicker="Reading notes"
          title="How to read this archive"
          notes={[
            <>
              Each entry is a major release, or a patch the network really had to install — the 2010
              overflow, the March 2013 fork, Heartbleed. The dozens of 0.x.1 and 0.x.2 maintenance
              releases are deliberately left out.
            </>,
            <>
              Between the releases are the dates: the white paper, the halvings, the market bubbles,
              soft forks and hard forks, the inscriptions, the Runes and Lightning, as well as bugs,
              famous transactions, scams, arrests and deaths. Each date has its own entry, with
              sources and, when it helps to confirm, the block number or txid. The names cited in
              the entries link to the{" "}
              <Link
                to="/people"
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
              >
                people index
              </Link>
              , which brings together those who made, explained or shaped this history.
            </>,
            <>
              The BIPs for each release follow Bitcoin Core's own{" "}
              <span className="font-mono text-xs text-on-surface">doc/bips.md</span> (the one from
              32.1, cross-checked with each tag). That document only exists from 0.11.0 onwards;
              before that, the list comes from the release notes. When a BIP actually landed in
              another release — a patch, or the 32.0 that never shipped — the entry says so.
            </>,
            <>
              Dates for the older series follow the public announcements. From 22 onwards, they
              follow Bitcoin Core's own support calendar. A one-day difference between the
              announcement and the tag does not change what the release did.
            </>,
            <>
              This is not the official site and does not distribute binaries. To run a node, the
              right place is{" "}
              <a
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                href="https://bitcoincore.org/"
                target="_blank"
                rel="noreferrer"
              >
                bitcoincore.org
              </a>
              . The announcement history is at{" "}
              <a
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                href="https://bitcoin.org/en/version-history"
                target="_blank"
                rel="noreferrer"
              >
                bitcoin.org
              </a>{" "}
              and the support calendar at{" "}
              <a
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                href="https://bitcoincore.org/en/lifecycle/"
                target="_blank"
                rel="noreferrer"
              >
                bitcoincore.org/lifecycle
              </a>
              .
            </>,
          ]}
        />
      </main>

      {sheet ? (
        <div className="fixed inset-0 z-40 flex flex-col bg-surface lg:hidden">
          <div className="frosted flex items-center justify-between px-4 py-3">
            <p className="font-mono text-sm text-on-surface-variant tabular-nums">
              {selected.kind === "release"
                ? selected.release.version
                : eventCategory(selected.event.category).label}
            </p>
            <button
              ref={closeRef}
              type="button"
              className="btn-secondary archive-motion h-11 px-4 font-mono text-xs tracking-wider uppercase"
              onClick={() => setSheet(false)}
            >
              Close
            </button>
          </div>
          <div className="overflow-y-auto p-4">
            <Detail item={selected} onReveal={reveal} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function EventRow({
  event,
  active,
  onSelect,
}: {
  event: HistoryEvent;
  active: boolean;
  onSelect: () => void;
}) {
  const category = eventCategory(event.category);
  const tone = TONES[category.tone];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`archive-motion plate plate-hover min-w-0 flex-1 border-l-4 px-4 py-3.5 text-left ${
        active ? `${tone.border} bg-surface-container-high` : "border-transparent"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-label tracking-blueprint uppercase ${tone.text}`}
        >
          <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
          {category.label}
        </span>
        <time
          dateTime={event.date}
          className="font-mono text-xs text-on-surface-variant tabular-nums"
        >
          {event.dateLabel ?? formatDate(event.date)}
        </time>
      </div>
      <p className="mt-1.5 font-display text-lg leading-snug font-medium tracking-display text-on-surface">
        {event.title}
      </p>
    </button>
  );
}

function SupportPill({ state, note }: { state: (typeof BRANCHES)[number]["state"]; note: string }) {
  const label = state === "current" ? "Current" : state === "maintained" ? "Maintained" : "Ended";
  const tone =
    state === "current"
      ? "bg-tertiary/10 text-tertiary"
      : state === "maintained"
        ? "bg-primary-container/10 text-primary"
        : "bg-surface-container-highest text-on-surface-variant";
  return (
    <Tooltip content={note}>
      <span
        tabIndex={0}
        className={`inline-block px-2 py-0.5 font-mono text-label tracking-wider uppercase ${tone}`}
      >
        {label}
      </span>
    </Tooltip>
  );
}

function Detail({ item, onReveal }: { item: TimelineItem; onReveal: Reveal }) {
  if (item.kind === "event") {
    return <EventDetail event={item.event} onReveal={onReveal} />;
  }
  return <ReleaseDetail release={item.release} onReveal={onReveal} />;
}

function DetailHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-6 font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
      {children}
    </h3>
  );
}

function Jump({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="archive-motion inline-flex items-center gap-1 font-mono text-label tracking-wider text-primary-container uppercase underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
    >
      {children}
      <span aria-hidden>→</span>
    </button>
  );
}

function ExternalList({ entries }: { entries: { label: string; url: string }[] }) {
  return (
    <ul className="mt-3 flex flex-col gap-plate">
      {entries.map((entry) => (
        <li key={entry.url} className="bg-surface-container-low px-3 py-2.5">
          <a
            href={entry.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-start gap-1.5 text-sm leading-body text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            <span>{entry.label}</span>
            <ArrowUpRight className="mt-1 size-3.5 shrink-0" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}

function ReleaseDetail({ release, onReveal }: { release: Release; onReveal: Reveal }) {
  const era = ERAS.find((item) => item.id === release.era);
  const goneHere = REMOVALS_BY_ORIGIN.get(release.id) ?? [];
  const linkedEvents = EVENTS_BY_RELEASE.get(release.id) ?? [];
  const topLabel =
    era && era.label !== release.product ? `${release.product} · ${era.label}` : release.product;

  return (
    <article className="ambient-glow bg-surface-container-high p-5 sm:p-6" aria-live="polite">
      <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
        {topLabel}
      </p>
      <h2 className="mt-3 font-mono text-4xl leading-none tracking-tight text-on-surface tabular-nums">
        {release.version}
      </h2>
      <p className="mt-3 font-display text-2xl leading-snug font-medium tracking-display text-on-surface">
        {release.kicker}
      </p>
      <p className="mt-2 font-mono text-xs text-on-surface-variant tabular-nums">
        {formatDate(release.date)}
      </p>
      {release.incident ? (
        <p className="mt-4 border-l-4 border-primary-container bg-primary-container/10 px-3 py-2 text-sm leading-body text-on-surface">
          Incident: this release exists because the network needed an urgent fix.
        </p>
      ) : null}
      <p className="mt-5 text-base leading-body text-on-surface">
        <GlossaryText text={release.summary} />
      </p>

      <DetailHeading>What changed</DetailHeading>
      <ul className="mt-3 flex flex-col gap-plate">
        {release.highlights.map((item) => (
          <li
            key={item}
            className="bg-surface-container-low px-3 py-2.5 text-sm leading-body text-on-surface"
          >
            <GlossaryText text={item} />
          </li>
        ))}
      </ul>

      {release.people || (release.peopleIds && release.peopleIds.length > 0) ? (
        <div className="mt-6">
          <p className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
            Who
          </p>
          {release.peopleIds && release.peopleIds.length > 0 ? (
            <ul className="mt-1.5 flex flex-col gap-plate">
              {release.peopleIds.map((id) => {
                const person = PEOPLE_BY_ID.get(id);
                if (!person) return null;
                return (
                  <li key={id}>
                    <Link
                      to="/people"
                      hash={id}
                      className="archive-motion plate plate-hover flex items-baseline justify-between gap-3 px-3 py-2.5 text-left"
                    >
                      <span className="min-w-0">
                        <span className="block font-display text-base leading-snug font-medium tracking-display text-on-surface">
                          {person.name}
                        </span>
                        <span className="mt-0.5 block text-xs leading-body text-on-surface-variant">
                          {person.role}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-label tracking-wider text-primary-container uppercase">
                        profile →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-1.5 text-sm text-on-surface">{release.people}</p>
          )}
        </div>
      ) : null}

      {release.quote ? (
        <blockquote className="mt-6 bg-surface-container-low p-4">
          <p className="font-display text-lg leading-snug text-on-surface">
            “{release.quote.text}”
          </p>
          <footer className="mt-2 font-mono text-xs text-on-surface-variant">
            {release.quote.by}
          </footer>
        </blockquote>
      ) : null}

      <DetailHeading>BIPs included</DetailHeading>
      {release.bips.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-plate">
          {release.bips.map((bip) => (
            <li key={bip.number} className="bg-surface-container-low px-3 py-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <Link
                  to="/bips"
                  hash={`bip-${bip.number}`}
                  className="inline-flex items-center gap-1 text-left font-mono text-sm text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                >
                  {bipLabel(bip.number)} · {bipTitle(bip.number)}
                </Link>
                <a
                  href={bipUrl(bip.number)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 font-mono text-label tracking-wider text-on-surface-variant uppercase underline decoration-outline-variant/40 underline-offset-4 hover:text-primary"
                >
                  Text
                  <ArrowUpRight className="size-3 shrink-0" aria-hidden />
                </a>
              </div>
              {bip.note ? (
                <p className="mt-1 text-sm leading-body text-on-surface-variant">{bip.note}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 bg-surface-container-low px-3 py-2.5 text-sm leading-body text-on-surface-variant">
          {release.bipsNote ?? "No new BIPs in this release."}
        </p>
      )}
      {release.bips.length > 0 && release.bipsNote ? (
        <p className="mt-3 bg-surface-container-low px-3 py-2.5 text-sm leading-body text-on-surface-variant">
          {release.bipsNote}
        </p>
      ) : null}

      {goneHere.length > 0 ? (
        <>
          <DetailHeading>No longer exists</DetailHeading>
          <p className="mt-2 text-xs leading-body text-on-surface-variant">
            It entered in this release and has already left the client.
          </p>
          <ul className="mt-3 flex flex-col gap-plate">
            {goneHere.map(({ removal, removedIn }) => (
              <li
                key={removal.what}
                className="border-l-4 border-primary-container bg-surface-container-low px-3 py-2.5"
              >
                <p className="font-mono text-sm text-on-surface">{removal.what}</p>
                <p className="mt-1 text-sm leading-body text-on-surface-variant">{removal.fate}</p>
                <p className="mt-2">
                  <Jump onClick={() => onReveal("release", removedIn.id)}>
                    View {removedIn.version}
                  </Jump>
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {release.removed && release.removed.length > 0 ? (
        <>
          <DetailHeading>Removed in this release</DetailHeading>
          <ul className="mt-3 flex flex-col gap-plate">
            {release.removed.map((item) => (
              <li
                key={item.what}
                className="border-l-4 border-outline-variant/60 bg-surface-container-low px-3 py-2.5"
              >
                <p className="font-mono text-sm text-on-surface">{item.what}</p>
                <p className="mt-1 text-sm leading-body text-on-surface-variant">{item.fate}</p>
                {item.origin ? (
                  <p className="mt-2">
                    <Jump onClick={() => onReveal("release", item.origin!)}>
                      Introduced in {item.origin}
                    </Jump>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href={release.link}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary archive-motion inline-flex h-11 items-center gap-1.5 px-4 font-mono text-xs tracking-wider uppercase"
        >
          Release page
          <ArrowUpRight className="size-3.5" aria-hidden />
        </a>
      </div>

      {release.sources.length > 0 ? (
        <>
          <DetailHeading>Sources</DetailHeading>
          <ExternalList entries={release.sources} />
        </>
      ) : null}

      {linkedEvents.length > 0 ? (
        <>
          <DetailHeading>Linked dates</DetailHeading>
          <ul className="mt-3 flex flex-col gap-plate">
            {linkedEvents.map((event) => {
              const category = eventCategory(event.category);
              const tone = TONES[category.tone];
              return (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => onReveal("event", event.id)}
                    className="archive-motion plate plate-hover flex w-full items-baseline justify-between gap-3 px-3 py-2.5 text-left"
                  >
                    <span className="min-w-0 text-sm leading-body text-on-surface">
                      <span
                        className={`mr-2 font-mono text-label tracking-wider uppercase ${tone.text}`}
                      >
                        {category.label}
                      </span>
                      {event.title}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-on-surface-variant tabular-nums">
                      {yearOf(event.date)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </article>
  );
}

function EventDetail({ event, onReveal }: { event: HistoryEvent; onReveal: Reveal }) {
  const category = eventCategory(event.category);
  const tone = TONES[category.tone];
  const related = event.releaseId
    ? RELEASES.find((release) => release.id === event.releaseId)
    : undefined;

  return (
    <article className="ambient-glow bg-surface-container-high p-5 sm:p-6" aria-live="polite">
      <p
        className={`inline-flex items-center gap-2 font-mono text-label tracking-blueprint uppercase ${tone.text}`}
      >
        <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
        {category.label} · {yearOf(event.date)}
        {event.estimated ? " · expected" : ""}
      </p>
      <h2 className="mt-3 font-display text-3xl leading-tight font-semibold tracking-display text-on-surface">
        {event.title}
      </h2>
      <p className="mt-2 font-mono text-xs text-on-surface-variant tabular-nums">
        {event.dateLabel ?? formatDate(event.date)}
      </p>
      <p className="mt-5 text-base leading-body text-on-surface">
        <GlossaryText text={event.summary} />
      </p>

      {event.facts && event.facts.length > 0 ? (
        <dl className="mt-5 flex flex-col gap-plate">
          {event.facts.map((fact) => (
            <div
              key={fact.label}
              className="grid grid-cols-[minmax(0,8.5rem)_1fr] gap-3 bg-surface-container-low px-3 py-2"
            >
              <dt className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
                {fact.label}
              </dt>
              <dd className="min-w-0 font-mono text-xs leading-relaxed break-words text-on-surface sm:text-sm">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {event.bips && event.bips.length > 0 ? (
        <>
          <DetailHeading>BIPs on this date</DetailHeading>
          <ul className="mt-3 flex flex-col gap-plate">
            {event.bips.map((number) => (
              <li key={number} className="bg-surface-container-low px-3 py-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <Link
                    to="/bips"
                    hash={`bip-${number}`}
                    className="inline-flex items-center gap-1 text-left font-mono text-sm text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                  >
                    {bipLabel(number)} · {bipTitle(number)}
                  </Link>
                  <a
                    href={bipUrl(number)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-label tracking-wider text-on-surface-variant uppercase underline decoration-outline-variant/40 underline-offset-4 hover:text-primary"
                  >
                    Text
                    <ArrowUpRight className="size-3 shrink-0" aria-hidden />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {related ? (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => onReveal("release", related.id)}
            className="btn-secondary archive-motion inline-flex min-h-11 items-center gap-1.5 px-4 py-2 text-left font-mono text-xs tracking-wider uppercase"
          >
            <span>
              View release {related.version} · {related.kicker}
            </span>
            <span aria-hidden>→</span>
          </button>
        </div>
      ) : null}

      {event.people && event.people.length > 0 ? (
        <>
          <DetailHeading>People</DetailHeading>
          <ul className="mt-3 flex flex-col gap-plate">
            {event.people.map((id) => {
              const person = PEOPLE_BY_ID.get(id);
              if (!person) return null;
              return (
                <li key={id}>
                  <Link
                    to="/people"
                    hash={id}
                    className="archive-motion plate plate-hover flex items-baseline justify-between gap-3 px-3 py-2.5 text-left"
                  >
                    <span className="min-w-0">
                      <span className="block font-display text-base leading-snug font-medium tracking-display text-on-surface">
                        {person.name}
                      </span>
                      <span className="mt-0.5 block text-xs leading-body text-on-surface-variant">
                        {person.role}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-label tracking-wider text-primary-container uppercase">
                      profile →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      <DetailHeading>Sources</DetailHeading>
      <ExternalList entries={event.sources} />
    </article>
  );
}
