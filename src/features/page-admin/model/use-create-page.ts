import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { cmsApi } from "@/shared/api";
import type { PageFormValues } from "./types";

interface UseCreatePageOptions {
  tenantKey: string;
  onSuccess: () => void;
}

export function useCreatePage({ tenantKey, onSuccess }: UseCreatePageOptions) {
  return useFormMutation({
    mutationFn: (values: PageFormValues) =>
      cmsApi.createPage(tenantKey, {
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
    invalidateKeys: [["admin", "cms-pages", tenantKey]],
    onSuccess,
    successNotification: {
      title: "Page created",
      message: "The CMS page has been created successfully.",
    },
    errorNotification: {
      title: "Creation failed",
      message: "Could not create the page. Please try again.",
    },
  });
}
