export type TenantStatus = "ACTIVE" | "SUSPENDED" | "DELETED";

export interface Tenant {
  id: string;
  tenantKey: string;
  name: string;
  displayName: string | null;
  status: TenantStatus;
  createdAt: string;
  updatedAt: string;
  streetAddress: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  country: string | null;
  businessRegistrationNumber: string | null;
  website: string | null;
  email: string | null;
  timezone: string;
  currency: string;
}
