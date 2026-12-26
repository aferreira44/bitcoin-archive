import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import { Link, useRouter } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Plus, X } from "lucide-react";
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
import { NotesFooter, SearchField } from "@/components/archive-ui";
import { EVENTS_BY_RELEASE, REMOVALS_BY_ORIGIN } from "@/lib/archive-index";

type Scope = "all" | "releases" | "events";
type Order = "oldest" | "newest";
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

/** The initial detail selection follows the default list order (Oldest first → white paper). */
const INITIAL_ITEM = TIMELINE[0];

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

const ERA_CHAPTERS = ERAS.filter(
  (item): item is (typeof ERAS)[number] & { id: EraId } => item.id !== "all",
);

const TOTAL_ENTRIES = TIMELINE.length;
const SCOPES: { id: Scope; label: string; count: number }[] = [
  { id: "all", label: "All", count: TOTAL_ENTRIES },
  {
    id: "releases",
    label: "Releases",
    count: TIMELINE.filter((item) => item.kind === "release").length,
  },
  {
    id: "events",
    label: "Events",
    count: TIMELINE.filter((item) => item.kind === "event").length,
  },
];

const EVENT_TOPIC_SET = new Set<string>(EVENT_CATEGORIES.map((item) => item.id));
const EVENT_TOPIC_COUNTS = new Map<EventCategory, number>();
for (const event of EVENTS) {
  EVENT_TOPIC_COUNTS.set(event.category, (EVENT_TOPIC_COUNTS.get(event.category) ?? 0) + 1);
}
const INCIDENT_COUNT = TIMELINE.filter((item) =>
  item.kind === "release"
    ? Boolean(item.release.incident)
    : INCIDENT_CATEGORIES.includes(item.event.category),
).length;

const TIMELINE_BY_KEY = new Map(TIMELINE.map((item) => [`${item.kind}:${item.id}`, item]));

function resolveEntry(raw: string | null): Selection | null {
  if (!raw) return null;
  if (EVENTS.some((event) => event.id === raw)) return { kind: "event", id: raw };
  if (RELEASES.some((release) => release.id === raw)) return { kind: "release", id: raw };
  return null;
}

function matchesTimelineItem(
  item: TimelineItem,
  {
    scope,
    topics,
    incidentsOnly,
    normalizedQuery,
  }: { scope: Scope; topics: EventCategory[]; incidentsOnly: boolean; normalizedQuery: string },
) {
  if (scope === "releases" && item.kind !== "release") return false;
  if (scope === "events" && item.kind !== "event") return false;
  if (topics.length > 0) {
    if (item.kind !== "event" || !topics.includes(item.event.category)) return false;
  }
  if (incidentsOnly) {
    const ok =
      item.kind === "release"
        ? Boolean(item.release.incident)
        : INCIDENT_CATEGORIES.includes(item.event.category);
    if (!ok) return false;
  }
  if (!normalizedQuery) return true;
  const haystack =
    item.kind === "release" ? RELEASE_SEARCH.get(item.id) : EVENT_SEARCH.get(item.id);
  return Boolean(haystack?.includes(normalizedQuery));
}

