"use client";

import { useState } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (income: number, expenses: number) => Promise<void>;
}

export default function BranchModal({ open, onClose, onSubmit }: Props) {
  const [income, setIncome] = useState(5000);
  const [expenses, setExpenses] = useState(3000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await onSubmit(income, expenses);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Branch failed");
    } finally {
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-cyan-400/40 focus:bg-white/[0.06] focus:ring-1 focus:ring-cyan-400/20 focus:shadow-[0_0_20px_rgba(6,182,212,0.08)] backdrop-blur";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* modal */}
      <div className="relative w-full max-w-md glass-strong rounded-2xl p-8 glow-md animate-in">
        {/* close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/[0.06] hover:text-slate-200"
        >
          ✕
        </button>

        {/* header */}
        <div className="mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">
            What-If Analysis
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-50">
            Branch Scenario
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Fork this simulation with adjusted income and expenses to explore an
            alternate financial trajectory.
          </p>
        </div>

        {/* fields */}
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Monthly Income
            </label>
            <input
              type="number"
              className={input}
              value={income}
              onChange={(e) => setIncome(+e.target.value)}
            />
          </div>
          <div>
            <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Monthly Expenses
            </label>
            <input
              type="number"
              className={input}
              value={expenses}
              onChange={(e) => setExpenses(+e.target.value)}
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/15 bg-red-500/[0.06] px-4 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* actions */}
        <div className="mt-7 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-white/[0.08] bg-white/[0.03] py-3 text-sm font-semibold text-slate-300 transition-all duration-300 hover:bg-white/[0.06]"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary flex-1 rounded-xl py-3 text-sm font-bold text-slate-950"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                Branching…
              </span>
            ) : (
              "Create Branch"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
