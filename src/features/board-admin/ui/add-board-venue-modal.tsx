import {
  Modal,
  Stack,
  Group,
  Button,
  Text,
  Alert,
  TextInput,
  NumberInput,
  Textarea,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans } from "@lingui/react/macro";
import { useLingui } from "@lingui/react/macro";
import { IconAlertCircle } from "@tabler/icons-react";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import { TestSelectors } from "@/shared/lib/test-selectors";
import { buildBoardVenueSchema, emptyBoardVenueFormValues, useAddBoardVenue } from "../model";
import type { BoardVenueFormValues } from "../model";

interface AddBoardVenueModalProps {
  tenantKey: string;
  boardId: string;
  opened: boolean;
  onClose: () => void;
}

export function AddBoardVenueModal({
  tenantKey,
  boardId,
  opened,
  onClose,
}: AddBoardVenueModalProps) {
  const { t } = useLingui();
  const form = useForm<BoardVenueFormValues>({
    initialValues: emptyBoardVenueFormValues(),
    validate: (values) => validateWithZod(buildBoardVenueSchema(), values),
  });

  const mutation = useAddBoardVenue(tenantKey, boardId, handleClose);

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
          <Trans>Add Venue to Board</Trans>
        </Text>
      }
      size="md"
      centered
    >
      <form onSubmit={handleSubmit} data-testid={TestSelectors.MODAL.ADD_SALESROOM_BOARD_VENUE}>
        <Stack gap="md">
          {mutation.isError && (
            <Alert
              icon={<IconAlertCircle size={16} />}
              color="red"
              variant="light"
              title={<Trans>Failed to add venue</Trans>}
            >
              <Trans>Please check the form and try again.</Trans>
            </Alert>
          )}
          <TextInput
            label={t`Venue ID`}
            description={t`UUID of the catalog venue to link.`}
            {...form.getInputProps("venueId")}
          />
          <Textarea
            label={t`Annotation`}
            description={t`Admin note visible in the board.`}
            autosize
            minRows={2}
            {...form.getInputProps("annotation")}
          />
          <NumberInput
            label={t`Position`}
            description={t`Display order (0-based).`}
            min={0}
            value={form.values.position ?? ""}
            error={form.errors.position}
            onChange={(value) =>
              form.setFieldValue("position", value === "" ? null : Number(value))
            }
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
              data-testid={TestSelectors.BUTTON.SALESROOM_VENUE_ADD_SUBMIT}
            >
              <Trans>Add venue</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
