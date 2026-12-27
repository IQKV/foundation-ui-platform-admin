import { createElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconX } from "@tabler/icons-react";
import { salesroomApi } from "@/shared/api";
import { toParticipantPatchRequest } from "./types";
import type { ParticipantFormValues } from "./types";

export function usePatchParticipant(
  tenantKey: string,
  boardId: string,
  participantId: string,
  onSuccess: () => void,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (values: ParticipantFormValues) =>
      salesroomApi.patchParticipant(
        tenantKey,
        boardId,
        participantId,
        toParticipantPatchRequest(values),
      ),
    onSuccess: () => {
      notifications.show({
        title: "Participant updated",
        message: "Changes have been saved.",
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
        message: "Could not update participant.",
        color: "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
