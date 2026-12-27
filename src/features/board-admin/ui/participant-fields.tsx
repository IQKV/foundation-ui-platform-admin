import { Stack, TextInput, Switch } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { useLingui } from "@lingui/react/macro";
import { TestSelectors } from "@/shared/lib/test-selectors";
import type { ParticipantFormValues } from "../model";

interface ParticipantFieldsProps {
  form: UseFormReturnType<ParticipantFormValues>;
  disableEmail?: boolean;
}

export function ParticipantFields({ form, disableEmail }: ParticipantFieldsProps) {
  const { t } = useLingui();
  return (
    <Stack gap="md">
      <TextInput
        label={t`Name`}
        withAsterisk
        data-testid={TestSelectors.INPUT.SALESROOM_PARTICIPANT_NAME}
        {...form.getInputProps("name")}
      />
      <TextInput
        label={t`Email`}
        withAsterisk
        disabled={disableEmail}
        data-testid={TestSelectors.INPUT.SALESROOM_PARTICIPANT_EMAIL}
        {...form.getInputProps("email")}
      />
      <TextInput
        label={t`Role`}
        description={t`Optional label shown on the board (e.g. "Lead", "Guest").`}
        data-testid={TestSelectors.INPUT.SALESROOM_PARTICIPANT_ROLE}
        {...form.getInputProps("role")}
      />
      <Switch
        label={t`Email gate`}
        description={t`Require email verification before the participant can open the board.`}
        checked={form.values.emailGate}
        onChange={(e) => form.setFieldValue("emailGate", e.currentTarget.checked)}
      />
    </Stack>
  );
}
