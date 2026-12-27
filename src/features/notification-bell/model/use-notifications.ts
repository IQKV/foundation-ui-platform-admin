import { useQuery } from "@tanstack/react-query";
import { notificationApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { useSessionStore } from "@/processes/session";
import { useNotificationStore } from "./notification.store";

export const NOTIFICATIONS_KEY = ["notifications"] as const;
export const UNREAD_COUNT_KEY = ["notifications", "unread-count"] as const;

// ─── Queries ──────────────────────────────────────────────────────────────────

/**
 * Fetches a page of notifications.
 * Re-fetches automatically when a WebSocket push arrives (pushSeq changes).
 * Disabled while the access token is absent (silent-refresh in flight or
 * unauthenticated) to prevent 400s from requests sent without a valid JWT.
 */
export function useNotificationList({ limit = 10, offset = 0 } = {}) {
  const pushSeq = useNotificationStore((s) => s.pushSeq);
  const accessToken = useSessionStore((s) => s.accessToken);

  return useQuery({
    queryKey: [...NOTIFICATIONS_KEY, { limit, offset, pushSeq }],
    queryFn: () => notificationApi.list({ limit, offset }),
    staleTime: 30_000,
    enabled: !!accessToken,
  });
}

/**
 * Lightweight unread count — used for the badge. Polled every 60 s as fallback.
 * Disabled while the access token is absent.
 */
export function useUnreadCount() {
  const pushSeq = useNotificationStore((s) => s.pushSeq);
  const accessToken = useSessionStore((s) => s.accessToken);

  return useQuery({
    queryKey: [...UNREAD_COUNT_KEY, { pushSeq }],
    queryFn: () => notificationApi.unreadCount(),
    staleTime: 30_000,
    refetchInterval: 60_000,
    enabled: !!accessToken,
  });
}

// ─── Mutations ────────────────────────────────────────────────────────────────

/** Mark a single notification as read. */
export function useMarkAsRead() {
  return useFormMutation({
    mutationFn: (id: string) => notificationApi.patch(id, { isRead: true }),
    invalidateKeys: [NOTIFICATIONS_KEY],
  });
}

/** Mark all notifications as read. */
export function useMarkAllAsRead() {
  return useFormMutation({
    mutationFn: () => notificationApi.patchAll({ isRead: true }),
    invalidateKeys: [NOTIFICATIONS_KEY],
  });
}

/** Delete a single notification. */
export function useDeleteNotification() {
  return useFormMutation({
    mutationFn: (id: string) => notificationApi.deleteOne(id),
    invalidateKeys: [NOTIFICATIONS_KEY],
  });
}

/** Delete all notifications. */
export function useDeleteAllNotifications() {
  return useFormMutation({
    mutationFn: () => notificationApi.deleteAll(),
    invalidateKeys: [NOTIFICATIONS_KEY],
  });
}
