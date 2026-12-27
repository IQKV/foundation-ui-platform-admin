import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";

interface UseUnbanUserOptions {
  userId: string;
  displayName: string;
  onSuccess: () => void;
}

export function useUnbanUser({ userId, displayName, onSuccess }: UseUnbanUserOptions) {
  return useFormMutation({
    mutationFn: () => iamApi.unbanUser(userId),
    invalidateKeys: [["admin", "users"]],
    onSuccess,
    successNotification: {
      title: "User unbanned",
      message: `${displayName} has been unbanned and can now sign in again.`,
    },
    errorNotification: {
      title: "Unban failed",
      message: "Could not unban the user. Please try again.",
    },
  });
}
