/**
 * admin-top-nav-bar.tsx
 *
 * Level-1 top navigation bar for the top-nav layout variant.
 *
 * Structure (52px, full-width, dark background):
 *
 *   ┌─────────────────────────────────────────────────────────────┐
 *   │ [BrandMark]  [Overview] [Users] [Billing] [Content]  [util] │
 *   └─────────────────────────────────────────────────────────────┘
 *
 * Clicking a section tab navigates to the first item in that section and
 * highlights the tab whenever any route in that section is active.
 *
 * The right-side utility strip (LocaleSwitcher, ColorSchemeToggle,
 * NotificationBell, UserMenu) is identical to AdminHeader so the two layouts
 * feel consistent.
 *
 * Mobile: section labels collapse behind a Drawer opened by the Burger.
 */

import { Group, Box, UnstyledButton, Text, Burger, Drawer, Stack, Divider } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { NavBrandMark } from "./nav-brand-mark";
import { NavItemRenderer } from "./nav-item-renderer";
import { buildNavSections, getActiveSection, type NavSection, type NavItem } from "./nav-config";
import { NotificationBell } from "@/features/notification-bell";
import { ColorSchemeToggle } from "@/shared/ui/color-scheme-toggle/color-scheme-toggle";
import { LocaleSwitcher } from "@/shared/ui/locale-switcher/locale-switcher";
import { navigationExtension } from "@/app/addons";
import { AdminHeaderUserMenu } from "./admin-header";
import classes from "./admin-layout.module.css";

// ─── Section tab ─────────────────────────────────────────────────────────────

interface SectionTabProps {
  section: NavSection;
  isActive: boolean;
  onClick: () => void;
}

function SectionTab({ section, isActive, onClick }: SectionTabProps) {
  return (
    <UnstyledButton
      onClick={onClick}
      data-testid={`top-nav-section-${section.id}`}
      className={`${classes.sectionTab} ${isActive ? classes.sectionTabActive : ""}`}
    >
      <Text inherit>{section.label}</Text>
    </UnstyledButton>
  );
}

// ─── AdminTopNavBar ───────────────────────────────────────────────────────────

export function AdminTopNavBar() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

  const addonNavItems: NavItem[] = navigationExtension.getNavItems("workspace").map((item) => ({
    label: item.label,
    icon: item.icon,
    to: item.to,
  }));

  const sections = buildNavSections(addonNavItems);
  const activeSection = getActiveSection(sections, currentPath);

  const handleSectionClick = (section: NavSection) => {
    // Navigate to the first item in the section
    const firstTo = section.items[0]?.to;
    if (firstTo) void navigate({ to: firstTo });
  };

  return (
    <Box component="header" data-testid="admin-top-nav-bar" className={classes.topBar}>
      <Group h="100%" px="md" gap={0} wrap="nowrap" justify="space-between">
        {/* ── Brand mark ───────────────────────────────────────────── */}
        <Box className={classes.brandZone}>
          <NavBrandMark />
        </Box>

        {/* ── Section tabs — desktop ────────────────────────────────── */}
        <Group gap={0} visibleFrom="sm" className={classes.sectionTabs} wrap="nowrap">
          {sections.map((section) => (
            <SectionTab
              key={section.id}
              section={section}
              isActive={activeSection?.id === section.id}
              onClick={() => handleSectionClick(section)}
            />
          ))}
        </Group>

        {/* ── Right utility strip ───────────────────────────────────── */}
        {/* Force light-on-dark icon colours — topbar is always dark regardless
            of colour scheme. Mantine's ActionIcon subtle/gray resolves to dark
            colours in light mode, becoming invisible against the dark bar. */}
        <Group gap={4} className={classes.utilityStrip}>
          <LocaleSwitcher />
          <ColorSchemeToggle />
          <NotificationBell />
          <AdminHeaderUserMenu />
        </Group>

        {/* ── Mobile hamburger ──────────────────────────────────────── */}
        <Burger
          opened={drawerOpened}
          onClick={toggleDrawer}
          hiddenFrom="sm"
          size="sm"
          color="rgba(255,255,255,0.75)"
          ml={8}
          data-testid="top-nav-mobile-menu-toggle"
          aria-label="Toggle navigation"
        />
      </Group>

      {/* ── Mobile drawer ─────────────────────────────────────────────────── */}
      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        title={<NavBrandMark />}
        classNames={{
          header: classes.drawerHeader,
          body: classes.drawerBody,
          close: classes.drawerClose,
        }}
        hiddenFrom="sm"
        size="xs"
      >
        <Stack gap={0} py={6}>
          {sections.map((section, idx) => (
            <Box key={section.id}>
              {idx > 0 && <Divider mx={10} my={6} className={classes.navDivider} />}
              <Text
                size="xs"
                fw={600}
                tt="uppercase"
                lts="0.06em"
                px={14}
                pt={12}
                pb={4}
                className={classes.sectionLabel}
              >
                {section.label}
              </Text>
              {section.items.map((item) => (
                <NavItemRenderer
                  key={item.to}
                  item={item}
                  currentPath={currentPath}
                  iconSize={15}
                />
              ))}
            </Box>
          ))}
        </Stack>
      </Drawer>
    </Box>
  );
}
