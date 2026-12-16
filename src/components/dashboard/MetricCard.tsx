import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  live,
  loading,
  error,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  live?: boolean;
  loading?: boolean;
  error?: string | null;
}) {
  return (
    <Card className="rounded-2xl border border-border card-elevated transition-shadow duration-200 hover:shadow-[0_2px_4px_rgb(15_23_42/0.06),0_20px_44px_-20px_rgb(15_23_42/0.22)] dark:hover:shadow-[0_2px_4px_rgb(0_0_0/0.4),0_20px_44px_-20px_rgb(0_0_0/0.6)]">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            {live ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live
              </span>
            ) : null}
          </div>
          {loading ? (
            <Skeleton className="mt-3 h-9 w-24" />
          ) : error ? (
            <p className="mt-3 text-sm text-destructive">{error}</p>
          ) : (
            <p className="mt-2 truncate text-3xl font-semibold tracking-tight">{value}</p>
          )}
          {subtitle && !loading && !error ? (
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/20",
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}
