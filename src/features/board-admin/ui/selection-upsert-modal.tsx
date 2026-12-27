import { Modal, Stack, Group, Button, Text, Alert, Select } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { useLingui } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import type { BoardVenue, Participant } from "@/entities";
import { buildSelectionSchema, emptySelectionFormValues, useUpsertSelection } from "../model";
import type { SelectionFormValues } from "../model";

interface SelectionUpsertModalProps {
  tenantKey: string;
  boardId: string;
  boardVenues: BoardVenue[];
  participants: Participant[];
  opened: boolean;
  onClose: () => void;
}

export function SelectionUpsertModal({
  tenantKey,
  boardId,
  boardVenues,
  participants,
  opened,
  onClose,
}: SelectionUpsertModalProps) {
  const { t } = useLingui();
  const stateOptions = [
    { value: "FAVOURITE", label: t`Favourite` },
    { value: "MAYBE", label: t`Maybe` },
    { value: "REJECTED", label: t`Rejected` },
    { value: "CHOSEN", label: t`Chosen` },
  ];

  const form = useForm<SelectionFormValues>({
    initialValues: emptySelectionFormValues(),
    validate: (values) => validateWithZod(buildSelectionSchema(), values),
  });

  const mutation = useUpsertSelection(tenantKey, boardId, handleClose);

  const handleSubmit = form.onSubmit((values) => mutation.mutate(values));

  function handleClose() {
    form.reset();
    mutation.reset();
    onClose();
  }

  const venueOptions = boardVenues.map((bv) => ({
    value: bv.id,
    label: bv.venueId
      ? `Venue ${bv.venueId.slice(0, 8)}… (pos ${bv.position})`
      : `Board venue pos ${bv.position}`,
  }));

  const participantOptions = participants.map((p) => ({
    value: p.id,
    label: `${p.name} <${p.email}>`,
  }));

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Text fw={600} size="md">
          <Trans>Record Selection</Trans>
        </Text>
      }
      size="md"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.UPSERT_SALESROOM_SELECTION}>
        <Stack gap="md">
          {mutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              title={<Trans>Failed to save selection</Trans>}
            >
              <Trans>Please check the form and try again.</Trans>
            </Alert>
          )}
          <Select
            label={t`Participant`}
            withAsterisk
            searchable
            data={participantOptions}
            {...form.getInputProps("participantId")}
          />
          <Select
            label={t`Board venue`}
            withAsterisk
            searchable
            data={venueOptions}
            {...form.getInputProps("boardVenueId")}
          />
          <Select
            label={t`State`}
            withAsterisk
            data={stateOptions}
            {...form.getInputProps("state")}
          />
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
              data-testid={TestSelectors.BUTTON.SALESROOM_SELECTION_UPSERT_SUBMIT}
            >
              <Trans>Save selection</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
