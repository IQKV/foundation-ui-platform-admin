import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";
import type { EditUserFormValues } from "./types";

interface UseEditUserOptions {
  userId: string;
  displayName: string;
  onSuccess: () => void;
}

/**
 * Encapsulates the PATCH /v1/iam/admin/users/{id} mutation.
 * Handles success/error notifications and query invalidation.
 */
export function useEditUser({ userId, displayName, onSuccess }: UseEditUserOptions) {
  return useFormMutation({
    mutationFn: (values: EditUserFormValues) => iamApi.updateUser(userId, values),
    invalidateKeys: [["admin", "users"]],
    onSuccess,
    successNotification: {
      title: "User updated",
      message: `${displayName} has been updated.`,
    },
    errorNotification: {
      title: "Update failed",
      message: "Could not update the user. Please try again.",
    },
  });
}
