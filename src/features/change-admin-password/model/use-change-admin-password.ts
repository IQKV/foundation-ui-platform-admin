import { t } from "@lingui/core/macro";
import { adminAccountApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

interface UseChangeAdminPasswordOptions {
  onSuccess: () => void;
}

/**
 * Encapsulates the POST /v1/iam/auth/admin/me/password mutation.
 * Requires the current password for re-authentication.
 * On success, all existing sessions are invalidated server-side.
 */
export function useChangeAdminPassword({ onSuccess }: UseChangeAdminPasswordOptions) {
  return useFormMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      adminAccountApi.changePassword(data),
    onSuccess,
    successNotification: {
      title: t`Password changed`,
      message: t`Your password has been updated. All other sessions have been invalidated.`,
    },
    errorNotification: {
      title: t`Password change failed`,
      message: (error) => {
        // 401 means the current password was wrong
        const status = (error as { response?: { status?: number } })?.response?.status;
        return status === 401
          ? t`Current password is incorrect. Please try again.`
          : t`Could not change your password. Please try again.`;
      },
    },
  });
}
