"use client";

import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const { isReady, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isReady && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isReady, isAuthenticated, router]);

  if (!isReady || isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      <section className="sidebar-bg relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-2xl" />
        <div className="absolute -bottom-16 -left-10 h-64 w-64 rounded-full bg-sky-400/10 blur-2xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div>
          <p className="text-sm font-semibold tracking-[0.2em] text-blue-200">KLOUDSPOT</p>
          <h1 className="mt-6 max-w-md text-4xl font-semibold leading-tight">
            Crowd Management System
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
            Monitor live occupancy, footfall, dwell time, and visitor movement across sites in
            real time.
          </p>
        </div>
        <ul className="space-y-4 text-sm text-slate-200">
          <li className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-blue-300" />
            JWT-authenticated analytics and visitor records
          </li>
          <li className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-blue-300" />
            Live occupancy and entry/exit alerts over Socket.IO
          </li>
          <li className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-blue-300" />
            Site-aware dashboards with hourly occupancy and demographics
          </li>
        </ul>
      </section>

      <section className="relative flex items-center justify-center px-6 py-12">
        <div className="card-elevated w-full max-w-md rounded-3xl border border-border bg-card/90 p-8 backdrop-blur">
          <div className="mb-8">
            <p className="text-sm font-medium text-blue-700">Welcome back</p>
            <h2 className="mt-1 text-2xl font-semibold">Sign in to continue</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Use your Kloudspot account to access crowd analytics.
            </p>
          </div>
          <LoginForm />
        </div>
      </section>
    </div>
  );
}
