const { v4: uuidv4 } = require("uuid");

const simulations = new Map();

function createSimulation(config) {
  const id = uuidv4();
  simulations.set(id, { config, result: null });
  return id;
}

function saveResult(id, result) {
  const entry = simulations.get(id);
  if (!entry) throw new Error(`Simulation ${id} not found`);
  entry.result = result;
}

function getSimulation(id) {
  const entry = simulations.get(id);
  if (!entry) throw new Error(`Simulation ${id} not found`);
  return entry;
}

function getResult(id) {
  const entry = getSimulation(id);
  if (!entry.result) throw new Error(`Simulation ${id} has no results yet`);
  return entry.result;
}

function listSimulations() {
  return Array.from(simulations.entries()).map(([id, value]) => ({
    id,
    hasResult: Boolean(value.result),
    config: value.config,
  }));
}

module.exports = {
  createSimulation,
  saveResult,
  getSimulation,
  getResult,
  listSimulations,
};
