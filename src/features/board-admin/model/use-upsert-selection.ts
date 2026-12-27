import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toSelectionUpsertRequest } from "./types";
import type { SelectionFormValues } from "./types";

export function useUpsertSelection(tenantKey: string, boardId: string, onSuccess: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: SelectionFormValues) =>
      salesroomApi.upsertSelection(tenantKey, boardId, toSelectionUpsertRequest(values)),
    onSuccess: () => {
      notifications.show({
        title: "Selection saved",
        message: "Selection has been recorded.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({
        queryKey: ["admin", "salesroom-selections", tenantKey, boardId],
      });
      onSuccess();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not save selection.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
