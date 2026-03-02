"use client";

import { useQuery } from "@tanstack/react-query";

type RoleResponse = {
  configured: boolean;
  authenticated: boolean;
  role: "USER" | "ADMIN" | null;
  userId: string | null;
  email: string | null;
};

async function fetchUserRole(): Promise<RoleResponse> {
  const response = await fetch("/api/auth/role", {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("No se pudo consultar el rol del usuario.");
  }

  return response.json();
}

export function useUserRole() {
  const query = useQuery({
    queryKey: ["auth", "role"],
    queryFn: fetchUserRole,
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    retry: 1,
  });

  return {
    ...query,
    role: query.data?.role ?? null,
    isAdmin: query.data?.role === "ADMIN",
    isAuthenticated: query.data?.authenticated === true,
    isSupabaseConfigured: query.data?.configured === true,
  };
}
