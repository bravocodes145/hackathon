const Decimal = require("decimal.js");
const SimulationState = require("./SimulationState");
const SeededRandom = require("../utils/random");

const D30 = new Decimal(30);
const D365 = new Decimal(365);
const ZERO = new Decimal(0);
const ONE = new Decimal(1);

class SimulationEngine {
  constructor(config) {
    this.config = config;
    this.state = new SimulationState(config);
    this.rng = new SeededRandom(config.seed);
    this.dailyIncome = new Decimal(config.monthly_income).div(D30);
    this.dailyExpenses = new Decimal(config.monthly_expenses).div(D30);
  }

  run() {
    const { state } = this;
    const days = this.config.duration_days;

    for (let d = 1; d <= days; d++) {
      state.day = d;

      // 1. Daily income
      state.balance = state.balance.plus(this.dailyIncome);

      // 2. Daily expenses
      state.balance = state.balance.minus(this.dailyExpenses);

      // 3. Update assets
      for (const asset of state.assets) {
        // Volatility shock (normal distributed around 0)
        const shock = new Decimal(this.rng.normal(0, asset.volatility.toNumber()));
        asset.value = asset.value.mul(ONE.plus(shock));
        if (asset.value.lt(ZERO)) asset.value = ZERO;

        // Daily yield
        const dailyYield = asset.value.mul(asset.yield_rate).div(D365);
        asset.value = asset.value.plus(dailyYield);
      }

      // 4. Daily debt interest
      for (const debt of state.debts) {
        if (debt.principal.lte(ZERO)) continue;
        const dailyInterest = debt.principal.mul(debt.interest_rate).div(D365);
        debt.principal = debt.principal.plus(dailyInterest);
      }

      // 5. Deduct minimum payments
      for (const debt of state.debts) {
        if (debt.principal.lte(ZERO)) continue;
        const payment = Decimal.min(debt.minimum_payment.div(D30), debt.principal);
        debt.principal = debt.principal.minus(payment);
        state.balance = state.balance.minus(payment);
      }

      // 6. Update credit score
      const totalDebt = state.debts.reduce((sum, d) => sum.plus(d.principal), ZERO);
      const totalAssets = state.assets.reduce((sum, a) => sum.plus(a.value), ZERO);
      const debtRatio = totalAssets.gt(ZERO) ? totalDebt.div(totalAssets) : ZERO;

      if (state.balance.lt(ZERO)) {
        // Penalize negative balance
        state.creditScore = Decimal.max(new Decimal(300), state.creditScore.minus(new Decimal("0.5")));
      } else if (debtRatio.gt(new Decimal("0.8"))) {
        // High debt ratio
        state.creditScore = Decimal.max(new Decimal(300), state.creditScore.minus(new Decimal("0.3")));
      } else {
        // Stable — slight increase
        state.creditScore = Decimal.min(new Decimal(850), state.creditScore.plus(new Decimal("0.1")));
      }

      // 7. Compute NAV
      state.nav = state.balance.plus(totalAssets).minus(totalDebt);

      // 8. Compute liquidity ratio
      const liquidAssets = state.assets
        .filter((a) => a.liquidity)
        .reduce((sum, a) => sum.plus(a.value), ZERO);
      state.liquidityRatio = totalAssets.gt(ZERO) ? liquidAssets.div(totalAssets) : ZERO;

      // 9. Record timeline snapshot
      state.recordTimeline();
    }

    return state;
  }
}

module.exports = SimulationEngine;
