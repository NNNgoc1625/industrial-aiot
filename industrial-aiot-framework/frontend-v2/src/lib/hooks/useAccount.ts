"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth";

export const useSessions = () => useQuery({ queryKey: ["sessions"], queryFn: authApi.sessions });

export function useSessionActions() {
  const client = useQueryClient();
  const done = () => client.invalidateQueries({ queryKey: ["sessions"] });
  return {
    revoke: useMutation({ mutationFn: authApi.revokeSession, onSuccess: done }),
    revokeOthers: useMutation({ mutationFn: authApi.revokeOthers, onSuccess: done }),
    changePassword: useMutation({
      mutationFn: ({ current, next }: { current: string; next: string }) => authApi.changePassword(current, next),
      onSuccess: done,
    }),
  };
}
