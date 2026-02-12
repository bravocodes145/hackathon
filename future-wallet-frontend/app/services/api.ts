import axios, { AxiosError } from "axios";
import type {
  SimulationConfig,
  SimulationResult,
  ComparisonResult,
  SimulationSummary,
  AIInsights,
  AIComparisonNarrative,
  AIScenarioSuggestions,
} from "@/app/types/simulation";

const api = axios.create({
  baseURL: "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

function unwrap(error: unknown): never {
  const axErr = error as AxiosError<{ detail?: string; error?: string }>;
  const message =
    axErr.response?.data?.detail ??
    axErr.response?.data?.error ??
    axErr.message ??
    "Unknown error";
  throw new Error(message);
}

export async function createSimulation(
  config: SimulationConfig
): Promise<{ id: string }> {
  try {
    const { data } = await api.post<{ id: string }>("/simulate", config);
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function runSimulation(id: string): Promise<SimulationResult> {
  try {
    const { data } = await api.post<SimulationResult>(`/simulate/${id}/run`);
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function getResults(id: string): Promise<SimulationResult> {
  try {
    const { data } = await api.get<SimulationResult>(`/results/${id}`);
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function compareSimulations(
  simA: string,
  simB: string
): Promise<ComparisonResult> {
  try {
    const { data } = await api.post<ComparisonResult>("/compare", {
      sim_a: simA,
      sim_b: simB,
    });
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function branchSimulation(
  parentId: string,
  overrides: { monthly_income: number; monthly_expenses: number }
): Promise<{ id: string }> {
  try {
    const { data } = await api.post<{ id: string }>(
      `/simulate/${parentId}/branch`,
      overrides
    );
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function listSimulations(): Promise<SimulationSummary[]> {
  try {
    const { data } = await api.get<SimulationSummary[]>("/simulate");
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function getAIInsights(simulationId: string): Promise<AIInsights> {
  try {
    const { data } = await api.post<AIInsights>("/ai/insights", {
      simulation_id: simulationId,
    });
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function getAIComparisonNarrative(
  simA: string,
  simB: string
): Promise<AIComparisonNarrative> {
  try {
    const { data } = await api.post<AIComparisonNarrative>("/ai/compare", {
      sim_a: simA,
      sim_b: simB,
    });
    return data;
  } catch (err) {
    return unwrap(err);
  }
}

export async function getAIScenarioSuggestions(
  simulationId: string
): Promise<AIScenarioSuggestions> {
  try {
    const { data } = await api.post<AIScenarioSuggestions>("/ai/suggest", {
      simulation_id: simulationId,
    });
    return data;
  } catch (err) {
    return unwrap(err);
  }
}
