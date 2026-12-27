import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toPlanItemPatchRequest } from "./types";
import type { PlanItemFormValues } from "./types";

export function usePatchPlanItem(
  tenantKey: string,
  boardId: string,
  itemId: string,
  onSuccess: () => void,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: PlanItemFormValues) =>
      salesroomApi.patchPlanItem(tenantKey, boardId, itemId, toPlanItemPatchRequest(values)),
    onSuccess: () => {
      notifications.show({
        title: "Plan item updated",
        message: "Changes have been saved.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-plan", tenantKey, boardId] });
      onSuccess();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not update plan item.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
