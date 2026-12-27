import { t } from "@lingui/core/macro";
import { tenantVenueApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

interface UseDeleteTenantVenueOptions {
  tenantKey: string;
  onSuccess: () => void;
}

export function useDeleteTenantVenue({ tenantKey, onSuccess }: UseDeleteTenantVenueOptions) {
  return useFormMutation({
    mutationFn: (id: string) => tenantVenueApi.deleteTenantVenue(tenantKey, id),
    invalidateKeys: [["admin", "tenant-venues", tenantKey]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue deleted`,
      message: t`The venue has been deleted.`,
    },
    errorNotification: {
      title: t`Delete failed`,
      message: t`Could not delete the venue. Please try again.`,
    },
  });
}
