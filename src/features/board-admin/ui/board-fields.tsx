import { Stack, TextInput, Textarea } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { useLingui } from "@lingui/react/macro";
import { TestSelectors } from "@/shared/lib/test-selectors";
import type { BoardFormValues } from "../model";

interface BoardFieldsProps {
  form: UseFormReturnType<BoardFormValues>;
}

export function BoardFields({ form }: BoardFieldsProps) {
  const { t } = useLingui();
  return (
    <Stack gap="md">
      <TextInput
        label={t`Title`}
        withAsterisk
        data-testid={TestSelectors.INPUT.SALESROOM_BOARD_TITLE}
        {...form.getInputProps("title")}
      />
      <Textarea
        label={t`Event context`}
        description={t`JSON or free text describing the event (optional).`}
        autosize
        minRows={3}
        maxRows={8}
        data-testid={TestSelectors.INPUT.SALESROOM_BOARD_EVENT_CONTEXT}
        {...form.getInputProps("eventContext")}
      />
      <Textarea
        label={t`Branding`}
        description={t`JSON branding overrides shown in the shared board view.`}
        autosize
        minRows={3}
        maxRows={8}
        {...form.getInputProps("branding")}
      />
      <Textarea
        label={t`Form fields`}
        description={t`JSON schema for custom form fields on this board.`}
        autosize
        minRows={3}
        maxRows={8}
        {...form.getInputProps("formFields")}
      />
    </Stack>
  );
}
