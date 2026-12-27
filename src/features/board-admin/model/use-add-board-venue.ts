import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toBoardVenueAddRequest } from "./types";
import type { BoardVenueFormValues } from "./types";

export function useAddBoardVenue(tenantKey: string, boardId: string, onSuccess: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: BoardVenueFormValues) =>
      salesroomApi.addBoardVenue(tenantKey, boardId, toBoardVenueAddRequest(values)),
    onSuccess: () => {
      notifications.show({
        title: "Venue added",
        message: "Venue has been added to the board.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({ queryKey: ["admin", "salesroom-venues", tenantKey, boardId] });
      onSuccess();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not add venue to board.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
