export type SecurityLevel = "high" | "medium" | "low";

export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: SecurityLevel;
}

export interface Site {
  siteId: string;
  name: string;
  timezone: string;
  country: string;
  city: string;
  zones: Zone[];
}
