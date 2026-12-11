import { Group, Burger, Avatar, Menu, UnstyledButton, Stack, Text } from "@mantine/core";
import {
  IconLogout,
  IconUser,
  IconBell,
  IconShieldCheck,
  IconChevronDown,
} from "@tabler/icons-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Trans, useLingui } from "@lingui/react/macro";
import { useQuery } from "@tanstack/react-query";
import { useSignOut } from "@/features/sign-out";
import { NotificationBell } from "@/features/notification-bell";
import { ColorSchemeToggle } from "@/shared/ui/color-scheme-toggle/color-scheme-toggle";
import { LocaleSwitcher } from "@/shared/ui/locale-switcher/locale-switcher";
import { adminAccountApi } from "@/shared/api";
import { useSessionStore } from "@/processes/session";
import { avatarColor, initials, formatName } from "@/shared/lib/user-utils";
import { TestSelectors } from "@/shared/lib/test-selectors";
import classes from "./admin-layout.module.css";

interface AdminHeaderProps {
  opened: boolean;
  onToggle: () => void;
}

export function AdminHeaderUserMenu() {
  const { t } = useLingui();
  const { isLoading, signOut } = useSignOut();
  const navigate = useNavigate();
  const accessToken = useSessionStore((s) => s.accessToken);

  const { data: account } = useQuery({
    queryKey: ["admin-account"],
    queryFn: () => adminAccountApi.getAccount(),
    enabled: !!accessToken,
  });

  const userInitials = account ? initials(account.firstName, account.lastName) : "?";

  const displayName = account ? formatName(account.firstName, account.lastName) : "";
  const color = account ? avatarColor(account.userId) : "blue";

  // Format the primary platform authority as a human-readable role label
  const roleLabel = account?.platformAuthorities[0]
    ? account.platformAuthorities[0]
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : null;

  return (
    <Menu shadow="md" width={220} position="bottom-end">
      <Menu.Target>
        <UnstyledButton
          className={classes.userMenuTrigger}
          data-testid={TestSelectors.HEADER_USER_MENU_BUTTON}
          aria-label={displayName || t`User menu`}
        >
          <Group gap={8} wrap="nowrap">
            <Avatar size={32} radius="xl" color={color} variant="filled">
              {userInitials}
            </Avatar>
            {displayName && (
              <Stack gap={0} visibleFrom="sm">
                <Text size="sm" fw={600} lh={1.3} className={classes.userMenuName}>
                  {displayName}
                </Text>
                {roleLabel && (
                  <Text size="xs" lh={1.3} className={classes.userMenuRole}>
                    {roleLabel}
                  </Text>
                )}
              </Stack>
            )}
            <IconChevronDown size={14} className={classes.userMenuChevron} />
          </Group>
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown data-testid={TestSelectors.HEADER_USER_MENU}>
        {displayName && (
          <>
            <Menu.Label>{displayName}</Menu.Label>
            <Menu.Label className={classes.accountEmailLabel}>{account?.email}</Menu.Label>
            <Menu.Divider />
          </>
        )}

        <Menu.Item
          leftSection={<IconUser size={14} />}
          component={Link}
          to="/admin/account"
          data-testid={TestSelectors.HEADER_USER_MENU_PROFILE_BUTTON}
        >
          <Trans>My Account</Trans>
        </Menu.Item>

        <Menu.Item
          leftSection={<IconBell size={14} />}
          component={Link}
          to="/admin/notifications"
          data-testid={TestSelectors.HEADER_USER_MENU_NOTIFICATIONS_BUTTON}
        >
          <Trans>Notifications</Trans>
        </Menu.Item>

        <Menu.Item
          leftSection={<IconShieldCheck size={14} />}
          component={Link}
          to="/admin/account"
          data-testid={TestSelectors.HEADER_USER_MENU_SECURITY_BUTTON}
        >
          <Trans>Security</Trans>
        </Menu.Item>

        <Menu.Divider />

        <Menu.Item
          color="red"
          leftSection={<IconLogout size={14} />}
          disabled={isLoading}
          onClick={() => void signOut()}
          data-testid={TestSelectors.BUTTON.SIGN_OUT}
        >
          <Trans>Sign out</Trans>
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

/**
 * Top action bar.
 *
 * The brand / logo has moved into AdminNavLogo (inside the dark sidebar) so the
 * sidebar + logo read as one unified column. This header now owns only the
 * right-side utility controls and, on mobile, the hamburger toggle.
 *
 * The My Account / Sign out actions are grouped into a UserMenu dropdown.
 */
export function AdminHeader({ opened, onToggle }: AdminHeaderProps) {
  return (
    <Group h="100%" px="md" justify="space-between" gap={0} data-testid="admin-header">
      {/* Mobile-only hamburger — on desktop the sidebar is always visible */}
      <Burger
        opened={opened}
        onClick={onToggle}
        hiddenFrom="sm"
        size="sm"
        data-testid="header-mobile-menu-toggle"
        aria-label="Toggle navigation"
      />

      {/* Right-side utility strip — always visible */}
      <Group gap={4} ml="auto">
        <LocaleSwitcher />
        <ColorSchemeToggle />
        <NotificationBell />
        <AdminHeaderUserMenu />
      </Group>
    </Group>
  );
}
