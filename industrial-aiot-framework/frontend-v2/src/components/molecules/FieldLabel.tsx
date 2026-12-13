import { FieldError, Label, Text } from "react-aria-components";
import { labelStyles } from "./fieldStyles";

/** Label + optional hint + validation message shared by TextField, Select and NumberField. */
export function FieldLabel({ label }: { label?: string }) {
  return label ? <Label className={labelStyles}>{label}</Label> : null;
}

export function FieldHelp({ hint, error }: { hint?: string; error?: string }) {
  return (
    <>
      {hint && <Text slot="description" className="mt-1 block text-xs text-slate-500">{hint}</Text>}
      <FieldError className="mt-1 block text-xs text-red-600">{error}</FieldError>
    </>
  );
}
