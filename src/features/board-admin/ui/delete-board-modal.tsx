import { Modal, Stack, Text, Group, Button, Alert } from "@mantine/core";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { useDeleteBoard } from "../model";

interface DeleteBoardModalProps {
  tenantKey: string;
  board: { id: string; title: string } | null;
  opened: boolean;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteBoardModal({
  tenantKey,
  board,
  opened,
  onClose,
  onDeleted,
}: DeleteBoardModalProps) {
  const mutation = useDeleteBoard(tenantKey, () => {
    onDeleted?.();
    onClose();
  });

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
          <Trans>Delete Board</Trans>
        </Text>
      }
      size="sm"
      centered
    >
      <Stack gap="md" data-testid={TestSelectors.MODAL.DELETE_SALESROOM_BOARD}>
        {mutation.isError && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
            title={<Trans>Delete failed</Trans>}
          >
            <Trans>Could not delete the board. Please try again.</Trans>
          </Alert>
        )}
        <Text size="sm">
          <Trans>
            Are you sure you want to delete <strong>{board?.title ?? ""}</strong>? This permanently
            removes the board and all its venues. This action cannot be undone.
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
            onClick={() => board && mutation.mutate(board.id)}
            data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_DELETE_CONFIRM}
          >
            <Trans>Delete</Trans>
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
