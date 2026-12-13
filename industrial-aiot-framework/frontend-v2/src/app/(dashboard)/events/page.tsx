import type { Metadata } from "next";
import { EventHistory } from "@/components/organisms/events/EventHistory";

export const metadata: Metadata = { title: "Lịch sử sự kiện" };

export default function EventsPage() {
  return <EventHistory />;
}
