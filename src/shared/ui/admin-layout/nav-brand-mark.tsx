/**
 * nav-brand-mark.tsx
 *
 * Reusable brand mark (logo icon + app name + tagline) used in both layouts:
 *   - Sidebar variant  → AdminNavLogo  (dark background, horizontal)
 *   - Top-nav variant  → AdminTopNavBar (dark left section of the top bar)
 *
 * Callers control the container sizing and background; this component only
 * renders the inner content group.
 */

import { Group, Text, Box } from "@mantine/core";
import { IconShieldHalf } from "@tabler/icons-react";
import { appBrandName, appBrandTagline } from "@/app/config/runtime-env";
import classes from "./admin-layout.module.css";

interface NavBrandMarkProps {
  /** Extra style overrides forwarded to the outer Group. */
  style?: React.CSSProperties;
}

export function NavBrandMark({ style }: NavBrandMarkProps) {
  return (
    <Group
      gap={10}
      wrap="nowrap"
      className={classes.brandMark}
      style={style}
      data-testid="nav-brand-mark"
    >
      {/* Logo mark: accent square with shield icon */}
      <Box className={classes.brandLogoMark} data-testid="nav-brand-logo-mark">
        <IconShieldHalf size={16} color="white" strokeWidth={1.8} />
      </Box>

      {/* App name + tagline */}
      <Box className={classes.brandText}>
        <Text size="sm" fw={700} className={classes.brandName}>
          {appBrandName}
        </Text>
        <Text size="xs" className={classes.brandTagline}>
          {appBrandTagline}
        </Text>
      </Box>
    </Group>
  );
}
