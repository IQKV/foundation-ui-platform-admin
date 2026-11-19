import { describe, it, expect } from "vitest";
import {
  isFieldEmpty,
  parseMetadata,
  resolveFieldValue,
  sectionCompleteness,
  setFieldValue,
  summarizeMasterVenueMetadata,
} from "./metadata-utils";
import type { MetadataDocument } from "./metadata-utils";
import type { MetadataFieldDefinition } from "./metadata-spec";

function field(
  key: string,
  type: MetadataFieldDefinition["type"] = "string",
): MetadataFieldDefinition {
  return { key, label: key, type };
}

describe("parseMetadata", () => {
  it("returns an empty document for empty input", () => {
    expect(parseMetadata(null)).toEqual({ _schema_version: 1, items: [] });
    expect(parseMetadata("")).toEqual({ _schema_version: 1, items: [] });
    expect(parseMetadata("   ")).toEqual({ _schema_version: 1, items: [] });
  });

  it("parses a flat item document", () => {
    expect(
      parseMetadata(
        '{"_schema_version":1,"items":[{"group":"capacity","field":"max_total","value":500}]}',
      ),
    ).toEqual({
      _schema_version: 1,
      items: [{ group: "capacity", field: "max_total", value: 500 }],
    });
  });

  it("defaults the schema version when missing", () => {
    expect(parseMetadata('{"items":[]}')).toEqual({ _schema_version: 1, items: [] });
  });

  it("returns null for non-object JSON, a non-item document and malformed input", () => {
    expect(parseMetadata("[1,2]")).toBeNull();
    expect(parseMetadata('{"capacity":{"max_total":500}}')).toBeNull();
    expect(parseMetadata("{not json")).toBeNull();
  });
});

describe("summarizeMasterVenueMetadata", () => {
  it("summarizes category, amenities and structured price rows", () => {
    const raw = JSON.stringify({
      _schema_version: 1,
      items: [
        { group: "profile", field: "category", value: "Restaurant" },
        { group: "basic", field: "amenities", value: "Wi-Fi" },
        { group: "basic", field: "amenities", value: "Parking" },
        { group: "basic", field: "amenities", value: "Wi-Fi" },
        {
          group: "pricing",
          field: "price_lines",
          value: { name: "Exclusive Venue Hire", amount: 1000, unit: "min. spend" },
        },
        { group: "pricing", field: "price_lines", value: { name: "Unpriced" } },
      ],
    });

    expect(summarizeMasterVenueMetadata(raw)).toEqual({
      category: "Restaurant",
      amenityCount: 2,
      priceLineCount: 1,
    });
  });

  it("falls back to legacy category and amenities and handles malformed metadata", () => {
    const legacy = JSON.stringify({
      items: [
        { group: "venue_type", field: "venue_type", value: "Bar or lounge" },
        { group: "amenities", field: "amenities", value: "Wi-Fi" },
      ],
    });

    expect(summarizeMasterVenueMetadata(legacy)).toEqual({
      category: "Bar or lounge",
      amenityCount: 1,
      priceLineCount: 0,
    });
    expect(summarizeMasterVenueMetadata("{not json")).toEqual({
      category: null,
      amenityCount: 0,
      priceLineCount: 0,
    });
  });
});

describe("resolveFieldValue", () => {
  const metadata: MetadataDocument = {
    _schema_version: 1,
    items: [
      { group: "capacity", field: "max_total", value: 500 },
      { group: "capacity", field: "configurations.banquet", value: 300 },
      { group: "amenities", field: "amenities", value: "Wi-Fi" },
      { group: "amenities", field: "amenities", value: "Parking" },
    ],
  };

  it("reads a scalar field from its row", () => {
    expect(resolveFieldValue(metadata, field("capacity.configurations.banquet", "integer"))).toBe(
      300,
    );
  });

  it("collects a list field into an array", () => {
    expect(resolveFieldValue(metadata, field("amenities", "string_array"))).toEqual([
      "Wi-Fi",
      "Parking",
    ]);
  });

  it("reads legacy amenity rows through the current basic address", () => {
    expect(resolveFieldValue(metadata, field("basic.amenities", "string_array"))).toEqual([
      "Wi-Fi",
      "Parking",
    ]);
  });

  it("collects record-array values from repeated metadata rows", () => {
    const priceLines: MetadataDocument = {
      _schema_version: 1,
      items: [
        {
          group: "pricing",
          field: "price_lines",
          value: { name: "Exclusive hire", amount: 1000, unit: "min. spend" },
        },
        {
          group: "pricing",
          field: "price_lines",
          value: { name: "Per person", amount: 50, unit: "per person" },
        },
      ],
    };

    expect(resolveFieldValue(priceLines, field("pricing.price_lines", "record_array"))).toEqual([
      { name: "Exclusive hire", amount: 1000, unit: "min. spend" },
      { name: "Per person", amount: 50, unit: "per person" },
    ]);
  });

  it("returns undefined for a missing scalar and an empty array for a missing list", () => {
    expect(resolveFieldValue(metadata, field("catering.policy", "enum"))).toBeUndefined();
    expect(resolveFieldValue(metadata, field("restrictions", "string_array"))).toEqual([]);
    expect(resolveFieldValue(null, field("capacity.max_total", "integer"))).toBeUndefined();
  });
});