export function ArchiveApp() {
  const router = useRouter();
  const [scope, setScope] = useState<Scope>("all");
  const [topics, setTopics] = useState<EventCategory[]>([]);
  const [order, setOrder] = useState<Order>("oldest");
  const [query, setQuery] = useState("");
  const [incidentsOnly, setIncidentsOnly] = useState(false);
  const [selection, setSelection] = useState<Selection>({
    kind: INITIAL_ITEM.kind,
    id: INITIAL_ITEM.id,
  });
  const [activeEra, setActiveEra] = useState<EraId | null>("satoshi");
  const [sheet, setSheet] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [topicsPos, setTopicsPos] = useState<{ top: number; left: number; width: number } | null>(
    null,
  );
  const [pendingReveal, setPendingReveal] = useState<{
    kind: Selection["kind"];
    id: string;
  } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const topicsButtonRef = useRef<HTMLButtonElement>(null);
  const topicsPanelRef = useRef<HTMLDivElement>(null);
  const hydratedRef = useRef(false);
  const skipInitialSyncRef = useRef(false);
  const eraJumpLockRef = useRef<{ era: EraId; until: number } | null>(null);
  const eraJumpTimerRef = useRef<number | null>(null);
  const scrollSpyRef = useRef<(() => void) | null>(null);

  const visible = useMemo(() => {
    const normalizedQuery = normalize(query.trim());
    const list = TIMELINE.filter((item) =>
      matchesTimelineItem(item, { scope, topics, incidentsOnly, normalizedQuery }),
    );
    return order === "newest" ? [...list].reverse() : list;
  }, [scope, topics, order, query, incidentsOnly]);

  const eraCounts = useMemo(() => {
    const counts: Record<EraId, number> = { satoshi: 0, qt: 0, core: 0, modern: 0 };
    for (const item of visible) counts[item.era] += 1;
    return counts;
  }, [visible]);

  /** Era chapters first, then year blocks inside each chapter: era headings stay above their years. */
  const eraBlocks = useMemo(() => {
    const blocks: {
      era: (typeof ERA_CHAPTERS)[number];
      years: { year: string; entries: TimelineItem[] }[];
    }[] = [];
    for (const item of visible) {
      let eraBlock = blocks[blocks.length - 1];
      if (!eraBlock || eraBlock.era.id !== item.era) {
        const eraDef = ERA_CHAPTERS.find((entry) => entry.id === item.era);
        if (!eraDef) continue;
        eraBlock = { era: eraDef, years: [] };
        blocks.push(eraBlock);
      }
      const year = yearOf(item.date);
      let yearBlock = eraBlock.years[eraBlock.years.length - 1];
      if (!yearBlock || yearBlock.year !== year) {
        yearBlock = { year, entries: [] };
        eraBlock.years.push(yearBlock);
      }
      yearBlock.entries.push(item);
    }
    return blocks;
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

  const selectedIndex = visible.findIndex(
    (item) => item.kind === selection.kind && item.id === selection.id,
  );
  const selectedInList = selectedIndex >= 0;
  /** While a filter/order change is settling, the first visible entry stands in as the active one. */
  const activeItem = selectedInList ? selected : (visible[0] ?? selected);
  const activeIndex = selectedInList ? selectedIndex : visible.length > 0 ? 0 : -1;

  /** Keep the stored selection in sync with the filtered/ordered list for subsequent changes. */
  useEffect(() => {
    if (visible.length === 0 || selectedInList) return;
    const first = visible[0];
    const frame = requestAnimationFrame(() => {
      setSelection({ kind: first.kind, id: first.id });
    });
    return () => cancelAnimationFrame(frame);
  }, [visible, selectedInList]);

  /** Publish the filter bar height for sticky offsets (year anchors, detail panel). */
  useEffect(() => {
    const bar = filterBarRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty(
        "--timeline-filters-h",
        `${Math.round(bar.getBoundingClientRect().height)}px`,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--timeline-filters-h");
    };
  }, []);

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

  /** Sequential navigation (J/K and arrow keys) outside text fields and scrollable detail bodies. */
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      const isNext = key === "j" || event.key === "ArrowDown";
      const isPrev = key === "k" || event.key === "ArrowUp";
      if (!isNext && !isPrev) return;
      if (event.key.startsWith("Arrow") && target?.closest("[data-detail-scroll]")) {
        return;
      }
      if (visible.length === 0) return;
      event.preventDefault();
      const current = Math.max(0, activeIndex);
      const nextIndex = current + (isNext ? 1 : -1);
      if (nextIndex < 0 || nextIndex >= visible.length) return;
      const next = visible[nextIndex];
      setSelection({ kind: next.kind, id: next.id });
      requestAnimationFrame(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document
          .getElementById(`tl-${next.kind}-${next.id}`)
          ?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
      });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, activeIndex]);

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

  /** Scroll-spy: highlight the era chapter currently crossing the top of the list viewport. */
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const now = performance.now();
      if (eraJumpLockRef.current && now < eraJumpLockRef.current.until) return;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-era-section]"));
      if (sections.length === 0) {
        setActiveEra(null);
        return;
      }
      const rootStyle = getComputedStyle(document.documentElement);
      const headerH = parseFloat(rootStyle.getPropertyValue("--site-header-h")) || 0;
      const barH = parseFloat(rootStyle.getPropertyValue("--timeline-filters-h")) || 0;
      const line = headerH + barH + 32;
      let nextEra = sections[0].dataset.era as EraId;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) {
          nextEra = section.dataset.era as EraId;
        } else {
          break;
        }
      }
      setActiveEra((previous) => (previous === nextEra ? previous : nextEra));
    };
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(run);
    };
    scrollSpyRef.current = schedule;
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (scrollSpyRef.current === schedule) scrollSpyRef.current = null;
    };
  }, [eraBlocks]);

  /** Deep links: `?entry=…` plus shallow filter params; partial hash links (`#tl-…`) still work. */
  useEffect(() => {
    function applyFromUrl() {
      const params = new URLSearchParams(window.location.search);
      const scopeParam = params.get("scope");
      let nextScope: Scope =
        scopeParam === "releases" || scopeParam === "events" ? scopeParam : "all";
      let nextTopics = (params.get("topics") ?? "")
        .split(",")
        .filter((value): value is EventCategory => EVENT_TOPIC_SET.has(value));
      let nextIncidents = params.get("incidents") === "1";
      let nextQuery = params.get("q") ?? "";
      const nextOrder: Order = params.get("order") === "newest" ? "newest" : "oldest";
      const nextEntry = resolveEntry(params.get("entry"));
      if (nextEntry) {
        const item = TIMELINE_BY_KEY.get(`${nextEntry.kind}:${nextEntry.id}`);
        const allowed =
          !item ||
          matchesTimelineItem(item, {
            scope: nextScope,
            topics: nextTopics,
            incidentsOnly: nextIncidents,
            normalizedQuery: normalize(nextQuery.trim()),
          });
        if (!allowed) {
          nextScope = "all";
          nextTopics = [];
          nextIncidents = false;
          nextQuery = "";
        }
      }
      setScope(nextScope);
      setTopics(nextTopics);
      setOrder(nextOrder);
      setIncidentsOnly(nextIncidents);
      setQuery(nextQuery);
      if (nextEntry) {
        setSelection(nextEntry);
        if (isMobile()) setSheet(true);
        else setPendingReveal(nextEntry);
      }
      hydratedRef.current = true;
    }
    skipInitialSyncRef.current = window.location.search.length > 0;
    applyFromUrl();
    const onPopState = () => applyFromUrl();
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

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
      setScope("all");
      setTopics([]);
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

  /** Keep the URL shareable without reloading or touching the scroll position. */
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (skipInitialSyncRef.current) {
      skipInitialSyncRef.current = false;
      return;
    }
    const params = new URLSearchParams();
    params.set("entry", activeItem.id);
    if (scope !== "all") params.set("scope", scope);
    if (topics.length > 0) params.set("topics", topics.join(","));
    if (order === "newest") params.set("order", "newest");
    if (incidentsOnly) params.set("incidents", "1");
    if (query.trim() !== "") params.set("q", query);
    const nextSearch = `?${params.toString()}`;
    if (window.location.search !== nextSearch) {
      // Router navigation with `resetScroll: false` keeps shallow URL sync from jumping to top.
      void router.navigate({
        to: "/",
        search: Object.fromEntries(params),
        replace: true,
        resetScroll: false,
      });
    }
  }, [router, activeItem.kind, activeItem.id, scope, topics, order, incidentsOnly, query]);

  /** Position the topics popover in the viewport, above the sticky bar when needed. */
  useEffect(() => {
    if (!topicsOpen) return;
    function place() {
      const trigger = topicsButtonRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const width = Math.min(320, window.innerWidth - 24);
      const left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12);
      const panelHeight = topicsPanelRef.current?.offsetHeight ?? 420;
      const top = Math.min(rect.bottom + 8, Math.max(12, window.innerHeight - panelHeight - 12));
      setTopicsPos({ top, left, width });
    }
    const frame = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (
        target &&
        (topicsButtonRef.current?.contains(target) || topicsPanelRef.current?.contains(target))
      ) {
        return;
      }
      setTopicsOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setTopicsOpen(false);
        topicsButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [topicsOpen]);

  function isMobile() {
    return window.matchMedia("(max-width: 1023px)").matches;
  }

  function openFromList(kind: Selection["kind"], id: string) {
    setSelection({ kind, id });
    if (isMobile()) setSheet(true);
  }

  function resetFilters() {
    setScope("all");
    setTopics([]);
    setIncidentsOnly(false);
    setQuery("");
  }

  function changeScope(nextScope: Scope) {
    setScope(nextScope);
    if (nextScope === "releases" && topics.length > 0) setTopics([]);
  }

  function toggleTopic(id: EventCategory) {
    setTopics((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
    if (scope === "releases") setScope("events");
  }

  function toggleTopicsPopover() {
    if (topicsOpen) {
      setTopicsOpen(false);
    } else {
      setTopicsPos(null);
      setTopicsOpen(true);
    }
  }

  function jumpToEra(id: EraId) {
    const first = visible.find((item) => item.era === id);
    if (!first) return;
    setSelection({ kind: first.kind, id: first.id });
    setActiveEra(id);
    eraJumpLockRef.current = { era: id, until: performance.now() + 900 };
    if (eraJumpTimerRef.current !== null) window.clearTimeout(eraJumpTimerRef.current);
    eraJumpTimerRef.current = window.setTimeout(() => {
      eraJumpLockRef.current = null;
      eraJumpTimerRef.current = null;
      scrollSpyRef.current?.();
    }, 950);
    const target = document.getElementById(`era-${id}`);
    if (target) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }

  function stepSelection(delta: 1 | -1) {
    if (visible.length === 0) return;
    const current = Math.max(0, activeIndex);
    const nextIndex = current + delta;
    if (nextIndex < 0 || nextIndex >= visible.length) return;
    const next = visible[nextIndex];
    setSelection({ kind: next.kind, id: next.id });
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document
        .getElementById(`tl-${next.kind}-${next.id}`)
        ?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    });
  }

  /** Jump between entries (release ↔ date, origin ↔ removal): clear filters and show the target. */
  function reveal(kind: Selection["kind"], id: string) {
    setScope("all");
    setTopics([]);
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
          <div>
            <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
              Timeline
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-display text-on-surface sm:text-4xl">
              The releases and dates that changed the network.
            </h2>
          </div>

          <div
            ref={filterBarRef}
            className="sticky top-[var(--site-header-h,0px)] z-20 -mx-4 mt-6 border-y border-line bg-surface/90 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6"
          >
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5 sm:gap-2.5 lg:overflow-visible">
              <div
                role="group"
                aria-label="Content scope"
                className="inline-flex shrink-0 items-center border border-line bg-surface-container-low p-0.5"
              >
                {SCOPES.map((item) => {
                  const active = scope === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => changeScope(item.id)}
                      className={`archive-motion inline-flex h-6 items-center gap-1 px-2 font-mono text-[10px] tracking-wider uppercase ${
                        active
                          ? "bg-primary-container font-semibold text-on-primary-fixed"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {item.label}
                      <span className="text-[9px] tabular-nums opacity-70">{item.count}</span>
                    </button>
                  );
                })}
              </div>

              <span aria-hidden className="h-4 w-px shrink-0 bg-line" />

              <nav aria-label="Jump to era" className="flex shrink-0 items-center gap-0.5">
                {ERA_CHAPTERS.map((item) => {
                  const count = eraCounts[item.id];
                  const disabled = count === 0;
                  const active = activeEra === item.id && !disabled;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => jumpToEra(item.id)}
                      aria-current={active ? "true" : undefined}
                      title={`${item.label} · ${item.years} · ${count} ${
                        count === 1 ? "entry" : "entries"
                      }`}
                      aria-label={`${item.label} era, ${item.years}, ${count} ${
                        count === 1 ? "entry" : "entries"
                      }`}
                      className={`archive-motion inline-flex h-7 shrink-0 items-center border-b-2 px-2 font-mono text-[10px] tracking-wider uppercase ${
                        disabled
                          ? "cursor-not-allowed border-transparent text-on-surface-variant opacity-35"
                          : active
                            ? "border-primary-container text-on-surface"
                            : "border-transparent text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              <span aria-hidden className="h-4 w-px shrink-0 bg-line" />

              <button
                ref={topicsButtonRef}
                type="button"
                onClick={toggleTopicsPopover}
                aria-haspopup="dialog"
                aria-expanded={topicsOpen}
                aria-controls="topics-popover"
                className={`archive-motion inline-flex h-7 shrink-0 items-center gap-1 border px-2.5 font-mono text-[10px] tracking-wider uppercase ${
                  topicsOpen || topics.length > 0
                    ? "border-primary-container/50 bg-primary-container/10 text-primary-container"
                    : "border-line bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                }`}
              >
                Topics
                {topics.length > 0 ? <span className="tabular-nums">{topics.length}</span> : null}
                <Plus
                  className={`size-3 transition-transform ${topicsOpen ? "rotate-45" : ""}`}
                  aria-hidden
                />
              </button>

              <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setOrder(order === "oldest" ? "newest" : "oldest")}
                  aria-label={`Sort order: ${
                    order === "oldest" ? "oldest first" : "newest first"
                  }. Toggle order.`}
                  className="archive-motion inline-flex h-7 shrink-0 items-center gap-1 border border-line bg-surface-container-low px-2.5 font-mono text-[10px] tracking-wider text-on-surface-variant uppercase hover:bg-surface-container-high hover:text-on-surface"
                >
                  {order === "oldest" ? "Oldest ↑" : "Newest ↓"}
                </button>
                <span
                  className="font-mono text-[10px] text-on-surface-variant tabular-nums"
                  aria-live="polite"
                >
                  {visible.length} of {TOTAL_ENTRIES}
                </span>
              </div>
            </div>

            {topics.length > 0 || incidentsOnly ? (
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-2">
                {topics.map((id) => {
                  const category = eventCategory(id);
                  const tone = TONES[category.tone];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleTopic(id)}
                      aria-label={`Remove ${category.plural} filter`}
                      className={`archive-motion inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-transparent px-2.5 font-mono text-[10px] tracking-wider uppercase hover:brightness-110 ${tone.chipActive}`}
                    >
                      <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
                      {category.plural}
                      <X className="size-3" aria-hidden />
                    </button>
                  );
                })}

                {incidentsOnly ? (
                  <button
                    type="button"
                    onClick={() => setIncidentsOnly(false)}
                    aria-label="Remove incidents only filter"
                    className="archive-motion inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-primary-container/40 bg-primary-container/10 px-2.5 font-mono text-[10px] tracking-wider text-primary-container uppercase hover:brightness-110"
                  >
                    Incidents only
                    <X className="size-3" aria-hidden />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={resetFilters}
                  className="archive-motion inline-flex h-6 shrink-0 items-center gap-1 px-2 font-mono text-[10px] tracking-wider text-on-surface-variant uppercase hover:bg-surface-container-high hover:text-primary"
                  aria-label="Reset all filters"
                >
                  <X className="size-3" aria-hidden />
                  Reset
                </button>
              </div>
            ) : null}
          </div>

          <div className="mt-8 lg:grid lg:grid-cols-5 lg:items-start lg:gap-8">
            <div className="min-w-0 lg:col-span-3">
              {visible.length === 0 ? (
                <p className="border border-line bg-surface-container-low px-5 py-10 text-left text-sm text-on-surface-variant">
                  Nothing matches this filter. Reset the filters or go back to “All”.
                </p>
              ) : (
                <ol className="flex flex-col gap-12">
                  {eraBlocks.map((eraBlock) => (
                    <li
                      key={eraBlock.era.id}
                      id={`era-${eraBlock.era.id}`}
                      data-era-section
                      data-era={eraBlock.era.id}
                      className="timeline-era-anchor"
                    >
                      <div className="mb-5 border-b border-line pb-4">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h3 className="font-display text-2xl font-semibold tracking-display text-on-surface sm:text-3xl">
                            {eraBlock.era.label}
                          </h3>
                          <span className="font-mono text-[10px] tracking-wider text-on-surface-variant uppercase tabular-nums">
                            {eraBlock.era.years}
                          </span>
                        </div>
                        <p className="mt-1.5 max-w-lg text-sm leading-body text-on-surface-variant">
                          {eraBlock.era.chapter}
                        </p>
                      </div>

                      <ol className="flex flex-col gap-6">
                        {eraBlock.years.map((yearBlock) => (
                          <li key={yearBlock.year} className="flex gap-2 sm:gap-4">
                            <div className="w-10 shrink-0 sm:w-14">
                              <div className="timeline-year-sticky sticky z-10 pt-3 text-right">
                                <time
                                  dateTime={yearBlock.year}
                                  className="font-mono text-sm font-semibold text-on-surface tabular-nums sm:text-base"
                                >
                                  {yearBlock.year}
                                </time>
                              </div>
                            </div>
                            <ol className="flex min-w-0 flex-1 flex-col gap-plate">
                              {yearBlock.entries.map((item) => {
                                const active =
                                  activeItem.kind === item.kind && activeItem.id === item.id;
                                return (
                                  <li
                                    key={`${item.kind}-${item.id}`}
                                    id={`tl-${item.kind}-${item.id}`}
                                    className="timeline-anchor"
                                  >
                                    {item.kind === "release" ? (
                                      <button
                                        type="button"
                                        onClick={() => openFromList("release", item.id)}
                                        aria-pressed={active}
                                        className={`archive-motion group flex w-full items-center gap-3 border-l-4 px-4 py-4 text-left ${
                                          active
                                            ? "border-primary-container bg-surface-active"
                                            : "border-transparent bg-surface-container-low hover:bg-surface-container-high"
                                        }`}
                                      >
                                        <span className="min-w-0 flex-1">
                                          <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                            <span className="font-mono text-lg text-on-surface tabular-nums">
                                              {item.release.version}
                                            </span>
                                            <time
                                              dateTime={item.release.date}
                                              className="font-mono text-xs text-on-surface-variant tabular-nums"
                                            >
                                              {formatDate(item.release.date)}
                                            </time>
                                          </span>
                                          <span className="mt-2 block font-display text-xl leading-snug font-medium tracking-display text-on-surface">
                                            {item.release.kicker}
                                          </span>
                                          <span className="mt-1 block text-sm text-on-surface-variant">
                                            {item.release.product}
                                            {item.release.incident ? (
                                              <span className="ml-2 font-mono text-label tracking-wider text-primary-container uppercase">
                                                · incident
                                              </span>
                                            ) : null}
                                          </span>
                                        </span>
                                        <ArrowRight
                                          className={`size-4 shrink-0 transition-all ${
                                            active
                                              ? "translate-x-0 text-primary-container opacity-100"
                                              : "-translate-x-1 text-on-surface-variant opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                                          }`}
                                          aria-hidden
                                        />
                                      </button>
                                    ) : (
                                      <EventRow
                                        event={item.event}
                                        active={active}
                                        onSelect={() => openFromList("event", item.id)}
                                      />
                                    )}
                                  </li>
                                );
                              })}
                            </ol>
                          </li>
                        ))}
                      </ol>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <aside className="timeline-panel-sticky sticky hidden lg:col-span-2 lg:flex lg:flex-col lg:self-start">
              <DetailPanel
                item={activeItem}
                index={activeIndex}
                total={visible.length}
                onReveal={reveal}
                onPrev={() => stepSelection(-1)}
                onNext={() => stepSelection(1)}
                isFirst={activeIndex <= 0}
                isLast={activeIndex < 0 || activeIndex >= visible.length - 1}
                containerClassName="min-h-0 flex-1"
              />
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
        <div className="sheet-backdrop fixed inset-0 z-40 flex items-end justify-center bg-black/65 backdrop-blur-sm sm:p-4 lg:hidden">
          <div className="absolute inset-0" aria-hidden onClick={() => setSheet(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Entry details"
            className="relative z-10 flex w-full max-w-2xl justify-center"
          >
            <DetailPanel
              item={activeItem}
              index={activeIndex}
              total={visible.length}
              onReveal={reveal}
              onPrev={() => stepSelection(-1)}
              onNext={() => stepSelection(1)}
              isFirst={activeIndex <= 0}
              isLast={activeIndex < 0 || activeIndex >= visible.length - 1}
              onClose={() => setSheet(false)}
              closeRef={closeRef}
              containerClassName="sheet-panel h-[92dvh] w-full rounded-t-2xl sm:h-[88dvh]"
            />
          </div>
        </div>
      ) : null}

      {topicsOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={topicsPanelRef}
              id="topics-popover"
              role="dialog"
              aria-label="Filter by topic"
              className="fixed z-50 border border-line bg-surface-container-low shadow-[0_16px_48px_rgba(0,0,0,0.5)]"
              style={{
                top: topicsPos?.top ?? 0,
                left: topicsPos?.left ?? 0,
                width: topicsPos?.width ?? 300,
                visibility: topicsPos ? "visible" : "hidden",
              }}
            >
              <div className="flex items-center justify-between border-b border-line px-3 py-2">
                <p className="font-mono text-[10px] tracking-blueprint text-on-surface-variant uppercase">
                  Topics
                </p>
                {topics.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setTopics([])}
                    className="archive-motion font-mono text-[10px] tracking-wider text-primary-container uppercase hover:text-primary"
                  >
                    Clear topics
                  </button>
                ) : null}
              </div>
              <div className="detail-scroll max-h-[min(60dvh,420px)] overflow-y-auto p-1.5">
                {EVENT_CATEGORIES.map((item) => {
                  const tone = TONES[item.tone];
                  const checked = topics.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleTopic(item.id)}
                      className={`archive-motion flex w-full items-center gap-2 px-2.5 py-2 text-left ${
                        checked ? "bg-surface-container-high" : "hover:bg-surface-container-high"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`flex size-4 shrink-0 items-center justify-center border ${
                          checked
                            ? "border-primary-container bg-primary-container text-on-primary-fixed"
                            : "border-line bg-surface-container"
                        }`}
                      >
                        {checked ? <Check className="size-3" strokeWidth={3} aria-hidden /> : null}
                      </span>
                      <span className={`size-1.5 shrink-0 rounded-full ${tone.dot}`} aria-hidden />
                      <span className="min-w-0 flex-1 truncate font-mono text-[11px] tracking-wider text-on-surface uppercase">
                        {item.plural}
                      </span>
                      <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                        {EVENT_TOPIC_COUNTS.get(item.id) ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="border-t border-line px-3 py-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={incidentsOnly}
                  onClick={() => setIncidentsOnly((value) => !value)}
                  className="archive-motion flex w-full items-center justify-between gap-2 text-left font-mono text-[10px] tracking-wider text-on-surface-variant uppercase hover:text-on-surface"
                >
                  <span className="inline-flex items-center gap-2">
                    Incidents only
                    <span className="text-[9px] tabular-nums">{INCIDENT_COUNT}</span>
                  </span>
                  <span
                    aria-hidden
                    className={`inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors ${
                      incidentsOnly
                        ? "border-primary-container bg-primary-container"
                        : "border-line bg-surface-container"
                    }`}
                  >
                    <span
                      className={`size-2.5 rounded-full transition-transform ${
                        incidentsOnly
                          ? "translate-x-3.5 bg-on-primary-fixed"
                          : "translate-x-0.5 bg-on-surface-variant"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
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
      className={`archive-motion group flex w-full items-center gap-3 border-l-4 px-4 py-3.5 text-left ${
        active
          ? "border-primary-container bg-surface-active"
          : "border-transparent bg-surface-container-low hover:bg-surface-container-high"
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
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
        </span>
        <span className="mt-1.5 block font-display text-lg leading-snug font-medium tracking-display text-on-surface">
          {event.title}
        </span>
      </span>
      <ArrowRight
        className={`size-4 shrink-0 transition-all ${
          active
            ? "translate-x-0 text-primary-container opacity-100"
            : "-translate-x-1 text-on-surface-variant opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
        }`}
        aria-hidden
      />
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

function DetailPanel({
  item,
  index,
  total,
  onReveal,
  onPrev,
  onNext,
  isFirst,
  isLast,
  onClose,
  closeRef,
  containerClassName = "",
}: {
  item: TimelineItem;
  index: number;
  total: number;
  onReveal: Reveal;
  onPrev: () => void;
  onNext: () => void;
  isFirst: boolean;
  isLast: boolean;
  onClose?: () => void;
  closeRef?: RefObject<HTMLButtonElement | null>;
  containerClassName?: string;
}) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const release = item.kind === "release" ? item.release : null;
  const event = item.kind === "event" ? item.event : null;
  const era = release ? ERAS.find((entry) => entry.id === release.era) : undefined;
  const category = event ? eventCategory(event.category) : null;
  const tone = category ? TONES[category.tone] : null;
  const footerLink = release
    ? { label: "Release page", url: release.link }
    : event && event.sources[0]
      ? { label: "Primary source", url: event.sources[0].url }
      : null;

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [item.kind, item.id]);

  const navButton =
    "archive-motion inline-flex h-7 items-center gap-1 border border-line bg-surface-container-low px-2 font-mono text-[10px] tracking-wider text-on-surface-variant uppercase hover:bg-surface-container-high hover:text-primary disabled:pointer-events-none disabled:opacity-35";

  return (
    <div
      className={`flex flex-col overflow-hidden border border-line bg-surface-container-low ${containerClassName}`}
    >
      <header className="shrink-0 border-b border-line bg-surface-container-low px-5 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {release ? (
              <>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  {era && era.label !== release.product
                    ? `${release.product} · ${era.label}`
                    : release.product}
                </p>
                <h2 className="mt-2 font-mono text-3xl leading-none tracking-tight text-on-surface tabular-nums">
                  {release.version}
                </h2>
                <p className="mt-2 font-display text-base leading-snug font-medium tracking-display text-on-surface">
                  {release.kicker}
                </p>
              </>
            ) : event && category && tone ? (
              <>
                <p
                  className={`inline-flex items-center gap-2 font-mono text-label tracking-blueprint uppercase ${tone.text}`}
                >
                  <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
                  {category.label} · {yearOf(event.date)}
                  {event.estimated ? " · expected" : ""}
                </p>
                <h2 className="mt-2 font-display text-2xl leading-tight font-semibold tracking-display text-on-surface">
                  {event.title}
                </h2>
              </>
            ) : null}
          </div>
          {onClose ? (
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="btn-secondary archive-motion inline-flex size-9 shrink-0 items-center justify-center"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs text-on-surface-variant tabular-nums">
            {release
              ? formatDate(release.date)
              : event && (event.dateLabel ?? formatDate(event.date))}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={isFirst}
              aria-label="Previous entry"
              title="Previous entry (K / ↑)"
              className={navButton}
            >
              Prev <ArrowUp className="size-3" aria-hidden />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={isLast}
              aria-label="Next entry"
              title="Next entry (J / ↓)"
              className={navButton}
            >
              Next <ArrowDown className="size-3" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <div
        ref={bodyRef}
        data-detail-scroll
        className="detail-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5"
      >
        {item.kind === "release" ? (
          <ReleaseDetailBody release={item.release} onReveal={onReveal} />
        ) : (
          <EventDetailBody event={item.event} onReveal={onReveal} />
        )}
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-surface-container-low px-5 py-3">
        <p className="font-mono text-label tracking-wider text-on-surface-variant uppercase tabular-nums">
          Entry <span className="text-on-surface">{index >= 0 ? index + 1 : 0}</span> of {total}
        </p>
        {footerLink ? (
          <a
            href={footerLink.url}
            target="_blank"
            rel="noreferrer"
            className="btn-primary archive-motion inline-flex h-8 items-center gap-1.5 px-3 font-mono text-[10px] tracking-wider uppercase"
          >
            {footerLink.label}
            <ArrowUpRight className="size-3" aria-hidden />
          </a>
        ) : null}
      </footer>
    </div>
  );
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
        <li key={entry.url} className="border border-line bg-surface-container px-3 py-2.5">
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

function ReleaseDetailBody({ release, onReveal }: { release: Release; onReveal: Reveal }) {
  const goneHere = REMOVALS_BY_ORIGIN.get(release.id) ?? [];
  const linkedEvents = EVENTS_BY_RELEASE.get(release.id) ?? [];

  return (
    <>
      {release.incident ? (
        <p className="mb-5 border-l-4 border-primary-container bg-primary-container/10 px-3 py-2 text-sm leading-body text-on-surface">
          Incident: this release exists because the network needed an urgent fix.
        </p>
      ) : null}
      <p className="text-base leading-body text-on-surface">
        <GlossaryText text={release.summary} />
      </p>

      <DetailHeading>What changed</DetailHeading>
      <ul className="mt-3 flex flex-col gap-plate">
        {release.highlights.map((item) => (
          <li
            key={item}
            className="border border-line bg-surface-container px-3 py-2.5 text-sm leading-body text-on-surface"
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
                      className="archive-motion plate plate-hover flex items-baseline justify-between gap-3 border border-line px-3 py-2.5 text-left"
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
        <blockquote className="mt-6 border border-line bg-surface-container p-4">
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
            <li key={bip.number} className="border border-line bg-surface-container px-3 py-2.5">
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
        <p className="mt-3 border border-line bg-surface-container px-3 py-2.5 text-sm leading-body text-on-surface-variant">
          {release.bipsNote ?? "No new BIPs in this release."}
        </p>
      )}
      {release.bips.length > 0 && release.bipsNote ? (
        <p className="mt-3 border border-line bg-surface-container px-3 py-2.5 text-sm leading-body text-on-surface-variant">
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
                className="border border-line border-l-4 border-l-primary-container bg-surface-container px-3 py-2.5"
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
                className="border border-line border-l-4 border-l-outline-variant/60 bg-surface-container px-3 py-2.5"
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
                    className="archive-motion plate plate-hover flex w-full items-baseline justify-between gap-3 border border-line px-3 py-2.5 text-left"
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
    </>
  );
}

function EventDetailBody({ event, onReveal }: { event: HistoryEvent; onReveal: Reveal }) {
  const related = event.releaseId
    ? RELEASES.find((release) => release.id === event.releaseId)
    : undefined;

  return (
    <>
      <p className="text-base leading-body text-on-surface">
        <GlossaryText text={event.summary} />
      </p>

      {event.facts && event.facts.length > 0 ? (
        <dl className="mt-5 flex flex-col gap-plate">
          {event.facts.map((fact) => (
            <div
              key={fact.label}
              className="grid grid-cols-[minmax(0,5.5rem)_minmax(0,1fr)] gap-2.5 border border-line bg-surface-container px-3 py-2 sm:gap-3 lg:grid-cols-[minmax(0,6rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)]"
            >
              <dt className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
                {fact.label}
              </dt>
              <dd className="min-w-0 font-mono text-xs leading-relaxed break-words text-on-surface">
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
              <li key={number} className="border border-line bg-surface-container px-3 py-2.5">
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
                    className="archive-motion plate plate-hover flex items-baseline justify-between gap-3 border border-line px-3 py-2.5 text-left"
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
    </>
  );
}
