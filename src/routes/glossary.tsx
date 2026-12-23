import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import {
  GLOSSARY,
  GLOSSARY_BY_ID,
  GLOSSARY_CATEGORIES,
  glossaryCategory,
  type GlossaryCategory,
  type GlossaryTerm,
} from "@/data/glossary";
import { BIP_ENTRIES_BY_NUMBER, RELEASES_BY_ID } from "@/lib/archive-index";
import { bipUrl } from "@/data/bips";
import { TONES } from "@/components/tones";
import { SiteHeader } from "@/components/site-header";
import {
  FilterChip,
  NotesFooter,
  PageHero,
  SearchField,
  StatCell,
  TerminalBlock,
} from "@/components/archive-ui";

export const Route = createFileRoute("/glossary")({
  head: () =>
    pageHead({
      title: "Glossary — The Bitcoin Archive",
      description: `Plain-English definitions for the protocol terms used across the archive: ${GLOSSARY.length} entries on consensus, transactions, network, policy, Lightning and ordinals.`,
      path: "/glossary",
    }),
  component: GlossaryPage,
});

type CategoryFilter = "all" | GlossaryCategory;

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const ALIAS_COUNT = GLOSSARY.reduce((total, term) => total + (term.aliases?.length ?? 0), 0);
const LINKED_BIPS = new Set(GLOSSARY.flatMap((term) => term.bips ?? []));
const LINKED_RELEASES = new Set(GLOSSARY.map((term) => term.releaseId).filter(Boolean) as string[]);

const GLOSSARY_SORTED = [...GLOSSARY].sort((a, b) =>
  normalize(a.term).localeCompare(normalize(b.term), "en"),
);

