import { useEffect } from "react";
import { Modal, Stack, Group, Button, Text, Alert, Textarea, NumberInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { useLingui } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import type { BoardVenue } from "@/entities";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { usePatchBoardVenue } from "../model";
import type { BoardVenuePatchRequest } from "@/shared/api";

interface EditBoardVenueModalProps {
  tenantKey: string;
  boardId: string;
  boardVenue: BoardVenue | null;
  opened: boolean;
  onClose: () => void;
}

interface PatchFormValues {
  annotation: string;
  position: number | "";
}

export function EditBoardVenueModal({
  tenantKey,
  boardId,
  boardVenue,
  opened,
  onClose,
}: EditBoardVenueModalProps) {
  const { t } = useLingui();
  const form = useForm<PatchFormValues>({ initialValues: { annotation: "", position: "" } });

  useEffect(() => {
    if (boardVenue) {
      form.setValues({ annotation: boardVenue.annotation ?? "", position: boardVenue.position });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardVenue]);

  const mutation = usePatchBoardVenue(tenantKey, boardId, boardVenue?.id ?? "", handleClose);

  const handleSubmit = form.onSubmit((values) => {
    const data: BoardVenuePatchRequest = {
      annotation: values.annotation.trim() === "" ? null : values.annotation.trim(),
      position: values.position === "" ? null : Number(values.position),
    };
    mutation.mutate(data);
  });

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
            <Trans>Edit Board Venue</Trans>
          </Text>
          {boardVenue && (
            <Text size="xs" c="dimmed">
              <Trans>Position {boardVenue.position}</Trans>
            </Text>
          )}
        </Stack>
      }
      size="md"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.EDIT_SALESROOM_BOARD_VENUE}>
        <Stack gap="md">
          {mutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              title={<Trans>Update failed</Trans>}
            >
              <Trans>Could not update the board venue. Please try again.</Trans>
            </Alert>
          )}
          <Textarea
            label={t`Annotation`}
            autosize
            minRows={2}
            {...form.getInputProps("annotation")}
          />
          <NumberInput
            label={t`Position`}
            min={0}
            value={form.values.position}
            error={form.errors.position}
            onChange={(value) => form.setFieldValue("position", value === "" ? "" : Number(value))}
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
              data-testid={TestSelectors.BUTTON.SALESROOM_VENUE_EDIT_SAVE}
            >
              <Trans>Save changes</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
