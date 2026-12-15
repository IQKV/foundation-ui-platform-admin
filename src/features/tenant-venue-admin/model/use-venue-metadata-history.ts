import { useQueries } from "@tanstack/react-query";
import { tenantVenueApi } from "@/shared/api";
import type { VenueMetadataChangeRecord } from "@/entities";

/** Flatten per-field history lists into one newest-first feed. */
export function mergeChangeHistory(
  lists: VenueMetadataChangeRecord[][],
): VenueMetadataChangeRecord[] {
  return lists.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

interface UseVenueMetadataHistoryOptions {
  tenantKey: string;
  venueId: string;
  /** Metadata item field names to fetch history for (e.g. `max_total`). */
  fields: string[];
  /** Queries stay idle until true — set it when the panel is opened. */
  enabled: boolean;
}

/**
 * Append-only metadata field history of a venue on the platform-admin surface.
 *
 * shortcut: the API is per-field and has no venue-wide feed, so this fans out one query
 * per field. Fine for the handful of fields a document holds; revisit if that grows large.
 */
export function useVenueMetadataHistory({
  tenantKey,
  venueId,
  fields,
  enabled,
}: UseVenueMetadataHistoryOptions) {
  const results = useQueries({
    queries: fields.map((field) => ({
      queryKey: ["admin", "tenant-venues", tenantKey, "venue", venueId, "metadata-history", field],
      queryFn: () => tenantVenueApi.getMetadataFieldHistory(tenantKey, venueId, field),
      enabled,
      staleTime: 30_000,
    })),
  });

  return {
    items: mergeChangeHistory(results.map((result) => result.data?.items ?? [])),
    isLoading: results.some((result) => result.isLoading),
    isError: results.some((result) => result.isError),
  };
}
