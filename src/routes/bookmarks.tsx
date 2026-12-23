import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ArrowUpRight, Bookmark as BookmarkIcon } from "lucide-react";
import {
  BOOKMARKS,
  BOOKMARKS_BY_ID,
  BOOKMARK_CATEGORIES,
  bookmarkCategory,
  type Bookmark,
  type BookmarkCategory,
} from "@/data/bookmarks";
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

export const Route = createFileRoute("/bookmarks")({
  head: () =>
    pageHead({
      title: "Bookmarks — The Bitcoin Archive",
      description: `A curated shelf of ${BOOKMARKS.length} useful and well-known tools and websites for Bitcoiners, from explorers and nodes to wallets, Lightning, learning, privacy, developers, mining and data.`,
      path: "/bookmarks",
    }),
  component: BookmarksPage,
});

type CategoryFilter = "all" | BookmarkCategory;

const OPEN_SOURCE_COUNT = BOOKMARKS.filter((bookmark) =>
  bookmark.tags.includes("Open source"),
).length;
const SELF_HOSTED_COUNT = BOOKMARKS.filter((bookmark) =>
  bookmark.tags.includes("Self-hosted"),
).length;

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function displayUrl(raw: string) {
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");
    const path = url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "");
    return `${host}${path}`;
  } catch {
    return raw.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
}

