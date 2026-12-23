import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ArrowUpRight, Check } from "lucide-react";
import {
  ENTRIES_WITHOUT_SOURCES,
  EQUIVALENT_SOURCE_GROUPS,
  INVALID_SOURCES,
  REPEATED_SOURCE_GROUPS,
  SELF_REPEATED_SOURCE_GROUPS,
  SOURCE_CITATION_COUNT,
  SOURCE_GROUPS,
  UNIQUE_SOURCE_COUNT,
  type SourceCitation,
  type SourceGroup,
  type SourceKind,
} from "@/lib/archive-index";
import { SiteHeader } from "@/components/site-header";
import {
  FilterChip,
  NotesFooter,
  PageHero,
  SearchField,
  StatCell,
  TerminalBlock,
} from "@/components/archive-ui";

export const Route = createFileRoute("/sources")({
  head: () =>
    pageHead({
      title: "Sources — The Bitcoin Archive",
      description: `Every source cited in the archive: ${SOURCE_CITATION_COUNT} citations grouped into ${UNIQUE_SOURCE_COUNT} unique URLs, repeated links and a local audit of entries without sources.`,
      path: "/sources",
    }),
  component: SourcesPage,
});

type SourceFilter = "all" | "repeated" | "equivalent" | "single";

const PAGE_SIZE = 60;

const KIND_STYLE: Record<SourceKind, { label: string; className: string }> = {
  release: { label: "Release", className: "text-primary-container" },
  event: { label: "Date", className: "text-primary" },
  person: { label: "Person", className: "text-on-surface-variant" },
};

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const HAYSTACK = new Map<string, string>(
  SOURCE_GROUPS.map((group) => [
    group.key,
    normalize(
      [
        group.key,
        ...group.rawUrls,
        ...group.hosts,
        ...group.labels,
        ...group.citations.flatMap((citation) => [
          citation.title,
          citation.label,
          citation.kind,
          citation.id,
        ]),
      ].join(" "),
    ),
  ]),
);

const HOST_COUNT = new Set(SOURCE_GROUPS.map((group) => group.hosts[0])).size;
const SINGLE_SOURCE_COUNT = SOURCE_GROUPS.filter((group) => group.count === 1).length;
const KIND_COUNTS = SOURCE_GROUPS.flatMap((group) => group.citations).reduce(
  (counts, citation) => {
    counts[citation.kind] += 1;
    return counts;
  },
  { release: 0, event: 0, person: 0 } as Record<SourceKind, number>,
);

function filterSourceGroups(groups: SourceGroup[], filter: SourceFilter) {
  if (filter === "repeated") return groups.filter((group) => group.count > 1);
  if (filter === "equivalent") return groups.filter((group) => group.rawUrls.length > 1);
  if (filter === "single") return groups.filter((group) => group.count === 1);
  return groups;
}

function SourcesPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SourceFilter>("all");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const tokens = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);

  const matchesQuery = useMemo(
    () =>
      tokens.length === 0
        ? SOURCE_GROUPS
        : SOURCE_GROUPS.filter((group) =>
            tokens.every((token) => HAYSTACK.get(group.key)?.includes(token)),
          ),
    [tokens],
  );

  const visible = useMemo(() => filterSourceGroups(matchesQuery, filter), [matchesQuery, filter]);

  const counts = useMemo(
    () => ({
      all: matchesQuery.length,
      repeated: matchesQuery.filter((group) => group.count > 1).length,
      equivalent: matchesQuery.filter((group) => group.rawUrls.length > 1).length,
      single: matchesQuery.filter((group) => group.count === 1).length,
    }),
    [matchesQuery],
  );

  const shown = visible.slice(0, limit);
  const filtersActive = query.trim().length > 0 || filter !== "all";

  function updateQuery(value: string) {
    setQuery(value);
    setLimit(PAGE_SIZE);
  }

  function updateFilter(value: SourceFilter) {
    setFilter(value);
    setLimit(PAGE_SIZE);
  }

  function clearFilters() {
    setQuery("");
    setFilter("all");
    setLimit(PAGE_SIZE);
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader
        kicker="Client archive // Source audit"
        search={
          <SearchField
            value={query}
            onChange={updateQuery}
            placeholder="Search: github, wikipedia, BIP 141…"
            label="Search for a URL, a host, a label or an entry"
          />
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHero
          kicker={`Every link cited in the archive // ${SOURCE_CITATION_COUNT} citations`}
          title="Where the archive gets its facts."
          description={
            <p>
              Releases, historical dates and people profiles all end in sources. This page gathers
              every one of them: it normalises the URLs so the same link written in different ways
              lands in one place, counts how often each source is cited, shows where a link is
              repeated or equivalent, and runs a local audit of entries without sources or with
              broken URLs. It does not check external links over the network.
            </p>
          }
          meta={`${SOURCE_CITATION_COUNT} citations · ${UNIQUE_SOURCE_COUNT} unique URLs · ${REPEATED_SOURCE_GROUPS.length} cited more than once · ${HOST_COUNT} hosts`}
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
                onClick={() => {
                  clearFilters();
                  document.getElementById("source-list")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                Browse the links <span aria-hidden>↓</span>
              </button>
            </>
          }
          aside={
            <>
              <div>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  The audit in numbers
                </p>
                <p className="mt-3 font-display text-6xl leading-none font-semibold tracking-display text-on-surface tabular-nums">
                  {UNIQUE_SOURCE_COUNT}
                </p>
                <p className="mt-2 font-mono text-xs tracking-wider text-on-surface-variant uppercase">
                  unique URLs after normalisation
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-plate">
                  <StatCell label="Citations" value={SOURCE_CITATION_COUNT} />
                  <StatCell label="Repeated" value={REPEATED_SOURCE_GROUPS.length} />
                  <StatCell label="Equivalent forms" value={EQUIVALENT_SOURCE_GROUPS.length} />
                  <StatCell label="Without sources" value={ENTRIES_WITHOUT_SOURCES.length} />
                </dl>
              </div>
              <TerminalBlock command="sources --audit">
                {SOURCE_CITATION_COUNT} citations · {UNIQUE_SOURCE_COUNT} unique ·{" "}
                {INVALID_SOURCES.length} invalid
              </TerminalBlock>
            </>
          }
        />

        <section className="mt-section" aria-label="Local source checks">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold tracking-display text-on-surface sm:text-3xl">
              Local checks.
            </h2>
            <p className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
              Computed from the data files // no network requests
            </p>
          </div>
          <div className="mt-5 grid gap-plate sm:grid-cols-2 lg:grid-cols-4">
            <AuditCard
              title="Entries without sources"
              count={ENTRIES_WITHOUT_SOURCES.length}
              ok={ENTRIES_WITHOUT_SOURCES.length === 0}
              okText="Every release, date and person cites at least one source."
              failText="These entries need a source:"
            >
              {ENTRIES_WITHOUT_SOURCES.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-1 text-sm">
                  {ENTRIES_WITHOUT_SOURCES.map((entry) => (
                    <li key={`${entry.kind}-${entry.id}`} className="text-on-surface">
                      <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
                        {KIND_STYLE[entry.kind].label}
                      </span>{" "}
                      {entry.title}
                    </li>
                  ))}
                </ul>
              ) : null}
            </AuditCard>

            <AuditCard
              title="Empty or invalid URLs"
              count={INVALID_SOURCES.length}
              ok={INVALID_SOURCES.length === 0}
              okText="Every source URL is a non-empty http(s) address."
              failText="These citations have a broken URL:"
            >
              {INVALID_SOURCES.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-1 text-sm">
                  {INVALID_SOURCES.map(({ citation, reason }) => (
                    <li
                      key={`${citation.kind}-${citation.id}-${citation.label}`}
                      className="text-on-surface"
                    >
                      {reason}: {citation.title}
                    </li>
                  ))}
                </ul>
              ) : null}
            </AuditCard>

            <AuditCard
              title="Same entry, same URL twice"
              count={SELF_REPEATED_SOURCE_GROUPS.length}
              ok={SELF_REPEATED_SOURCE_GROUPS.length === 0}
              okText="No entry cites the same source twice."
              failText="These links repeat inside one entry:"
            >
              {SELF_REPEATED_SOURCE_GROUPS.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-1 text-sm">
                  {SELF_REPEATED_SOURCE_GROUPS.map((group) => (
                    <li key={group.key} className="break-all text-on-surface">
                      {group.key}
                    </li>
                  ))}
                </ul>
              ) : null}
            </AuditCard>

            <AuditCard
              title="Equivalent URL forms grouped"
              count={EQUIVALENT_SOURCE_GROUPS.length}
              ok
              okText="Every repeated URL already has a single written form; if equivalents appear, they are grouped under one canonical URL."
              failText=""
            >
              {EQUIVALENT_SOURCE_GROUPS.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-1 text-sm">
                  {EQUIVALENT_SOURCE_GROUPS.map((group) => (
                    <li key={group.key} className="break-all text-on-surface">
                      {group.rawUrls.join("  ·  ")}
                    </li>
                  ))}
                </ul>
              ) : null}
            </AuditCard>
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-label tracking-wider text-on-surface-variant uppercase tabular-nums">
            <span>Citations by entry type</span>
            <span>
              <span className="text-primary-container">{KIND_COUNTS.release}</span> in releases
            </span>
            <span>
              <span className="text-primary">{KIND_COUNTS.event}</span> in dates
            </span>
            <span>
              <span className="text-on-surface">{KIND_COUNTS.person}</span> in people
            </span>
          </p>
        </section>

        <section
          id="source-list"
          className="mt-section scroll-mt-48 lg:scroll-mt-32"
          aria-label="Sources index"
        >
          <div className="flex flex-col gap-4">
            <div>
              <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                Links index
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-display text-on-surface sm:text-4xl">
                Every source, grouped by URL.
              </h2>
            </div>
            <div className="flex flex-wrap gap-plate" role="group" aria-label="Filter sources">
              <FilterChip active={filter === "all"} onClick={() => updateFilter("all")}>
                All
                <span className="tabular-nums opacity-70">{counts.all}</span>
              </FilterChip>
              <FilterChip active={filter === "repeated"} onClick={() => updateFilter("repeated")}>
                Cited more than once
                <span className="tabular-nums opacity-70">{counts.repeated}</span>
              </FilterChip>
              <FilterChip
                active={filter === "equivalent"}
                onClick={() => updateFilter("equivalent")}
              >
                Equivalent forms
                <span className="tabular-nums opacity-70">{counts.equivalent}</span>
              </FilterChip>
              <FilterChip active={filter === "single"} onClick={() => updateFilter("single")}>
                Cited once
                <span className="tabular-nums opacity-70">{counts.single}</span>
              </FilterChip>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/15 pt-4">
              <p
                className="font-mono text-xs text-on-surface-variant tabular-nums"
                aria-live="polite"
              >
                {visible.length} of {SOURCE_GROUPS.length} unique URLs
                {filtersActive ? " · filters active" : ""}
              </p>
              {filtersActive ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn-secondary archive-motion h-9 px-3 font-mono text-label tracking-wider uppercase"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="mt-8 bg-surface-container-low px-5 py-10 text-left">
              <p className="text-sm text-on-surface-variant">
                No source matches this filter. Try another host or label.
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
            <>
              <ul className="mt-8 flex flex-col gap-plate">
                {shown.map((group) => (
                  <li key={group.key}>
                    <SourceGroupCard group={group} />
                  </li>
                ))}
              </ul>
              {shown.length < visible.length ? (
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setLimit((value) => value + PAGE_SIZE)}
                    className="btn-secondary archive-motion inline-flex h-11 items-center gap-2 px-4 font-mono text-xs tracking-wider uppercase"
                  >
                    Show {Math.min(PAGE_SIZE, visible.length - shown.length)} more
                  </button>
                  <p className="font-mono text-xs text-on-surface-variant tabular-nums">
                    Showing {shown.length} of {visible.length} unique URLs
                  </p>
                </div>
              ) : null}
            </>
          )}
        </section>

        <NotesFooter
          kicker="Source notes"
          title="How the aggregation works"
          notes={[
            <>
              <span className="text-on-surface">Normalisation.</span> Each URL is lowercased in the
              host, stripped of <span className="font-mono text-xs text-on-surface">www.</span>,
              fragments, <span className="font-mono text-xs text-on-surface">utm_*</span> parameters
              and trailing slashes; <span className="font-mono text-xs text-on-surface">http</span>{" "}
              and <span className="font-mono text-xs text-on-surface">https</span> are treated as
              the same link and the remaining query parameters are sorted. Two citations belong to
              the same group when they normalise to the same key — this is what the “Equivalent
              forms” filter looks for.
            </>,
            <>
              <span className="text-on-surface">What is counted.</span> {SOURCE_CITATION_COUNT}{" "}
              citations from releases, historical dates and people profiles ({KIND_COUNTS.release}{" "}
              release, {KIND_COUNTS.event} date, {KIND_COUNTS.person} people) collapse into{" "}
              {UNIQUE_SOURCE_COUNT} unique URLs; {SINGLE_SOURCE_COUNT} are cited once and{" "}
              {REPEATED_SOURCE_GROUPS.length} more than once. Release pages, notes and{" "}
              <span className="font-mono text-xs text-on-surface">doc/bips.md</span> links are
              generated in the data files and counted here as well.
            </>,
            <>
              <span className="text-on-surface">What is not checked.</span> There is no external
              link checker: the audit validates the shape of each URL and the presence of sources
              locally, but it does not request pages or report dead links. A green check means the
              archive’s own data is consistent, not that every destination still answers. Repeated
              links are normal — encyclopaedia pages and BIP texts support several entries — and are
              listed here so they can be reviewed together.
            </>,
          ]}
        />
      </main>
    </div>
  );
}

