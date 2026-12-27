import { t } from "@lingui/core/macro";
import { catalogApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toWriteRequest } from "./types";
import type { MasterVenueFormValues } from "./types";

interface UseUpdateMasterVenueOptions {
  venueId: string;
  onSuccess: () => void;
}

export function useUpdateMasterVenue({ venueId, onSuccess }: UseUpdateMasterVenueOptions) {
  return useFormMutation({
    mutationFn: (values: MasterVenueFormValues) =>
      catalogApi.replaceMasterVenue(venueId, toWriteRequest(values)),
    invalidateKeys: [
      ["admin", "master-venues"],
      ["admin", "master-venue", venueId],
    ],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue updated`,
      message: t`The master venue has been updated successfully.`,
    },
    errorNotification: {
      title: t`Update failed`,
      message: t`Could not update the master venue. Please try again.`,
    },
  });
}
