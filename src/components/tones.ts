import type { EventTone } from "@/data/events";

/** Tailwind classes per semantic tone, shared by the timeline and the people index. */
export const TONES: Record<
  EventTone,
  { dot: string; text: string; border: string; chipActive: string }
> = {
  protocol: {
    dot: "bg-tertiary",
    text: "text-tertiary",
    border: "border-tertiary",
    chipActive: "bg-tertiary/10 text-tertiary",
  },
  tx: {
    dot: "bg-primary",
    text: "text-primary",
    border: "border-primary",
    chipActive: "bg-primary/10 text-primary",
  },
  incident: {
    dot: "bg-primary-container",
    text: "text-primary-container",
    border: "border-primary-container",
    chipActive: "bg-primary-container/10 text-primary-container",
  },
  muted: {
    dot: "bg-on-surface-variant",
    text: "text-on-surface-variant",
    border: "border-on-surface-variant",
    chipActive: "bg-surface-container-highest text-on-surface",
  },
};
