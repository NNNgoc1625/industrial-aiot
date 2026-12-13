"use client";
import { OpenAlertsCard } from "@/components/organisms/alerts/OpenAlertsCard";
import { OverviewKpis } from "@/components/organisms/overview/OverviewKpis";
import { FoamOverviewCard } from "@/components/organisms/tanks/FoamOverviewCard";
import { TankGrid } from "@/components/organisms/tanks/TankGrid";
import { TwoColumn } from "@/components/templates/TwoColumn";
import { useTankViews } from "@/lib/hooks/useTanks";

export default function OverviewPage() {
  const { tanks, isLoading, error } = useTankViews();
  return (
    <>
      <OverviewKpis tanks={tanks} />
      <TwoColumn
        className="mt-6"
        stickySide
        main={<TankGrid tanks={tanks} isLoading={isLoading} error={error} />}
        side={<><OpenAlertsCard /><FoamOverviewCard tanks={tanks} /></>}
      />
    </>
  );
}
