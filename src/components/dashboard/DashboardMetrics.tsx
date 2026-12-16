"use client";

import { Clock3, Footprints, Users } from "lucide-react";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { useDwell } from "@/hooks/useDwell";
import { useFootfall } from "@/hooks/useFootfall";
import { useOccupancy } from "@/hooks/useOccupancy";
import { useSocket } from "@/hooks/useSocket";
import { useSiteContext } from "@/context/SiteContext";
import { formatDwellMinutes, formatNumber } from "@/lib/format";

export function DashboardMetrics() {
  const footfall = useFootfall();
  const dwell = useDwell();
  const occupancy = useOccupancy();
  const { isLoading: sitesLoading } = useSiteContext();
  const { liveOccupancy, status } = useSocket();

  const lastBucket = occupancy.data?.buckets.at(-1)?.avg;
  const occupancyValue = liveOccupancy ?? lastBucket ?? null;
  const awaitingLiveOccupancy =
    liveOccupancy == null &&
    (status === "idle" || status === "connecting" || status === "connected");

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MetricCard
        title="Live occupancy"
        value={formatNumber(occupancyValue)}
        subtitle={
          liveOccupancy != null
            ? "Updated from live occupancy events"
            : occupancyValue != null
              ? "Latest hourly occupancy until a live event arrives"
              : undefined
        }
        icon={Users}
        live={liveOccupancy != null}
        loading={
          liveOccupancy == null &&
          (awaitingLiveOccupancy || sitesLoading || occupancy.isLoading)
        }
        error={
          occupancy.isError && liveOccupancy == null
            ? occupancy.error instanceof Error
              ? occupancy.error.message
              : "Unable to load occupancy"
            : null
        }
      />
      <MetricCard
        title="Today's footfall"
        value={formatNumber(footfall.data?.footfall)}
        subtitle="Total entries recorded today"
        icon={Footprints}
        loading={sitesLoading || footfall.isLoading}
        error={
          footfall.isError
            ? footfall.error instanceof Error
              ? footfall.error.message
              : "Unable to load footfall"
            : null
        }
      />
      <MetricCard
        title="Average dwell time"
        value={formatDwellMinutes(dwell.data?.avgDwellMinutes)}
        subtitle={
          dwell.data
            ? `Based on ${formatNumber(dwell.data.dwellRecords)} completed visits`
            : undefined
        }
        icon={Clock3}
        loading={sitesLoading || dwell.isLoading}
        error={
          dwell.isError
            ? dwell.error instanceof Error
              ? dwell.error.message
              : "Unable to load dwell time"
            : null
        }
      />
    </div>
  );
}
