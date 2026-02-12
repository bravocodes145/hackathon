const express = require("express");
const router = express.Router();

const { getResult, getSimulation } = require("../store");
const {
  generateInsights,
  generateComparisonNarrative,
  generateScenarioSuggestions,
} = require("../services/gemini");

// POST /ai/insights  — body: { simulation_id }
router.post("/insights", async (req, res) => {
  const { simulation_id } = req.body || {};
  if (!simulation_id) {
    return res.status(400).json({ error: "simulation_id is required" });
  }

  try {
    const result = getResult(simulation_id);
    const { config } = getSimulation(simulation_id);
    const insights = await generateInsights(result, config);
    res.json(insights);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = /not found|no results|GEMINI_API_KEY/i.test(message) ? 400 : 500;
    res.status(status).json({ error: message });
  }
});

// POST /ai/compare  — body: { sim_a, sim_b }
router.post("/compare", async (req, res) => {
  const { sim_a, sim_b } = req.body || {};
  if (!sim_a || !sim_b) {
    return res.status(400).json({ error: "sim_a and sim_b are required" });
  }

  try {
    const resultA = getResult(sim_a);
    const resultB = getResult(sim_b);
    const { config: configA } = getSimulation(sim_a);
    const { config: configB } = getSimulation(sim_b);
    const narrative = await generateComparisonNarrative(resultA, resultB, configA, configB);
    res.json(narrative);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = /not found|no results|GEMINI_API_KEY/i.test(message) ? 400 : 500;
    res.status(status).json({ error: message });
  }
});

// POST /ai/suggest  — body: { simulation_id }
router.post("/suggest", async (req, res) => {
  const { simulation_id } = req.body || {};
  if (!simulation_id) {
    return res.status(400).json({ error: "simulation_id is required" });
  }

  try {
    const { config } = getSimulation(simulation_id);
    const suggestions = await generateScenarioSuggestions(config);
    res.json(suggestions);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = /not found|GEMINI_API_KEY/i.test(message) ? 400 : 500;
    res.status(status).json({ error: message });
  }
});

module.exports = router;
