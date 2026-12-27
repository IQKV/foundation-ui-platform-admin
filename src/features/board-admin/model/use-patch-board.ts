import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toBoardPatchRequest } from "./types";
import type { BoardFormValues } from "./types";

export function usePatchBoard(tenantKey: string, boardId: string, onSuccess?: () => void) {
  return useFormMutation({
    mutationFn: (values: BoardFormValues) =>
      salesroomApi.patchBoard(tenantKey, boardId, toBoardPatchRequest(values)),
    invalidateKeys: [
      ["admin", "salesroom-boards", tenantKey],
      ["admin", "salesroom-board", tenantKey, boardId],
    ],
    onSuccess,
    successNotification: {
      title: t`Board saved`,
      message: t`Changes have been saved.`,
    },
    errorNotification: {
      title: t`Save failed`,
      message: t`Could not save the board.`,
    },
  });
}
