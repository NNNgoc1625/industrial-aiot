"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersApi, type NewUser, type UserQuery } from "../api/users";
import type { User } from "../api/types";

export const useUsers = (params: UserQuery) =>
  useQuery({ queryKey: ["users", params], queryFn: () => usersApi.list(params), placeholderData: keepPreviousData });

function useUsersMutation<T>(fn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => client.invalidateQueries({ queryKey: ["users"] }) });
}

export const useCreateUser = () => useUsersMutation((data: NewUser) => usersApi.create(data));
export const useUpdateUser = () =>
  useUsersMutation(({ id, ...data }: { id: string } & Partial<Pick<User, "display_name" | "role" | "is_active">>) =>
    usersApi.update(id, data));
export const useResetPassword = () =>
  useUsersMutation(({ id, password }: { id: string; password: string }) => usersApi.resetPassword(id, password));
