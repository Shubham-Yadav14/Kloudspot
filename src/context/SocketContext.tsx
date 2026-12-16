"use client";

import { toast } from "sonner";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { connectSocket, disconnectSocket } from "@/services/socket";
import type {
  AlertEvent,
  LiveOccupancyEvent,
  SocketConnectionState,
} from "@/types/socket";
import { useAuthContext } from "./AuthContext";
import { useSiteContext } from "./SiteContext";

const MAX_ALERTS = 40;

interface SocketContextValue {
  status: SocketConnectionState;
  connectionError: string | null;
  alerts: AlertEvent[];
  liveOccupancy: number | null;
  liveGenderCount: { male: number; female: number } | null;
  lastOccupancyEvent: LiveOccupancyEvent | null;
  toastsEnabled: boolean;
  setToastsEnabled: (enabled: boolean) => void;
}

const SocketContext = createContext<SocketContextValue | undefined>(undefined);

function isAlertEvent(value: unknown): value is AlertEvent {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.eventId === "string" &&
    typeof record.siteId === "string" &&
    typeof record.ts === "number"
  );
}

function isLiveOccupancyEvent(value: unknown): value is LiveOccupancyEvent {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.siteId === "string" && typeof record.siteOccupancy === "number";
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthContext();
  const { selectedSite } = useSiteContext();
  const [status, setStatus] = useState<SocketConnectionState>("idle");
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [occupancyBySite, setOccupancyBySite] = useState<Record<string, number>>({});
  const [genderBySite, setGenderBySite] = useState<
    Record<string, { male: number; female: number }>
  >({});
  const [lastOccupancyEvent, setLastOccupancyEvent] = useState<LiveOccupancyEvent | null>(null);
  const [toastsEnabled, setToastsEnabled] = useState(true);
  const toastsEnabledRef = useRef(true);
  const selectedSiteIdRef = useRef<string | null>(selectedSite?.siteId ?? null);

  useEffect(() => {
    selectedSiteIdRef.current = selectedSite?.siteId ?? null;
  }, [selectedSite?.siteId]);

  useEffect(() => {
    toastsEnabledRef.current = toastsEnabled;
  }, [toastsEnabled]);

  const handleAlert = useCallback((payload: unknown) => {
    if (!isAlertEvent(payload)) return;
    setAlerts((current) => {
      if (current.some((item) => item.eventId === payload.eventId)) {
        return current;
      }
      return [payload, ...current].slice(0, MAX_ALERTS);
    });
    if (toastsEnabledRef.current && payload.siteId === selectedSiteIdRef.current) {
      const action = payload.direction === "exit" ? "Exit" : "Entry";
      toast(action, {
        description: `${payload.personName} · ${payload.zoneName}`,
      });
    }
  }, []);

  const handleOccupancy = useCallback((payload: unknown) => {
    if (!isLiveOccupancyEvent(payload)) return;
    setLastOccupancyEvent(payload);
    setOccupancyBySite((current) => ({
      ...current,
      [payload.siteId]: payload.siteOccupancy,
    }));
    if (payload.genderCount) {
      setGenderBySite((current) => ({
        ...current,
        [payload.siteId]: payload.genderCount!,
      }));
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      setStatus("idle");
      return;
    }

    let mounted = true;

    setStatus("connecting");
    setConnectionError(null);

    (async () => {
      try {
        const client = await connectSocket();

        if (!mounted) {
          disconnectSocket();
          return;
        }

        const onConnect = () => {
          setStatus("connected");
          setConnectionError(null);
        };
        const onDisconnect = (reason: string) => {
          setStatus("disconnected");
          if (reason) setConnectionError(reason);
        };
        const onConnectError = (error: Error) => {
          setStatus("error");
          setConnectionError(error.message);
        };

        client.on("connect", onConnect);
        client.on("disconnect", onDisconnect);
        client.on("connect_error", onConnectError);
        client.on("alert", handleAlert);
        client.on("live_occupancy", handleOccupancy);

        client.connect();
        if (client.connected) {
          setStatus("connected");
        }
      } catch (error) {
        if (mounted) {
          setStatus("error");
          setConnectionError(
            error instanceof Error ? error.message : "Unable to initialize Socket.IO",
          );
        }
      }
    })();

    return () => {
      mounted = false;
      disconnectSocket();
    };
  }, [isAuthenticated, handleAlert, handleOccupancy]);

  const value = useMemo<SocketContextValue>(() => {
    const siteId = selectedSite?.siteId;
    return {
      status,
      connectionError,
      alerts,
      liveOccupancy: siteId ? (occupancyBySite[siteId] ?? null) : null,
      liveGenderCount: siteId ? (genderBySite[siteId] ?? null) : null,
      lastOccupancyEvent,
      toastsEnabled,
      setToastsEnabled,
    };
  }, [
    status,
    connectionError,
    alerts,
    occupancyBySite,
    genderBySite,
    lastOccupancyEvent,
    selectedSite?.siteId,
    toastsEnabled,
  ]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocketContext(): SocketContextValue {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocketContext must be used within SocketProvider");
  }
  return context;
}
