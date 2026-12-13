"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Select } from "./Select";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
  onPageSize?: (size: number) => void;
  sizes?: number[];
}

/** "1–20 / 134" with previous/next and an optional page-size dropdown. Pages are 0-based. */
export function Pagination({ page, pageSize, total, onPage, onPageSize, sizes = [20, 50, 100] }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? page * pageSize + 1 : 0;
  const to = Math.min(total, (page + 1) * pageSize);
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
      <span className="tabular-nums">{from}–{to} / {total.toLocaleString("vi-VN")}</span>
      <div className="flex-1" />
      {onPageSize && (
        <Select
          ariaLabel="Số dòng mỗi trang"
          className="w-32"
          options={sizes.map((size) => ({ id: String(size), label: `${size} / trang` }))}
          value={String(pageSize)}
          onChange={(value) => onPageSize(Number(value))}
        />
      )}
      <span className="tabular-nums">Trang {page + 1} / {pages}</span>
      <Button size="icon" aria-label="Trang trước" isDisabled={page === 0} onPress={() => onPage(page - 1)}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button size="icon" aria-label="Trang sau" isDisabled={page + 1 >= pages} onPress={() => onPage(page + 1)}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