function AuditCard({
  title,
  count,
  ok,
  okText,
  failText,
  children,
}: {
  title: string;
  count: number;
  ok: boolean;
  okText: string;
  failText: string;
  children?: ReactNode;
}) {
  return (
    <article className="plate flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
          {title}
        </h3>
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-label tracking-wider uppercase ${
            ok ? "bg-tertiary/10 text-tertiary" : "bg-primary-container/10 text-primary-container"
          }`}
        >
          {ok ? <Check className="size-3" aria-hidden /> : null}
          {count}
        </span>
      </div>
      <p className="mt-3 flex-1 text-sm leading-body text-on-surface-variant">
        <span className="text-on-surface">{ok ? "OK." : "Review."}</span> {ok ? okText : failText}
      </p>
      {children}
    </article>
  );
}

function CitationRow({ citation }: { citation: SourceCitation }) {
  const style = KIND_STYLE[citation.kind];
  return (
    <li className="bg-surface-container-lowest px-3 py-2.5">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={`font-mono text-label tracking-wider uppercase ${style.className}`}>
          {style.label}
        </span>
        {citation.kind === "person" ? (
          <Link
            to="/people"
            hash={citation.id}
            className="text-sm leading-snug text-on-surface underline decoration-outline-variant/30 underline-offset-4 hover:text-primary"
          >
            {citation.title}
          </Link>
        ) : (
          <Link
            to="/"
            hash={`tl-${citation.kind}-${citation.id}`}
            className="text-sm leading-snug text-on-surface underline decoration-outline-variant/30 underline-offset-4 hover:text-primary"
          >
            {citation.title}
          </Link>
        )}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
        Cited as “{citation.label}”
      </p>
    </li>
  );
}

function SourceGroupCard({ group }: { group: SourceGroup }) {
  return (
    <article
      id={`source-${group.key}`}
      className="scroll-mt-48 plate border-l-4 border-transparent p-4 sm:p-5 lg:scroll-mt-32"
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="font-mono text-sm leading-snug break-all text-on-surface">{group.key}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-label tracking-wider text-on-surface-variant uppercase">
            <span>{group.hosts[0]}</span>
            <span aria-hidden>·</span>
            <span className="tabular-nums">
              {group.count} {group.count === 1 ? "citation" : "citations"}
            </span>
            {group.rawUrls.length > 1 ? (
              <>
                <span aria-hidden>·</span>
                <span className="text-primary">{group.rawUrls.length} equivalent forms</span>
              </>
            ) : null}
            {group.repeatedWithinEntry ? (
              <>
                <span aria-hidden>·</span>
                <span className="text-primary-container">repeated within one entry</span>
              </>
            ) : null}
          </p>
        </div>
        <span
          className={`shrink-0 px-2 py-0.5 font-mono text-label tracking-wider uppercase tabular-nums ${
            group.count > 1
              ? "bg-primary-container/10 text-primary-container"
              : "bg-surface-container-highest text-on-surface-variant"
          }`}
        >
          ×{group.count}
        </span>
      </header>

      {group.rawUrls.length > 1 ? (
        <div className="mt-3 bg-surface-container-lowest px-3 py-2">
          <p className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
            Original forms
          </p>
          <ul className="mt-1 flex flex-col gap-1">
            {group.rawUrls.map((url) => (
              <li key={url} className="font-mono text-xs leading-relaxed break-all text-on-surface">
                {url}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <ul className="mt-3 flex flex-col gap-plate">
        {group.citations.map((citation, index) => (
          <CitationRow
            key={`${citation.kind}-${citation.id}-${citation.label}-${index}`}
            citation={citation}
          />
        ))}
      </ul>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs leading-relaxed text-on-surface-variant">
          <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
            Labels
          </span>{" "}
          {group.labels.join(" · ")}
        </p>
        <a
          href={group.rawUrls[0]}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-mono text-label tracking-wider text-primary-container uppercase underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
        >
          Open link
          <ArrowUpRight className="size-3 shrink-0" aria-hidden />
        </a>
      </div>
    </article>
  );
}