const SEARCH = new Map<string, string>(
  GLOSSARY.map((term) => {
    const category = glossaryCategory(term.category);
    return [
      term.id,
      normalize(
        [
          term.term,
          term.short,
          term.definition,
          category.label,
          category.plural,
          ...(term.aliases ?? []),
          ...(term.bips ?? []).map((number) => `bip ${number}`),
        ].join(" "),
      ),
    ];
  }),
);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToId(id: string) {
  document
    .getElementById(id)
    ?.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function GlossaryPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);

  /** Deep links from the timeline carry `#term-<id>`: clear filters, highlight and scroll. */
  useEffect(() => {
    function readHash() {
      const raw = window.location.hash.replace(/^#/, "");
      const match = /^term-(.+)$/.exec(raw);
      if (match) {
        let id = match[1];
        try {
          id = decodeURIComponent(id);
        } catch {
          // keep raw id
        }
        if (GLOSSARY_BY_ID.has(id)) {
          setCategory("all");
          setQuery("");
          setActiveId(id);
          setPendingTarget(`term-${id}`);
          return;
        }
      }
      setActiveId(null);
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  useEffect(() => {
    if (!pendingTarget) return;
    const id = pendingTarget;
    const frame = requestAnimationFrame(() => {
      scrollToId(id);
      setPendingTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingTarget]);

  const tokens = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query]);

  const matchesQuery = useMemo(
    () =>
      tokens.length === 0
        ? GLOSSARY_SORTED
        : GLOSSARY_SORTED.filter((term) =>
            tokens.every((token) => SEARCH.get(term.id)?.includes(token)),
          ),
    [tokens],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<GlossaryCategory, number>();
    for (const term of matchesQuery)
      counts.set(term.category, (counts.get(term.category) ?? 0) + 1);
    return counts;
  }, [matchesQuery]);

  const visible = useMemo(
    () =>
      category === "all" ? matchesQuery : matchesQuery.filter((term) => term.category === category),
    [matchesQuery, category],
  );

  const groups = useMemo(() => {
    const result: { letter: string; entries: GlossaryTerm[] }[] = [];
    for (const term of visible) {
      const letter = normalize(term.term).charAt(0).toUpperCase() || "#";
      const last = result[result.length - 1];
      if (last && last.letter === letter) last.entries.push(term);
      else result.push({ letter, entries: [term] });
    }
    return result;
  }, [visible]);

  const letters = groups.map((group) => group.letter);
  const activeCategory = category === "all" ? null : glossaryCategory(category);
  const filtersActive = query.trim().length > 0 || category !== "all";

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader
        kicker="Client archive // Glossary"
        search={
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search: UTXO, RBF, inscription…"
            label="Search for a term, an acronym or a definition"
          />
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHero
          kicker={`The protocol in plain words // ${GLOSSARY.length} entries`}
          title="The words the protocol uses."
          description={
            <p>
              Consensus rules, script, addresses, the peer-to-peer layer, mempool policy, Lightning
              and inscriptions — the terms appear everywhere in the archive, usually without
              explanation. This glossary defines each one once. On the timeline and in the people
              index, the first mention of a term carries a tooltip on desktop and, on mobile, links
              straight back here.
            </p>
          }
          meta={`${GLOSSARY.length} terms · ${GLOSSARY_CATEGORIES.length} categories · ${ALIAS_COUNT} alternative spellings · ${LINKED_BIPS.size} linked BIPs`}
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
                onClick={() => scrollToId("glossary-index")}
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                Browse A–Z <span aria-hidden>↓</span>
              </button>
              <Link
                to="/bips"
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                BIPs <span aria-hidden>→</span>
              </Link>
            </>
          }
          aside={
            <>
              <div>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  The glossary in numbers
                </p>
                <p className="mt-3 font-display text-6xl leading-none font-semibold tracking-display text-on-surface tabular-nums">
                  {GLOSSARY.length}
                </p>
                <p className="mt-2 font-mono text-xs tracking-wider text-on-surface-variant uppercase">
                  terms and acronyms
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-plate">
                  <StatCell label="Categories" value={GLOSSARY_CATEGORIES.length} />
                  <StatCell label="Aliases" value={ALIAS_COUNT} />
                  <StatCell label="Linked BIPs" value={LINKED_BIPS.size} />
                  <StatCell label="Linked releases" value={LINKED_RELEASES.size} />
                </dl>
              </div>
              <TerminalBlock command="glossary --lookup utxo">
                {GLOSSARY.length} terms · tooltips on desktop · links on mobile
              </TerminalBlock>
            </>
          }
        />

        <section
          id="glossary-index"
          className="mt-8 scroll-mt-48 lg:scroll-mt-32"
          aria-label="Glossary index"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-plate" role="group" aria-label="Filter by category">
              <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
                All
                <span className="tabular-nums opacity-70">{matchesQuery.length}</span>
              </FilterChip>
              {GLOSSARY_CATEGORIES.map((item) => {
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
                    <span className="text-on-surface">All categories:</span>{" "}
                    {GLOSSARY_CATEGORIES.map((item) => item.label.toLowerCase()).join(", ")}.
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
                      onClick={() => scrollToId(`glossary-letter-${letter}`)}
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
                {visible.length} of {GLOSSARY.length} terms
                {filtersActive ? " · filters active" : ""}
              </p>
            </div>
          </div>

          {groups.length === 0 ? (
            <div className="mt-8 bg-surface-container-low px-5 py-10 text-left">
              <p className="text-sm text-on-surface-variant">
                No term matches this filter. Try another word or go back to “All”.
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
                  id={`glossary-letter-${group.letter}`}
                  aria-labelledby={`glossary-letter-${group.letter}-title`}
                  className="scroll-mt-48 lg:scroll-mt-32"
                >
                  <div className="flex items-center gap-4">
                    <h2
                      id={`glossary-letter-${group.letter}-title`}
                      className="font-mono text-3xl leading-none font-semibold text-primary-container tabular-nums"
                    >
                      {group.letter}
                    </h2>
                    <span className="h-px flex-1 bg-surface-container-highest" aria-hidden />
                    <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase tabular-nums">
                      {group.entries.length} {group.entries.length === 1 ? "term" : "terms"}
                    </span>
                  </div>
                  <ul className="mt-4 flex flex-col gap-plate">
                    {group.entries.map((term) => (
                      <li key={term.id}>
                        <TermCard term={term} active={activeId === term.id} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </section>

        <NotesFooter
          kicker="Glossary notes"
          title="How to use these definitions"
          notes={[
            <>
              <span className="text-on-surface">Scope.</span> The glossary covers the words used in
              this archive: protocol and consensus, transactions and wallets, the network layer,
              mempool policy, Lightning, ordinals and mining. Definitions are written to be
              understood without prior background, but they are not a substitute for the BIPs
              themselves, which are linked where they apply.
            </>,
            <>
              <span className="text-on-surface">Tooltips and links.</span> On the timeline and in
              the people index, the first mention of each term in an entry is annotated. On a
              desktop, hover or focus the dotted term to read a one-sentence definition; on a phone,
              tap it to jump to the full entry here. A term appears at most once per entry, so the
              text stays readable.
            </>,
            <>
              <span className="text-on-surface">Acronyms and alternative names.</span> Entries list
              the alternative spellings seen in the archive — for example “segregated witness” for
              SegWit or “replace-by-fee” for RBF — and those spellings are matched too. Where a
              release first shipped something, the entry links to it; where a BIP defines the term,
              the number opens its page in the{" "}
              <Link
                to="/bips"
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
              >
                BIPs index
              </Link>
              .
            </>,
          ]}
        />
      </main>
    </div>
  );
}

function TermCard({ term, active }: { term: GlossaryTerm; active: boolean }) {
  const category = glossaryCategory(term.category);
  const tone = TONES[category.tone];
  const release = term.releaseId ? RELEASES_BY_ID.get(term.releaseId) : undefined;

  return (
    <article
      id={`term-${term.id}`}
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
            {category.plural}
          </p>
          <h3 className="mt-2 font-display text-2xl leading-tight font-semibold tracking-display text-on-surface sm:text-3xl">
            {term.term}
          </h3>
          {term.aliases && term.aliases.length > 0 ? (
            <p className="mt-1.5 text-sm leading-snug text-on-surface-variant">
              Also: {term.aliases.join(", ")}
            </p>
          ) : null}
        </div>
        {active ? (
          <span className="shrink-0 self-start bg-primary-container px-2 py-0.5 font-mono text-label tracking-wider text-on-primary-fixed uppercase">
            In focus
          </span>
        ) : null}
      </header>

      <p className="mt-4 max-w-3xl text-sm leading-body text-on-surface-variant sm:text-base">
        {term.definition}
      </p>

      {term.related && term.related.length > 0 ? (
        <div className="mt-5">
          <h4 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
            Related
          </h4>
          <ul className="mt-2 flex flex-wrap gap-plate">
            {term.related.map((id) => {
              const related = GLOSSARY_BY_ID.get(id);
              if (!related) return null;
              return (
                <li key={id}>
                  <Link
                    to="/glossary"
                    hash={`term-${related.id}`}
                    className="archive-motion inline-flex bg-surface-container-lowest px-3 py-1.5 text-sm text-on-surface hover:bg-surface-container-highest hover:text-primary"
                  >
                    {related.term}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {(term.bips && term.bips.length > 0) || release ? (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {term.bips?.map((number) => {
            const bip = BIP_ENTRIES_BY_NUMBER.get(number);
            if (!bip) return null;
            return (
              <Link
                key={number}
                to="/bips"
                hash={`bip-${number}`}
                title={`BIP ${number} · ${bip.title}`}
                className="archive-motion inline-flex items-center gap-1.5 bg-surface-container-lowest px-3 py-2 text-sm leading-snug text-on-surface hover:bg-surface-container-highest hover:text-primary"
              >
                <span className="font-mono text-label tracking-wider text-primary-container uppercase tabular-nums">
                  BIP {number}
                </span>
                <span>{bip.title}</span>
              </Link>
            );
          })}
          {release ? (
            <Link
              to="/"
              hash={`tl-release-${release.id}`}
              title={`${release.product} ${release.version}`}
              className="archive-motion inline-flex items-center gap-1.5 bg-surface-container-lowest px-3 py-2 text-sm leading-snug text-on-surface hover:bg-surface-container-highest hover:text-primary"
            >
              <span className="font-mono text-label tracking-wider text-primary-container uppercase tabular-nums">
                v{release.version}
              </span>
              <span>{release.kicker}</span>
            </Link>
          ) : null}
        </div>
      ) : null}

      {term.bips && term.bips.length > 0 ? (
        <p className="mt-4">
          <a
            href={bipUrl(term.bips[0])}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            Proposal text on GitHub
            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
          </a>
        </p>
      ) : null}
    </article>
  );
}
