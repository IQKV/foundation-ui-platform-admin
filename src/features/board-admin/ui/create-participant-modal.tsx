import { Modal, Stack, Group, Button, Text, Alert } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { buildParticipantSchema, emptyParticipantFormValues, useCreateParticipant } from "../model";
import type { ParticipantFormValues } from "../model";
import { ParticipantFields } from "./participant-fields";

interface CreateParticipantModalProps {
  tenantKey: string;
  boardId: string;
  opened: boolean;
  onClose: () => void;
}

export function CreateParticipantModal({
  tenantKey,
  boardId,
  opened,
  onClose,
}: CreateParticipantModalProps) {
  const form = useForm<ParticipantFormValues>({
    initialValues: emptyParticipantFormValues(),
    validate: (values) => validateWithZod(buildParticipantSchema(), values),
  });

  const mutation = useCreateParticipant(tenantKey, boardId, handleClose);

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
          <Trans>Add Participant</Trans>
        </Text>
      }
      size="md"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.CREATE_SALESROOM_PARTICIPANT}>
        <Stack gap="md">
          {mutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              title={<Trans>Failed to add participant</Trans>}
            >
              <Trans>Please check the form and try again.</Trans>
            </Alert>
          )}
          <ParticipantFields form={form} />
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
              data-testid={TestSelectors.BUTTON.SALESROOM_PARTICIPANT_CREATE_SUBMIT}
            >
              <Trans>Add participant</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
