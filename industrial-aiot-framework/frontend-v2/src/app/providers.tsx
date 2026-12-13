"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RouterProvider } from "react-aria-components";
import { setSessionExpiredHandler } from "@/lib/api/http";

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 2000, refetchOnWindowFocus: true, retry: 1 } } }),
  );
  // Refresh token rejected: forget the user, the dashboard guard then sends them to /login.
  useEffect(() => setSessionExpiredHandler(() => client.setQueryData(["me"], null)), [client]);
  return (
    <QueryClientProvider client={client}>
      <RouterProvider navigate={router.push}>{children}</RouterProvider>
    </QueryClientProvider>
  );
}
