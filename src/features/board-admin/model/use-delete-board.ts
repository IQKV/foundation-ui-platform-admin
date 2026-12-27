import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";

export function useDeleteBoard(tenantKey: string, onSuccess?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (boardId: string) => salesroomApi.deleteBoard(tenantKey, boardId),
    onSuccess: () => {
      notifications.show({
        title: "Board deleted",
        message: "The board has been deleted.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-boards", tenantKey] });
      onSuccess?.();
    },
    onError: () => {
      notifications.show({
        title: "Delete failed",
        message: "Could not delete the board.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
