"use client";

import { useQuery } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { endOfDayUtcMillis, startOfDayUtcMillis } from "@/lib/date";
import { getSites } from "@/services/api/sites.service";
import type { Site } from "@/types/sites";
import { useAuthContext } from "./AuthContext";

const SITE_STORAGE_KEY = "kloudspot.selectedSiteId";

interface SiteContextValue {
  sites: Site[];
  selectedSite: Site | null;
  setSelectedSiteId: (siteId: string) => void;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  range: { fromUtc: number; toUtc: number };
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthContext();
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);

  const sitesQuery = useQuery({
    queryKey: ["sites"],
    queryFn: getSites,
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.sessionStorage.getItem(SITE_STORAGE_KEY);
    if (stored) {
      setSelectedSiteId(stored);
    }
  }, []);

  useEffect(() => {
    const sites = sitesQuery.data;
    if (!sites?.length) return;
    const exists = selectedSiteId && sites.some((site) => site.siteId === selectedSiteId);
    if (!exists) {
      setSelectedSiteId(sites[0].siteId);
    }
  }, [sitesQuery.data, selectedSiteId]);

  useEffect(() => {
    if (selectedSiteId && typeof window !== "undefined") {
      window.sessionStorage.setItem(SITE_STORAGE_KEY, selectedSiteId);
    }
  }, [selectedSiteId]);

  const selectedSite = useMemo(
    () => sitesQuery.data?.find((site) => site.siteId === selectedSiteId) ?? null,
    [sitesQuery.data, selectedSiteId],
  );

  const range = useMemo(() => {
    const timeZone = selectedSite?.timezone ?? "UTC";
    return {
      fromUtc: startOfDayUtcMillis(timeZone),
      toUtc: endOfDayUtcMillis(timeZone),
    };
  }, [selectedSite]);

  const value = useMemo<SiteContextValue>(
    () => ({
      sites: sitesQuery.data ?? [],
      selectedSite,
      setSelectedSiteId,
      isLoading: sitesQuery.isLoading,
      isError: sitesQuery.isError,
      refetch: () => {
        void sitesQuery.refetch();
      },
      range,
    }),
    [sitesQuery, selectedSite, range],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSiteContext(): SiteContextValue {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error("useSiteContext must be used within SiteProvider");
  }
  return context;
}
