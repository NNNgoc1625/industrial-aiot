/** Shared colour tones; every badge, dot and icon tile picks one of these. */
export type Tone = "danger" | "warning" | "orange" | "violet" | "success" | "info" | "neutral" | "brand";

export const toneSoft: Record<Tone, string> = {
  danger: "bg-red-50 text-red-700 ring-red-200",
  warning: "bg-amber-50 text-amber-700 ring-amber-200",
  orange: "bg-orange-50 text-orange-700 ring-orange-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
  neutral: "bg-slate-100 text-slate-700 ring-slate-300",
  brand: "bg-brand-50 text-brand-700 ring-brand-200",
};

export const toneSolid: Record<Tone, string> = {
  danger: "bg-red-600 text-white",
  warning: "bg-amber-400 text-amber-950",
  orange: "bg-orange-500 text-white",
  violet: "bg-violet-600 text-white",
  success: "bg-emerald-600 text-white",
  info: "bg-sky-600 text-white",
  neutral: "bg-slate-600 text-white",
  brand: "bg-brand-700 text-white",
};

export const toneDot: Record<Tone, string> = {
  danger: "bg-red-500",
  warning: "bg-amber-400",
  orange: "bg-orange-500",
  violet: "bg-violet-500",
  success: "bg-emerald-500",
  info: "bg-sky-500",
  neutral: "bg-slate-400",
  brand: "bg-brand-500",
};
