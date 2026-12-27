import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { cmsApi } from "@/shared/api";
import type { PageFormValues } from "./types";

interface UseUpdatePageOptions {
  tenantKey: string;
  pageId: string;
  onSuccess: () => void;
}

export function useUpdatePage({ tenantKey, pageId, onSuccess }: UseUpdatePageOptions) {
  return useFormMutation({
    mutationFn: (values: PageFormValues) =>
      cmsApi.updatePage(tenantKey, pageId, {
        slug: values.slug.trim(),
        parentId: values.parentId ?? null,
        template: values.template ?? null,
        status: values.status,
        translations: values.translations.map((tr) => ({
          locale: tr.locale,
          title: (tr.title ?? "").trim(),
          content: (tr.content ?? "").trim(),
          seoTitle: tr.seoTitle?.trim() || null,
          seoDescription: tr.seoDescription?.trim() || null,
          seoOpenGraphTitle: tr.seoOpenGraphTitle?.trim() || null,
          seoOpenGraphDescription: tr.seoOpenGraphDescription?.trim() || null,
          seoCanonicalUrl: tr.seoCanonicalUrl?.trim() || null,
        })),
      }),
    invalidateKeys: [
      ["admin", "cms-pages", tenantKey],
      ["admin", "cms-page", tenantKey, pageId],
    ],
    onSuccess,
    successNotification: {
      title: "Page saved",
      message: "The CMS page has been updated successfully.",
    },
    errorNotification: {
      title: "Save failed",
      message: "Could not save the page. Please try again.",
    },
  });
}
