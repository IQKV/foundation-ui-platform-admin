import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

export function useDeleteBoard(tenantKey: string, onSuccess?: () => void) {
  return useFormMutation({
    mutationFn: (boardId: string) => salesroomApi.deleteBoard(tenantKey, boardId),
    invalidateKeys: [["admin", "salesroom-boards", tenantKey]],
    onSuccess,
    successNotification: {
      title: t`Board deleted`,
      message: t`The board has been deleted.`,
    },
    errorNotification: {
      title: t`Delete failed`,
      message: t`Could not delete the board.`,
    },
  });
}
