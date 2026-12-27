import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";

interface UseSetUserPasswordOptions {
  userId: string;
  displayName: string;
  onSuccess: () => void;
}

/**
 * Encapsulates the POST /v1/iam/admin/users/{id}/password mutation.
 * No query invalidation needed — password change does not affect any cached user data.
 */
export function useSetUserPassword({ userId, displayName, onSuccess }: UseSetUserPasswordOptions) {
  return useFormMutation({
    mutationFn: (newPassword: string) => iamApi.setUserPassword(userId, newPassword),
    onSuccess,
    successNotification: {
      title: "Password updated",
      message: `Password for ${displayName} has been changed. All their sessions have been invalidated.`,
    },
    errorNotification: {
      title: "Password update failed",
      message: "Could not set the new password. Please try again.",
    },
  });
}
