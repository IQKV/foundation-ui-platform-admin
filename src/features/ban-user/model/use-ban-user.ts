import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";

interface UseBanUserOptions {
  userId: string;
  displayName: string;
  onSuccess: () => void;
}

export function useBanUser({ userId, displayName, onSuccess }: UseBanUserOptions) {
  return useFormMutation({
    mutationFn: (data: { reason?: string; expiresAt?: Date | null }) =>
      iamApi.banUser(userId, {
        reason: data.reason,
        expiresAt: data.expiresAt ? data.expiresAt.toISOString() : undefined,
      }),
    invalidateKeys: [["admin", "users"]],
    onSuccess,
    successNotification: {
      title: "User banned",
      message: `${displayName} has been banned. All their sessions have been invalidated.`,
    },
    errorNotification: {
      title: "Ban failed",
      message: "Could not ban the user. Please try again.",
    },
  });
}
