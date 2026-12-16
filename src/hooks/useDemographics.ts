"use client";

import { useQuery } from "@tanstack/react-query";
import { useSiteContext } from "@/context/SiteContext";
import { toUserFacingError } from "@/lib/errors";
import { getDemographics } from "@/services/api/analytics.service";

export function useDemographics() {
  const { selectedSite, range } = useSiteContext();
  const siteId = selectedSite?.siteId;

  return useQuery({
    queryKey: ["analytics", "demographics", siteId, range.fromUtc, range.toUtc],
    queryFn: async () => {
      if (!siteId) {
        throw new Error("A site is required.");
      }
      try {
        return await getDemographics({ siteId, fromUtc: range.fromUtc, toUtc: range.toUtc });
      } catch (error) {
        throw toUserFacingError(error);
      }
    },
    enabled: Boolean(siteId),
  });
}
