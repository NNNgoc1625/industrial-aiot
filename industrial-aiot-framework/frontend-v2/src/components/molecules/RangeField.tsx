"use client";
import { Label, Slider, SliderOutput, SliderThumb, SliderTrack } from "react-aria-components";

interface RangeFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  unit?: string;
  hint?: React.ReactNode;
}

/** Labelled slider with the value on the right (foam threshold). */
export function RangeField({ label, value, onChange, minValue = 1, maxValue = 100, unit = "%", hint }: RangeFieldProps) {
  return (
    <Slider value={value} onChange={onChange} minValue={minValue} maxValue={maxValue} className="block text-sm">
      <div className="flex font-medium">
        <Label>{label}</Label>
        <SliderOutput className="ml-auto text-brand-700">{({ state }) => `${state.values[0]}${unit}`}</SliderOutput>
      </div>
      <SliderTrack className="relative mt-3 h-5 w-full">
        {({ state }) => (
          <>
            <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-slate-200" />
            <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-600" style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
            <SliderThumb className="top-1/2 h-5 w-5 rounded-full border-2 border-brand-700 bg-white shadow outline-none data-dragging:scale-110 data-focus-visible:ring-2 data-focus-visible:ring-brand-500/40" />
          </>
        )}
      </SliderTrack>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </Slider>
  );
}
