"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface SimulationState {
  currentSimulationId: string | null;
  setSimulationId: (id: string | null) => void;
  loading: boolean;
  setLoading: (v: boolean) => void;
}

const SimulationContext = createContext<SimulationState | undefined>(undefined);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [currentSimulationId, setSimulationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <SimulationContext.Provider
      value={{ currentSimulationId, setSimulationId, loading, setLoading }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation must be used within SimulationProvider");
  return ctx;
}
