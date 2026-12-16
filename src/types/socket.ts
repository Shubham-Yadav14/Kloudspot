export type AlertDirection = "entry" | "exit" | string;

export interface AlertEvent {
  eventId: string;
  personId: string;
  personName: string;
  direction: AlertDirection;
  severity: string;
  siteId: string;
  siteName: string;
  zoneId: string;
  zoneName: string;
  ts: number;
}

export interface LiveOccupancyEvent {
  siteId: string;
  siteOccupancy: number;
  zoneId: string;
  zoneOccupancy: number;
  ts: number;
  genderCount?: {
    male: number;
    female: number;
  };
}

export type SocketConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";
