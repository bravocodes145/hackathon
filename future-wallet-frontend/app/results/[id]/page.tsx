"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getResults, branchSimulation, runSimulation } from "@/app/services/api";
import type { SimulationResult } from "@/app/types/simulation";
import TimelineChart from "@/app/components/TimelineChart";
import SummaryCard from "@/app/components/SummaryCard";
import BranchModal from "@/app/components/BranchModal";
import AIInsightsPanel from "@/app/components/AIInsightsPanel";

const vibeBadge: Record<string, { bg: string; text: string }> = {
  Stable:     { bg: "border-emerald-400/20 bg-emerald-500/[0.08]", text: "text-emerald-300" },
  Volatile:   { bg: "border-yellow-400/20 bg-yellow-500/[0.08]",   text: "text-yellow-300" },
  Collapsing: { bg: "border-red-400/20 bg-red-500/[0.08]",         text: "text-red-300" },
  Thriving:   { bg: "border-cyan-400/20 bg-cyan-500/[0.08]",       text: "text-cyan-300" },
};

const petEmoji: Record<string, string> = {
  happy:   "😺",
  neutral: "🐱",
  sad:     "😿",
  dead:    "🪦",
};

function fmt(n: number) {
  return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function pct(n: number) {
  return `${(n * 100).toFixed(1)}%`;
}

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [branchOpen, setBranchOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    getResults(id)
      .then(setResult)
      .catch((err: Error) => setError(err.message));
  }, [id]);

  const handleBranch = async (income: number, expenses: number) => {
    const { id: newId } = await branchSimulation(id, {
      monthly_income: income,
      monthly_expenses: expenses,
    });
    await runSimulation(newId);
    router.push(`/results/${newId}`);
  };

  /* ── loading ── */
  if (!result && !error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-5">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
            <div className="absolute inset-2 animate-spin rounded-full border-2 border-violet-400/20 border-b-violet-400" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Loading results…</p>
        </div>
      </div>
    );
  }

  /* ── error ── */
  if (error) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20">
        <div className="glass rounded-xl px-5 py-4 text-sm text-red-300 glow-sm" style={{ borderColor: "rgba(239,68,68,0.15)" }}>
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/20 text-xs">!</span>
            {error}
          </div>
        </div>
      </div>
    );
  }

  const r = result!;
  const badge = vibeBadge[r.financial_vibe] ?? vibeBadge.Stable;
  const pet = petEmoji[r.pet_state] ?? "🐱";

  return (
    <div className="relative mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-8">
      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-[25%] top-[5%] h-[400px] w-[500px] rounded-full bg-cyan-500/[0.03] blur-[120px]" />
        <div className="absolute right-[15%] top-[30%] h-[300px] w-[400px] rounded-full bg-violet-500/[0.02] blur-[100px]" />
      </div>

      {/* header */}
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">
            Simulation
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
            Results Dashboard
          </h1>
          <button
            onClick={() => navigator.clipboard.writeText(id)}
            className="mt-1 text-[11px] font-mono text-slate-500 hover:text-cyan-400 transition-colors"
            title="Click to copy simulation ID"
          >
            ID: {id}
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* vibe badge */}
          <span
            className={`rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider backdrop-blur ${badge.bg} ${badge.text}`}
          >
            {r.financial_vibe}
          </span>

          {/* pet state */}
          <span
            className="flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.03] px-4 py-1.5 text-sm backdrop-blur"
            title={r.pet_state}
          >
            <span className="text-lg">{pet}</span>
            <span className="text-xs font-semibold capitalize text-slate-300">{r.pet_state}</span>
          </span>

          {/* branch button */}
          <button
            onClick={() => setBranchOpen(true)}
            className="btn-primary rounded-xl px-4 py-1.5 text-[11px] font-bold tracking-wide text-slate-950"
          >
            Branch Scenario
          </button>
        </div>
      </div>

      <BranchModal
        open={branchOpen}
        onClose={() => setBranchOpen(false)}
        onSubmit={handleBranch}
      />

      {/* ── summary cards ── */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          label="Expected Final Balance"
          value={fmt(r.final_balance_distribution.expected)}
        />
        <SummaryCard
          label="5th Percentile"
          value={fmt(r.final_balance_distribution.p5)}
          sub="Worst-case scenario"
        />
        <SummaryCard
          label="95th Percentile"
          value={fmt(r.final_balance_distribution.p95)}
          sub="Best-case scenario"
        />
        <SummaryCard
          label="Bankruptcy Probability"
          value={pct(r.bankruptcy_probability)}
        />
        <SummaryCard label="NAV" value={fmt(r.nav)} />
        <SummaryCard
          label="Liquidity Ratio"
          value={pct(r.liquidity_ratio)}
        />
      </section>

      {/* ── charts ── */}
      <section className="grid gap-6 lg:grid-cols-2">
        <TimelineChart
          data={r.timeline}
          dataKey="balance"
          label="Balance Over Time"
          color="#22d3ee"
        />
        <TimelineChart
          data={r.timeline}
          dataKey="credit_score"
          label="Credit Score Evolution"
          color="#a78bfa"
        />
      </section>

      {/* ── AI insights ── */}
      <section>
        <AIInsightsPanel simulationId={id} />
      </section>
    </div>
  );
}
