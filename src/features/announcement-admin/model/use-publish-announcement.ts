import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";

interface UsePublishAnnouncementOptions {
  onSuccess: () => void;
}

export function usePublishAnnouncement({ onSuccess }: UsePublishAnnouncementOptions) {
  return useFormMutation({
    mutationFn: (id: string) => iamApi.publishAnnouncement(id),
    invalidateKeys: [["admin", "announcements"]],
    onSuccess,
    successNotification: {
      title: "Announcement queued",
      message: "The announcement has been queued for publishing.",
      color: "blue",
    },
    errorNotification: {
      title: "Publish failed",
      message: "Could not publish the announcement. Please try again.",
    },
  });
}
