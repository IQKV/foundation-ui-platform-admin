import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";

interface UseRevokeInvitationOptions {
  invitationId: string;
  email: string;
  onSuccess: () => void;
}

export function useRevokeInvitation({
  invitationId,
  email,
  onSuccess,
}: UseRevokeInvitationOptions) {
  return useFormMutation({
    mutationFn: () => iamApi.revokeInvitation(invitationId),
    invalidateKeys: [["admin", "invitations"]],
    onSuccess,
    successNotification: {
      title: "Invitation revoked",
      message: `Invitation for ${email} has been revoked.`,
    },
    errorNotification: {
      title: "Revoke failed",
      message: "Could not revoke the invitation. Please try again.",
    },
  });
}
