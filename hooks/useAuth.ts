"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminUser, AuthApiResponse } from "@/types/admin";

interface UseAuthOptions {
  /** Redirect here when /api/auth/me reports the user is not authenticated. */
  redirectTo?: string;
  /** Redirect here when the user is already authenticated (e.g. on /admin/login). */
  redirectIfAuthenticated?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

export function useAuth(options: UseAuthOptions = {}) {
  const { redirectTo, redirectIfAuthenticated } = options;
  const router = useRouter();

  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSession = useCallback(async (): Promise<AdminUser | null> => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        setAdmin(null);
        return null;
      }

      const result = (await response.json()) as AuthApiResponse<AdminUser>;
      if (result.success && result.data) {
        setAdmin(result.data);
        setError(null);
        return result.data;
      }

      setAdmin(null);
      return null;
    } catch {
      setAdmin(null);
      setError("Failed to verify session");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function verify() {
      const user = await fetchSession();
      if (!active) return;

      if (!user && redirectTo) {
        router.replace(redirectTo);
      } else if (user && redirectIfAuthenticated) {
        router.replace(redirectIfAuthenticated);
      }
    }

    void verify();

    return () => {
      active = false;
    };
  }, [fetchSession, redirectIfAuthenticated, redirectTo, router]);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthApiResponse<AdminUser>> => {
      setError(null);

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(credentials),
        });

        const result = (await response.json()) as AuthApiResponse<AdminUser>;

        if (!response.ok || !result.success || !result.data) {
          const message = result.message || "Invalid email or password";
          setError(message);
          return { success: false, message };
        }

        setAdmin(result.data);
        return result;
      } catch {
        const message = "Unable to sign in. Please try again.";
        setError(message);
        return { success: false, message };
      }
    },
    []
  );

  const logout = useCallback(
    async (redirectPath = "/admin/login") => {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });
      } finally {
        setAdmin(null);
        setError(null);
        if (redirectPath) {
          router.replace(redirectPath);
        }
      }
    },
    [router]
  );

  return {
    admin,
    loading,
    error,
    isAuthenticated: Boolean(admin),
    login,
    logout,
    refreshAuth: fetchSession,
  };
}

export default useAuth;
