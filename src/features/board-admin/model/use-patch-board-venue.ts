import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import type { BoardVenuePatchRequest } from "@/shared/api";

export function usePatchBoardVenue(
  tenantKey: string,
  boardId: string,
  boardVenueId: string,
  onSuccess: () => void,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BoardVenuePatchRequest) =>
      salesroomApi.patchBoardVenue(tenantKey, boardId, boardVenueId, data),
    onSuccess: () => {
      notifications.show({
        title: "Venue updated",
        message: "Board venue has been updated.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-venues", tenantKey, boardId] });
      onSuccess();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not update board venue.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
