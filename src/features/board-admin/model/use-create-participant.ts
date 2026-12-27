import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { toParticipantCreateRequest } from "./types";
import type { ParticipantFormValues } from "./types";

export function useCreateParticipant(tenantKey: string, boardId: string, onSuccess: () => void) {
  return useFormMutation({
    mutationFn: (values: ParticipantFormValues) =>
      salesroomApi.createParticipant(tenantKey, boardId, toParticipantCreateRequest(values)),
    invalidateKeys: [["admin", "salesroom-participants", tenantKey, boardId]],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Participant added`,
      message: t`Participant has been added.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not add participant.`,
    },
  });
}
