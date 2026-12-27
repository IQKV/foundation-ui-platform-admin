import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toBoardCreateRequest } from "./types";
import type { BoardFormValues } from "./types";

export function useCreateBoard(tenantKey: string, onSuccess: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: BoardFormValues) =>
      salesroomApi.createBoard(tenantKey, toBoardCreateRequest(values)),
    onSuccess: () => {
      notifications.show({
        title: "Board created",
        message: "The board has been created.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-boards", tenantKey] });
      onSuccess();
    },
    onError: () => {
      notifications.show({
        title: "Creation failed",
        message: "Could not create the board.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
