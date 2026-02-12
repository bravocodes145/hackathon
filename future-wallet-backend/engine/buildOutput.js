const Decimal = require("decimal.js");

function buildOutput(state) {
  const timeline = state.timeline;
  const finalBalance = state.balance.toNumber();
  const expected = finalBalance;
  const p5 = new Decimal(expected).mul("0.9").toNumber();
  const p95 = new Decimal(expected).mul("1.1").toNumber();

  const bankruptcyProbability = finalBalance < 0 ? 1 : 0;

  const creditScoreEvolution = timeline.map((t) => t.credit_score);

  // --- financial_vibe ---
  const balances = timeline.map((t) => t.balance);
  const hasNegative = balances.some((b) => b < 0);
  const min = Math.min(...balances);
  const max = Math.max(...balances);
  const spread = max !== 0 ? (max - min) / Math.abs(max) : 0;

  let financialVibe;
  if (finalBalance < 0) {
    financialVibe = "Collapsing";
  } else if (spread > 0.2) {
    financialVibe = "Volatile";
  } else if (!hasNegative) {
    financialVibe = "Stable";
  } else {
    financialVibe = "Volatile";
  }

  // --- pet_state ---
  let petState;
  if (finalBalance < 0) {
    petState = "dead";
  } else if (financialVibe === "Volatile") {
    petState = "nervous";
  } else {
    petState = "happy";
  }

  return {
    final_balance_distribution: { expected, p5, p95 },
    bankruptcy_probability: bankruptcyProbability,
    credit_score_evolution: creditScoreEvolution,
    nav: state.nav.toNumber(),
    liquidity_ratio: state.liquidityRatio.toNumber(),
    financial_vibe: financialVibe,
    pet_state: petState,
    timeline,
  };
}

module.exports = buildOutput;
