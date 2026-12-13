"use client";
import { useQuery } from "@tanstack/react-query";
import { systemApi } from "../api/system";

export const useSystemStatus = () =>
  useQuery({ queryKey: ["system"], queryFn: systemApi.status, refetchInterval: 10_000 });
