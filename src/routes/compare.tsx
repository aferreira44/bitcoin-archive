import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { ArrowLeftRight, ArrowUpRight, Check, Copy } from "lucide-react";
import { RELEASES, formatDate, yearOf } from "@/data/releases";
import { CAPABILITIES, CAPABILITY_GROUPS, capabilityGroup } from "@/data/capabilities";
import {
  RELEASES_BY_ID,
  compareReleases,
  releaseFromParam,
  type CapabilityRow,
  type CapabilityState,
  type ReleaseComparison,
} from "@/lib/archive-index";
import { GlossaryText } from "@/components/glossary-text";
import { SiteHeader } from "@/components/site-header";
import { FilterChip, NotesFooter, PageHero, TerminalBlock } from "@/components/archive-ui";

export const Route = createFileRoute("/compare")({
  validateSearch: (search: Record<string, unknown>): { a?: string; b?: string } => ({
    a: typeof search.a === "string" ? search.a : undefined,
    b: typeof search.b === "string" ? search.b : undefined,
  }),
  head: () =>
    pageHead({
      title: "Compare releases — The Bitcoin Archive",
      description: `Compare any two Bitcoin Core releases side by side: ${CAPABILITIES.length} central capabilities, BIPs entering and removals between them.`,
      path: "/compare",
    }),
  component: ComparePage,
});

const DEFAULT_A = "0.13.0";
const DEFAULT_B = "32.1";

const PRESETS: { label: string; a: string; b: string }[] = [
  { label: "SegWit → Taproot", a: "0.13.0", b: "0.21.0" },
  { label: "PSBT → Miniscript", a: "0.17.0", b: "26.0" },
  { label: "0.8.0 → 0.20.0", a: "0.8.0", b: "0.20.0" },
  { label: "28.0 → 32.1", a: "28.0", b: "32.1" },
];

const STATE_TONE: Record<
  CapabilityState,
  { badge: string; border: string; dot: string; label: string }
> = {
  Added: {
    badge: "bg-tertiary/10 text-tertiary",
    border: "border-tertiary",
    dot: "bg-tertiary",
    label: "Added in B",
  },
  Removed: {
    badge: "bg-primary-container/10 text-primary-container",
    border: "border-primary-container",
    dot: "bg-primary-container",
    label: "Removed in B",
  },
  Changed: {
    badge: "bg-primary/10 text-primary",
    border: "border-primary",
    dot: "bg-primary",
    label: "Changed between A and B",
  },
  Unchanged: {
    badge: "bg-surface-container-highest text-on-surface-variant",
    border: "border-outline-variant/30",
    dot: "bg-on-surface-variant",
    label: "Unchanged",
  },
};

const STATE_ORDER: CapabilityState[] = ["Added", "Removed", "Changed", "Unchanged"];

