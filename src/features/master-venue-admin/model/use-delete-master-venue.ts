import { t } from "@lingui/core/macro";
import { catalogApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

interface UseDeleteMasterVenueOptions {
  onSuccess: () => void;
}

export function useDeleteMasterVenue({ onSuccess }: UseDeleteMasterVenueOptions) {
  return useFormMutation({
    mutationFn: (id: string) => catalogApi.deleteMasterVenue(id),
    invalidateKeys: [["admin", "master-venues"]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue deleted`,
      message: t`The master venue has been deleted.`,
    },
    errorNotification: {
      title: t`Delete failed`,
      message: t`Could not delete the master venue. Please try again.`,
    },
  });
}
