import { Modal, Stack, Group, Button, Text, Alert } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { buildPlanItemSchema, emptyPlanItemFormValues, useCreatePlanItem } from "../model";
import type { PlanItemFormValues } from "../model";
import { PlanItemFields } from "./plan-item-fields";

interface CreatePlanItemModalProps {
  tenantKey: string;
  boardId: string;
  opened: boolean;
  onClose: () => void;
}

export function CreatePlanItemModal({
  tenantKey,
  boardId,
  opened,
  onClose,
}: CreatePlanItemModalProps) {
  const form = useForm<PlanItemFormValues>({
    initialValues: emptyPlanItemFormValues(),
    validate: (values) => validateWithZod(buildPlanItemSchema(), values),
  });

  const mutation = useCreatePlanItem(tenantKey, boardId, handleClose);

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
          <Trans>Add Plan Item</Trans>
        </Text>
      }
      size="md"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.CREATE_SALESROOM_PLAN_ITEM}>
        <Stack gap="md">
          {mutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              title={<Trans>Failed to add plan item</Trans>}
            >
              <Trans>Please check the form and try again.</Trans>
            </Alert>
          )}
          <PlanItemFields form={form} />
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
              data-testid={TestSelectors.BUTTON.SALESROOM_PLAN_ITEM_CREATE_SUBMIT}
            >
              <Trans>Add item</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
