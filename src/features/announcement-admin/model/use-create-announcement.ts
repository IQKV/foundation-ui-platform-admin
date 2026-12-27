import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";
import type { AnnouncementFormValues } from "./types";

interface UseCreateAnnouncementOptions {
  onSuccess: () => void;
}

export function useCreateAnnouncement({ onSuccess }: UseCreateAnnouncementOptions) {
  return useFormMutation({
    mutationFn: (values: AnnouncementFormValues) =>
      iamApi.createAnnouncement({
        type: values.type.trim(),
        status: values.status,
        translations: values.translations.map((t) => ({
          locale: t.locale,
          title: t.title.trim(),
          message: t.message.trim(),
        })),
      }),
    invalidateKeys: [["admin", "announcements"]],
    onSuccess,
    successNotification: {
      title: "Announcement created",
      message: "The announcement has been created successfully.",
    },
    errorNotification: {
      title: "Creation failed",
      message: "Could not create the announcement. Please try again.",
    },
  });
}
