import { useEffect } from "react";
import {
  Modal,
  Stack,
  TextInput,
  Select,
  Group,
  Button,
  Text,
  Divider,
  Code,
  SimpleGrid,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { Trans, useLingui } from "@lingui/react/macro";
import type { Tenant } from "@/entities";
import { useEditTenant, getStatusOptions, buildEditTenantSchema } from "../model";
import type { EditTenantFormValues } from "../model";
import { validateWithZod } from "@/shared/lib/zod-form-validation";
import classes from "./edit-tenant-modal.module.css";

interface EditTenantModalProps {
  tenant: Tenant | null;
  opened: boolean;
  onClose: () => void;
}

export function EditTenantModal({ tenant, opened, onClose }: EditTenantModalProps) {
  const { t } = useLingui();

  const form = useForm<EditTenantFormValues>({
    initialValues: {
      name: "",
      status: "ACTIVE",
      displayName: "",
      streetAddress: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      businessRegistrationNumber: "",
      website: "",
      email: "",
      timezone: "",
      currency: "",
    },
    validate: (values) => validateWithZod(buildEditTenantSchema(), values),
  });

  useEffect(() => {
    if (tenant) {
      form.setValues({
        name: tenant.name,
        status: tenant.status,
        displayName: tenant.displayName ?? "",
        streetAddress: tenant.streetAddress ?? "",
        city: tenant.city ?? "",
        state: tenant.state ?? "",
        zipCode: tenant.zipCode ?? "",
        country: tenant.country ?? "",
        businessRegistrationNumber: tenant.businessRegistrationNumber ?? "",
        website: tenant.website ?? "",
        email: tenant.email ?? "",
        timezone: tenant.timezone ?? "",
        currency: tenant.currency ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant]);

  const mutation = useEditTenant({
    tenantKey: tenant?.tenantKey ?? "",
    displayName: form.values.displayName || form.values.name,
    onSuccess: handleClose,
  });

  const handleSubmit = form.onSubmit((values) => {
    mutation.mutate(values);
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
            <Trans>Edit Organization</Trans>
          </Text>
          {tenant && (
            <Text size="xs" c="dimmed">
              <Trans>Key:</Trans> <Code>{tenant.tenantKey}</Code>
            </Text>
          )}
        </Stack>
      }
      size="lg"
      centered
    >
      <form onSubmit={handleSubmit} data-testid="modal--edit-tenant">
        <Stack gap="md">
          <TextInput
            label={t`Organization name`}
            placeholder={t`Organization name`}
            data-testid="input--organization-name"
            {...form.getInputProps("name")}
          />

          <TextInput
            label={t`Tenant key`}
            value={tenant?.tenantKey ?? ""}
            readOnly
            classNames={{ input: `${classes.readOnlyInput} ${classes.mono}` }}
            rightSection={
              <Text size="xs" c="dimmed" pr={4}>
                <Trans>read-only</Trans>
              </Text>
            }
            rightSectionWidth={72}
          />

          <Select
            label={t`Status`}
            data={getStatusOptions()}
            data-testid="input--status"
            {...form.getInputProps("status")}
          />

          <Divider label={<Trans>Company profile</Trans>} labelPosition="left" />

          <TextInput
            label={t`Display name`}
            placeholder={t`Display name`}
            data-testid="input--display-name"
            {...form.getInputProps("displayName")}
          />

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label={t`Street address`}
              data-testid="input--street-address"
              {...form.getInputProps("streetAddress")}
            />
            <TextInput
              label={t`City`}
              data-testid="input--city"
              {...form.getInputProps("city")}
            />
            <TextInput
              label={t`State / Province`}
              data-testid="input--state"
              {...form.getInputProps("state")}
            />
            <TextInput
              label={t`Zip / Postal code`}
              data-testid="input--zip-code"
              {...form.getInputProps("zipCode")}
            />
            <TextInput
              label={t`Country`}
              data-testid="input--country"
              {...form.getInputProps("country")}
            />
            <TextInput
              label={t`Business registration number`}
              data-testid="input--business-registration-number"
              {...form.getInputProps("businessRegistrationNumber")}
            />
            <TextInput
              label={t`Website`}
              data-testid="input--website"
              {...form.getInputProps("website")}
            />
            <TextInput
              label={t`Email`}
              data-testid="input--email"
              {...form.getInputProps("email")}
            />
            <TextInput
              label={t`Timezone`}
              placeholder={t`e.g. America/New_York`}
              data-testid="input--timezone"
              {...form.getInputProps("timezone")}
            />
            <TextInput
              label={t`Currency`}
              placeholder={t`e.g. USD`}
              data-testid="input--currency"
              {...form.getInputProps("currency")}
            />
          </SimpleGrid>

          <Divider />

          <Group justify="flex-end" gap="sm">
            <Button
              variant="subtle"
              color="gray"
              onClick={handleClose}
              disabled={mutation.isPending}
              data-testid="button--cancel"
            >
              <Trans>Cancel</Trans>
            </Button>
            <Button type="submit" loading={mutation.isPending} data-testid="button--save-changes">
              <Trans>Save changes</Trans>
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
