"use client";

import { LayoutDashboard, LogOut, RadioTower, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/crowd-entries", label: "Crowd Entries", icon: Users },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <div className="sidebar-bg flex h-full flex-col text-[var(--sidebar-foreground)]">
      <div className="flex items-center gap-3 px-5 pb-5 pt-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white shadow-lg shadow-blue-950/50 ring-1 ring-white/20">
          KS
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide">Kloudspot</p>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
            Crowd Management
          </p>
        </div>
      </div>

      <div className="mx-5 mb-3 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <nav className="flex-1 space-y-1 px-3" aria-label="Main">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Menu
        </p>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-white/[0.09] text-white shadow-[inset_2px_0_0_0_var(--sidebar-primary)]"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  active ? "text-blue-300" : "text-slate-500 group-hover:text-slate-300",
                )}
                aria-hidden="true"
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.07] p-3">
        <div className="mb-2 flex items-center gap-2 px-2 text-[11px] text-slate-500">
          <RadioTower className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Live monitoring active</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="w-full justify-start text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
