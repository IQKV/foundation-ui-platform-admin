/** Platform-admin view of a tenant venue (`VenueResponse`). */
export interface TenantVenue {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  locationLat: number | null;
  locationLng: number | null;
  metadata: string | null;
  confidence: number | null;
  source: string;
  masterVenueId: string | null;
  createdAt: string;
  updatedAt: string;
  /** Present on semantic-search results only. */
  similarity?: number;
}

/**
 * Narrower list projection (`VenueSummaryView`) — no address, source, confidence or photo.
 * A semantic-search result adds `primaryPhotoUrl` and `similarity`.
 */
export interface TenantVenueSummary {
  id: string;
  name: string;
  city: string | null;
  locationLat: number | null;
  locationLng: number | null;
  masterVenueId: string | null;
  createdAt: string;
  updatedAt: string;
  primaryPhotoUrl?: string | null;
  similarity?: number;
}

/** Admin projection of a venue asset (`VenueAssetResponse`) — carries `s3Key`, no download URL. */
export interface TenantVenueAsset {
  id: string;
  venueId: string;
  assetType: string;
  photoCategory: string | null;
  displayOrder: number | null;
  label: string | null;
  fileName: string | null;
  contentType: string | null;
  sizeBytes: number | null;
  s3Key: string | null;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Public photo projection (`VenueAssetPublicResponse`) returned by the venue photos endpoint —
 * carries a presigned `sourceUrl` instead of the storage key.
 */
export interface TenantVenuePhoto {
  id: string;
  venueId: string;
  assetType: string;
  photoCategory: string | null;
  displayOrder: number | null;
  label: string | null;
  fileName: string | null;
  contentType: string | null;
  sizeBytes: number | null;
  sourceUrl: string | null;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Admin projection of a venue text-content row (`VenueTextContentResponse`) — a source text
 * chunk, optionally linked to the asset it was extracted from.
 */
export interface VenueTextContent {
  id: string;
  venueId: string | null;
  sourceAssetId: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * One entry of a metadata field's append-only change history (`VenueMetadataChangeResponse`).
 * `oldValue`/`newValue` are the field's raw JSON values as strings — `null` on a first set
 * or a cleared field.
 */
export interface VenueMetadataChangeRecord {
  id: string;
  venueId: string;
  fieldGroup: string | null;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  changeSource: string;
  createdBy: string | null;
  createdAt: string;
}
