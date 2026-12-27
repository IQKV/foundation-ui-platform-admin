import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toSelectionUpsertRequest } from "./types";
import type { SelectionFormValues } from "./types";

export function useUpsertSelection(tenantKey: string, boardId: string, onSuccess: () => void) {
  return useFormMutation({
    mutationFn: (values: SelectionFormValues) =>
      salesroomApi.upsertSelection(tenantKey, boardId, toSelectionUpsertRequest(values)),
    invalidateKeys: [["admin", "salesroom-selections", tenantKey, boardId]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Selection saved`,
      message: t`Selection has been recorded.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not save selection.`,
    },
  });
}
