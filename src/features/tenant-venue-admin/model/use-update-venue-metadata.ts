import { t } from "@lingui/core/macro";
import { tenantVenueApi } from "@/shared/api";
import { useFormMutation } from "@/shared/lib/use-form-mutation";
import { setFieldValue } from "./metadata-utils";
import type { MetadataDocument } from "./metadata-utils";
import type { MetadataFieldDefinition } from "./metadata-spec";

export interface VenueMetadataChange {
  field: MetadataFieldDefinition;
  value: unknown;
}

export interface SaveVenueMetadataPayload {
  base: MetadataDocument;
  changes: VenueMetadataChange[];
}

interface UseUpdateVenueMetadataOptions {
  tenantKey: string;
  venueId: string;
  sectionLabel: string;
  onSuccess: () => void;
}

/**
 * Saves a single metadata section by merging its changed fields into the
 * current document and PATCHing the full metadata string.
 *
 * shortcut: last write wins — concurrent section edits from two operators can
 * clobber each other. Acceptable for a single-editor admin console.
 */
export function useUpdateVenueMetadata({
  tenantKey,
  venueId,
  sectionLabel,
  onSuccess,
}: UseUpdateVenueMetadataOptions) {
  return useFormMutation({
    mutationFn: ({ base, changes }: SaveVenueMetadataPayload) => {
      const next = changes.reduce(
        (acc, change) => setFieldValue(acc, change.field, change.value),
        base,
      );
      return tenantVenueApi.patchTenantVenue(tenantKey, venueId, {
        metadata: JSON.stringify(next),
      });
    },
    invalidateKeys: [
      ["admin", "tenant-venues", tenantKey],
      ["admin", "tenant-venues", tenantKey, "venue", venueId],
    ],
    onSuccess: () => onSuccess(),
    successNotification: {
      title: t`Metadata updated`,
      message: t`${sectionLabel} saved.`,
    },
    errorNotification: {
      title: t`Update failed`,
      message: t`Could not save the metadata. Please try again.`,
    },
  });
}
