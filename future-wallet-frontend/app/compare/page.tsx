"use client";

import { useEffect, useState } from "react";
import { compareSimulations, listSimulations } from "@/app/services/api";
import type { ComparisonResult, SimulationResult, SimulationSummary } from "@/app/types/simulation";
import SummaryCard from "@/app/components/SummaryCard";
import AIComparisonPanel from "@/app/components/AIComparisonPanel";

function fmt(n: number) {
  return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function pct(n: number) {
  return `${(n * 100).toFixed(1)}%`;
}

function DiffBadge({ value, label, invert = false }: { value: number; label: string; invert?: boolean }) {
  const positive = invert ? value < 0 : value > 0;
  const color = positive
    ? "border-emerald-400/20 bg-emerald-500/[0.06] text-emerald-300"
    : "border-red-400/20 bg-red-500/[0.06] text-red-300";

  const sign = value > 0 ? "+" : "";
  const display = label.includes("%") ? `${sign}${(value * 100).toFixed(2)}%` : `${sign}${fmt(value)}`;

  return (
    <div className={`glass-hover rounded-2xl border p-6 backdrop-blur glow-sm ${color}`}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-60">{label}</p>
      <p className="mt-3 text-3xl font-bold tabular-nums">{display}</p>
      <p className="mt-2 text-xs font-medium opacity-50">{positive ? "Scenario A is better" : "Scenario B is better"}</p>
    </div>
  );
}

function SimColumn({ label, r, betterBalance, betterBankruptcy }: {
  label: string;
  r: SimulationResult;
  betterBalance: boolean;
  betterBankruptcy: boolean;
}) {
  const ring = (on: boolean) => on ? "ring-2 ring-emerald-400/30 ring-offset-1 ring-offset-transparent" : "";

  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-slate-300">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400/10 text-[10px] font-bold text-cyan-300">{label.slice(-1)}</span>
        {label}
      </h3>
      <div className={`glass glass-hover rounded-2xl p-6 glow-sm ${ring(betterBalance)}`}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Expected Balance</p>
        <p className="mt-3 text-2xl font-bold tabular-nums text-slate-50">{fmt(r.final_balance_distribution.expected)}</p>
      </div>
      <div className={`glass glass-hover rounded-2xl p-6 glow-sm ${ring(betterBankruptcy)}`}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Bankruptcy Prob.</p>
        <p className="mt-3 text-2xl font-bold tabular-nums text-slate-50">{pct(r.bankruptcy_probability)}</p>
      </div>
      <SummaryCard label="5th Percentile" value={fmt(r.final_balance_distribution.p5)} />
      <SummaryCard label="95th Percentile" value={fmt(r.final_balance_distribution.p95)} />
      <SummaryCard label="NAV" value={fmt(r.nav)} />
      <SummaryCard label="Liquidity Ratio" value={pct(r.liquidity_ratio)} />
    </div>
  );
}

export default function ComparePage() {
  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [simulations, setSimulations] = useState<SimulationSummary[]>([]);
  const [simsLoading, setSimsLoading] = useState(true);

  useEffect(() => {
    listSimulations()
      .then(setSimulations)
      .catch(() => {})
      .finally(() => setSimsLoading(false));
  }, []);

  const completed = simulations.filter((s) => s.hasResult);

  const handleCompare = async () => {
    if (!idA.trim() || !idB.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const data = await compareSimulations(idA.trim(), idB.trim());
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-cyan-400/40 focus:bg-white/[0.06] focus:ring-1 focus:ring-cyan-400/20 focus:shadow-[0_0_20px_rgba(6,182,212,0.08)] backdrop-blur";

  return (
    <div className="relative mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-8">
      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-[20%] top-[15%] h-[400px] w-[500px] rounded-full bg-cyan-500/[0.03] blur-[120px]" />
        <div className="absolute right-[25%] bottom-[20%] h-[300px] w-[400px] rounded-full bg-violet-500/[0.02] blur-[100px]" />
      </div>

      {/* header */}
      <div className="relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Analyze</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">Compare Simulations</h1>
      </div>

      {/* inputs */}
      <div className="glass glass-hover rounded-2xl p-7 glow-sm">
        {simsLoading ? (
          <div className="flex items-center gap-3 py-4 text-xs text-slate-400">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-500/30 border-t-cyan-400" />
            Loading simulations…
          </div>
        ) : completed.length < 2 ? (
          <div className="py-4 text-sm text-slate-400">
            You need at least <span className="font-semibold text-slate-200">2 completed simulations</span> to compare.
            Run simulations from the <a href="/setup" className="text-cyan-400 underline underline-offset-2 hover:text-cyan-300">Setup</a> page first.
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Simulation A
                </label>
                <select
                  className={input}
                  value={idA}
                  onChange={(e) => setIdA(e.target.value)}
                >
                  <option value="" className="bg-[#0a0f1a] text-slate-400">Select a simulation…</option>
                  {completed.map((sim) => (
                    <option key={sim.id} value={sim.id} className="bg-[#0a0f1a] text-slate-100">
                      {sim.id.slice(0, 8)} — Income ${sim.config.monthly_income.toLocaleString()} · Expenses ${sim.config.monthly_expenses.toLocaleString()} · Seed {sim.config.seed}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Simulation B
                </label>
                <select
                  className={input}
                  value={idB}
                  onChange={(e) => setIdB(e.target.value)}
                >
                  <option value="" className="bg-[#0a0f1a] text-slate-400">Select a simulation…</option>
                  {completed.map((sim) => (
                    <option key={sim.id} value={sim.id} className="bg-[#0a0f1a] text-slate-100">
                      {sim.id.slice(0, 8)} — Income ${sim.config.monthly_income.toLocaleString()} · Expenses ${sim.config.monthly_expenses.toLocaleString()} · Seed {sim.config.seed}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={handleCompare}
              disabled={loading || !idA.trim() || !idB.trim() || idA === idB}
              className="btn-primary mt-6 w-full rounded-xl py-3.5 text-sm font-bold tracking-wide text-slate-950 disabled:opacity-40"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                  Comparing…
                </span>
              ) : "Compare"}
            </button>
          </>
        )}
      </div>

      {error && (
        <div className="glass rounded-xl px-5 py-4 text-sm text-red-300 glow-sm" style={{ borderColor: "rgba(239,68,68,0.15)" }}>
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/20 text-xs">!</span>
            {error}
          </div>
        </div>
      )}

      {result && (
        <>
          {/* difference cards */}
          <section className="grid gap-5 sm:grid-cols-3">
            <DiffBadge value={result.differences.balance_diff} label="Balance Δ" />
            <DiffBadge value={result.differences.bankruptcy_diff} label="Bankruptcy Δ %" invert />
            <DiffBadge value={result.differences.credit_diff} label="Credit Score Δ" />
          </section>

          {/* side-by-side */}
          <section className="grid gap-6 lg:grid-cols-2">
            <SimColumn
              label="Simulation A"
              r={result.simA}
              betterBalance={result.differences.balance_diff >= 0}
              betterBankruptcy={result.differences.bankruptcy_diff <= 0}
            />
            <SimColumn
              label="Simulation B"
              r={result.simB}
              betterBalance={result.differences.balance_diff < 0}
              betterBankruptcy={result.differences.bankruptcy_diff > 0}
            />
          </section>

          {/* AI comparison narrative */}
          <section>
            <AIComparisonPanel simA={idA.trim()} simB={idB.trim()} />
          </section>
        </>
      )}
    </div>
  );
}
