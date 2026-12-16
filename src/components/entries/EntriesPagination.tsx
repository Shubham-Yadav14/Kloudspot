"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/format";

export function EntriesPagination({
  pageNumber,
  totalPages,
  totalRecords,
  pageSize,
  onPageChange,
  loading,
}: {
  pageNumber: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
}) {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const start = totalRecords === 0 ? 0 : (pageNumber - 1) * pageSize + 1;
  const end = Math.min(pageNumber * pageSize, totalRecords);

  return (
    <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
      {loading ? (
        <Skeleton className="h-4 w-44" />
      ) : (
        <p className="text-sm text-muted-foreground">
          Showing {formatNumber(start)}–{formatNumber(end)} of {formatNumber(totalRecords)} records
        </p>
      )}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pageNumber <= 1}
          onClick={() => onPageChange(pageNumber - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <span className="min-w-20 text-center text-sm font-medium">
          Page {pageNumber} of {formatNumber(safeTotalPages)}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pageNumber >= safeTotalPages}
          onClick={() => onPageChange(pageNumber + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
