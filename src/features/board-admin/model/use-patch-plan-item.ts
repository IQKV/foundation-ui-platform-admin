import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toPlanItemPatchRequest } from "./types";
import type { PlanItemFormValues } from "./types";

export function usePatchPlanItem(
  tenantKey: string,
  boardId: string,
  itemId: string,
  onSuccess: () => void,
) {
  return useFormMutation({
    mutationFn: (values: PlanItemFormValues) =>
      salesroomApi.patchPlanItem(tenantKey, boardId, itemId, toPlanItemPatchRequest(values)),
    invalidateKeys: [["admin", "salesroom-plan", tenantKey, boardId]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Plan item updated`,
      message: t`Changes have been saved.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not update plan item.`,
    },
  });
}