describe("setFieldValue", () => {
  const empty: MetadataDocument = { _schema_version: 1, items: [] };

  it("writes a scalar row without mutating the source", () => {
    const next = setFieldValue(empty, field("capacity.configurations.banquet", "integer"), 300);
    expect(next).toEqual({
      _schema_version: 1,
      items: [{ group: "capacity", field: "configurations.banquet", value: 300 }],
    });
    expect(empty.items).toEqual([]);
  });

  it("expands a list field into one row per element", () => {
    const next = setFieldValue(empty, field("amenities", "string_array"), ["Wi-Fi", "Parking"]);
    expect(next.items).toEqual([
      { group: "amenities", field: "amenities", value: "Wi-Fi" },
      { group: "amenities", field: "amenities", value: "Parking" },
    ]);
  });

  it("migrates legacy amenities when writing the current basic address", () => {
    const source: MetadataDocument = {
      _schema_version: 1,
      items: [
        { group: "amenities", field: "amenities", value: "Wi-Fi" },
        { group: "profile", field: "category", value: "Restaurant" },
      ],
    };

    expect(
      setFieldValue(source, field("basic.amenities", "string_array"), ["Projector"]).items,
    ).toEqual([
      { group: "profile", field: "category", value: "Restaurant" },
      { group: "basic", field: "amenities", value: "Projector" },
    ]);
  });

  it("writes price records as repeated rows and drops empty draft rows", () => {
    const definition: MetadataFieldDefinition = {
      ...field("pricing.price_lines", "record_array"),
      recordFields: [
        { key: "name", label: "Name", type: "string" },
        { key: "amount", label: "Amount", type: "decimal" },
        { key: "unit", label: "Unit", type: "string" },
      ],
    };
    const value = [
      { name: "Exclusive hire", amount: 1000, unit: "min. spend" },
      { name: "", amount: null, unit: "" },
    ];
    const next = setFieldValue(empty, definition, value);

    expect(next.items).toEqual([
      {
        group: "pricing",
        field: "price_lines",
        value: { name: "Exclusive hire", amount: 1000, unit: "min. spend" },
      },
    ]);
    expect(resolveFieldValue(next, definition)).toEqual([value[0]]);
  });

  it("replaces existing rows for the same group and field", () => {
    const source: MetadataDocument = {
      _schema_version: 1,
      items: [
        { group: "pricing", field: "currency", value: "USD" },
        { group: "pricing", field: "minimum_spend", value: 1000 },
      ],
    };
    expect(setFieldValue(source, field("pricing.currency"), "EUR").items).toEqual([
      { group: "pricing", field: "minimum_spend", value: 1000 },
      { group: "pricing", field: "currency", value: "EUR" },
    ]);
  });

  it("removes a scalar row when the value is empty", () => {
    const source: MetadataDocument = {
      _schema_version: 1,
      items: [{ group: "pricing", field: "minimum_spend", value: 1000 }],
    };
    expect(setFieldValue(source, field("pricing.minimum_spend", "decimal"), null).items).toEqual(
      [],
    );
  });

  it("removes all rows of a list field when the value is empty", () => {
    const source: MetadataDocument = {
      _schema_version: 1,
      items: [
        { group: "amenities", field: "amenities", value: "Wi-Fi" },
        { group: "amenities", field: "amenities", value: "Parking" },
      ],
    };
    expect(setFieldValue(source, field("amenities", "string_array"), []).items).toEqual([]);
  });

  it("keeps explicit false and zero", () => {
    expect(setFieldValue(empty, field("av_tech.built_in_av", "boolean"), false).items).toEqual([
      { group: "av_tech", field: "built_in_av", value: false },
    ]);
    expect(setFieldValue(empty, field("av_tech.screens", "integer"), 0).items).toEqual([
      { group: "av_tech", field: "screens", value: 0 },
    ]);
  });
});

describe("isFieldEmpty", () => {
  it("treats null, empty string and empty array as empty", () => {
    expect(isFieldEmpty(null)).toBe(true);
    expect(isFieldEmpty(undefined)).toBe(true);
    expect(isFieldEmpty("")).toBe(true);
    expect(isFieldEmpty([])).toBe(true);
  });

  it("treats false, zero and non-empty values as populated", () => {
    expect(isFieldEmpty(false)).toBe(false);
    expect(isFieldEmpty(0)).toBe(false);
    expect(isFieldEmpty(["a"])).toBe(false);
    expect(isFieldEmpty("x")).toBe(false);
  });
});

describe("sectionCompleteness", () => {
  it("counts only populated editable fields", () => {
    const result = sectionCompleteness(
      [
        { key: "a", label: "A", type: "string" },
        { key: "b", label: "B", type: "integer" },
        { key: "c", label: "C", type: "string", readOnly: true },
      ],
      { _schema_version: 1, items: [{ group: "a", field: "a", value: "set" }] },
    );
    expect(result).toEqual({ filled: 1, total: 2 });
  });
});
