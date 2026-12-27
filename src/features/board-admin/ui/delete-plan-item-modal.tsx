import { Modal, Stack, Text, Group, Button, Alert } from "@mantine/core";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { useDeletePlanItem } from "../model";

interface DeletePlanItemModalProps {
  tenantKey: string;
  boardId: string;
  item: { id: string; title: string } | null;
  opened: boolean;
  onClose: () => void;
}

export function DeletePlanItemModal({
  tenantKey,
  boardId,
  item,
  opened,
  onClose,
}: DeletePlanItemModalProps) {
  const mutation = useDeletePlanItem(tenantKey, boardId, onClose);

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
          <Trans>Delete Plan Item</Trans>
        </Text>
      }
      size="sm"
      centered
    >
      <Stack gap="md" data-testid={TestSelectors.MODAL.DELETE_SALESROOM_PLAN_ITEM}>
        {mutation.isError && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
            title={<Trans>Delete failed</Trans>}
          >
            <Trans>Could not delete the plan item. Please try again.</Trans>
          </Alert>
        )}
        <Text size="sm">
          <Trans>
            Delete plan item <strong>{item?.title ?? ""}</strong>?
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
            onClick={() => item && mutation.mutate(item.id)}
            data-testid={TestSelectors.BUTTON.SALESROOM_PLAN_ITEM_DELETE_CONFIRM}
          >
            <Trans>Delete</Trans>
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
