"use client";
import { Search, X } from "lucide-react";
import { Button, Input, SearchField as AriaSearchField } from "react-aria-components";
import { cn } from "@/lib/cn";
import { controlStyles } from "./fieldStyles";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export function SearchField({ value, onChange, placeholder = "Tìm kiếm…", label = "Tìm kiếm", className }: SearchFieldProps) {
  return (
    <AriaSearchField aria-label={label} value={value} onChange={onChange} className={cn("group relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <Input placeholder={placeholder} className={controlStyles("pr-8 pl-9 [&::-webkit-search-cancel-button]:hidden")} />
      <Button className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 group-data-empty:hidden data-hovered:text-slate-700">
        <X className="h-3.5 w-3.5" />
      </Button>
    </AriaSearchField>
  );
}
