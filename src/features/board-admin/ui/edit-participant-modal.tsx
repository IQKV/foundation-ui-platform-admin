import { useEffect } from "react";
import { Modal, Stack, Group, Button, Text, Alert } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import type { Participant } from "@/entities";
import {
  buildParticipantSchema,
  emptyParticipantFormValues,
  toParticipantFormValues,
  usePatchParticipant,
} from "../model";
import type { ParticipantFormValues } from "../model";
import { ParticipantFields } from "./participant-fields";

interface EditParticipantModalProps {
  tenantKey: string;
  boardId: string;
  participant: Participant | null;
  opened: boolean;
  onClose: () => void;
}

export function EditParticipantModal({
  tenantKey,
  boardId,
  participant,
  opened,
  onClose,
}: EditParticipantModalProps) {
  const form = useForm<ParticipantFormValues>({
    initialValues: emptyParticipantFormValues(),
    validate: (values) => validateWithZod(buildParticipantSchema(), values),
  });

  useEffect(() => {
    if (participant) form.setValues(toParticipantFormValues(participant));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [participant]);

  const mutation = usePatchParticipant(tenantKey, boardId, participant?.id ?? "", handleClose);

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
        <Stack gap={2}>
          <Text fw={600} size="md">
            <Trans>Edit Participant</Trans>
          </Text>
          {participant && (
            <Text size="xs" c="dimmed">
              {participant.email}
            </Text>
          )}
        </Stack>
      }
      size="md"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.EDIT_SALESROOM_PARTICIPANT}>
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
          {/* Email is the identity key — disable editing it after creation */}
          <ParticipantFields form={form} disableEmail />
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
              data-testid={TestSelectors.BUTTON.SALESROOM_PARTICIPANT_EDIT_SAVE}
            >
              <Trans>Save changes</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
