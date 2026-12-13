import { CameraTable } from "@/components/organisms/system/CameraTable";
import { EventCountsCard } from "@/components/organisms/system/EventCountsCard";
import { ServiceCards } from "@/components/organisms/system/ServiceCards";

export default function SystemPage() {
  return (
    <>
      <ServiceCards />
      <CameraTable />
      <div className="mt-6 max-w-3xl">
        <EventCountsCard />
      </div>
    </>
  );
}
