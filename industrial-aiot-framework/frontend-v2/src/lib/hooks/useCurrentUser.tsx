"use client";
import { createContext, useContext } from "react";
import type { User } from "../api/types";

const CurrentUser = createContext<User | null>(null);

export const CurrentUserProvider = CurrentUser.Provider;

/** Signed-in user; only valid below the dashboard layout, which renders after the session check. */
export function useCurrentUser(): User {
  const user = useContext(CurrentUser);
  if (!user) throw new Error("useCurrentUser outside the dashboard layout");
  return user;
}
