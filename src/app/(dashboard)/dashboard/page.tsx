"use client";

import dynamic from "next/dynamic";
import { ChartSkeleton } from "@/components/common/LoadingSkeleton";
import { PageHeader } from "@/components/common/PageHeader";
import { DashboardMetrics } from "@/components/dashboard/DashboardMetrics";
import { RecentAlerts } from "@/components/dashboard/RecentAlerts";
import { useSiteContext } from "@/context/SiteContext";

const OccupancyChart = dynamic(
  () => import("@/components/dashboard/OccupancyChart").then((mod) => mod.OccupancyChart),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

const DemographicsChart = dynamic(
  () => import("@/components/dashboard/DemographicsChart").then((mod) => mod.DemographicsChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-[260px]" /> },
);

const DemographicsTimeline = dynamic(
  () =>
    import("@/components/dashboard/DemographicsTimeline").then((mod) => mod.DemographicsTimeline),
  { ssr: false, loading: () => <ChartSkeleton /> },
);

export default function DashboardPage() {
  const { selectedSite } = useSiteContext();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={
          selectedSite
            ? `${selectedSite.name} · ${selectedSite.city}, ${selectedSite.country}`
            : "Live occupancy and today’s crowd analytics"
        }
      />
      <DashboardMetrics />
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <OccupancyChart />
        <RecentAlerts />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <DemographicsChart />
        <DemographicsTimeline />
      </div>
    </div>
  );
}
