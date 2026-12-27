import { Stack, TextInput, Select, Switch, NumberInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { useLingui } from "@lingui/react/macro";
import { TestSelectors } from "@/shared/lib/test-selectors";
import type { PlanItemFormValues } from "../model";

interface PlanItemFieldsProps {
  form: UseFormReturnType<PlanItemFormValues>;
  showDone?: boolean;
}

export function PlanItemFields({ form, showDone }: PlanItemFieldsProps) {
  const { t } = useLingui();
  const ownerSideOptions = [
    { value: "VENDOR", label: t`Vendor` },
    { value: "CLIENT", label: t`Client` },
    { value: "SHARED", label: t`Shared` },
  ];
  return (
    <Stack gap="md">
      <TextInput
        label={t`Title`}
        withAsterisk
        data-testid={TestSelectors.INPUT.SALESROOM_PLAN_ITEM_TITLE}
        {...form.getInputProps("title")}
      />
      <Select
        label={t`Owner side`}
        withAsterisk
        data={ownerSideOptions}
        data-testid={TestSelectors.INPUT.SALESROOM_PLAN_ITEM_OWNER_SIDE}
        {...form.getInputProps("ownerSide")}
      />
      <TextInput
        label={t`Due date`}
        description={t`ISO date, e.g. 2026-03-15`}
        placeholder="YYYY-MM-DD"
        data-testid={TestSelectors.INPUT.SALESROOM_PLAN_ITEM_DUE_DATE}
        {...form.getInputProps("dueDate")}
      />
      <NumberInput
        label={t`Position`}
        description={t`Sort order within the plan (0-based).`}
        min={0}
        value={form.values.position ?? ""}
        error={form.errors.position}
        onChange={(value) => form.setFieldValue("position", value === "" ? null : Number(value))}
      />
      {showDone && (
        <Switch
          label={t`Done`}
          checked={form.values.done}
          onChange={(e) => form.setFieldValue("done", e.currentTarget.checked)}
        />
      )}
    </Stack>
  );
}
