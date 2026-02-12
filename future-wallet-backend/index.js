require("dotenv").config();
const express = require("express");
const cors = require("cors");

const simulationRoutes = require("./routes/simulation");
const compareRoutes = require("./routes/compare");
const aiRoutes = require("./routes/ai");
const { getResult } = require("./store");

const app = express();
const FRONTEND_ORIGIN = "http://localhost:3000";
const PORT = 8000;

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/", (_req, res) => {
  res.redirect(FRONTEND_ORIGIN);
});

app.get("/results/:id", (req, res) => {
  try {
    const result = getResult(req.params.id);
    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = /not found|no results/i.test(message) ? 404 : 400;
    res.status(status).json({ error: message });
  }
});

app.use("/simulate", simulationRoutes);
app.use("/simulation", simulationRoutes);
app.use("/compare", compareRoutes);
app.use("/ai", aiRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
