import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toPlanItemCreateRequest } from "./types";
import type { PlanItemFormValues } from "./types";

export function useCreatePlanItem(tenantKey: string, boardId: string, onSuccess: () => void) {
  return useFormMutation({
    mutationFn: (values: PlanItemFormValues) =>
      salesroomApi.createPlanItem(tenantKey, boardId, toPlanItemCreateRequest(values)),
    invalidateKeys: [["admin", "salesroom-plan", tenantKey, boardId]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Plan item created`,
      message: t`Plan item has been added.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not create plan item.`,
    },
  });
}
