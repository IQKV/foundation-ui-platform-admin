/**
 * Re-exports the accent CSS module so callers can apply it via `classNames`.
 *
 * Usage:
 *   import accentClasses from "./section-accent.module.css";
 *   <Paper classNames={{ root: accentClasses.sectionCard }} />
 *   <Paper classNames={{ root: accentClasses.assetRow }} />
 *
 * The gradient value is still exported for inline use in Framer Motion / hero
 * elements that cannot be expressed in CSS modules (e.g. dynamic backgrounds).
 */

/** Blue→cyan accent shared by the card, row and hero rims. */
export const ACCENT_GRADIENT =
  "linear-gradient(135deg, var(--mantine-color-blue-3) 0%, var(--mantine-color-cyan-3) 100%)";
