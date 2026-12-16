"use client";

import { Activity } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartSkeleton } from "@/components/common/LoadingSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "next-themes";
import { useOccupancy } from "@/hooks/useOccupancy";
import { formatChartTick, formatDateTime } from "@/lib/date";
import { formatNumber } from "@/lib/format";
import { useSiteContext } from "@/context/SiteContext";

export function OccupancyChart() {
  const { data, isLoading, isError, error, refetch } = useOccupancy();
  const { selectedSite, isLoading: sitesLoading } = useSiteContext();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const timeZone = selectedSite?.timezone ?? data?.timezone ?? "UTC";

  const points =
    data?.buckets.map((bucket) => ({
      utc: bucket.utc,
      occupancy: bucket.avg,
    })) ?? [];

  return (
    <Card className="rounded-2xl border border-border card-elevated">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 ring-1 ring-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-[15px] font-semibold">Occupancy trend</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Hourly average people inside the venue
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {sitesLoading || isLoading ? (
          <ChartSkeleton />
        ) : isError ? (
          <ErrorState
            message={error instanceof Error ? error.message : "Unable to load occupancy."}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : points.length === 0 ? (
          <EmptyState
            title="No occupancy data"
            description="Hourly occupancy has not been recorded for this site and time range."
          />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? "rgba(255,255,255,0.08)" : "#e2e8f0"}
                />
                <XAxis
                  dataKey="utc"
                  tickFormatter={(value: number) => formatChartTick(value, timeZone)}
                  tick={{ fontSize: 12, fill: isDark ? "#a8b0c0" : "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: "Time",
                    position: "insideBottom",
                    offset: -2,
                    style: {
                      fontSize: 11,
                      fill: isDark ? "#c3cad8" : "#94a3b8",
                      fontWeight: 500,
                    },
                  }}
                  height={30}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: isDark ? "#a8b0c0" : "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                  label={{
                    value: "Occupancy",
                    angle: -90,
                    position: "insideLeft",
                    offset: 8,
                    style: {
                      fontSize: 11,
                      fill: isDark ? "#c3cad8" : "#94a3b8",
                      fontWeight: 500,
                    },
                  }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: "var(--border)",
                    background: "var(--popover)",
                    color: "var(--popover-foreground)",
                  }}
                  labelFormatter={(value) => formatDateTime(Number(value), timeZone)}
                  formatter={(value) => [formatNumber(Number(value)), "Occupancy"]}
                />
                <Area
                  type="monotone"
                  dataKey="occupancy"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#occupancyFill)"
                  name="Occupancy"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
