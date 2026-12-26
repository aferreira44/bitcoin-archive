import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";

export const NAV_ITEMS = [
  { href: "/", label: "Timeline" },
  { href: "/people", label: "People" },
  { href: "/bips", label: "BIPs" },
  { href: "/glossary", label: "Glossary" },
  { href: "/compare", label: "Compare" },
  { href: "/sources", label: "Sources" },
  { href: "/bookmarks", label: "Bookmarks" },
] as const;

/**
 * Sticky archive header with the brand, a page kicker, an optional search field and the
 * compact secondary navigation (Timeline · People · BIPs · Glossary · Compare · Sources · Bookmarks).
 * The nav scrolls horizontally on narrow screens and keeps the active item in view.
 */
export function SiteHeader({ kicker, search }: { kicker: string; search?: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const current = pathname.replace(/\/+$/, "") || "/";
  const navRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  /** Publish the sticky header height so in-page sticky bars can sit directly below it. */
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty(
        "--site-header-h",
        `${Math.round(header.getBoundingClientRect().height)}px`,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--site-header-h");
    };
  }, []);

  /** On narrow screens the nav is a single scrollable row: centre the active tab. */
  useEffect(() => {
    const container = navRef.current;
    if (!container) return;
    const active = container.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active) return;
    if (container.scrollWidth <= container.clientWidth) return;
    const target = active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2;
    container.scrollTo({ left: Math.max(0, target), behavior: "auto" });
  }, [current]);

  return (
    <header ref={headerRef} className="frosted sticky top-0 z-30 border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
              {kicker}
            </p>
            <p className="mt-1 font-display text-2xl leading-none font-semibold tracking-display text-on-surface">
              <Link to="/" className="transition-colors hover:text-primary">
                The Bitcoin Archive
              </Link>
            </p>
          </div>
          {search}
        </div>
        <nav
          aria-label="Archive sections"
          ref={navRef}
          className="no-scrollbar -mx-1 overflow-x-auto"
        >
          <ul className="flex min-w-max items-center gap-0.5 px-1">
            {NAV_ITEMS.map((item) => {
              const active = item.href === current;
              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`archive-motion inline-flex h-8 items-center px-2 font-mono text-label tracking-wider uppercase sm:px-3 ${
                      active
                        ? "bg-surface-container-highest text-primary"
                        : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
