"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/atoms/Button";
import { AppShell } from "@/components/templates/AppShell";
import { FullScreenState } from "@/components/templates/FullScreenState";
import { errorMessage } from "@/lib/api/errors";
import { useMe } from "@/lib/hooks/useAuth";
import { CurrentUserProvider } from "@/lib/hooks/useCurrentUser";

/** Session guard: everything under (dashboard) needs a signed-in user. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: user, error, refetch, isPending } = useMe();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (user === null) router.replace(pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(pathname)}`);
  }, [user, router, pathname]);

  if (error) {
    return (
      <FullScreenState>
        <div className="space-y-3 text-center">
          <p>{errorMessage(error, "Không kiểm tra được phiên đăng nhập.")}</p>
          <Button onPress={() => refetch()}>Thử lại</Button>
        </div>
      </FullScreenState>
    );
  }
  if (isPending || !user) return <FullScreenState />;
  return (
    <CurrentUserProvider value={user}>
      <AppShell user={user}>{children}</AppShell>
    </CurrentUserProvider>
  );
}
