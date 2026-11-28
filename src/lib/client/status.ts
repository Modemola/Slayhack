"use client";

import { useEffect, useState } from "react";

export interface ProviderStatus {
  configured: boolean;
  provider?: "claude" | "gemini";
  label?: string;
  models?: Record<string, string>;
  dataNote?: string;
}

let cache: Promise<ProviderStatus> | null = null;

export function useProviderStatus(): ProviderStatus | null {
  const [s, setS] = useState<ProviderStatus | null>(null);
  useEffect(() => {
    cache ??= fetch("/api/status", { cache: "no-store" })
      .then((r) => r.json() as Promise<ProviderStatus>)
      .catch(() => ({ configured: false }));
    let live = true;
    void cache.then((v) => live && setS(v));
    return () => {
      live = false;
    };
  }, []);
  return s;
}
