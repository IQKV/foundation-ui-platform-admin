import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toBoardCreateRequest } from "./types";
import type { BoardFormValues } from "./types";

export function useCreateBoard(tenantKey: string, onSuccess: () => void) {
  return useFormMutation({
    mutationFn: (values: BoardFormValues) =>
      salesroomApi.createBoard(tenantKey, toBoardCreateRequest(values)),
    invalidateKeys: [["admin", "salesroom-boards", tenantKey]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Board created`,
      message: t`The board has been created.`,
    },
    errorNotification: {
      title: t`Creation failed`,
      message: t`Could not create the board.`,
    },
  });
}
