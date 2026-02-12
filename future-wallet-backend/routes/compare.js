const express = require("express");
const router = express.Router();

const { getResult } = require("../store");

function diff(a, b) {
  return a - b;
}

function buildResponse(a, b) {
  const lastCreditA = a.credit_score_evolution[a.credit_score_evolution.length - 1] ?? 0;
  const lastCreditB = b.credit_score_evolution[b.credit_score_evolution.length - 1] ?? 0;

  return {
    simA: a,
    simB: b,
    differences: {
      balance_diff: diff(a.final_balance_distribution.expected, b.final_balance_distribution.expected),
      bankruptcy_diff: diff(a.bankruptcy_probability, b.bankruptcy_probability),
      credit_diff: diff(lastCreditA, lastCreditB),
    },
  };
}

router.post("/", (req, res) => {
  const { sim_a: simA, sim_b: simB } = req.body || {};
  if (!simA || !simB) {
    return res.status(400).json({ error: "sim_a and sim_b are required" });
  }
  try {
    const a = getResult(simA);
    const b = getResult(simB);
    res.json(buildResponse(a, b));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(404).json({ error: message });
  }
});

router.get("/:simA/:simB", (req, res) => {
  const { simA, simB } = req.params;
  try {
    const a = getResult(simA);
    const b = getResult(simB);
    res.json(buildResponse(a, b));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(404).json({ error: message });
  }
});

module.exports = router;
