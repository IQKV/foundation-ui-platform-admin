import { t } from "@lingui/core/macro";
import { tenantVenueApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toWriteRequest } from "./types";
import type { TenantVenueFormValues } from "./types";

interface UseUpdateTenantVenueOptions {
  tenantKey: string;
  venueId: string;
  onSuccess: () => void;
}

export function useUpdateTenantVenue({
  tenantKey,
  venueId,
  onSuccess,
}: UseUpdateTenantVenueOptions) {
  return useFormMutation({
    mutationFn: (values: TenantVenueFormValues) =>
      tenantVenueApi.replaceTenantVenue(tenantKey, venueId, toWriteRequest(values)),
    invalidateKeys: [
      ["admin", "tenant-venues", tenantKey],
      ["admin", "tenant-venues", tenantKey, "venue", venueId],
    ],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue updated`,
      message: t`The venue has been updated successfully.`,
    },
    errorNotification: {
      title: t`Update failed`,
      message: t`Could not update the venue. Please try again.`,
    },
  });
}
