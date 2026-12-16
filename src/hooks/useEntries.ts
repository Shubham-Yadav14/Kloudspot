"use client";

import { useQuery } from "@tanstack/react-query";
import { useSiteContext } from "@/context/SiteContext";
import { toUserFacingError } from "@/lib/errors";
import { getEntryExit } from "@/services/api/entries.service";

export function useEntries(pageNumber: number, pageSize = 10) {
  const { selectedSite, range } = useSiteContext();
  const siteId = selectedSite?.siteId;

  return useQuery({
    queryKey: [
      "analytics",
      "entry-exit",
      siteId,
      range.fromUtc,
      range.toUtc,
      pageNumber,
      pageSize,
    ],
    queryFn: async () => {
      if (!siteId) {
        throw new Error("A site is required.");
      }
      try {
        return await getEntryExit({
          siteId,
          fromUtc: range.fromUtc,
          toUtc: range.toUtc,
          pageNumber,
          pageSize,
        });
      } catch (error) {
        throw toUserFacingError(error);
      }
    },
    enabled: Boolean(siteId),
    placeholderData: (previous) => previous,
  });
}
