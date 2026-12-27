import { Modal, Stack, Group, Button, Text, Alert } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { buildBoardSchema, emptyBoardFormValues, useCreateBoard } from "../model";
import type { BoardFormValues } from "../model";
import { BoardFields } from "./board-fields";

interface CreateBoardModalProps {
  tenantKey: string;
  opened: boolean;
  onClose: () => void;
}

export function CreateBoardModal({ tenantKey, opened, onClose }: CreateBoardModalProps) {
  const form = useForm<BoardFormValues>({
    initialValues: emptyBoardFormValues(),
    validate: (values) => validateWithZod(buildBoardSchema(), values),
  });

  const mutation = useCreateBoard(tenantKey, handleClose);

  const handleSubmit = form.onSubmit((values) => mutation.mutate(values));

  function handleClose() {
    form.reset();
    mutation.reset();
    onClose();
  }

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Text fw={600} size="md">
          <Trans>Create Board</Trans>
        </Text>
      }
      size="lg"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.CREATE_SALESROOM_BOARD}>
        <Stack gap="md">
          {mutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              title={<Trans>Failed to create board</Trans>}
            >
              <Trans>Please check the form and try again.</Trans>
            </Alert>
          )}
          <BoardFields form={form} />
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
              type="submit"
              loading={mutation.isPending}
              data-testid={TestSelectors.BUTTON.SALESROOM_BOARD_CREATE_SUBMIT}
            >
              <Trans>Create board</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
