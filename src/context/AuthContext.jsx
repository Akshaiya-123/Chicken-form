"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { authService } from "@/services/auth.service";
import { tokenStorage } from "@/services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = tokenStorage.get();
    if (!token) {
      setUser(null);
      setPermissions([]);
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const session = await authService.getCurrentUser();
      setUser(session.user || null);
      setPermissions(Array.isArray(session.permissions) ? session.permissions : []);
    } catch {
      tokenStorage.clear();
      setUser(null);
      setPermissions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (!cancelled) {
        await loadSession();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setPermissions([]);
      toast.warning("Your session has expired. Please sign in again.");
      router.replace("/login");
    };

    const handleForbidden = (event) => {
      const msg = event?.detail?.message || "You do not have permission to perform this action.";
      toast.error(msg);
    };

    window.addEventListener("nsr:unauthorized", handleUnauthorized);
    window.addEventListener("nsr:forbidden", handleForbidden);
    return () => {
      window.removeEventListener("nsr:unauthorized", handleUnauthorized);
      window.removeEventListener("nsr:forbidden", handleForbidden);
    };
  }, [router]);

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials);
    setUser(result.user);
    setPermissions(Array.isArray(result.permissions) ? result.permissions : []);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setPermissions([]);
    router.replace("/login");
  }, [router]);

  const hasPermission = useCallback(
    (requiredPermission) => {
      if (!requiredPermission) return Boolean(user);
      if (!user) return false;
      if (permissions.includes("*")) return true;
      if (Array.isArray(requiredPermission)) {
        return requiredPermission.some((perm) => permissions.includes(perm));
      }
      return permissions.includes(requiredPermission);
    },
    [permissions, user]
  );

  const value = useMemo(
    () => ({
      user,
      permissions,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      refreshSession: loadSession,
      hasPermission,
    }),
    [user, permissions, isLoading, login, logout, loadSession, hasPermission]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
