"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartSkeleton } from "@/components/common/LoadingSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartLine } from "lucide-react";
import { useTheme } from "next-themes";
import { useSiteContext } from "@/context/SiteContext";
import { useDemographics } from "@/hooks/useDemographics";
import { formatChartTick, formatDateTime } from "@/lib/date";
import { formatNumber } from "@/lib/format";

export function DemographicsTimeline() {
  const { data, isLoading, isError, error, refetch } = useDemographics();
  const { selectedSite, isLoading: sitesLoading } = useSiteContext();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const timeZone = selectedSite?.timezone ?? data?.timezone ?? "UTC";

  const points =
    data?.buckets.map((bucket) => ({
      utc: bucket.utc,
      male: bucket.male,
      female: bucket.female,
    })) ?? [];

  const hasSeries = points.some((point) => point.male > 0 || point.female > 0);

  return (
    <Card className="rounded-2xl border border-border card-elevated">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700 ring-1 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20">
            <ChartLine className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-[15px] font-semibold">Demographics timeline</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Hourly male and female visitor trends
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {sitesLoading || isLoading ? (
          <ChartSkeleton />
        ) : isError ? (
          <ErrorState
            message={error instanceof Error ? error.message : "Unable to load demographics."}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : !hasSeries ? (
          <EmptyState
            title="Timeline unavailable"
            description="Hourly male and female trends are not available for this site and time range."
          />
        ) : (
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
                    value: "Visitors",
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
                  formatter={(value, name) => [formatNumber(Number(value)), String(name)]}
                />
                <Legend />
                <Line type="monotone" dataKey="male" name="Male" stroke="#2563eb" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="female" name="Female" stroke="#db2777" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