const SEARCH = new Map<string, string>(
  BOOKMARKS.map((bookmark) => {
    const category = bookmarkCategory(bookmark.category);
    return [
      bookmark.id,
      normalize(
        [
          bookmark.name,
          bookmark.url,
          displayUrl(bookmark.url),
          bookmark.description,
          bookmark.note ?? "",
          bookmark.tags.join(" "),
          category.label,
          category.blurb,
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

function BookmarksPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);

  /** Deep links carry `#bookmark-<id>`: clear filters, highlight and scroll to the card. */
  useEffect(() => {
    function readHash() {
      const raw = window.location.hash.replace(/^#/, "");
      const match = /^bookmark-(.+)$/.exec(raw);
      if (match) {
        let id = match[1];
        try {
          id = decodeURIComponent(id);
        } catch {
          // keep the raw id
        }
        if (BOOKMARKS_BY_ID.has(id)) {
          setCategory("all");
          setQuery("");
          setActiveId(id);
          setPendingTarget(`bookmark-${id}`);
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
        ? BOOKMARKS
        : BOOKMARKS.filter((bookmark) =>
            tokens.every((token) => SEARCH.get(bookmark.id)?.includes(token)),
          ),
    [tokens],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<BookmarkCategory, number>();
    for (const bookmark of matchesQuery) {
      counts.set(bookmark.category, (counts.get(bookmark.category) ?? 0) + 1);
    }
    return counts;
  }, [matchesQuery]);

  const visible = useMemo(
    () =>
      category === "all"
        ? matchesQuery
        : matchesQuery.filter((bookmark) => bookmark.category === category),
    [matchesQuery, category],
  );

  const groups = useMemo(
    () =>
      BOOKMARK_CATEGORIES.map((item) => ({
        category: item,
        items: visible.filter((bookmark) => bookmark.category === item.id),
      })).filter((group) => group.items.length > 0),
    [visible],
  );

  const activeCategory = category === "all" ? null : bookmarkCategory(category);
  const filtersActive = query.trim().length > 0 || category !== "all";

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader
        kicker="Client archive // Bookmarks"
        search={
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search: node, multisig, fees, Tor…"
            label="Search for a tool, a website, a topic or a tag"
          />
        }
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHero
          kicker={`A curated shelf for Bitcoiners // ${BOOKMARKS.length} links`}
          title="The tools worth keeping open."
          description={
            <p>
              The websites and programs that come up again and again once you use Bitcoin seriously:
              explorers for the chain and mempool, ways to run a node, wallets and signers,
              Lightning tools, learning material, privacy and payment tools, developer references,
              mining and data dashboards, and places to follow the conversation. Every link opens
              the original site in a new tab.
            </p>
          }
          meta={`${BOOKMARKS.length} bookmarks · ${BOOKMARK_CATEGORIES.length} categories · no affiliate links · external links open in a new tab`}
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
                onClick={() => scrollToId("bookmarks-index")}
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                Browse the shelf <span aria-hidden>↓</span>
              </button>
            </>
          }
          aside={
            <>
              <div>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  The shelf in numbers
                </p>
                <p className="mt-3 font-display text-6xl leading-none font-semibold tracking-display text-on-surface tabular-nums">
                  {BOOKMARKS.length}
                </p>
                <p className="mt-2 font-mono text-xs tracking-wider text-on-surface-variant uppercase">
                  curated links for Bitcoiners
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-plate">
                  <StatCell label="Categories" value={BOOKMARK_CATEGORIES.length} />
                  <StatCell label="Open source" value={OPEN_SOURCE_COUNT} />
                  <StatCell label="Self-hosted" value={SELF_HOSTED_COUNT} />
                  <StatCell label="Usage notes" value={BOOKMARKS.filter((b) => b.note).length} />
                </dl>
              </div>
              <TerminalBlock command="bookmarks --list">
                {BOOKMARKS.length} links · {BOOKMARK_CATEGORIES.length} categories · opens in a new
                tab
              </TerminalBlock>
            </>
          }
        />

        <section
          id="bookmarks-index"
          className="mt-8 scroll-mt-48 lg:scroll-mt-32"
          aria-label="Bookmarks index"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-plate" role="group" aria-label="Filter by category">
              <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
                All
                <span className="tabular-nums opacity-70">{matchesQuery.length}</span>
              </FilterChip>
              {BOOKMARK_CATEGORIES.map((item) => {
                const tone = TONES[item.tone];
                return (
                  <FilterChip
                    key={item.id}
                    active={category === item.id}
                    onClick={() => setCategory(item.id)}
                    activeClass={tone.chipActive}
                  >
                    <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
                    {item.label}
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
                    <span className="text-on-surface">{activeCategory.label}:</span>{" "}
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
                    <span className="text-on-surface">All categories:</span> a working shelf for
                    day-to-day Bitcoin use and study. Start with the explorers and a node, add a
                    wallet you control, then follow the links into Lightning, mining or development.
                  </span>
                </>
              )}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/15 pt-4">
              <p
                className="font-mono text-xs text-on-surface-variant tabular-nums"
                aria-live="polite"
              >
                {visible.length} of {BOOKMARKS.length} bookmarks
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
                No bookmark matches this filter. Try another tool, topic or tag.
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
              {groups.map(({ category: item, items }) => {
                const tone = TONES[item.tone];
                return (
                  <section
                    key={item.id}
                    id={`bookmark-category-${item.id}`}
                    aria-labelledby={`bookmark-category-${item.id}-title`}
                    className="scroll-mt-48 lg:scroll-mt-32"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <h2
                        id={`bookmark-category-${item.id}-title`}
                        className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-display text-on-surface sm:text-3xl"
                      >
                        <span className={`size-2 rounded-full ${tone.dot}`} aria-hidden />
                        {item.label}
                      </h2>
                      <span className="h-px flex-1 bg-surface-container-highest" aria-hidden />
                      <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase tabular-nums">
                        {items.length} {items.length === 1 ? "link" : "links"}
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-2xl text-sm leading-body text-on-surface-variant">
                      {item.blurb}
                    </p>
                    <ul className="mt-4 grid gap-plate sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((bookmark) => (
                        <li key={bookmark.id} className="flex">
                          <BookmarkCard bookmark={bookmark} active={activeId === bookmark.id} />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </section>

        <NotesFooter
          kicker="Bookmark notes"
          title="How this shelf is curated"
          notes={[
            <>
              <span className="text-on-surface">What gets in.</span> Long-lived, widely used tools
              and sites that are useful to people who actually use Bitcoin: explorers, node guides,
              self-custody wallets, Lightning tools, learning resources, privacy and payment
              software, developer references, mining and data dashboards, and community sites. The
              list is deliberately short — {BOOKMARKS.length} links in {BOOKMARK_CATEGORIES.length}{" "}
              categories — and is not a ranking. There are no affiliate or referral links.
            </>,
            <>
              <span className="text-on-surface">Custody, privacy and cost.</span> Many entries are
              free or open source; some are paid services or have paid tiers, and some run accounts
              for you. Hardware signers should be bought from their manufacturers and have their
              firmware verified. Seed and key tools should only ever be used offline. Inclusion here
              is not an endorsement, and the archive never holds funds or keys for anyone.
            </>,
            <>
              <span className="text-on-surface">Links and upkeep.</span> Every bookmark opens the
              original website in a new tab; the archive does not embed those pages or add trackers
              to them. Addresses were reviewed when this shelf was compiled, but sites move and some
              refuse automated checks. Bookmarks are a reading list, not citations: they are kept
              separate from the sources audited on the{" "}
              <Link
                to="/sources"
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
              >
                sources page
              </Link>
              .
            </>,
          ]}
        />
      </main>
    </div>
  );
}

function BookmarkCard({ bookmark, active }: { bookmark: Bookmark; active: boolean }) {
  const category = bookmarkCategory(bookmark.category);
  const tone = TONES[category.tone];
  return (
    <article
      id={`bookmark-${bookmark.id}`}
      className={`scroll-mt-48 plate flex w-full flex-col border-l-4 p-5 transition-colors lg:scroll-mt-32 ${
        tone.border
      } ${active ? "bg-surface-container-high" : ""}`}
    >
      <header className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-display text-xl leading-snug font-semibold tracking-display text-on-surface">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noreferrer"
            className="break-words transition-colors hover:text-primary"
          >
            {bookmark.name}
          </a>
        </h3>
        {active ? (
          <span className="shrink-0 bg-primary-container px-2 py-0.5 font-mono text-label tracking-wider text-on-primary-fixed uppercase">
            In focus
          </span>
        ) : (
          <BookmarkIcon className="mt-1 size-4 shrink-0 text-on-surface-variant" aria-hidden />
        )}
      </header>
      <p className="mt-1 font-mono text-xs leading-relaxed break-all text-primary-container">
        {displayUrl(bookmark.url)}
      </p>
      <p className="mt-3 flex-1 text-sm leading-body text-on-surface-variant">
        {bookmark.description}
      </p>
      {bookmark.note ? (
        <p className="mt-3 border-l-4 border-primary-container bg-primary-container/10 px-3 py-2 text-xs leading-relaxed text-on-surface">
          {bookmark.note}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {bookmark.tags.map((tag) => (
          <span
            key={tag}
            className="bg-surface-container-lowest px-2 py-1 font-mono text-label tracking-wider text-on-surface-variant uppercase"
          >
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-4 border-t border-outline-variant/15 pt-3">
        <a
          href={bookmark.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-mono text-label tracking-wider text-primary-container uppercase underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
        >
          Visit site
          <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
        </a>
      </div>
    </article>
  );
}
