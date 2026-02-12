const express = require("express");
const router = express.Router();

const {
  createSimulation,
  getSimulation,
  saveResult,
  getResult,
  listSimulations,
} = require("../store");
const SimulationEngine = require("../engine/SimulationEngine");
const buildOutput = require("../engine/buildOutput");

function handleError(res, error) {
  const message = error instanceof Error ? error.message : String(error);
  const status = /not found/i.test(message) ? 404 : 400;
  res.status(status).json({ error: message });
}

function cloneConfig(config) {
  return {
    ...config,
    assets: (config.assets || []).map((asset) => ({ ...asset })),
    debts: (config.debts || []).map((debt) => ({ ...debt })),
  };
}

router.post(["/", "/create"], (req, res) => {
  try {
    const config = req.body;
    if (!config || typeof config !== "object") {
      return res.status(400).json({ error: "Invalid simulation config" });
    }
    const id = createSimulation(config);
    res.status(201).json({ id });
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/", (_req, res) => {
  res.json(listSimulations());
});

router.post(["/run/:id", "/:id/run"], (req, res) => {
  const { id } = req.params;
  try {
    const { config } = getSimulation(id);
    const engine = new SimulationEngine(config);
    const finalState = engine.run();
    const summary = buildOutput(finalState);
    saveResult(id, summary);
    res.json(summary);
  } catch (error) {
    handleError(res, error);
  }
});

router.get(["/results/:id", "/:id/results"], (req, res) => {
  const { id } = req.params;
  try {
    const result = getResult(id);
    res.json(result);
  } catch (error) {
    handleError(res, error);
  }
});

router.get(["/determinism/:id", "/:id/determinism"], (req, res) => {
  const { id } = req.params;
  try {
    const { config } = getSimulation(id);

    const engineA = new SimulationEngine(config);
    const stateA = engineA.run();
    const outputA = buildOutput(stateA);

    const engineB = new SimulationEngine(config);
    const stateB = engineB.run();
    const outputB = buildOutput(stateB);

    const deterministic = JSON.stringify(outputA) === JSON.stringify(outputB);
    res.json({ deterministic });
  } catch (error) {
    handleError(res, error);
  }
});

router.post(["/:id/branch", "/branch/:id"], (req, res) => {
  const { id } = req.params;
  try {
    const { config } = getSimulation(id);
    const baseConfig = cloneConfig(config);
    const overrides = req.body && typeof req.body === "object" ? req.body : {};

    const nextConfig = {
      ...baseConfig,
      ...overrides,
      assets: overrides.assets ? overrides.assets.map((asset) => ({ ...asset })) : baseConfig.assets,
      debts: overrides.debts ? overrides.debts.map((debt) => ({ ...debt })) : baseConfig.debts,
    };

    const newId = createSimulation(nextConfig);
    res.status(201).json({ id: newId });
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;
