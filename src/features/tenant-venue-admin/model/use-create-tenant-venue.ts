import { t } from "@lingui/core/macro";
import { tenantVenueApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toWriteRequest } from "./types";
import type { TenantVenueFormValues } from "./types";

interface UseCreateTenantVenueOptions {
  tenantKey: string;
  onSuccess: () => void;
}

export function useCreateTenantVenue({ tenantKey, onSuccess }: UseCreateTenantVenueOptions) {
  return useFormMutation({
    mutationFn: (values: TenantVenueFormValues) =>
      tenantVenueApi.createTenantVenue(tenantKey, toWriteRequest(values)),
    invalidateKeys: [["admin", "tenant-venues", tenantKey]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue created`,
      message: t`The venue has been created successfully.`,
    },
    errorNotification: {
      title: t`Creation failed`,
      message: t`Could not create the venue. Please try again.`,
    },
  });
}
