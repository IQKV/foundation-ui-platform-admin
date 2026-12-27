import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toBoardVenueAddRequest } from "./types";
import type { BoardVenueFormValues } from "./types";

export function useAddBoardVenue(tenantKey: string, boardId: string, onSuccess: () => void) {
  return useFormMutation({
    mutationFn: (values: BoardVenueFormValues) =>
      salesroomApi.addBoardVenue(tenantKey, boardId, toBoardVenueAddRequest(values)),
    invalidateKeys: [["admin", "salesroom-venues", tenantKey, boardId]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Venue added`,
      message: t`Venue has been added to the board.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not add venue to board.`,
    },
  });
}
