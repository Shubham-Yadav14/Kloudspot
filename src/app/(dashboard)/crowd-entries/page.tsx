"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { EntriesPagination } from "@/components/entries/EntriesPagination";
import { EntriesTable } from "@/components/entries/EntriesTable";
import { useSiteContext } from "@/context/SiteContext";
import { useEntries } from "@/hooks/useEntries";

const PAGE_SIZE = 10;

export default function CrowdEntriesPage() {
  const { selectedSite, isLoading: sitesLoading } = useSiteContext();
  const [pageNumber, setPageNumber] = useState(1);

  useEffect(() => {
    setPageNumber(1);
  }, [selectedSite?.siteId]);
  const entries = useEntries(pageNumber, PAGE_SIZE);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crowd Entries"
        description={
          selectedSite
            ? `Visitor entry and exit sessions for ${selectedSite.name}`
            : "Paginated visitor entry and exit records"
        }
      />
      <EntriesTable
        records={entries.data?.records ?? []}
        loading={sitesLoading || entries.isLoading}
        error={
          entries.isError
            ? entries.error instanceof Error
              ? entries.error.message
              : "Unable to load visitor records."
            : null
        }
        onRetry={() => {
          void entries.refetch();
        }}
      />
      <EntriesPagination
        pageNumber={entries.data?.pageNumber ?? pageNumber}
        totalPages={entries.data?.totalPages ?? 1}
        totalRecords={entries.data?.totalRecords ?? 0}
        pageSize={entries.data?.pageSize ?? PAGE_SIZE}
        onPageChange={setPageNumber}
        loading={sitesLoading || entries.isLoading}
      />
    </div>
  );
}
