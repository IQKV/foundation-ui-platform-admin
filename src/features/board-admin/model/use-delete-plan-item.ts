import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

export function useDeletePlanItem(tenantKey: string, boardId: string, onSuccess?: () => void) {
  return useFormMutation({
    mutationFn: (itemId: string) => salesroomApi.deletePlanItem(tenantKey, boardId, itemId),
    invalidateKeys: [["admin", "salesroom-plan", tenantKey, boardId]],
    onSuccess,
    successNotification: {
      title: t`Plan item deleted`,
      message: t`Plan item has been removed.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not delete plan item.`,
    },
  });
}
