import { t } from "@lingui/core/macro";
import { iamApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import type { ProposeInvitationFormValues } from "./types";

interface UseProposeInvitationOptions {
  onSuccess: () => void;
}

export function useProposeInvitation({ onSuccess }: UseProposeInvitationOptions) {
  return useFormMutation({
    mutationFn: (values: ProposeInvitationFormValues) =>
      iamApi.proposeInvitation({
        tenantKey: values.tenantKey.trim(),
        email: values.email.trim(),
        authority: values.authority,
      }),
    invalidateKeys: [["admin", "invitations"]],
    onSuccess,
    successNotification: {
      title: t`Invitation sent`,
      message: (invitation) => t`Invitation proposed for ${invitation.email}.`,
    },
    errorNotification: {
      title: t`Proposal failed`,
      message: t`Could not send the invitation. Please try again.`,
    },
  });
}
