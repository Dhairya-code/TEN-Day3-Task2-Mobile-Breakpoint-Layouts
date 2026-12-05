# Day 3 — Task 2: Mobile Breakpoint Layouts

A mobile-first responsive UI showcase (**AdaptiveUI**) enforcing progressive `min-width` CSS breakpoints (`640px`, `768px`, `1024px`), touch gesture and pointer-aware hover adaptations, input validation, and automated tests using Node's built-in test runner.

## Project Structure

```text
Task 2/
├── index.html          # Semantic responsive layout, simulator form, and pattern grid
├── styles.css          # Mobile-first CSS, min-width breakpoints, and hover/touch media queries
├── package.json        # ES module manifest with npm test (node --test)
├── src/
│   ├── layoutLogic.js  # Pure breakpoint, interaction mode, and input validation helpers
│   └── main.js         # DOM bindings, matchMedia telemetry, simulator, and filtering
├── tests/
│   └── layout.test.js  # Automated tests for breakpoints, touch/hover rules, inputs, and CSS/HTML
└── README.md           # Project documentation
```

## Responsive & Touch Features

- **Mobile-First Breakpoint Progression (`styles.css`)**:
  - **Base (`< 640px`)**: Single-column metrics, collapsible drawer menu (`#nav-toggle`), horizontal scroll-snap pattern cards (`scroll-snap-type: x mandatory`), and safe-area viewport padding (`env(safe-area-inset-*)`).
  - **`@media (min-width: 640px)`**: 2-column metrics and pattern grid, inline simulator form layout.
  - **`@media (min-width: 768px)`**: Inline desktop/tablet header navigation replaces the mobile toggle button, horizontal toolbar layout.
  - **`@media (min-width: 1024px)`**: 4-column telemetry cards and 3-column pattern grid inside a `72rem` container.
- **Touch Gesture & Hover Adaptations**:
  - `@media (hover: hover) and (pointer: fine)`: Applies hover elevation (`translateY(-4px)`) and focus/hover action emphasis only on hover-capable devices.
  - `@media (hover: none), (pointer: coarse)`: Prevents stuck hover states on touch screens, keeps card actions visible (`opacity: 1`), enforces `44 × 44 px` minimum touch targets (`.touch-target`), sets `touch-action: manipulation`, and uses `:active` tap feedback.
  - `@media (prefers-reduced-motion: reduce)`: Minimizes animations/transitions for reduced-motion preferences.
- **Input Checks (`src/layoutLogic.js`)**:
  - `getBreakpointProfile(width)` validates positive finite viewport widths.
  - `validatePreviewWidth(rawValue)` enforces numeric simulator widths between `280px` and `1440px` with inline alert feedback.
  - `getInteractionMode({ canHover, pointerType })` validates boolean/enum pointer capabilities.
  - `validateFilterInput({ category, query })` and `filterPatterns(...)` enforce allowed categories (`all`, `layout`, `touch`, `navigation`), string types, and max search length (`80` characters).

## Running Locally & Testing

```powershell
# Run automated tests
npm test

# Preview locally
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser (or open `index.html` via a local static server since `src/main.js` uses ES modules).
