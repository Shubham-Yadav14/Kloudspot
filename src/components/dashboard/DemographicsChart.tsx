"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";
import { ChartSkeleton } from "@/components/common/LoadingSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDemographics } from "@/hooks/useDemographics";
import { useSocket } from "@/hooks/useSocket";
import { useSiteContext } from "@/context/SiteContext";
import { formatNumber, formatPercent } from "@/lib/format";

const COLORS = {
  male: "#2563eb",
  female: "#db2777",
};

export function DemographicsChart() {
  const { data, isLoading, isError, error, refetch } = useDemographics();
  const { liveGenderCount } = useSocket();
  const { isLoading: sitesLoading } = useSiteContext();

  const totals = (data?.buckets ?? []).reduce(
    (acc, bucket) => {
      acc.male += bucket.male ?? 0;
      acc.female += bucket.female ?? 0;
      return acc;
    },
    { male: 0, female: 0 },
  );

  const chartData = [
    { name: "Male", key: "male" as const, value: totals.male },
    { name: "Female", key: "female" as const, value: totals.female },
  ].filter((item) => item.value > 0);

  const total = totals.male + totals.female;

  return (
    <Card className="rounded-2xl border border-border card-elevated">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-pink-700 ring-1 ring-pink-100 dark:bg-pink-500/10 dark:text-pink-300 dark:ring-pink-400/20">
            <PieChartIcon className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-[15px] font-semibold">Gender distribution</CardTitle>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Male vs female split for the selected day
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {sitesLoading || isLoading ? (
          <ChartSkeleton className="h-[260px]" />
        ) : isError ? (
          <ErrorState
            message={error instanceof Error ? error.message : "Unable to load demographics."}
            onRetry={() => {
              void refetch();
            }}
          />
        ) : chartData.length === 0 ? (
          <EmptyState
            title="No demographic data"
            description="Male and female counts are not available for this range."
          />
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="h-[220px] w-full max-w-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={86}
                    paddingAngle={3}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.key} fill={COLORS[entry.key]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: "var(--border)",
                      background: "var(--popover)",
                      color: "var(--popover-foreground)",
                    }}
                    formatter={(value) => formatNumber(Number(value))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
              {chartData.map((item) => (
                <div key={item.key} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[item.key] }}
                  />
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="font-semibold">
                    {formatNumber(item.value)}
                    <span className="ml-1 font-normal text-muted-foreground">
                      ({formatPercent(item.value, total)})
                    </span>
                  </span>
                </div>
              ))}
            </div>
            {liveGenderCount ? (
              <p className="text-xs text-muted-foreground">
                Live now: {formatNumber(liveGenderCount.male)} male ·{" "}
                {formatNumber(liveGenderCount.female)} female
              </p>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
