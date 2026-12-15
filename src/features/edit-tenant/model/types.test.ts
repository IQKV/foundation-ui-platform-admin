import { describe, it, expect } from "vitest";
import { buildEditTenantSchema, getStatusOptions } from "./types";

const validValues = {
  name: "Acme",
  status: "ACTIVE",
  displayName: "Acme Inc",
  streetAddress: "1 Main St",
  city: "Springfield",
  state: "IL",
  zipCode: "62701",
  country: "USA",
  businessRegistrationNumber: "BRN-1",
  website: "https://acme.test",
  email: "ops@acme.test",
  timezone: "America/Chicago",
  currency: "USD",
} as const;

describe("edit-tenant schema", () => {
  it("accepts a fully populated profile", () => {
    expect(buildEditTenantSchema().safeParse(validValues).success).toBe(true);
  });

  it("rejects a blank organization name", () => {
    expect(buildEditTenantSchema().safeParse({ ...validValues, name: "" }).success).toBe(false);
  });

  it("returns the active and suspended status options", () => {
    expect(getStatusOptions().map((option) => option.value)).toEqual(["ACTIVE", "SUSPENDED"]);
  });
});
