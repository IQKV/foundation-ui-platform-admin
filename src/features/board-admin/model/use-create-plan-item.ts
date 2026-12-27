import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toPlanItemCreateRequest } from "./types";
import type { PlanItemFormValues } from "./types";

export function useCreatePlanItem(tenantKey: string, boardId: string, onSuccess: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: PlanItemFormValues) =>
      salesroomApi.createPlanItem(tenantKey, boardId, toPlanItemCreateRequest(values)),
    onSuccess: () => {
      notifications.show({
        title: "Plan item created",
        message: "Plan item has been added.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-plan", tenantKey, boardId] });
      onSuccess();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not create plan item.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
