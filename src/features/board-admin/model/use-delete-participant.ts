import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";

export function useDeleteParticipant(tenantKey: string, boardId: string, onSuccess?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (participantId: string) =>
      salesroomApi.deleteParticipant(tenantKey, boardId, participantId),
    onSuccess: () => {
      notifications.show({
        title: "Participant removed",
        message: "Participant has been removed.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({
        queryKey: ["admin", "salesroom-participants", tenantKey, boardId],
      });
      onSuccess?.();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not remove participant.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
