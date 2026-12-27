import { useEffect } from "react";
import { Modal, Stack, Group, Button, Text, Alert } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import type { PlanItem } from "@/entities";
import {
  buildPlanItemSchema,
  emptyPlanItemFormValues,
  toPlanItemFormValues,
  usePatchPlanItem,
} from "../model";
import type { PlanItemFormValues } from "../model";
import { PlanItemFields } from "./plan-item-fields";

interface EditPlanItemModalProps {
  tenantKey: string;
  boardId: string;
  item: PlanItem | null;
  opened: boolean;
  onClose: () => void;
}

export function EditPlanItemModal({
  tenantKey,
  boardId,
  item,
  opened,
  onClose,
}: EditPlanItemModalProps) {
  const form = useForm<PlanItemFormValues>({
    initialValues: emptyPlanItemFormValues(),
    validate: (values) => validateWithZod(buildPlanItemSchema(), values),
  });

  useEffect(() => {
    if (item) form.setValues(toPlanItemFormValues(item));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item]);

  const mutation = usePatchPlanItem(tenantKey, boardId, item?.id ?? "", handleClose);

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
          <Trans>Edit Plan Item</Trans>
        </Text>
      }
      size="md"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.EDIT_SALESROOM_PLAN_ITEM}>
        <Stack gap="md">
          {mutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              title={<Trans>Update failed</Trans>}
            >
              <Trans>Please check the form and try again.</Trans>
            </Alert>
          )}
          <PlanItemFields form={form} showDone />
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
              data-testid={TestSelectors.BUTTON.SALESROOM_PLAN_ITEM_EDIT_SAVE}
            >
              <Trans>Save changes</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
