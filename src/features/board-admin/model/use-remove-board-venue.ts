import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";

export function useRemoveBoardVenue(tenantKey: string, boardId: string, onSuccess?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (boardVenueId: string) =>
      salesroomApi.removeBoardVenue(tenantKey, boardId, boardVenueId),
    onSuccess: () => {
      notifications.show({
        title: "Venue removed",
        message: "Venue has been removed from the board.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-venues", tenantKey, boardId] });
      onSuccess?.();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not remove venue from board.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
