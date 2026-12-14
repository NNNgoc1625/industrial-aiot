"use client";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { KeyValueList } from "@/components/molecules/KeyValueList";
import { foamOnlyPerTank, type TankView } from "@/lib/domain/tankView";
import { holdLabel } from "./holdOptions";

export function TankThresholdCard({ tank, onEdit }: { tank: TankView; onEdit?: () => void }) {
  const { settings } = tank;
  return (
    <Card>
      <CardHeader
        title="Ngưỡng cảnh báo"
        actions={onEdit && <button type="button" onClick={onEdit} className="text-xs font-medium text-brand-700 hover:underline">Sửa</button>}
      />
      <KeyValueList
        className="px-5 pb-4"
        items={[
          ["Bọt vượt", `${settings.foam_threshold_pct}% trong ${holdLabel(settings.foam_hold_s).toLowerCase()}`],
          ['"Đổi màu nước" vào Cảnh báo', settings.colour_alerts ? "Bật" : "Tắt"],
        ]}
      />
      {foamOnlyPerTank(tank) && (
        <p className="px-5 pb-4 text-xs text-slate-400">Ngưỡng bọt dùng chung cho mọi bể của camera để tô màu. Hệ thống chưa tạo cảnh báo bọt riêng từng bể.</p>
      )}
    </Card>
  );
}
