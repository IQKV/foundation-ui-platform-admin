import { t } from "@lingui/core/macro";
import { catalogApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

interface UseBulkDeleteMasterVenuesOptions {
  onSuccess: () => void;
}

export function useBulkDeleteMasterVenues({ onSuccess }: UseBulkDeleteMasterVenuesOptions) {
  return useFormMutation({
    mutationFn: (ids: string[]) => catalogApi.bulkDeleteMasterVenues(ids),
    invalidateKeys: [["admin", "master-venues"]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venues deleted`,
      message: (_data, ids) =>
        ids.length === 1
          ? t`The master venue has been deleted.`
          : t`${ids.length} master venues have been deleted.`,
    },
    errorNotification: {
      title: t`Delete failed`,
      message: t`Could not delete the selected master venues. Please try again.`,
    },
  });
}
