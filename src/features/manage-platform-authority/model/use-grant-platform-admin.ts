import { t } from "@lingui/core/macro";
import { iamApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

interface UseGrantPlatformAdminOptions {
  userId: string;
  displayName: string;
  onSuccess: () => void;
}

/**
 * Grants PLATFORM_ADMIN authority to the target user.
 * Self-application is blocked on the backend; the UI additionally prevents it.
 *
 * Closes via onSettled (not onSuccess) so the modal closes whether or not the
 * mutation succeeded — the notification already communicates the outcome.
 */
export function useGrantPlatformAdmin({
  userId,
  displayName,
  onSuccess,
}: UseGrantPlatformAdminOptions) {
  return useFormMutation({
    mutationFn: () => iamApi.updateUserPlatformAuthorities(userId, ["PLATFORM_ADMIN"]),
    invalidateKeys: [["admin", "users", userId, "authorities"]],
    onSettled: () => onSuccess(),
    successNotification: {
      title: t`Platform Admin granted`,
      message: t`${displayName} is now a Platform Admin.`,
    },
    errorNotification: {
      title: t`Failed to grant Platform Admin`,
      message: t`Could not update platform authority. Please try again.`,
    },
  });
}
