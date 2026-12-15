import { describe, it, expect } from "vitest";
import { mergeChangeHistory } from "./use-venue-metadata-history";
import type { VenueMetadataChangeRecord } from "@/entities";

function change(overrides: Partial<VenueMetadataChangeRecord>): VenueMetadataChangeRecord {
  return {
    id: "id",
    venueId: "venue",
    fieldGroup: "capacity",
    fieldName: "max_total",
    oldValue: null,
    newValue: null,
    changeSource: "MANUAL",
    createdBy: null,
    createdAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("mergeChangeHistory", () => {
  it("flattens per-field lists into one feed", () => {
    const merged = mergeChangeHistory([[change({ id: "a" })], [change({ id: "b" })]]);
    expect(merged.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("orders the merged feed newest first", () => {
    const merged = mergeChangeHistory([
      [
        change({ id: "old", createdAt: "2026-01-01T00:00:00Z" }),
        change({ id: "new", createdAt: "2026-03-01T00:00:00Z" }),
      ],
      [change({ id: "mid", createdAt: "2026-02-01T00:00:00Z" })],
    ]);
    expect(merged.map((item) => item.id)).toEqual(["new", "mid", "old"]);
  });

  it("returns an empty feed when there is no history", () => {
    expect(mergeChangeHistory([])).toEqual([]);
  });
});
