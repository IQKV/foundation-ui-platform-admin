import { t } from "@lingui/core/macro";
import { catalogApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toWriteRequest } from "./types";
import type { MasterVenueFormValues } from "./types";

interface UseCreateMasterVenueOptions {
  onSuccess: () => void;
}

export function useCreateMasterVenue({ onSuccess }: UseCreateMasterVenueOptions) {
  return useFormMutation({
    mutationFn: (values: MasterVenueFormValues) =>
      catalogApi.createMasterVenue(toWriteRequest(values)),
    invalidateKeys: [["admin", "master-venues"]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue created`,
      message: t`The master venue has been created successfully.`,
    },
    errorNotification: {
      title: t`Creation failed`,
      message: t`Could not create the master venue. Please try again.`,
    },
  });
}
