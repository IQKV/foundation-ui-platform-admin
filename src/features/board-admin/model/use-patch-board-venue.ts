import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import type { BoardVenuePatchRequest } from "@/shared/api";

export function usePatchBoardVenue(
  tenantKey: string,
  boardId: string,
  boardVenueId: string,
  onSuccess: () => void,
) {
  return useFormMutation({
    mutationFn: (data: BoardVenuePatchRequest) =>
      salesroomApi.patchBoardVenue(tenantKey, boardId, boardVenueId, data),
    invalidateKeys: [["admin", "salesroom-venues", tenantKey, boardId]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue updated`,
      message: t`Board venue has been updated.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not update board venue.`,
    },
  });
}
