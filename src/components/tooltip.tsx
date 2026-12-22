import type { ReactNode } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

type TooltipProps = {
  content: ReactNode;
  children: ReactNode;
};

/**
 * Sharp-cornered tooltip: inverse surface, no arrow, 1px primary offset line.
 */
export function Tooltip({ content, children }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={150}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side="top"
            sideOffset={10}
            collisionPadding={12}
            className="tooltip-bubble relative z-50 max-w-xs px-3 py-2 font-mono text-xs leading-relaxed shadow-none"
          >
            {content}
            <span
              aria-hidden
              className="absolute top-full left-1/2 h-2.5 w-px -translate-x-1/2 bg-primary-container"
            />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
