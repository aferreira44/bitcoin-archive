import { useId } from "react";
import type { ReactNode } from "react";
import { Search, X } from "lucide-react";

/** Shared search input used in every archive header. */
export function SearchField({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) {
  const id = useId();
  return (
    <div className="relative w-full lg:max-w-sm">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
        aria-hidden
      />
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="input-well h-11 w-full pr-10 pl-10 text-sm"
      />
      {value ? (
        <button
          type="button"
          className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center text-on-surface-variant transition-colors hover:text-primary"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

/** Toggleable filter chip (used for categories, layers, statuses and groups). */
export function FilterChip({
  active,
  onClick,
  children,
  activeClass,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  activeClass?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`archive-motion inline-flex h-9 shrink-0 items-center gap-2 px-3 font-mono text-label tracking-wider uppercase ${
        active
          ? (activeClass ?? "bg-surface-container-highest text-primary")
          : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
      }`}
    >
      {children}
    </button>
  );
}

/** Small statistic cell for the numeric asides. */
export function StatCell({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-surface-container-low px-3 py-3">
      <dt className="font-mono text-label tracking-wider text-on-surface-variant uppercase">
        {label}
      </dt>
      <dd className="mt-1 font-mono text-2xl leading-none text-on-surface tabular-nums">{value}</dd>
    </div>
  );
}

/** Closing notes panel shared by the secondary pages. */
export function NotesFooter({
  kicker,
  title,
  notes,
}: {
  kicker: string;
  title: string;
  notes: ReactNode[];
}) {
  return (
    <footer className="mt-section bg-blueprint-grid p-6 pb-10 sm:p-8 sm:pb-12">
      <p className="font-mono text-label tracking-blueprint text-primary-container uppercase">
        {kicker}
      </p>
      <h2 className="mt-2 font-display text-2xl font-semibold tracking-display text-on-surface">
        {title}
      </h2>
      <div className="mt-5 grid gap-plate lg:grid-cols-3">
        {notes.map((note, index) => (
          <p
            key={index}
            className="bg-surface-container-high/60 p-4 text-sm leading-body text-on-surface-variant"
          >
            {note}
          </p>
        ))}
      </div>
    </footer>
  );
}

/** Hero used by the secondary pages: blueprint copy on the left, numeric aside on the right. */
export function PageHero({
  kicker,
  title,
  description,
  meta,
  actions,
  aside,
}: {
  kicker: ReactNode;
  title: ReactNode;
  description: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="grid items-stretch gap-plate lg:grid-cols-5 lg:gap-6">
      <div
        className={`flex flex-col justify-center bg-blueprint-grid p-6 lg:p-8 ${
          aside ? "lg:col-span-3" : "lg:col-span-5"
        }`}
      >
        <p className="font-mono text-label tracking-blueprint text-on-surface-variant uppercase">
          {kicker}
        </p>
        <h1 className="mt-4 font-display text-4xl leading-none font-semibold tracking-display text-on-surface sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <div className="mt-5 max-w-xl text-base leading-body text-on-surface-variant sm:text-lg">
          {description}
        </div>
        {meta ? (
          <p className="mt-4 font-mono text-label tracking-blueprint text-on-surface-variant uppercase tabular-nums">
            {meta}
          </p>
        ) : null}
        {actions ? <div className="mt-7 flex flex-wrap items-center gap-3">{actions}</div> : null}
      </div>
      {aside ? (
        <aside className="ambient-glow flex flex-col justify-between bg-surface-container-high p-5 sm:p-6 lg:col-span-2">
          {aside}
        </aside>
      ) : null}
    </section>
  );
}

/** Terminal-style status block shown at the bottom of the asides. */
export function TerminalBlock({ command, children }: { command: string; children: ReactNode }) {
  return (
    <div className="terminal-block mt-5 px-3 py-2 text-xs leading-relaxed">
      <p className="text-tertiary">$ {command}</p>
      <p className="text-on-surface-variant">{children}</p>
    </div>
  );
}
