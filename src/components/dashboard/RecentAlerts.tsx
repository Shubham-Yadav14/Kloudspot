"use client";

import { ArrowDownRight, ArrowUpRight, RadioTower } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSiteContext } from "@/context/SiteContext";
import { useSocket } from "@/hooks/useSocket";
import { formatRelativeTime } from "@/lib/date";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

const SEVERITY_CLASS: Record<string, string> = {
  low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25",
  medium:
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25",
  high: "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/25",
  critical: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/25",
};

export function RecentAlerts() {
  const { alerts, status } = useSocket();
  const { selectedSite } = useSiteContext();
  const visible = selectedSite
    ? alerts.filter((alert) => alert.siteId === selectedSite.siteId)
    : alerts;
  const connecting = status === "connecting" || status === "idle";

  return (
    <Card className="rounded-2xl border border-border card-elevated">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20">
            <RadioTower className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-[15px] font-semibold">Recent activity</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Live entry and exit events for this site
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {connecting && visible.length === 0 ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-start gap-3 rounded-xl border p-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            title="No live alerts yet"
            description="Entry and exit alerts for this site will appear here as they arrive."
          />
        ) : (
          <ScrollArea className="h-[340px] pr-3">
            <ul className="space-y-3">
              {visible.map((alert) => {
                const isExit = alert.direction === "exit";
                return (
                  <li
                    key={alert.eventId}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card p-3"
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-8 w-8 items-center justify-center rounded-full",
                        isExit
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                          : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
                      )}
                    >
                      {isExit ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium">{alert.personName}</p>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatRelativeTime(alert.ts)}
                        </span>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {titleCase(alert.direction)} · {alert.zoneName}
                      </p>
                      <Badge
                        variant="outline"
                        className={cn(
                          "mt-2 capitalize",
                          SEVERITY_CLASS[alert.severity.toLowerCase()] ?? "",
                        )}
                      >
                        {alert.severity}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
