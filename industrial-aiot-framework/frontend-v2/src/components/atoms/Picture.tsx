"use client";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

/** Image from the API with a striped placeholder while missing or broken (camera offline, expired evidence). */
export function Picture({ src, alt, className, fallback = "Chưa có ảnh" }: { src: string | null; alt: string; className?: string; fallback?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const broken = !src || failedSrc === src;
  return (
    <div className={cn("relative overflow-hidden bg-[repeating-linear-gradient(135deg,#1f323d_0_12px,#223744_12px_24px)]", className)}>
      {broken ? (
        <div className="absolute inset-0 grid place-items-center text-xs text-slate-400">
          <span className="flex items-center gap-2"><ImageOff className="h-4 w-4" />{fallback}</span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- live API image, not a static asset
        <img src={src} alt={alt} className="h-full w-full object-cover" onError={() => setFailedSrc(src)} />
      )}
    </div>
  );
}
