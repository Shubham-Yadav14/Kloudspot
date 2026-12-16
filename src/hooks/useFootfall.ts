"use client";

import { useQuery } from "@tanstack/react-query";
import { useSiteContext } from "@/context/SiteContext";
import { toUserFacingError } from "@/lib/errors";
import { getFootfall } from "@/services/api/analytics.service";

export function useFootfall() {
  const { selectedSite, range } = useSiteContext();
  const siteId = selectedSite?.siteId;

  return useQuery({
    queryKey: ["analytics", "footfall", siteId, range.fromUtc, range.toUtc],
    queryFn: async () => {
      if (!siteId) {
        throw new Error("A site is required.");
      }
      try {
        return await getFootfall({ siteId, fromUtc: range.fromUtc, toUtc: range.toUtc });
      } catch (error) {
        throw toUserFacingError(error);
      }
    },
    enabled: Boolean(siteId),
  });
}
