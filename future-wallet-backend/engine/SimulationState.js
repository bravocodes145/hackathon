const Decimal = require("decimal.js");

class SimulationState {
  constructor(config) {
    this.balance = new Decimal(config.initial_balance);
    this.creditScore = new Decimal(650);
    this.day = 0;
    this.nav = new Decimal(0);
    this.liquidityRatio = new Decimal(0);
    this.timeline = [];

    this.assets = config.assets.map((a) => ({
      name: a.name,
      value: new Decimal(a.value),
      volatility: new Decimal(a.volatility),
      yield_rate: new Decimal(a.yield_rate),
      liquidity: a.liquidity,
    }));

    this.debts = config.debts.map((d) => ({
      principal: new Decimal(d.principal),
      interest_rate: new Decimal(d.interest_rate),
      minimum_payment: new Decimal(d.minimum_payment),
    }));
  }

  snapshot() {
    return {
      day: this.day,
      balance: this.balance.toNumber(),
      credit_score: this.creditScore.toNumber(),
      nav: this.nav.toNumber(),
    };
  }

  recordTimeline() {
    this.timeline.push(this.snapshot());
  }
}

module.exports = SimulationState;
