"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { initialState, type AppState } from "./types";

interface Store {
  state: AppState;
  update: (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

/**
 * All case data lives only in this browser tab's memory. Nothing is persisted:
 * closing or refreshing the tab erases it. (Privacy by design.)
 */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const update = useCallback<Store["update"]>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  }, []);
  const reset = useCallback(() => setState(initialState), []);
  const value = useMemo(() => ({ state, update, reset }), [state, update, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}
