import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toParticipantCreateRequest } from "./types";
import type { ParticipantFormValues } from "./types";

export function useCreateParticipant(tenantKey: string, boardId: string, onSuccess: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: ParticipantFormValues) =>
      salesroomApi.createParticipant(tenantKey, boardId, toParticipantCreateRequest(values)),
    onSuccess: () => {
      notifications.show({
        title: "Participant added",
        message: "Participant has been added.",
        color: "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      void qc.invalidateQueries({
        queryKey: ["admin", "salesroom-participants", tenantKey, boardId],
      });
      onSuccess();
    },
    onError: () => {
      notifications.show({
        title: "Failed",
        message: "Could not add participant.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
