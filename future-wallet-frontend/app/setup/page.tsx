"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSimulation } from "@/app/context/SimulationContext";
import { createSimulation, runSimulation } from "@/app/services/api";
import type { AssetInput, DebtInput } from "@/app/types/simulation";

const emptyAsset = (): AssetInput => ({
  name: "",
  value: 0,
  volatility: 0,
  yield_rate: 0,
  liquidity: true,
});

const emptyDebt = (): DebtInput => ({
  principal: 0,
  interest_rate: 0,
  minimum_payment: 0,
});

export default function SetupSimulationPage() {
  const router = useRouter();
  const { setSimulationId, setLoading, loading } = useSimulation();

  const [monthlyIncome, setMonthlyIncome] = useState(5000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(3000);
  const [initialBalance, setInitialBalance] = useState(10000);
  const [durationDays, setDurationDays] = useState(365);
  const [seed, setSeed] = useState(42);

  const [assets, setAssets] = useState<AssetInput[]>([emptyAsset()]);
  const [debts, setDebts] = useState<DebtInput[]>([emptyDebt()]);

  const [error, setError] = useState<string | null>(null);

  /* ── asset helpers ── */
  const updateAsset = (i: number, patch: Partial<AssetInput>) =>
    setAssets((prev) => prev.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));
  const removeAsset = (i: number) => setAssets((prev) => prev.filter((_, idx) => idx !== i));

  /* ── debt helpers ── */
  const updateDebt = (i: number, patch: Partial<DebtInput>) =>
    setDebts((prev) => prev.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));
  const removeDebt = (i: number) => setDebts((prev) => prev.filter((_, idx) => idx !== i));

  /* ── submit ── */
  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const { id } = await createSimulation({
        monthly_income: monthlyIncome,
        monthly_expenses: monthlyExpenses,
        initial_balance: initialBalance,
        duration_days: durationDays,
        seed,
        assets,
        debts,
      });
      await runSimulation(id);
      setSimulationId(id);
      router.push(`/results/${id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  /* ── shared styles ── */
  const input =
    "w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-cyan-400/40 focus:bg-white/[0.06] focus:ring-1 focus:ring-cyan-400/20 focus:shadow-[0_0_20px_rgba(6,182,212,0.08)] backdrop-blur";
  const label = "block mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500";
  const card = "glass glass-hover rounded-2xl p-7 glow-sm";

  return (
    <div className="relative mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-8">
      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-[30%] top-[10%] h-[400px] w-[500px] rounded-full bg-cyan-500/[0.03] blur-[120px]" />
        <div className="absolute right-[20%] top-[40%] h-[300px] w-[400px] rounded-full bg-violet-500/[0.02] blur-[100px]" />
      </div>

      {/* header */}
      <div className="relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Configure</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">Setup Simulation</h1>
      </div>

      {error && (
        <div className="relative rounded-xl border border-red-500/20 bg-red-500/[0.06] px-5 py-4 text-sm text-red-300 backdrop-blur glow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/20 text-xs">!</span>
            {error}
          </div>
        </div>
      )}

      {/* ── core parameters ── */}
      <section className={card}>
        <h2 className="mb-6 text-xs font-bold uppercase tracking-[0.15em] text-slate-300">Core Parameters</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={label}>Monthly Income</label>
            <input type="number" className={input} value={monthlyIncome} onChange={(e) => setMonthlyIncome(+e.target.value)} />
          </div>
          <div>
            <label className={label}>Monthly Expenses</label>
            <input type="number" className={input} value={monthlyExpenses} onChange={(e) => setMonthlyExpenses(+e.target.value)} />
          </div>
          <div>
            <label className={label}>Initial Balance</label>
            <input type="number" className={input} value={initialBalance} onChange={(e) => setInitialBalance(+e.target.value)} />
          </div>
          <div>
            <label className={label}>Duration (days)</label>
            <input type="number" className={input} value={durationDays} onChange={(e) => setDurationDays(+e.target.value)} />
          </div>
          <div>
            <label className={label}>Seed</label>
            <input type="number" className={input} value={seed} onChange={(e) => setSeed(+e.target.value)} />
          </div>
        </div>
      </section>

      {/* ── assets ── */}
      <section className={card}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-slate-300">Assets</h2>
          <button
            type="button"
            onClick={() => setAssets((p) => [...p, emptyAsset()])}
            className="rounded-lg border border-cyan-400/20 bg-cyan-400/[0.08] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 transition-all duration-300 hover:bg-cyan-400/15 hover:shadow-[0_0_16px_rgba(6,182,212,0.15)]"
          >
            + Add Asset
          </button>
        </div>

        <div className="space-y-4">
          {assets.map((asset, i) => (
            <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 transition-all duration-300 hover:border-white/[0.1] hover:bg-white/[0.03]">
              <div className="mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400"><span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400/10 text-[10px] font-bold text-cyan-300">{i + 1}</span> Asset</span>
                {assets.length > 1 && (
                  <button onClick={() => removeAsset(i)} className="text-[11px] font-medium text-red-400/70 transition-all duration-300 hover:text-red-300">
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={label}>Name</label>
                  <input className={input} value={asset.name} onChange={(e) => updateAsset(i, { name: e.target.value })} placeholder="e.g. S&P 500" />
                </div>
                <div>
                  <label className={label}>Value</label>
                  <input type="number" className={input} value={asset.value} onChange={(e) => updateAsset(i, { value: +e.target.value })} />
                </div>
                <div>
                  <label className={label}>Volatility</label>
                  <input type="number" step="0.01" className={input} value={asset.volatility} onChange={(e) => updateAsset(i, { volatility: +e.target.value })} />
                </div>
                <div>
                  <label className={label}>Yield Rate</label>
                  <input type="number" step="0.01" className={input} value={asset.yield_rate} onChange={(e) => updateAsset(i, { yield_rate: +e.target.value })} />
                </div>
                <div className="flex items-end gap-3 pb-0.5">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      checked={asset.liquidity}
                      onChange={(e) => updateAsset(i, { liquidity: e.target.checked })}
                      className="h-4 w-4 rounded border-white/20 bg-white/5 text-cyan-400 focus:ring-cyan-400/30"
                    />
                    Liquid
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── debts ── */}
      <section className={card}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-slate-300">Debts</h2>
          <button
            type="button"
            onClick={() => setDebts((p) => [...p, emptyDebt()])}
            className="rounded-lg border border-cyan-400/20 bg-cyan-400/[0.08] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 transition-all duration-300 hover:bg-cyan-400/15 hover:shadow-[0_0_16px_rgba(6,182,212,0.15)]"
          >
            + Add Debt
          </button>
        </div>

        <div className="space-y-4">
          {debts.map((debt, i) => (
            <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 transition-all duration-300 hover:border-white/[0.1] hover:bg-white/[0.03]">
              <div className="mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400"><span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-400/10 text-[10px] font-bold text-cyan-300">{i + 1}</span> Debt</span>
                {debts.length > 1 && (
                  <button onClick={() => removeDebt(i)} className="text-[11px] font-medium text-red-400/70 transition-all duration-300 hover:text-red-300">
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={label}>Principal</label>
                  <input type="number" className={input} value={debt.principal} onChange={(e) => updateDebt(i, { principal: +e.target.value })} />
                </div>
                <div>
                  <label className={label}>Interest Rate</label>
                  <input type="number" step="0.01" className={input} value={debt.interest_rate} onChange={(e) => updateDebt(i, { interest_rate: +e.target.value })} />
                </div>
                <div>
                  <label className={label}>Min Payment</label>
                  <input type="number" className={input} value={debt.minimum_payment} onChange={(e) => updateDebt(i, { minimum_payment: +e.target.value })} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── submit ── */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="btn-primary relative w-full rounded-xl py-4 text-sm font-bold tracking-wide text-slate-950"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-3">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
            Running Simulation…
          </span>
        ) : "Run Simulation"}
      </button>
    </div>
  );
}
