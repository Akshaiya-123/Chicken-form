"use client";

import { useAuth } from "@/context/AuthContext";

export function usePermissions() {
  const { permissions, hasPermission, user } = useAuth();
  return {
    permissions,
    hasPermission,
    roleName: user?.role?.name || user?.roleName || user?.role || "",
  };
}
