"use client";

import { Clock3 } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSiteContext } from "@/context/SiteContext";
import { formatDwellMinutes, titleCase } from "@/lib/format";
import type { EntryExitRecord } from "@/types/entries";
import { cn } from "@/lib/utils";

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300",
  "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300",
];

const GENDER_CLASS: Record<string, string> = {
  male: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-400/25 dark:bg-blue-500/10 dark:text-blue-300",
  female:
    "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-400/25 dark:bg-pink-500/10 dark:text-pink-300",
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function avatarColor(name: string): string {
  const hash = [...name].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function formatTime(utcMillis: number, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(utcMillis));
  } catch {
    return "—";
  }
}

function formatDay(utcMillis: number, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone,
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(utcMillis));
  } catch {
    return "—";
  }
}

function TimeCell({ utc, timeZone }: { utc: number | null; timeZone: string }) {
  if (utc == null) {
    return <span className="text-muted-foreground">—</span>;
  }
  return (
    <div className="leading-tight">
      <p className="font-medium tabular-nums">{formatTime(utc, timeZone)}</p>
      <p className="text-xs text-muted-foreground">{formatDay(utc, timeZone)}</p>
    </div>
  );
}

export function EntriesTable({
  records,
  loading,
  error,
  onRetry,
}: {
  records: EntryExitRecord[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const { selectedSite } = useSiteContext();
  const timeZone = selectedSite?.timezone ?? "UTC";

  if (loading) {
    return <TableSkeleton />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (records.length === 0) {
    return (
      <EmptyState
        title="No visitor records"
        description="There are no entry and exit sessions for this site today."
      />
    );
  }

  return (
    <div className="card-elevated overflow-hidden rounded-2xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40">
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Visitor
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Gender
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Entry Time
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Exit Time
            </TableHead>
            <TableHead className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Dwell Time
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.map((record) => {
            const stillInside = record.exitUtc == null;
            const gender = record.gender?.toLowerCase() ?? "";
            return (
              <TableRow
                key={`${record.personId}-${record.entryUtc}`}
                className="border-b border-border/60 last:border-0 hover:bg-muted/30"
              >
                <TableCell className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback
                        className={cn("text-xs font-semibold", avatarColor(record.personName))}
                      >
                        {initials(record.personName) || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 leading-tight">
                      <p className="truncate font-medium">{record.personName}</p>
                      <p className="truncate text-xs text-muted-foreground">{record.zoneName}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3">
                  {gender ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                        GENDER_CLASS[gender] ??
                          "border-border bg-muted/50 text-muted-foreground",
                      )}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {titleCase(record.gender)}
                    </Badge>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <TimeCell utc={record.entryUtc} timeZone={timeZone} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  {stillInside ? (
                    <Badge
                      variant="outline"
                      className="gap-1.5 rounded-full border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:border-blue-400/25 dark:bg-blue-500/10 dark:text-blue-300"
                    >
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500" />
                      Currently Inside
                    </Badge>
                  ) : (
                    <TimeCell utc={record.exitUtc} timeZone={timeZone} />
                  )}
                </TableCell>
                <TableCell className="px-4 py-3 text-right">
                  {stillInside ? (
                    <span className="text-sm text-muted-foreground">—</span>
                  ) : (
                    <Badge
                      variant="secondary"
                      className="gap-1 rounded-full px-2.5 py-0.5 font-medium tabular-nums"
                    >
                      <Clock3 className="h-3 w-3" aria-hidden="true" />
                      {formatDwellMinutes(record.dwellMinutes)}
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
