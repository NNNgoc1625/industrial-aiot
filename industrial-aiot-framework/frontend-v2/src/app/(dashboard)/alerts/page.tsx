"use client";
import { Suspense } from "react";
import { AlertInbox } from "@/components/organisms/alerts/AlertInbox";

export default function AlertsPage() {
  return (
    <Suspense>
      <AlertInbox />
    </Suspense>
  );
}
