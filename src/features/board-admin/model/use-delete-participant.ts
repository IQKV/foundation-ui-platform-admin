import { t } from "@lingui/core/macro";
import { salesroomApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";

export function useDeleteParticipant(tenantKey: string, boardId: string, onSuccess?: () => void) {
  return useFormMutation({
    mutationFn: (participantId: string) =>
      salesroomApi.deleteParticipant(tenantKey, boardId, participantId),
    invalidateKeys: [["admin", "salesroom-participants", tenantKey, boardId]],
    onSuccess,
    successNotification: {
      title: t`Participant removed`,
      message: t`Participant has been removed.`,
    },
    errorNotification: {
      title: t`Failed`,
      message: t`Could not remove participant.`,
    },
  });
}
