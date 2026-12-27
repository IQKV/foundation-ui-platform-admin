import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";
import type { EditTenantFormValues } from "./types";

interface UseEditTenantOptions {
  tenantKey: string;
  displayName: string;
  onSuccess: () => void;
}

/**
 * Encapsulates the PATCH /v1/iam/admin/tenants/{tenantKey} mutation.
 * Handles success/error notifications and query invalidation.
 */
export function useEditTenant({ tenantKey, displayName, onSuccess }: UseEditTenantOptions) {
  return useFormMutation({
    mutationFn: (values: EditTenantFormValues) => iamApi.updateTenant(tenantKey, values),
    invalidateKeys: [["admin", "tenants"]],
    onSuccess,
    successNotification: {
      title: "Organization updated",
      message: `${displayName} has been updated.`,
    },
    errorNotification: {
      title: "Update failed",
      message: "Could not update the organization. Please try again.",
    },
  });
}
