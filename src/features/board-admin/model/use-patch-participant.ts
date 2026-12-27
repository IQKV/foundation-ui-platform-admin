import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toParticipantPatchRequest } from "./types";
import type { ParticipantFormValues } from "./types";

export function usePatchParticipant(
  tenantKey: string,
  boardId: string,
  participantId: string,
  onSuccess: () => void,
) {
  return useFormMutation({
    mutationFn: (values: ParticipantFormValues) =>
      salesroomApi.patchParticipant(
        tenantKey,
        boardId,
        participantId,
        toParticipantPatchRequest(values),
      ),
    invalidateKeys: [["admin", "salesroom-participants", tenantKey, boardId]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Participant updated`,
      message: t`Changes have been saved.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not update participant.`,
    },
  });
}
