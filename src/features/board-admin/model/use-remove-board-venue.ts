import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

export function useRemoveBoardVenue(tenantKey: string, boardId: string, onSuccess?: () => void) {
  return useFormMutation({
    mutationFn: (boardVenueId: string) =>
      salesroomApi.removeBoardVenue(tenantKey, boardId, boardVenueId),
    invalidateKeys: [["admin", "salesroom-venues", tenantKey, boardId]],
    onSuccess,
    successNotification: {
      title: t`Venue removed`,
      message: t`Venue has been removed from the board.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not remove venue from board.`,
    },
  });
}
