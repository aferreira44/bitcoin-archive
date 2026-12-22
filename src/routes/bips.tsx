import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import { BIP_LAYERS, type BipLayer } from "@/data/bips";
import { formatDate, yearOf } from "@/data/releases";
import {
  ARCHIVE_STATS,
  BIP_ENTRIES,
  BIP_ENTRIES_BY_NUMBER,
  BIPS_BY_LAYER,
  CITED_BIP_ENTRIES,
  type BipEntry,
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

export const Route = createFileRoute("/bips")({
  head: () =>
    pageHead({
      title: "BIPs — The Bitcoin Archive",
      description: `${BIP_ENTRIES.length} Bitcoin Improvement Proposals cited in the archive: authors, layer, entry release and the dates that mention them.`,
      path: "/bips",
    }),
  component: BipsPage,
});

type LayerFilter = "all" | BipLayer;

const SEARCH = new Map<number, string>(
  BIP_ENTRIES.map((entry) => [
    entry.number,
    normalize(
      [
        `bip ${entry.number}`,
        `bip-${entry.number}`,
        entry.title,
        entry.info.status,
        entry.layer,
        ...entry.authors.map((author) => author.name),
        ...entry.releases.flatMap(({ release, note }) => [
          release.version,
          release.kicker,
          note ?? "",
        ]),
        ...entry.events.flatMap((event) => [event.title, yearOf(event.date)]),
      ].join(" "),
    ),
  ]),
);

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToBip(number: number) {
  document.getElementById(`bip-${number}`)?.scrollIntoView({
    block: "start",
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

function BipsPage() {
  const [query, setQuery] = useState("");
  const [layer, setLayer] = useState<LayerFilter>("all");
  const [citedOnly, setCitedOnly] = useState(false);
  const [activeNumber, setActiveNumber] = useState<number | null>(null);
  const [pendingTarget, setPendingTarget] = useState<number | null>(null);

  /** Deep links carry `#bip-<n>`: clear filters, highlight and scroll to the entry. */
  useEffect(() => {
    function readHash() {
      const raw = window.location.hash.replace(/^#/, "");
      const match = /^bip-(\d+)$/.exec(raw);
      if (match) {
        const number = Number(match[1]);
        if (BIP_ENTRIES_BY_NUMBER.has(number)) {
          setLayer("all");
          setCitedOnly(false);
          setQuery("");
          setActiveNumber(number);
          setPendingTarget(number);
          return;
        }
      }
      setActiveNumber(null);
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  useEffect(() => {
    if (pendingTarget === null) return;
    const number = pendingTarget;
    const frame = requestAnimationFrame(() => {
      scrollToBip(number);
      setPendingTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingTarget]);

  const tokens = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);

  const matchesQuery = useMemo(
    () =>
      tokens.length === 0
        ? BIP_ENTRIES
        : BIP_ENTRIES.filter((entry) =>
            tokens.every((token) => SEARCH.get(entry.number)?.includes(token)),
          ),
    [tokens],
  );

  const afterQuery = useMemo(
    () => (citedOnly ? matchesQuery.filter((entry) => entry.introduced !== null) : matchesQuery),
    [matchesQuery, citedOnly],
  );

  const layerCounts = useMemo(() => {
    const counts = new Map<BipLayer, number>();
    for (const entry of afterQuery) counts.set(entry.layer, (counts.get(entry.layer) ?? 0) + 1);
    return counts;
  }, [afterQuery]);

  const visible = useMemo(
    () => (layer === "all" ? afterQuery : afterQuery.filter((entry) => entry.layer === layer)),
    [afterQuery, layer],
  );

  const visibleNumbers = useMemo(() => new Set(visible.map((entry) => entry.number)), [visible]);

  const groups = useMemo(
    () =>
      BIPS_BY_LAYER.map((group) => ({
        layer: group.layer,
        entries: group.entries.filter((entry) => visibleNumbers.has(entry.number)),
      })).filter((group) => group.entries.length > 0),
    [visibleNumbers],
  );

  const filtersActive = query.trim().length > 0 || layer !== "all" || citedOnly;

  function clearFilters() {
    setQuery("");
    setLayer("all");
    setCitedOnly(false);
  }

  function toggleLayer(next: BipLayer) {
    setLayer((current) => (current === next ? "all" : next));
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader
        kicker="Client archive // BIPs index"
        search={
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search: 174, Taproot, Pieter Wuille…"
            label="Search for a BIP number, title, author or release"
          />
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHero
          kicker={`Every proposal in the archive // ${BIP_ENTRIES.length} BIPs`}
          title="The proposals that changed the rules."
          description={
            <p>
              Bitcoin Improvement Proposals are how the network writes down a change before — or
              while — it ships. This index gathers every BIP in the archive with its title, layer,
              status and authors, and ties each one to the release or historical date that cites it.
              Where an author has a profile, the name opens it; the entry links to the proposal text
              on GitHub.
            </p>
          }
          meta={`${CITED_BIP_ENTRIES.length} cited in releases or dates · ${BIP_ENTRIES.length} in the table · ${ARCHIVE_STATS.bipAuthors} authors`}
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
                  setLayer("all");
                  setCitedOnly(false);
                  setQuery("");
                  document
                    .getElementById("bip-index")
                    ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
                }}
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                Browse the index <span aria-hidden>↓</span>
              </button>
              <Link
                to="/people"
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                Authors <span aria-hidden>→</span>
              </Link>
            </>
          }
          aside={
            <>
              <div>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  The index in numbers
                </p>
                <p className="mt-3 font-display text-6xl leading-none font-semibold tracking-display text-on-surface tabular-nums">
                  {BIP_ENTRIES.length}
                </p>
                <p className="mt-2 font-mono text-xs tracking-wider text-on-surface-variant uppercase">
                  proposals in the table
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-plate">
                  <StatCell label="Cited in archive" value={CITED_BIP_ENTRIES.length} />
                  <StatCell label="Not cited" value={ARCHIVE_STATS.uncitedBips} />
                  <StatCell label="Authors" value={ARCHIVE_STATS.bipAuthors} />
                  <StatCell label="Authors profiled" value={ARCHIVE_STATS.linkedBipAuthors} />
                </dl>
              </div>
              <TerminalBlock command="bips --list --with-authors">
                {BIP_ENTRIES.length} proposals · {BIP_LAYERS.length} layers ·{" "}
                {CITED_BIP_ENTRIES.length} cited
              </TerminalBlock>
            </>
          }
        />

        <section
          id="bip-index"
          className="mt-8 scroll-mt-48 lg:scroll-mt-32"
          aria-label="BIPs index"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-plate" role="group" aria-label="Filter by layer">
              <FilterChip active={layer === "all"} onClick={() => setLayer("all")}>
                All layers
                <span className="tabular-nums opacity-70">{afterQuery.length}</span>
              </FilterChip>
              {BIP_LAYERS.map((item) => (
                <FilterChip key={item} active={layer === item} onClick={() => toggleLayer(item)}>
                  {item}
                  <span className="tabular-nums opacity-70">{layerCounts.get(item) ?? 0}</span>
                </FilterChip>
              ))}
              <FilterChip active={citedOnly} onClick={() => setCitedOnly((value) => !value)}>
                Cited in the archive
                <span className="tabular-nums opacity-70">{CITED_BIP_ENTRIES.length}</span>
              </FilterChip>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/15 pt-4">
              <p
                className="font-mono text-xs text-on-surface-variant tabular-nums"
                aria-live="polite"
              >
                {visible.length} of {BIP_ENTRIES.length} BIPs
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

          {groups.length === 0 ? (
            <div className="mt-8 bg-surface-container-low px-5 py-10 text-left">
              <p className="text-sm text-on-surface-variant">
                No BIP matches this filter. Try another number, title or author.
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
                <section key={group.layer} aria-label={`${group.layer} layer`}>
                  <div className="flex items-center gap-4">
                    <h2 className="font-display text-2xl font-semibold tracking-display text-on-surface">
                      {group.layer}
                    </h2>
                    <span className="h-px flex-1 bg-surface-container-highest" aria-hidden />
                    <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase tabular-nums">
                      {group.entries.length} {group.entries.length === 1 ? "proposal" : "proposals"}
                    </span>
                  </div>
                  <ul className="mt-4 flex flex-col gap-plate">
                    {group.entries.map((entry) => (
                      <li key={entry.number}>
                        <BipCard entry={entry} active={activeNumber === entry.number} />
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
          title="How to read these entries"
          notes={[
            <>
              <span className="text-on-surface">Source of the metadata.</span> Titles, layers,
              authors and statuses come from the headers of the proposals in the{" "}
              <a
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                href="https://github.com/bitcoin/bips"
                target="_blank"
                rel="noreferrer"
              >
                bitcoin/bips
              </a>{" "}
              repository. Status is a snapshot of that header when this archive was built: a
              proposal marked Draft may have moved on since.
            </>,
            <>
              <span className="text-on-surface">Why BIP 9 says “Unspecified”.</span> A few proposals
              date from before the BIP header carried a layer field, so the header omits it. The
              entry shows “Unspecified” instead of guessing a layer that the text does not declare.
            </>,
            <>
              <span className="text-on-surface">Release attribution.</span> The release shown under
              “Introduced in” is the first release entry in this archive that cites the proposal,
              following Bitcoin Core’s own{" "}
              <span className="font-mono text-xs text-on-surface">doc/bips.md</span>. When a later
              release lists the same BIP again — for example BIP 350, which appears in 0.21.1 and
              22.0 — the entry notes where else it is cited.{" "}
              <Link
                to="/people"
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
              >
                Author profiles
              </Link>{" "}
              are derived from the BIP headers, not duplicated in the people data.
            </>,
          ]}
        />
      </main>
    </div>
  );
}

function BipCard({ entry, active }: { entry: BipEntry; active: boolean }) {
  const { number, title, info, layer, introduced, alsoCited, events, authors, url } = entry;

  return (
    <article
      id={`bip-${number}`}
      className={`scroll-mt-48 plate border-l-4 p-5 transition-colors sm:p-6 lg:scroll-mt-32 ${
        active ? "border-primary-container bg-surface-container-high" : "border-transparent"
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex shrink-0 items-baseline gap-3 sm:w-28 sm:flex-col sm:gap-1">
          <p className="font-mono text-3xl leading-none font-semibold text-primary-container tabular-nums">
            {number}
          </p>
          <p className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
            BIP {number}
          </p>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h3 className="font-display text-xl leading-snug font-semibold tracking-display text-on-surface sm:text-2xl">
              {title}
            </h3>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {active ? (
                <span className="bg-primary-container px-2 py-0.5 font-mono text-label tracking-wider text-on-primary-fixed uppercase">
                  In focus
                </span>
              ) : null}
              <span
                className={`px-2 py-0.5 font-mono text-label tracking-wider uppercase ${
                  info.status === "Deployed"
                    ? "bg-tertiary/10 text-tertiary"
                    : info.status === "Closed"
                      ? "bg-surface-container-highest text-on-surface-variant"
                      : "bg-primary-container/10 text-primary"
                }`}
              >
                {info.status}
              </span>
              <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
                {layer}
              </span>
            </div>
          </div>

          <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-label tracking-wider text-on-surface-variant uppercase">
            <span>Authors</span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 normal-case">
              {authors.map((author, index) => (
                <span key={author.name} className="inline-flex items-center gap-2">
                  {index > 0 ? (
                    <span className="text-on-surface-variant/60" aria-hidden>
                      ·
                    </span>
                  ) : null}
                  {author.person ? (
                    <Link
                      to="/people"
                      hash={author.person.id}
                      className="text-sm tracking-normal text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                    >
                      {author.name}
                    </Link>
                  ) : (
                    <span className="text-sm tracking-normal text-on-surface">{author.name}</span>
                  )}
                </span>
              ))}
            </span>
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {introduced ? (
              <Link
                to="/"
                hash={`tl-release-${introduced.release.id}`}
                title={`${introduced.release.product} ${introduced.release.version} · ${formatDate(introduced.release.date)}`}
                className="archive-motion inline-flex max-w-full items-start gap-2 bg-surface-container-lowest px-3 py-2 text-left text-sm leading-snug text-on-surface hover:bg-surface-container-highest hover:text-primary"
              >
                <span className="shrink-0 pt-px font-mono text-label tracking-wider text-primary-container uppercase tabular-nums">
                  v{introduced.release.version}
                </span>
                <span className="min-w-0">{introduced.release.kicker}</span>
              </Link>
            ) : (
              <span className="bg-surface-container-lowest px-3 py-2 font-mono text-label tracking-wider text-on-surface-variant uppercase">
                Not cited in the archive
              </span>
            )}
            {alsoCited.map(({ release, note }) => (
              <Link
                key={release.id}
                to="/"
                hash={`tl-release-${release.id}`}
                title={note ?? `${release.product} ${release.version}`}
                className="archive-motion inline-flex items-center gap-1 bg-surface-container-lowest px-3 py-2 font-mono text-label tracking-wider text-on-surface-variant uppercase hover:bg-surface-container-highest hover:text-primary"
              >
                also v{release.version}
              </Link>
            ))}
            {events.map((event) => (
              <Link
                key={event.id}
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
            ))}
          </div>

          {introduced?.note ? (
            <p className="mt-3 text-sm leading-body text-on-surface-variant">{introduced.note}</p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-xs text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              Read BIP {number} on GitHub
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
            </a>
            {entry.years.length > 0 ? (
              <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase tabular-nums">
                In the archive: {entry.years.join(", ")}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
