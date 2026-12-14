"use client";
import { Timer } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Checkbox } from "@/components/molecules/Checkbox";
import { Modal } from "@/components/molecules/Modal";
import { Notice } from "@/components/molecules/Notice";
import { RangeField } from "@/components/molecules/RangeField";
import { Select } from "@/components/molecules/Select";
import { TextField } from "@/components/molecules/TextField";
import { errorMessage } from "@/lib/api/errors";
import type { TankSettings } from "@/lib/api/types";
import { formatNumber } from "@/lib/domain/format";
import { hasSeveralTanks, highestFoam, isOk, type TankView } from "@/lib/domain/tankView";
import { useUpdateTank } from "@/lib/hooks/useTanks";
import { HOLD_OPTIONS } from "./holdOptions";

const settingsOf = ({ source_id: _, ...rest }: TankView["settings"]): TankSettings => rest;

/** Tank name, area and alert rules (admin). Mounted only while open so the form starts from the saved values. */
export function ThresholdDialog({ tank, onClose }: { tank: TankView; onClose: () => void }) {
  const [form, setForm] = useState<TankSettings>(() => settingsOf(tank.settings));
  const update = useUpdateTank();
  const foam = highestFoam(tank);
  const set = <K extends keyof TankSettings>(key: K, value: TankSettings[K]) => setForm((f) => ({ ...f, [key]: value }));
  const save = () => update.mutate({ sourceId: tank.sourceId, settings: form }, { onSuccess: onClose });
  const holdOptions = HOLD_OPTIONS.some((o) => o.id === String(form.foam_hold_s))
    ? HOLD_OPTIONS
    : [...HOLD_OPTIONS, { id: String(form.foam_hold_s), label: `${form.foam_hold_s} giây` }];

  return (
    <Modal
      isOpen
      onOpenChange={(open) => !open && onClose()}
      title="Cài đặt bể và ngưỡng cảnh báo"
      description={tank.sourceId}
      footer={
        <>
          <Button variant="ghost" onPress={onClose}>Hủy</Button>
          <Button variant="primary" loading={update.isPending} onPress={save}>Lưu</Button>
        </>
      }
    >
      <div className="space-y-5 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Tên bể" placeholder={tank.sourceId} value={form.name ?? ""} onChange={(v) => set("name", v)} maxLength={100} />
          <TextField label="Khu vực" placeholder="VD: Khu A" value={form.area ?? ""} onChange={(v) => set("area", v)} maxLength={100} />
        </div>
        <RangeField
          label="Bọt phủ mặt bể vượt"
          value={form.foam_threshold_pct}
          onChange={(v) => set("foam_threshold_pct", v)}
          hint={`Hiện tại${hasSeveralTanks(tank) ? " (bể cao nhất)" : ""}: ${isOk(foam) ? `${formatNumber(foam?.foam_coverage_pct)}%` : "chưa xác định"}`}
        />
        <Select label="Kéo dài ít nhất" icon={Timer} options={holdOptions} value={String(form.foam_hold_s)} onChange={(v) => set("foam_hold_s", Number(v))} />
        <Checkbox isSelected={form.colour_alerts} onChange={(v) => set("colour_alerts", v)}>Đưa sự kiện &quot;Đổi màu nước&quot; vào Cảnh báo</Checkbox>
        <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
          Backend so % bọt (lưu mỗi 10 s) với ngưỡng này để tạo cảnh báo <span className="font-mono">foam_high</span>, kèm ảnh lúc vượt ngưỡng. Vùng đo và độ nhạy tràn vẫn nằm trong file cấu hình CV.
        </p>
        {update.error && <Notice tone="danger">{errorMessage(update.error)}</Notice>}
      </div>
    </Modal>
  );
}
