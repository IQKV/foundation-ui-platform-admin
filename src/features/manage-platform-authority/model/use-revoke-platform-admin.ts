import { t } from "@lingui/core/macro";
import { iamApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

interface UseRevokePlatformAdminOptions {
  userId: string;
  displayName: string;
  onSuccess: () => void;
}

/**
 * Revokes PLATFORM_ADMIN authority from the target user.
 * Self-revocation is blocked on the backend; the UI additionally prevents it.
 *
 * Closes via onSettled (not onSuccess) so the modal closes whether or not the
 * mutation succeeded — the notification already communicates the outcome.
 */
export function useRevokePlatformAdmin({
  userId,
  displayName,
  onSuccess,
}: UseRevokePlatformAdminOptions) {
  return useFormMutation({
    mutationFn: () => iamApi.updateUserPlatformAuthorities(userId, []),
    invalidateKeys: [["admin", "users", userId, "authorities"]],
    onSettled: () => onSuccess(),
    successNotification: {
      title: t`Platform Admin revoked`,
      message: t`${displayName} is no longer a Platform Admin.`,
      color: "orange",
    },
    errorNotification: {
      title: t`Failed to revoke Platform Admin`,
      message: t`Could not update platform authority. Please try again.`,
    },
  });
}
