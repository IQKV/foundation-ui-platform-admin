import { Modal, Stack, Text, Group, Button, Alert } from "@mantine/core";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { useDeleteParticipant } from "../model";

interface DeleteParticipantModalProps {
  tenantKey: string;
  boardId: string;
  participant: { id: string; name: string } | null;
  opened: boolean;
  onClose: () => void;
}

export function DeleteParticipantModal({
  tenantKey,
  boardId,
  participant,
  opened,
  onClose,
}: DeleteParticipantModalProps) {
  const mutation = useDeleteParticipant(tenantKey, boardId, onClose);

  function handleClose() {
    mutation.reset();
    onClose();
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Text fw={600} size="md">
          <Trans>Remove Participant</Trans>
        </Text>
      }
      size="sm"
      centered
    >
      <Stack gap="md" data-testid={TestSelectors.MODAL.DELETE_SALESROOM_PARTICIPANT}>
        {mutation.isError && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
            title={<Trans>Remove failed</Trans>}
          >
            <Trans>Could not remove the participant. Please try again.</Trans>
          </Alert>
        )}
        <Text size="sm">
          <Trans>
            Remove <strong>{participant?.name ?? ""}</strong> from this board?
          </Trans>
        </Text>
        <Group justify="flex-end" gap="sm">
          <Button
            variant="subtle"
            color="gray"
            onClick={handleClose}
            disabled={mutation.isPending}
            data-testid={TestSelectors.BUTTON.CANCEL}
          >
            <Trans>Cancel</Trans>
          </Button>
          <Button
            color="red"
            loading={mutation.isPending}
            onClick={() => participant && mutation.mutate(participant.id)}
            data-testid={TestSelectors.BUTTON.SALESROOM_PARTICIPANT_DELETE_CONFIRM}
          >
            <Trans>Remove</Trans>
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
