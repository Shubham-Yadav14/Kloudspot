"use client";

import { Bell, BellOff, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ConnectionStatus } from "@/components/dashboard/ConnectionStatus";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useSiteContext } from "@/context/SiteContext";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from "@/hooks/useSocket";

export function Header({
  title,
  onOpenSidebar,
}: {
  title: string;
  onOpenSidebar: () => void;
}) {
  const { user } = useAuth();
  const { sites, selectedSite, setSelectedSiteId, isLoading } = useSiteContext();
  const { resolvedTheme, setTheme } = useTheme();
  const { toastsEnabled, setToastsEnabled } = useSocket();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex flex-col gap-3 border-b border-border bg-background/80 px-3 py-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={onOpenSidebar}
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </Button>
            }
          />
          <TooltipContent>Open navigation</TooltipContent>
        </Tooltip>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Crowd Management</p>
          <h1 className="truncate text-lg font-semibold">{title}</h1>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex sm:gap-3">
        <Select
          value={selectedSite?.siteId ?? null}
          items={Object.fromEntries(sites.map((site) => [site.siteId, site.name]))}
          onValueChange={(value) => {
            if (typeof value === "string") {
              setSelectedSiteId(value);
            }
          }}
          disabled={isLoading || sites.length === 0}
        >
          <Tooltip>
            <TooltipTrigger
              render={
                <SelectTrigger
                  className="h-9 w-full min-w-0 bg-card sm:w-fit sm:max-w-[380px]"
                  aria-label="Select site"
                >
                  {isLoading ? (
                    <Skeleton className="h-4 w-24" />
                  ) : (
                    <span className="min-w-0 flex-1 truncate text-left">
                      {selectedSite?.name ?? "Select site"}
                    </span>
                  )}
                </SelectTrigger>
              }
            />
            <TooltipContent>Filter dashboard by site</TooltipContent>
          </Tooltip>
          <SelectContent className="w-fit min-w-[180px]">
            {sites.map((site) => (
              <SelectItem key={site.siteId} value={site.siteId}>
                {site.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-1 sm:gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn("h-9 w-9", !toastsEnabled && "text-muted-foreground")}
                  onClick={() => setToastsEnabled(!toastsEnabled)}
                  aria-label={toastsEnabled ? "Mute live alert toasts" : "Unmute live alert toasts"}
                  aria-pressed={toastsEnabled}
                >
                  {toastsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                </Button>
              }
            />
            <TooltipContent>
              {toastsEnabled ? "Mute live alert toasts" : "Unmute live alert toasts"}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  aria-label={
                    resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
                  }
                >
                  {mounted && resolvedTheme === "dark" ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </Button>
              }
            />
            <TooltipContent>
              {resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            </TooltipContent>
          </Tooltip>
          <ConnectionStatus compact />
        </div>
        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-sm font-medium">{user?.email ?? "Authenticated user"}</p>
          {user?.role ? (
            <p className="text-xs capitalize text-muted-foreground">{user.role}</p>
          ) : null}
        </div>
      </div>
    </header>
  );
}
