import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";

interface UseUnlockUserOptions {
  userId: string;
  displayName: string;
  onSuccess: () => void;
}

export function useUnlockUser({ userId, displayName, onSuccess }: UseUnlockUserOptions) {
  return useFormMutation({
    mutationFn: () => iamApi.unlockUser(userId),
    invalidateKeys: [["admin", "users"]],
    onSuccess,
    successNotification: {
      title: "User unlocked",
      message: `${displayName} has been unlocked and can now sign in again.`,
    },
    errorNotification: {
      title: "Unlock failed",
      message: "Could not unlock the user. Please try again.",
    },
  });
}
