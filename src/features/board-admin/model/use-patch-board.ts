import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toBoardPatchRequest } from "./types";
import type { BoardFormValues } from "./types";

export function usePatchBoard(tenantKey: string, boardId: string, onSuccess?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: BoardFormValues) =>
      salesroomApi.patchBoard(tenantKey, boardId, toBoardPatchRequest(values)),
    onSuccess: () => {
      notifications.show({
        title: "Board saved",
        message: "Changes have been saved.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-boards", tenantKey] });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-board", tenantKey, boardId] });
      onSuccess?.();
    },
    onError: () => {
      notifications.show({
        title: "Save failed",
        message: "Could not save the board.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
