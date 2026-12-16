"use client";

import { useSocket } from "@/hooks/useSocket";
import { cn } from "@/lib/utils";

const LABELS = {
  idle: "Offline",
  connecting: "Connecting",
  connected: "Live",
  disconnected: "Disconnected",
  error: "Connection error",
} as const;

export function ConnectionStatus({ compact = false }: { compact?: boolean }) {
  const { status, connectionError } = useSocket();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 text-xs font-medium text-foreground",
        compact ? "px-2 sm:px-3" : "px-3",
      )}
      aria-live="polite"
      aria-label={`Connection status: ${LABELS[status]}`}
      title={connectionError ?? undefined}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          status === "connected" && "bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.2)]",
          status === "connecting" && "animate-pulse bg-amber-500",
          (status === "disconnected" || status === "idle") && "bg-slate-400",
          status === "error" && "bg-red-500",
        )}
      />
      <span className={compact ? "sr-only sm:not-sr-only" : undefined}>{LABELS[status]}</span>
    </div>
  );
}
