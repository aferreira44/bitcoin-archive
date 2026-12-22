import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { GLOSSARY_BY_ID, glossaryCategory, type GlossaryTerm } from "@/data/glossary";
import { segmentGlossaryText } from "@/lib/glossary-text";
import { Tooltip } from "@/components/tooltip";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

function TermTooltip({ term, display }: { term: GlossaryTerm; display: string }) {
  const category = glossaryCategory(term.category);
  return (
    <Tooltip
      content={
        <span className="block">
          <span className="block font-semibold">
            {term.term}
            <span className="ml-2 font-normal opacity-70">{category.label}</span>
          </span>
          <span className="mt-1 block leading-relaxed">{term.short}</span>
          <span className="mt-1.5 block text-[10px] tracking-wider uppercase opacity-70">
            Glossary
          </span>
        </span>
      }
    >
      <span
        tabIndex={0}
        data-glossary-term={term.id}
        className="glossary-term cursor-help underline decoration-primary-container/60 decoration-dotted underline-offset-4 transition-colors hover:decoration-primary-container focus-visible:decoration-primary-container"
      >
        {display}
      </span>
    </Tooltip>
  );
}

function TermLink({ term, display }: { term: GlossaryTerm; display: string }) {
  return (
    <Link
      to="/glossary"
      hash={`term-${term.id}`}
      data-glossary-term={term.id}
      className="glossary-term text-primary-container underline decoration-primary-container/50 decoration-dotted underline-offset-4 hover:decoration-primary-container"
    >
      {display}
    </Link>
  );
}

/**
 * Renders text with the first occurrence of each glossary term annotated. On desktop the term
 * shows a definition tooltip on hover/focus; on mobile it is a link straight to the glossary.
 */
export function GlossaryText({
  text,
  exclude,
}: {
  text: string;
  /** Term ids that should not be annotated in this text. */
  exclude?: string[];
}) {
  const isDesktop = useIsDesktop();
  const segments = useMemo(() => segmentGlossaryText(text, exclude), [text, exclude]);
  const nodes: ReactNode[] = segments.map((segment, index) => {
    if (!("termId" in segment)) return segment.text;
    const term = GLOSSARY_BY_ID.get(segment.termId);
    if (!term) return segment.text;
    return isDesktop ? (
      <TermTooltip key={`${segment.termId}-${index}`} term={term} display={segment.text} />
    ) : (
      <TermLink key={`${segment.termId}-${index}`} term={term} display={segment.text} />
    );
  });
  return <>{nodes}</>;
}
