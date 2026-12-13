"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { LoginForm } from "@/components/organisms/auth/LoginForm";
import { AuthLayout } from "@/components/templates/AuthLayout";
import { useMe } from "@/lib/hooks/useAuth";

/** Only same-site paths are accepted as the page to return to. */
const safeNext = (value: string | null) => (value && value.startsWith("/") && !value.startsWith("//") ? value : "/");

function LoginPageInner() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { data: user } = useMe();
  useEffect(() => {
    if (user) router.replace(next);
  }, [user, router, next]);
  return <LoginForm onSuccess={() => router.replace(next)} />;
}

export default function LoginPage() {
  return (
    <AuthLayout>
      <Suspense>
        <LoginPageInner />
      </Suspense>
    </AuthLayout>
  );
}
