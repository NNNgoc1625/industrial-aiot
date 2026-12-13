import { Waves } from "lucide-react";
import { Brand } from "../layout/Brand";

const FEATURES = [
  { title: "% bọt", hint: "2 lần/giây", className: "text-brand-500" },
  { title: "Tràn bể", hint: "ảnh + clip", className: "text-red-400" },
  { title: "Vật lạ", hint: "YOLO", className: "text-amber-400" },
];

export function LoginHero() {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-900 p-12 text-white lg:flex">
      <Brand />
      <div className="max-w-md">
        <h1 className="text-3xl leading-tight font-semibold">Theo dõi bọt, tràn bể và vật lạ bằng camera, theo thời gian thực.</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">Mỗi cảnh báo kèm ảnh và đoạn clip bằng chứng. Người vận hành xác nhận và xử lý ngay trên hệ thống.</p>
        <div className="mt-8 grid grid-cols-3 gap-3 text-sm">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-lg bg-white/5 p-3">
              <div className={`font-semibold ${f.className}`}>{f.title}</div>
              <div className="mt-1 text-xs text-slate-400">{f.hint}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="text-xs text-slate-500">Đồ án Kỹ thuật Máy tính · HCMUT</div>
      <Waves className="absolute -right-24 -bottom-24 h-96 w-96 text-white/[.03]" />
    </div>
  );
}
