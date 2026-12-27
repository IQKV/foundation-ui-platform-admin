import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { cmsApi } from "@/shared/api";

interface UseDeletePageOptions {
  tenantKey: string;
  onSuccess: () => void;
}

export function useDeletePage({ tenantKey, onSuccess }: UseDeletePageOptions) {
  return useFormMutation({
    mutationFn: (pageId: string) => cmsApi.deletePage(tenantKey, pageId),
    invalidateKeys: [["admin", "cms-pages", tenantKey]],
    onSuccess,
    successNotification: {
      title: "Page deleted",
      message: "The CMS page has been deleted.",
    },
    errorNotification: {
      title: "Delete failed",
      message: "Could not delete the page. Please try again.",
    },
  });
}
