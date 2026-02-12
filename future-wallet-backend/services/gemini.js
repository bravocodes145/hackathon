const { GoogleGenerativeAI } = require("@google/generative-ai");

const API_KEY = process.env.GEMINI_API_KEY || "";

let genAI = null;
let model = null;

function getModel() {
  if (!API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  }
  return model;
}

/**
 * Generate AI-powered financial insights from simulation results.
 */
async function generateInsights(simulationResult, config) {
  const m = getModel();

  const prompt = `You are an expert financial advisor AI analyzing a personal finance simulation. Based on the following simulation data, provide actionable financial insights.

SIMULATION CONFIGURATION:
- Monthly Income: $${config.monthly_income}
- Monthly Expenses: $${config.monthly_expenses}
- Initial Balance: $${config.initial_balance}
- Simulation Duration: ${config.duration_days} days
- Assets: ${JSON.stringify(config.assets)}
- Debts: ${JSON.stringify(config.debts)}

SIMULATION RESULTS:
- Expected Final Balance: $${simulationResult.final_balance_distribution.expected.toFixed(2)}
- 5th Percentile (Worst Case): $${simulationResult.final_balance_distribution.p5.toFixed(2)}
- 95th Percentile (Best Case): $${simulationResult.final_balance_distribution.p95.toFixed(2)}
- Bankruptcy Probability: ${(simulationResult.bankruptcy_probability * 100).toFixed(2)}%
- Final Credit Score: ${simulationResult.credit_score_evolution[simulationResult.credit_score_evolution.length - 1]?.toFixed(0) ?? "N/A"}
- Net Asset Value (NAV): $${simulationResult.nav.toFixed(2)}
- Liquidity Ratio: ${(simulationResult.liquidity_ratio * 100).toFixed(1)}%
- Financial Vibe: ${simulationResult.financial_vibe}
- Savings Rate: ${(((config.monthly_income - config.monthly_expenses) / config.monthly_income) * 100).toFixed(1)}%

Respond with ONLY valid JSON in this exact format (no markdown, no code fences):
{
  "summary": "A 2-3 sentence high-level summary of the financial outlook.",
  "risk_assessment": "A 2-3 sentence risk analysis.",
  "risk_level": "low | medium | high | critical",
  "recommendations": [
    "Specific actionable recommendation 1",
    "Specific actionable recommendation 2",
    "Specific actionable recommendation 3",
    "Specific actionable recommendation 4"
  ],
  "opportunities": [
    "Growth opportunity 1",
    "Growth opportunity 2"
  ],
  "warnings": [
    "Warning about potential risks (if any)"
  ],
  "score": 75,
  "score_label": "A brief label like 'Good' or 'Needs Attention'"
}

The "score" should be 0-100 representing overall financial health. Be specific and data-driven in your analysis.`;

  const result = await m.generateContent(prompt);
  const text = result.response.text().trim();

  // Strip markdown code fences if present
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      summary: text,
      risk_assessment: "Unable to parse structured response.",
      risk_level: "medium",
      recommendations: ["Review simulation parameters and re-run analysis."],
      opportunities: [],
      warnings: [],
      score: 50,
      score_label: "Pending",
    };
  }
}

/**
 * Generate a narrative comparison of two simulation results.
 */
async function generateComparisonNarrative(resultA, resultB, configA, configB) {
  const m = getModel();

  const prompt = `You are an expert financial advisor comparing two personal finance simulation scenarios side by side. Generate a clear, data-driven comparison narrative.

SCENARIO A:
- Config: Income $${configA.monthly_income}/mo, Expenses $${configA.monthly_expenses}/mo, Initial Balance $${configA.initial_balance}
- Expected Balance: $${resultA.final_balance_distribution.expected.toFixed(2)}
- Bankruptcy Probability: ${(resultA.bankruptcy_probability * 100).toFixed(2)}%
- NAV: $${resultA.nav.toFixed(2)}
- Liquidity Ratio: ${(resultA.liquidity_ratio * 100).toFixed(1)}%
- Financial Vibe: ${resultA.financial_vibe}

SCENARIO B:
- Config: Income $${configB.monthly_income}/mo, Expenses $${configB.monthly_expenses}/mo, Initial Balance $${configB.initial_balance}
- Expected Balance: $${resultB.final_balance_distribution.expected.toFixed(2)}
- Bankruptcy Probability: ${(resultB.bankruptcy_probability * 100).toFixed(2)}%
- NAV: $${resultB.nav.toFixed(2)}
- Liquidity Ratio: ${(resultB.liquidity_ratio * 100).toFixed(1)}%
- Financial Vibe: ${resultB.financial_vibe}

Respond with ONLY valid JSON in this exact format (no markdown, no code fences):
{
  "narrative": "A 3-4 sentence narrative comparing both scenarios.",
  "winner": "A" or "B" or "tie",
  "winner_reason": "One sentence explaining why the winning scenario is better.",
  "key_differences": [
    "Key difference 1",
    "Key difference 2",
    "Key difference 3"
  ],
  "recommendation": "A 2-sentence recommendation on which path to take and why."
}`;

  const result = await m.generateContent(prompt);
  const text = result.response.text().trim();
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      narrative: text,
      winner: "tie",
      winner_reason: "Unable to determine a clear winner from the data.",
      key_differences: [],
      recommendation: "Review both scenarios manually for a more detailed analysis.",
    };
  }
}

/**
 * Generate smart scenario suggestions based on user's current financial situation.
 */
async function generateScenarioSuggestions(config) {
  const m = getModel();

  const prompt = `You are a financial planning AI. Based on the user's current financial profile, suggest 3 alternative simulation scenarios they should explore to optimize their financial future.

CURRENT PROFILE:
- Monthly Income: $${config.monthly_income}
- Monthly Expenses: $${config.monthly_expenses}
- Initial Balance: $${config.initial_balance}
- Assets: ${JSON.stringify(config.assets)}
- Debts: ${JSON.stringify(config.debts)}

Respond with ONLY valid JSON in this exact format (no markdown, no code fences):
{
  "scenarios": [
    {
      "name": "Scenario name (e.g. 'Aggressive Saver')",
      "description": "One sentence explaining this scenario.",
      "config": {
        "monthly_income": <number>,
        "monthly_expenses": <number>,
        "initial_balance": ${config.initial_balance},
        "duration_days": 365,
        "seed": 42
      }
    },
    {
      "name": "Second scenario name",
      "description": "One sentence explaining this scenario.",
      "config": {
        "monthly_income": <number>,
        "monthly_expenses": <number>,
        "initial_balance": ${config.initial_balance},
        "duration_days": 365,
        "seed": 42
      }
    },
    {
      "name": "Third scenario name",
      "description": "One sentence explaining this scenario.",
      "config": {
        "monthly_income": <number>,
        "monthly_expenses": <number>,
        "initial_balance": ${config.initial_balance},
        "duration_days": 365,
        "seed": 42
      }
    }
  ]
}

Keep the suggestions realistic and based on the user's actual financial numbers. Adjust income/expenses within reasonable bounds (±30%).`;

  const result = await m.generateContent(prompt);
  const text = result.response.text().trim();
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    return { scenarios: [] };
  }
}

module.exports = {
  generateInsights,
  generateComparisonNarrative,
  generateScenarioSuggestions,
};
