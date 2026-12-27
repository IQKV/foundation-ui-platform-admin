import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { iamApi } from "@/shared/api";

interface UseDeleteAnnouncementOptions {
  onSuccess: () => void;
}

export function useDeleteAnnouncement({ onSuccess }: UseDeleteAnnouncementOptions) {
  return useFormMutation({
    mutationFn: (id: string) => iamApi.deleteAnnouncement(id),
    invalidateKeys: [["admin", "announcements"]],
    onSuccess,
    successNotification: {
      title: "Announcement deleted",
      message: "The announcement has been deleted.",
    },
    errorNotification: {
      title: "Delete failed",
      message: "Could not delete the announcement. Please try again.",
    },
  });
}
