import { ArrowUpRight } from "lucide-react";
import { CODE_ARCHIVES, EARLY_COMMITS, REPO_LINKS, REPO_SOURCES, commitUrl } from "@/data/history";
import { Tooltip } from "@/components/tooltip";

export function OriginSection() {
  return (
    <section
      id="origins"
      aria-labelledby="origins-title"
      className="bg-blueprint-grid mt-section scroll-mt-28 p-5 sm:p-8 lg:p-10"
    >
      <div className="max-w-2xl">
        <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
          Before the repository · 2008–2009
        </p>
        <h2
          id="origins-title"
          className="mt-3 font-display text-3xl leading-tight font-semibold tracking-display text-on-surface sm:text-4xl"
        >
          The code came before git.
        </h2>
        <p className="mt-4 text-base leading-body text-on-surface-variant">
          For almost a year Bitcoin had no public repository. It travelled by email and through
          archives that were lost and reappeared years later. The commit that today opens the
          history on GitHub is not Satoshi's first code: it is the import of the 0.1.5 snapshot,
          made by Martti Malmi on August 30, 2009.
        </p>
      </div>

      <ol className="mt-8 grid gap-plate md:grid-cols-3">
        {CODE_ARCHIVES.map((archive, index) => (
          <li key={archive.id} className="flex">
            <article className="plate plate-hover flex w-full flex-col p-5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-label text-on-surface-variant tabular-nums">
                  0{index + 1}
                </span>
                <time className="font-mono text-label text-on-surface-variant tabular-nums">
                  {archive.date}
                </time>
              </div>
              <p className="mt-4 font-display text-3xl leading-none font-semibold tracking-display text-on-surface tabular-nums">
                {archive.label}
              </p>
              <p className="mt-2 font-mono text-xs text-on-surface-variant">{archive.files}</p>
              <p className="mt-4 flex-1 text-sm leading-body text-on-surface-variant">
                {archive.note}
              </p>
              <div className="mt-5 flex items-center justify-between gap-3">
                <Tooltip content="MD5 of the original archive">
                  <span
                    tabIndex={0}
                    className="font-mono text-label text-on-surface-variant tabular-nums"
                  >
                    md5 {archive.md5}
                  </span>
                </Tooltip>
                <a
                  href={archive.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-xs text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
                >
                  download
                  <ArrowUpRight className="size-3" aria-hidden />
                </a>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <p className="mt-5 border-l-4 border-primary-container bg-surface-container px-4 py-3 text-sm leading-body text-on-surface-variant">
        The link between the two worlds is <span className="font-mono text-on-surface">0.1.5</span>:
        it is exactly the tree that enters the root commit and SVN revision 1. Compared with 0.1.3,
        fourteen code files changed. Versions 0.1.1, 0.1.2 and 0.1.4 did not survive in any archive.
      </p>

      <div className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-2xl font-semibold tracking-display text-on-surface">
            The first commits, in order
          </h3>
          <a
            href={REPO_LINKS.compare}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
          >
            view the whole range
            <ArrowUpRight className="size-3" aria-hidden />
          </a>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-body text-on-surface-variant">
          All eight first commits are by sirius-m — tray icon, NSIS installer, startup shortcut.
          Satoshi's first only appears on October 21.
        </p>

        <ol className="mt-5 flex flex-col gap-plate">
          {EARLY_COMMITS.map((commit, index) => (
            <li
              key={commit.sha}
              className={`grid grid-cols-[2rem_1fr] items-baseline gap-x-3 gap-y-1 border-l-4 px-2 py-3 sm:grid-cols-[2rem_9.5rem_1fr_9rem] sm:gap-x-4 ${
                commit.satoshi
                  ? "border-primary-container bg-surface-container-high"
                  : "border-transparent bg-surface-container hover:bg-surface-container-high"
              }`}
            >
              <span
                className={`font-mono text-xs tabular-nums ${
                  commit.satoshi ? "text-primary-container" : "text-on-surface-variant"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <time className="font-mono text-xs text-on-surface-variant tabular-nums">
                {commit.when}
              </time>
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <a
                  href={commitUrl(commit.sha)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-sm text-primary-container underline decoration-primary-container/30 underline-offset-4 hover:text-primary"
                >
                  {commit.short}
                </a>
                <p className="mt-0.5 truncate text-sm text-on-surface" title={commit.message}>
                  {commit.message}
                </p>
              </div>
              <p
                className={`col-start-2 font-mono text-xs sm:col-start-4 sm:text-right ${
                  commit.satoshi ? "text-primary-container" : "text-on-surface-variant"
                }`}
              >
                {commit.author}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 grid gap-plate lg:grid-cols-2">
        <div className="bg-surface-container-high p-5 sm:p-6">
          <h3 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
            The repository before GitHub
          </h3>
          <p className="mt-3 text-sm leading-body text-on-surface-variant">
            The SourceForge SVN is still online, from revision 1 to 252. r1 is the same root commit
            — there is no public history older than August 30, 2009. The SVN closed on September 13,
            2011, with the message “Development has moved to github”.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
            <a
              href={REPO_LINKS.svnFirst}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              SVN r1
            </a>
            <a
              href={REPO_LINKS.svnLast}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              SVN r252
            </a>
            <a
              href={REPO_LINKS.root}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              root commit
            </a>
            <a
              href={REPO_LINKS.twinRoot}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              twin root
            </a>
          </div>
        </div>
        <div className="bg-surface-container-high p-5 sm:p-6">
          <h3 className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
            Sources
          </h3>
          <p className="mt-3 text-sm leading-body text-on-surface-variant">
            The three archives come from the Satoshi Nakamoto Institute collection. The provenance
            of each one is in the BitcoinTalk threads — a saved email, a copy from Hal Finney, a
            .rar published in 2012.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
            <a
              href={REPO_SOURCES.archives}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              SNI · code
            </a>
            <a
              href={REPO_SOURCES.announcement}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              0.1.0 announcement
            </a>
            <a
              href={REPO_SOURCES.threadNov08}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              Nov 2008 thread
            </a>
            <a
              href={REPO_SOURCES.thread010}
              target="_blank"
              rel="noreferrer"
              className="text-primary-container underline decoration-primary-container/40 underline-offset-4 hover:text-primary"
            >
              0.1.0 thread
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
