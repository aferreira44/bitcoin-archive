# Design System Specification: Engineering-First Bitcoin Education

## 1. Overview & Creative North Star

**Creative North Star: The Sovereign Protocol**

This design system is a visual manifesto for the technical architecture of Bitcoin. It rejects the "crypto-bro" aesthetic of neon gradients and flashy 3D assets in favor of **Organic Brutalism**—a style that feels like a high-end Integrated Development Environment (IDE) merged with a professional engineering blueprint.

The system is defined by its mathematical rigor: hard 0px edges, high-contrast monochromatic foundations, and "Bitcoin Orange" used strictly as a functional signal, not a decorative flourish. We move beyond standard layouts by treating the screen as a terminal interface, utilizing intentional asymmetry and grid-based textures to evoke the feeling of interacting directly with a protocol's infrastructure.

---

## 2. Colors & Tonal Logic

The palette is rooted in deep obsidian and slate, providing a low-strain environment for technical study.

### Palette Strategy

- **Background (`#131313`):** The absolute foundation. All learning happens here.
- **Primary Action (`#F7931A` / `primary_container`):** Reserved strictly for "The Proof of Work"—primary calls to action and critical interactive nodes.
- **Tertiary/Success (`#00e639`):** A terminal-style green for successful compilations, verified transactions, and "Go" signals.

### The "No-Line" Rule

Standard 1px borders are strictly prohibited for defining sections. Structure must be achieved through **Background Color Shifts**. To separate a sidebar from a main content area, transition from `surface` to `surface_container_low`. This creates a sophisticated, "machined" look where elements feel milled from a single block rather than outlined with a pen.

### Surface Hierarchy & Nesting

Treat the UI as a series of stacked, physical plates.

- **Deepest Layer:** `surface_container_lowest` (for background code execution areas).
- **Middle Layer:** `surface` (the standard canvas).
- **Elevated Layer:** `surface_container_high` (for active interactive modules).

### The "Glass & Gradient" Rule

To add "soul" to the primary actions, avoid flat orange. Use a subtle linear gradient from `primary` (#ffb874) to `primary_container` (#f7931a) at a 135-degree angle. For floating overlays or navigation headers, use `surface_container` colors at 80% opacity with a `20px` backdrop-blur to create a "frosted obsidian" effect.

---

## 3. Typography

The typography system balances the editorial authority of Inter with the technical precision of Space Grotesk.

- **Display & Headlines (Space Grotesk):** These are our "Headers." They should feel like architectural labels. Use `display-lg` for chapter titles with intentional letter-spacing (-0.02em) to create a tight, engineered feel.
- **Body Text (Inter):** High-readability sans-serif for long-form technical documentation. Ensure a line height of 1.6 for `body-lg` to prevent reader fatigue during complex logic explanations.
- **Technical Labels (Space Grotesk Mono):** All labels (`label-md`, `label-sm`) and data points must use a monospaced variant or Space Grotesk to maintain the "Terminal" aesthetic. Use all-caps for labels to mimic engineering blueprints.

---

## 4. Elevation & Depth

In a world of 0px border-radii, depth is communicated through light and tone, not shadows.

- **The Layering Principle:** Depth is achieved by "stacking" surface tiers. A `surface_container_highest` card sitting on a `surface` background provides all the "lift" required.
- **Ambient Glows:** Traditional drop shadows are replaced by "Ambient Glows." For critical elements (like an active code editor), apply a very soft outer glow using the `primary` token at 10% opacity with a 32px blur. This mimics the light emitted from a high-quality monitor.
- **The "Ghost Border" Fallback:** If a container requires a boundary for accessibility, use the `outline_variant` token at **15% opacity**. It should be felt, not seen.
- **Grid Patterns:** Inject a subtle 24px x 24px grid pattern (using `outline_variant` at 5% opacity) into `surface_container_low` sections to reinforce the "development environment" vibe.

---

## 5. Components

### Buttons

- **Primary:** 0px radius. Background: `primary` to `primary_container` gradient. Text: `on_primary_fixed` (Deep Charcoal).
- **Secondary:** 0px radius. 1px "Ghost Border." Text: `primary`.
- **States:** On hover, the primary button should trigger a subtle `surface_tint` glow.

### Input Fields

- **Architecture:** Use `surface_container_lowest` for the input well.
- **Focus:** Upon focus, change the bottom border only to `primary`. Do not outline the entire box.
- **Text:** Input text should always be in a monospace font to ensure character clarity (e.g., distinguishing `0` from `O`).

### Cards & Lists

- **Rule:** Forbid divider lines.
- **Implementation:** Use a `0.5rem` (Space 2.5) vertical gap between list items. Use `surface_container_low` for the list item background and `surface_container_high` for the hover state. This creates a "sliding plate" feel.

### Terminal Blocks (Custom Component)

- **Visuals:** Use `surface_container_lowest`.
- **Accent:** A 4px left-border of `tertiary` (Success Green) to indicate an active, healthy terminal state.
- **Typography:** `Fira Code` or `JetBrains Mono` for all content.

### Tooltips

- **Visuals:** `inverse_surface` background with `inverse_on_surface` text.
- **Shape:** Sharp corners. No arrow pointers; use a 1px `primary` offset line to connect the tooltip to the element.

---

## 6. Do’s and Don’ts

### Do

- **Do** use `0px` border-radius for every single element. No exceptions.
- **Do** use "Bitcoin Orange" (`primary`) only for interactive elements or status indicators.
- **Do** use monospace fonts for any numerical value (block heights, sats, timestamps).
- **Do** embrace white space. Use the `24` (5.5rem) spacing token to separate major conceptual sections.

### Don’t

- **Don’t** use "Crypto-bro" aesthetics (neon purples, rocket ships, or 3D gold coins).
- **Don’t** use drop shadows with an opacity higher than 8%.
- **Don’t** use standard 1px solid borders to separate content; use background tonal shifts.
- **Don’t** use centered text for technical descriptions. All engineering documentation should be left-aligned for maximum scanability.