function ComparePage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/compare" });
  const [showUnchanged, setShowUnchanged] = useState(false);
  const [copied, setCopied] = useState(false);

  const a = releaseFromParam(search.a, DEFAULT_A);
  const b = releaseFromParam(search.b, DEFAULT_B);

  /** Keep the query string populated so the comparison is always shareable. */
  useEffect(() => {
    if (!search.a || !search.b || !RELEASES_BY_ID.has(search.a) || !RELEASES_BY_ID.has(search.b)) {
      navigate({ to: "/compare", search: { a: a.id, b: b.id }, replace: true });
    }
  }, [search.a, search.b, a.id, b.id, navigate]);

  const comparison = useMemo(() => compareReleases(a, b), [a, b]);
  const visibleRows = useMemo(
    () =>
      showUnchanged ? comparison.rows : comparison.rows.filter((row) => row.state !== "Unchanged"),
    [comparison.rows, showUnchanged],
  );

  function setPair(nextA: string, nextB: string) {
    navigate({ to: "/compare", search: { a: nextA, b: nextB }, replace: true });
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader kicker="Client archive // Release comparator" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <PageHero
          kicker={`Compare any two releases // ${RELEASES.length} releases`}
          title="Put two releases side by side."
          description={
            <p>
              Pick two releases from the archive and see what changed between them: a curated matrix
              of {CAPABILITIES.length} capabilities across consensus, wallets, networking, policy,
              RPC, the interface and the platform, with which ones were added, removed or changed,
              the BIPs that entered along the way and what was removed. The choice lives in the URL,
              so the comparison can be shared as it stands.
            </p>
          }
          meta={`${CAPABILITIES.length} capabilities · ${CAPABILITY_GROUPS.length} groups · ${RELEASES.length} releases to choose from`}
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
                onClick={() => setPair(DEFAULT_A, DEFAULT_B)}
                className="btn-secondary archive-motion inline-flex h-12 items-center gap-2 px-5 font-mono text-xs tracking-widest uppercase"
              >
                Reset to {DEFAULT_A} → {DEFAULT_B}
              </button>
            </>
          }
          aside={
            <>
              <div>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  Comparing
                </p>
                <p className="mt-3 font-mono text-4xl leading-none tracking-tight text-on-surface tabular-nums sm:text-5xl">
                  {a.version} <span className="text-on-surface-variant">→</span> {b.version}
                </p>
                <p className="mt-3 font-mono text-xs text-on-surface-variant tabular-nums">
                  {formatDate(a.date)} → {formatDate(b.date)} · {comparison.windowReleases.length}{" "}
                  {comparison.windowReleases.length === 1 ? "release" : "releases"} apart
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-plate">
                  {STATE_ORDER.map((state) => (
                    <div key={state} className="bg-surface-container-low px-3 py-3">
                      <dt className="flex items-center gap-1.5 font-mono text-label tracking-wider text-on-surface-variant uppercase">
                        <span
                          className={`size-1.5 rounded-full ${STATE_TONE[state].dot}`}
                          aria-hidden
                        />
                        {state}
                      </dt>
                      <dd className="mt-1 font-mono text-2xl leading-none text-on-surface tabular-nums">
                        {comparison.counts[state]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <TerminalBlock command={`compare ${a.version} ${b.version}`}>
                {comparison.counts.Added} added · {comparison.counts.Removed} removed ·{" "}
                {comparison.counts.Changed} changed
              </TerminalBlock>
            </>
          }
        />

        <section aria-label="Choose releases" className="mt-8 bg-surface-container-low p-5 sm:p-6">
          <div className="grid gap-plate lg:grid-cols-[1fr_auto_1fr] lg:items-end">
            <ReleaseSelect
              label="Release A"
              hint="The baseline"
              value={a.id}
              onChange={(value) => setPair(value, b.id)}
            />
            <div className="flex items-center gap-2 lg:pb-0.5">
              <button
                type="button"
                onClick={() => setPair(b.id, a.id)}
                className="btn-secondary archive-motion inline-flex h-11 w-full items-center justify-center gap-2 px-4 font-mono text-xs tracking-wider uppercase lg:w-auto"
                aria-label="Swap release A and release B"
              >
                <ArrowLeftRight className="size-4" aria-hidden />
                Swap
              </button>
            </div>
            <ReleaseSelect
              label="Release B"
              hint="The comparison"
              value={b.id}
              onChange={(value) => setPair(a.id, value)}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-plate border-t border-outline-variant/15 pt-4">
            <span className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
              Quick comparisons
            </span>
            {PRESETS.map((preset) => {
              const active = a.id === preset.a && b.id === preset.b;
              return (
                <FilterChip
                  key={preset.label}
                  active={active}
                  onClick={() => setPair(preset.a, preset.b)}
                >
                  {preset.label}
                </FilterChip>
              );
            })}
            <button
              type="button"
              onClick={copyLink}
              className="btn-secondary archive-motion ml-auto inline-flex h-9 items-center gap-2 px-3 font-mono text-label tracking-wider uppercase"
            >
              {copied ? (
                <Check className="size-3.5" aria-hidden />
              ) : (
                <Copy className="size-3.5" aria-hidden />
              )}
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
        </section>

        <section className="mt-section" aria-label="Release highlights">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold tracking-display text-on-surface sm:text-3xl">
              What each release was about.
            </h2>
            <p className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
              Highlights
            </p>
          </div>
          <div className="mt-5 grid gap-plate lg:grid-cols-2">
            {[
              { tag: "Release A", release: a },
              { tag: "Release B", release: b },
            ].map(({ tag, release }) => (
              <article
                key={tag}
                className="plate flex flex-col border-l-4 border-primary-container p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                    {tag}
                  </p>
                  <time
                    dateTime={release.date}
                    className="font-mono text-xs text-on-surface-variant tabular-nums"
                  >
                    {formatDate(release.date)}
                  </time>
                </div>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="font-mono text-3xl leading-none text-on-surface tabular-nums">
                    {release.version}
                  </p>
                  <p className="text-sm text-on-surface-variant">{release.product}</p>
                </div>
                <h3 className="mt-2 font-display text-xl leading-snug font-semibold tracking-display text-on-surface sm:text-2xl">
                  {release.kicker}
                </h3>
                <p className="mt-3 text-sm leading-body text-on-surface-variant">
                  <GlossaryText text={release.summary} />
                </p>
                <ul className="mt-4 flex flex-1 flex-col gap-plate">
                  {release.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="bg-surface-container-lowest px-3 py-2 text-sm leading-body text-on-surface"
                    >
                      <GlossaryText text={highlight} />
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <Link
                    to="/"
                    hash={`tl-release-${release.id}`}
                    className="inline-flex items-center gap-1 font-mono text-label tracking-wider text-primary-container uppercase underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                  >
                    Open {release.version} in the timeline <span aria-hidden>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className="mt-section grid gap-plate lg:grid-cols-2"
          aria-label="BIPs and removals between the releases"
        >
          <BipsPanel comparison={comparison} />
          <RemovalsPanel comparison={comparison} />
        </section>

        <section className="mt-section" aria-label="Capability matrix">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
                  Capability matrix
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-display text-on-surface sm:text-3xl">
                  {a.version} vs {b.version}.
                </h2>
              </div>
              <FilterChip
                active={showUnchanged}
                onClick={() => setShowUnchanged((value) => !value)}
                activeClass="bg-primary-container text-on-primary-fixed"
              >
                <span
                  className={`size-1.5 rounded-full ${showUnchanged ? "bg-on-primary-fixed" : "bg-on-surface-variant"}`}
                  aria-hidden
                />
                Show unchanged
                <span className="tabular-nums opacity-70">{comparison.counts.Unchanged}</span>
              </FilterChip>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-outline-variant/15 pt-4">
              {STATE_ORDER.map((state) => (
                <span
                  key={state}
                  className="inline-flex items-center gap-1.5 font-mono text-label tracking-wider text-on-surface-variant uppercase"
                >
                  <span className={`size-1.5 rounded-full ${STATE_TONE[state].dot}`} aria-hidden />
                  {state}
                  <span className="text-on-surface tabular-nums">{comparison.counts[state]}</span>
                </span>
              ))}
              <p
                className="ml-auto font-mono text-xs text-on-surface-variant tabular-nums"
                aria-live="polite"
              >
                Showing {visibleRows.length} of {comparison.rows.length} capabilities
                {showUnchanged ? "" : " · unchanged hidden"}
              </p>
            </div>
          </div>

          {visibleRows.length === 0 ? (
            <div className="mt-8 bg-surface-container-low px-5 py-10 text-left">
              <p className="text-sm text-on-surface-variant">
                {a.id === b.id
                  ? `${a.version} is compared with itself, so every capability is unchanged.`
                  : `No added, removed or changed capabilities between ${a.version} and ${b.version}.`}{" "}
                Turn on “Show unchanged” to see the full matrix.
              </p>
              <button
                type="button"
                onClick={() => setShowUnchanged(true)}
                className="btn-secondary archive-motion mt-4 h-10 px-4 font-mono text-xs tracking-wider uppercase"
              >
                Show unchanged
              </button>
            </div>
          ) : (
            <>
              <div className="no-scrollbar mt-6 hidden overflow-x-auto md:block">
                <table className="w-full min-w-[980px] border-separate border-spacing-x-1 border-spacing-y-2 text-left">
                  <thead>
                    <tr className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
                      <th scope="col" className="w-[24%] px-3 pb-1 font-medium">
                        Capability
                      </th>
                      <th scope="col" className="w-[9%] px-3 pb-1 font-medium">
                        Group
                      </th>
                      <th scope="col" className="w-[6%] px-3 pb-1 font-medium">
                        In A
                      </th>
                      <th scope="col" className="w-[6%] px-3 pb-1 font-medium">
                        In B
                      </th>
                      <th scope="col" className="w-[11%] px-3 pb-1 font-medium">
                        Change
                      </th>
                      <th scope="col" className="px-3 pb-1 font-medium">
                        Evidence
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((row) => (
                      <MatrixRow key={row.capability.id} row={row} />
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="mt-6 flex flex-col gap-plate md:hidden">
                {visibleRows.map((row) => (
                  <li key={row.capability.id}>
                    <MatrixCard row={row} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <NotesFooter
          kicker="Comparator notes"
          title="How to read the comparison"
          notes={[
            <>
              <span className="text-on-surface">A curated matrix.</span> The {CAPABILITIES.length}{" "}
              capabilities are a hand-picked list of what the archive documents well, not every RPC
              or option in Bitcoin Core. Each one names the release where it entered, the BIPs that
              define it and the milestones that changed it; nothing in the matrix is invented for
              the comparator.
            </>,
            <>
              <span className="text-on-surface">What the states mean.</span> “Added” means the
              capability is in B but not in A; “Removed” means it is in A but no longer in B;
              “Changed” means it is in both and the archive records a milestone for it between the
              two; “Unchanged” covers everything else, including capabilities absent from both. Turn
              on “Show unchanged” to include those rows.
            </>,
            <>
              <span className="text-on-surface">BIPs and removals.</span> “BIPs entering” lists the
              proposals whose first cited release in this archive falls between the two selected
              releases, using the same attribution as the{" "}
              <Link
                to="/bips"
                className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
              >
                BIPs index
              </Link>
              . “Removed in the interval” collects the removals recorded in those same releases. The
              choice of releases is stored in the query string (
              <span className="font-mono text-xs text-on-surface">?a=…&amp;b=…</span>), so a
              comparison can be bookmarked or shared.
            </>,
          ]}
        />
      </main>
    </div>
  );
}

function ReleaseSelect({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = `release-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-label tracking-blueprint text-on-surface-variant uppercase"
      >
        <span>{label}</span>
        <span className="normal-case tracking-normal opacity-80">{hint}</span>
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input-well mt-2 h-12 w-full px-3 text-sm [&>option]:bg-surface-container-low [&>option]:text-on-surface"
      >
        {RELEASES.map((release) => (
          <option key={release.id} value={release.id}>
            {release.version} — {release.kicker} ({yearOf(release.date)})
          </option>
        ))}
      </select>
    </div>
  );
}

function PresenceCell({ present, label }: { present: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-label tracking-wider uppercase ${
        present ? "text-tertiary" : "text-on-surface-variant"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${present ? "bg-tertiary" : "bg-outline-variant/50"}`}
        aria-hidden
      />
      {present ? "Yes" : "No"}
      <span className="sr-only"> in {label}</span>
    </span>
  );
}

function StateBadge({ state }: { state: CapabilityState }) {
  const tone = STATE_TONE[state];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-label tracking-wider uppercase ${tone.badge}`}
    >
      <span className={`size-1.5 rounded-full ${tone.dot}`} aria-hidden />
      {state}
    </span>
  );
}

function Evidence({ row }: { row: CapabilityRow }) {
  const { capability, state } = row;
  const removedRelease =
    row.removedIn ?? (capability.removed ? RELEASES_BY_ID.get(capability.removed) : undefined);
  const introducedRelease = row.introducedIn ?? RELEASES_BY_ID.get(capability.introduced);
  const showText = state === "Changed" || state === "Unchanged" || row.changes.length > 0;
  const showAdded = state === "Added" && row.introducedIn;
  const showRemoved = state === "Removed" && removedRelease;
  const showRemovedInBoth = state === "Unchanged" && removedRelease && !row.inA;

  return (
    <div className="flex flex-col gap-1.5 text-xs leading-relaxed">
      {showAdded && row.introducedIn ? (
        <p className="text-on-surface-variant">
          <span className="font-mono text-label tracking-wider text-tertiary uppercase">
            Added in
          </span>{" "}
          <Link
            to="/"
            hash={`tl-release-${row.introducedIn.id}`}
            className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            v{row.introducedIn.version} · {row.introducedIn.kicker}
          </Link>
        </p>
      ) : null}
      {showRemoved && removedRelease ? (
        <p className="text-on-surface-variant">
          <span className="font-mono text-label tracking-wider text-primary-container uppercase">
            Removed in
          </span>{" "}
          <Link
            to="/"
            hash={`tl-release-${removedRelease.id}`}
            className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            v{removedRelease.version} · {removedRelease.kicker}
          </Link>
        </p>
      ) : null}
      {row.changes.map((change) => (
        <p key={`${change.release.id}-${change.note}`} className="text-on-surface-variant">
          <Link
            to="/"
            hash={`tl-release-${change.release.id}`}
            className="font-mono text-label tracking-wider text-primary-container uppercase underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            v{change.release.version}
          </Link>{" "}
          <span className="text-on-surface">{change.note}</span>
        </p>
      ))}
      {showText && !showRemovedInBoth && row.changes.length === 0 && introducedRelease ? (
        <p className="text-on-surface-variant">
          <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
            {state === "Unchanged" ? "Introduced in" : "Baseline"}
          </span>{" "}
          <Link
            to="/"
            hash={`tl-release-${introducedRelease.id}`}
            className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            v{introducedRelease.version} · {introducedRelease.kicker}
          </Link>
        </p>
      ) : null}
      {showRemovedInBoth && removedRelease ? (
        <p className="text-on-surface-variant">
          <span className="font-mono text-label tracking-wider text-primary-container uppercase">
            Removed in
          </span>{" "}
          <Link
            to="/"
            hash={`tl-release-${removedRelease.id}`}
            className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            v{removedRelease.version} · {removedRelease.kicker}
          </Link>
        </p>
      ) : null}

      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        {row.bips.map((bip) => (
          <Link
            key={bip.number}
            to="/bips"
            hash={`bip-${bip.number}`}
            title={`BIP ${bip.number} · ${bip.title}`}
            className="inline-flex bg-surface-container-lowest px-1.5 py-0.5 font-mono text-label tracking-wider text-on-surface hover:bg-surface-container-highest hover:text-primary"
          >
            BIP {bip.number}
          </Link>
        ))}
        {capability.sources.map((source) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 text-label text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            {source.label}
            <ArrowUpRight className="size-3 shrink-0" aria-hidden />
          </a>
        ))}
      </div>
    </div>
  );
}

function MatrixRow({ row }: { row: CapabilityRow }) {
  const { capability, state } = row;
  const group = capabilityGroup(capability.group);
  return (
    <tr className={state === "Unchanged" ? "opacity-80" : ""}>
      <th scope="row" className="bg-surface-container-low px-3 py-3 align-top font-normal">
        <span className="block font-display text-base leading-snug font-medium tracking-display text-on-surface">
          {capability.label}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-on-surface-variant">
          {capability.description}
        </span>
      </th>
      <td className="bg-surface-container-low px-3 py-3 align-top">
        <span className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
          {group.label}
        </span>
      </td>
      <td className="bg-surface-container-low px-3 py-3 align-top">
        <PresenceCell present={row.inA} label="A" />
      </td>
      <td className="bg-surface-container-low px-3 py-3 align-top">
        <PresenceCell present={row.inB} label="B" />
      </td>
      <td className="bg-surface-container-low px-3 py-3 align-top">
        <StateBadge state={state} />
      </td>
      <td className="bg-surface-container-low px-3 py-3 align-top">
        <Evidence row={row} />
      </td>
    </tr>
  );
}

function MatrixCard({ row }: { row: CapabilityRow }) {
  const { capability, state } = row;
  const group = capabilityGroup(capability.group);
  const tone = STATE_TONE[state];
  return (
    <article className={`plate border-l-4 p-4 ${tone.border}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
            {group.label}
          </p>
          <h3 className="mt-1 font-display text-lg leading-snug font-semibold tracking-display text-on-surface">
            {capability.label}
          </h3>
        </div>
        <StateBadge state={state} />
      </header>
      <p className="mt-2 text-sm leading-body text-on-surface-variant">{capability.description}</p>
      <dl className="mt-4 grid grid-cols-2 gap-plate">
        <div className="bg-surface-container-lowest px-3 py-2">
          <dt className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
            In A
          </dt>
          <dd className="mt-1">
            <PresenceCell present={row.inA} label="A" />
          </dd>
        </div>
        <div className="bg-surface-container-lowest px-3 py-2">
          <dt className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
            In B
          </dt>
          <dd className="mt-1">
            <PresenceCell present={row.inB} label="B" />
          </dd>
        </div>
      </dl>
      <div className="mt-4">
        <h4 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
          Evidence
        </h4>
        <div className="mt-2">
          <Evidence row={row} />
        </div>
      </div>
    </article>
  );
}

function BipsPanel({ comparison }: { comparison: ReleaseComparison }) {
  const { a, b, forward, bipsEntered, windowReleases } = comparison;
  return (
    <div className="bg-surface-container-low p-5 sm:p-6">
      <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
        BIPs entering
      </p>
      <h2 className="mt-2 font-display text-2xl font-semibold tracking-display text-on-surface">
        {bipsEntered.length} {bipsEntered.length === 1 ? "proposal" : "proposals"} between the two.
      </h2>
      <p className="mt-2 text-sm leading-body text-on-surface-variant">
        {forward
          ? `First cited in a release after ${a.version} and up to ${b.version}.`
          : `First cited in a release after ${b.version} and up to ${a.version}.`}{" "}
        {windowReleases.length} {windowReleases.length === 1 ? "release" : "releases"} in the
        interval.
      </p>
      {bipsEntered.length === 0 ? (
        <p className="mt-4 bg-surface-container-lowest px-3 py-2.5 text-sm leading-body text-on-surface-variant">
          No BIP is first cited in this interval.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-plate">
          {bipsEntered.map(({ entry, release, note }) => (
            <li key={entry.number} className="bg-surface-container-lowest px-3 py-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <Link
                  to="/bips"
                  hash={`bip-${entry.number}`}
                  className="font-mono text-sm text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                >
                  BIP {entry.number} · {entry.title}
                </Link>
                <Link
                  to="/"
                  hash={`tl-release-${release.id}`}
                  className="shrink-0 font-mono text-label tracking-wider text-on-surface-variant uppercase underline decoration-outline-variant/40 underline-offset-4 hover:text-primary"
                >
                  v{release.version}
                </Link>
              </div>
              {note ? (
                <p className="mt-1 text-sm leading-body text-on-surface-variant">{note}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RemovalsPanel({ comparison }: { comparison: ReleaseComparison }) {
  const { a, b, forward, removals } = comparison;
  return (
    <div className="bg-surface-container-low p-5 sm:p-6">
      <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
        Removed in the interval
      </p>
      <h2 className="mt-2 font-display text-2xl font-semibold tracking-display text-on-surface">
        {removals.length} {removals.length === 1 ? "thing left" : "things left"} the client.
      </h2>
      <p className="mt-2 text-sm leading-body text-on-surface-variant">
        {forward
          ? `Recorded in the releases after ${a.version} and up to ${b.version}.`
          : `Recorded in the releases after ${b.version} and up to ${a.version}.`}
      </p>
      {removals.length === 0 ? (
        <p className="mt-4 bg-surface-container-lowest px-3 py-2.5 text-sm leading-body text-on-surface-variant">
          Nothing is recorded as removed in this interval.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-plate">
          {removals.map(({ removal, release }) => (
            <li
              key={`${release.id}-${removal.what}`}
              className="border-l-4 border-primary-container bg-surface-container-lowest px-3 py-2.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="font-mono text-sm text-on-surface">{removal.what}</p>
                <Link
                  to="/"
                  hash={`tl-release-${release.id}`}
                  className="shrink-0 font-mono text-label tracking-wider text-on-surface-variant uppercase underline decoration-outline-variant/40 underline-offset-4 hover:text-primary"
                >
                  v{release.version}
                </Link>
              </div>
              <p className="mt-1 text-sm leading-body text-on-surface-variant">{removal.fate}</p>
              {removal.origin ? (
                <p className="mt-1.5 font-mono text-label tracking-wider text-on-surface-variant uppercase">
                  Introduced in{" "}
                  <Link
                    to="/"
                    hash={`tl-release-${removal.origin}`}
                    className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                  >
                    v{removal.origin}
                  </Link>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
