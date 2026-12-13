"use client";
import { ChangePasswordForm } from "@/components/organisms/profile/ChangePasswordForm";
import { ProfileCard } from "@/components/organisms/profile/ProfileCard";
import { SessionList } from "@/components/organisms/profile/SessionList";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";

export default function ProfilePage() {
  const user = useCurrentUser();
  return (
    <div className="grid max-w-5xl items-start gap-6 lg:grid-cols-2">
      <ProfileCard user={user} />
      <ChangePasswordForm />
      <SessionList />
    </div>
  );
}
