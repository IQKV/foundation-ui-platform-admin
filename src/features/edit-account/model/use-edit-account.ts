import { t } from "@lingui/core/macro";
import { adminAccountApi } from "@/shared/api";
import { dynamicActivateLocale } from "@/shared/locales";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import type { EditAccountFormValues } from "./types";

interface UseEditAccountOptions {
  onSuccess: () => void;
}

/**
 * Encapsulates the PATCH /v1/iam/auth/admin/me mutation.
 * Invalidates the ["admin", "account"] query on success so the profile page
 * re-fetches the updated data automatically.
 *
 * When the user changes their locale, the Lingui catalog is activated
 * immediately after the server confirms the update so the UI language
 * switches in the same interaction without a page reload.
 */
export function useEditAccount({ onSuccess }: UseEditAccountOptions) {
  return useFormMutation({
    mutationFn: (values: EditAccountFormValues) =>
      adminAccountApi.updateAccount({
        firstName: values.firstName,
        lastName: values.lastName,
        locale: values.locale ?? undefined,
      }),
    invalidateKeys: [["admin", "account"]],
    onSuccess: async (_data, variables) => {
      // Activate the new locale in Lingui if it changed
      if (variables.locale) {
        await dynamicActivateLocale(variables.locale);
        document.cookie = `locale=${variables.locale};path=/;max-age=31536000;SameSite=Lax`;
      }
      onSuccess();
    },
    successNotification: {
      title: t`Profile updated`,
      message: t`Your account details have been saved.`,
    },
    errorNotification: {
      title: t`Update failed`,
      message: t`Could not update your profile. Please try again.`,
    },
  });
}
