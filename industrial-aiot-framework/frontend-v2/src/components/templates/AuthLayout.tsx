import { LoginHero } from "@/components/organisms/auth/LoginHero";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <LoginHero />
      <div className="flex items-center justify-center p-8">{children}</div>
    </div>
  );
}
