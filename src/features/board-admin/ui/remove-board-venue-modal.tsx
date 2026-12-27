import { Modal, Stack, Text, Group, Button, Alert } from "@mantine/core";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { useRemoveBoardVenue } from "../model";

interface RemoveBoardVenueModalProps {
  tenantKey: string;
  boardId: string;
  boardVenue: { id: string; venueId: string | null; position: number } | null;
  opened: boolean;
  onClose: () => void;
}

export function RemoveBoardVenueModal({
  tenantKey,
  boardId,
  boardVenue,
  opened,
  onClose,
}: RemoveBoardVenueModalProps) {
  const mutation = useRemoveBoardVenue(tenantKey, boardId, onClose);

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
          <Trans>Remove Venue</Trans>
        </Text>
      }
      size="sm"
      centered
    >
      <Stack gap="md" data-testid={TestSelectors.MODAL.REMOVE_SALESROOM_BOARD_VENUE}>
        {mutation.isError && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
            title={<Trans>Remove failed</Trans>}
          >
            <Trans>Could not remove the venue. Please try again.</Trans>
          </Alert>
        )}
        <Text size="sm">
          <Trans>Remove this venue (position {boardVenue?.position ?? "?"}) from the board?</Trans>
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
            onClick={() => boardVenue && mutation.mutate(boardVenue.id)}
            data-testid={TestSelectors.BUTTON.SALESROOM_VENUE_REMOVE_CONFIRM}
          >
            <Trans>Remove</Trans>
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
