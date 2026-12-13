"use client";
import { Label, Radio, RadioGroup } from "react-aria-components";

interface RadioCardsProps<K extends string> {
  label: string;
  options: { id: K; label: string; hint: string }[];
  value: K;
  onChange: (value: K) => void;
}

/** Choice between a few options shown as bordered cards (role picker). */
export function RadioCards<K extends string>({ label, options, value, onChange }: RadioCardsProps<K>) {
  return (
    <RadioGroup value={value} onChange={(v) => onChange(v as K)} className="block">
      <Label className="mb-1.5 block text-xs font-medium text-slate-600">{label}</Label>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {options.map((option) => (
          <Radio
            key={option.id}
            value={option.id}
            className="cursor-default rounded-lg border border-slate-200 p-3 outline-none data-focus-visible:ring-2 data-focus-visible:ring-brand-500 data-selected:border-brand-600 data-selected:bg-brand-50/50 data-selected:ring-1 data-selected:ring-brand-600"
          >
            <b className="font-medium">{option.label}</b>
            <div className="mt-1 text-xs text-slate-500">{option.hint}</div>
          </Radio>
        ))}
      </div>
    </RadioGroup>
  );
}
