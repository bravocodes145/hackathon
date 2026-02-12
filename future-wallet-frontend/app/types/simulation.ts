export interface SimulationConfig {
  monthly_income: number;
  monthly_expenses: number;
  initial_balance: number;
  duration_days: number;
  seed: number;
  assets: AssetInput[];
  debts: DebtInput[];
}

export interface AssetInput {
  name: string;
  value: number;
  volatility: number;
  yield_rate: number;
  liquidity: boolean;
}

export interface DebtInput {
  principal: number;
  interest_rate: number;
  minimum_payment: number;
}

export interface SimulationResult {
  final_balance_distribution: {
    expected: number;
    p5: number;
    p95: number;
  };
  bankruptcy_probability: number;
  credit_score_evolution: number[];
  nav: number;
  liquidity_ratio: number;
  financial_vibe: string;
  pet_state: string;
  timeline: TimelinePoint[];
}

export interface TimelinePoint {
  day: number;
  balance: number;
  credit_score: number;
  nav: number;
}

export interface ComparisonResult {
  simA: SimulationResult;
  simB: SimulationResult;
  differences: {
    balance_diff: number;
    bankruptcy_diff: number;
    credit_diff: number;
  };
}

export interface SimulationSummary {
  id: string;
  hasResult: boolean;
  config: SimulationConfig;
}

export interface AIInsights {
  summary: string;
  risk_assessment: string;
  risk_level: "low" | "medium" | "high" | "critical";
  recommendations: string[];
  opportunities: string[];
  warnings: string[];
  score: number;
  score_label: string;
}

export interface AIComparisonNarrative {
  narrative: string;
  winner: "A" | "B" | "tie";
  winner_reason: string;
  key_differences: string[];
  recommendation: string;
}

export interface AIScenarioSuggestion {
  name: string;
  description: string;
  config: {
    monthly_income: number;
    monthly_expenses: number;
    initial_balance: number;
    duration_days: number;
    seed: number;
  };
}

export interface AIScenarioSuggestions {
  scenarios: AIScenarioSuggestion[];
}
