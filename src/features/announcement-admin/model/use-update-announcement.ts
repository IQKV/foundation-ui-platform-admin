import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";
import type { AnnouncementFormValues } from "./types";

interface UseUpdateAnnouncementOptions {
  announcementId: string;
  onSuccess: () => void;
}

export function useUpdateAnnouncement({ announcementId, onSuccess }: UseUpdateAnnouncementOptions) {
  return useFormMutation({
    mutationFn: (values: AnnouncementFormValues) =>
      iamApi.updateAnnouncement(announcementId, {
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
      title: "Announcement updated",
      message: "The announcement has been updated successfully.",
    },
    errorNotification: {
      title: "Update failed",
      message: "Could not update the announcement. Please try again.",
    },
  });
}
