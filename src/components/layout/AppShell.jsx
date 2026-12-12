"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ROUTE_PERMISSIONS } from "@/constants/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Breadcrumbs } from "./Breadcrumbs";

export function AppShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, hasPermission } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const requiredPermission = ROUTE_PERMISSIONS[pathname];
  const isAuthorized =
    isAuthenticated &&
    (!requiredPermission || hasPermission(requiredPermission));

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (requiredPermission && !hasPermission(requiredPermission)) {
      router.replace("/unauthorized");
    }
  }, [
    isLoading,
    isAuthenticated,
    requiredPermission,
    hasPermission,
    pathname,
    router,
  ]);

  if (isLoading || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f7f4]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#14532d]/20 border-t-[#14532d]" />
          <p className="text-xs font-medium text-[#5c6b61]">
            Verifying access permissions...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7f4]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 max-w-[1600px] w-full mx-auto">
          <Breadcrumbs />
          {children}
        </main>
      </div>
    </div>
  );
}
