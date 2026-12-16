"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import { SiteProvider } from "@/context/SiteContext";
import { SocketProvider } from "@/context/SocketContext";
import { QueryProvider } from "@/providers/QueryProvider";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryProvider>
        <AuthProvider>
          <SiteProvider>
            <SocketProvider>
              <TooltipProvider>
                {children}
                <Toaster
                  position="bottom-right"
                  duration={3000}
                  visibleToasts={4}
                  richColors
                  closeButton
                />
              </TooltipProvider>
            </SocketProvider>
          </SiteProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
