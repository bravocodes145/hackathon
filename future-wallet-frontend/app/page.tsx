"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { listSimulations, getResults } from "@/app/services/api";
import type { SimulationResult, SimulationSummary } from "@/app/types/simulation";

export default function Home() {
  const [simulations, setSimulations] = useState<SimulationSummary[]>([]);
  const [highlight, setHighlight] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await listSimulations();
        if (cancelled) return;
        setSimulations(list);

        const lastCompleted = [...list].reverse().find((item) => item.hasResult);
        if (lastCompleted) {
          const result = await getResults(lastCompleted.id);
          if (!cancelled) setHighlight(result);
        } else if (!cancelled) {
          setHighlight(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load simulations");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const total = simulations.length;
    const completed = simulations.filter((s) => s.hasResult).length;
    const pending = total - completed;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, pending, completionRate };
  }, [simulations]);

  const latestCredit = highlight?.credit_score_evolution[highlight.credit_score_evolution.length - 1];
  const recentTimeline = highlight ? highlight.timeline.slice(-4) : [];
  const recentLiquidity = highlight ? highlight.timeline.slice(-6) : [];
  const baselineNav = highlight ? Math.abs(highlight.timeline[0]?.nav || 1) || 1 : 1;

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100">
      {/* ── sidebar ── */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col glass-strong px-6 py-8">
        {/* brand */}
        <div className="flex items-center gap-3 pb-10">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-cyan-400/5 text-base font-bold text-cyan-200 glow-sm">
            FW
            <div className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 dot-pulse" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Future</p>
            <p className="text-base font-semibold tracking-tight text-slate-50">Wallet</p>
          </div>
        </div>

        {/* nav */}
        <nav className="space-y-1 text-[13px] font-medium text-slate-400">
          {[
            { label: "Home", href: "/" },
            { label: "Setup Simulation", href: "/setup" },
            { label: "Compare", href: "/compare" },
          ].map((item, idx) => (
            <a
              key={item.label}
              href={item.href}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 transition-all duration-300 ${
                idx === 0
                  ? "border border-cyan-400/20 bg-white/[0.06] text-slate-100 glow-sm"
                  : "border border-transparent hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-slate-200"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                idx === 0 ? "bg-cyan-400 dot-pulse" : "bg-slate-600 group-hover:bg-cyan-400/60"
              }`} />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        {/* bottom card */}
        <div className="mt-auto rounded-2xl border border-white/[0.06] bg-gradient-to-br from-cyan-500/10 via-white/[0.03] to-violet-500/5 p-5 text-sm glow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-400/15 text-xs font-bold text-cyan-300">AI</div>
            <p className="font-semibold text-cyan-100">Smart Assist</p>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">Generate scenarios and compare risk profiles with AI.</p>
          <button className="btn-primary mt-4 w-full rounded-lg py-2 text-xs font-bold text-slate-950">
            Launch
          </button>
        </div>
      </aside>

      {/* ── main area ── */}
      <div className="pl-64">
        <div className="relative flex min-h-screen flex-col">
          {/* ambient glow */}
          <div className="pointer-events-none fixed inset-0 pl-64">
            <div className="absolute left-[20%] top-0 h-[500px] w-[600px] rounded-full bg-cyan-500/[0.04] blur-[120px]" />
            <div className="absolute right-[10%] top-[10%] h-[400px] w-[500px] rounded-full bg-violet-500/[0.03] blur-[100px]" />
            <div className="absolute bottom-0 left-[40%] h-[300px] w-[400px] rounded-full bg-emerald-500/[0.02] blur-[80px]" />
          </div>

          {/* header */}
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.04] bg-[#030712]/80 px-8 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 rounded-xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/15 to-cyan-400/5 text-center text-xs font-bold leading-9 text-cyan-200">
                FW
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Future Wallet</p>
                <p className="text-base font-semibold tracking-tight text-slate-50">Portfolio Intelligence</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="hidden items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-xs backdrop-blur sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 dot-pulse" />
                <span className="text-slate-400">Live market</span>
              </div>
              <a href="/setup" className="btn-primary rounded-xl px-4 py-2 text-xs font-bold text-slate-950">
                New Simulation
              </a>
            </div>
          </header>

          {/* content */}
          <main className="relative flex-1 overflow-y-auto px-8 pb-16 pt-8">
            {/* metrics row */}
            <div className="grid gap-5 lg:grid-cols-3">
              {[
                {
                  label: "Total Simulations",
                  value: stats.total.toString(),
                  desc: stats.total === 0 ? "Create your first scenario to begin." : "All scenarios captured in memory this session.",
                  pct: stats.total === 0 ? 5 : Math.min(100, stats.total * 10),
                },
                {
                  label: "Completed Runs",
                  value: stats.completed.toString(),
                  desc: stats.completed === 0 ? "Run a simulation from the Setup page." : "Simulations with results ready for analysis.",
                  pct: stats.total === 0 ? 0 : stats.completionRate,
                },
                {
                  label: "Completion Rate",
                  value: `${stats.completionRate}%`,
                  desc: stats.total === 0 ? "Awaiting initial run." : `${stats.pending} scenario(s) still need execution.`,
                  pct: stats.completionRate,
                },
              ].map((card) => (
                <div key={card.label} className="glass glass-hover rounded-2xl p-6 glow-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">{card.label}</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-50">{card.value}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{card.desc}</p>
                  <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-cyan-300 to-emerald-400 transition-all duration-1000"
                      style={{ width: `${card.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* performance + allocation */}
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              <div className="glass glass-hover lg:col-span-2 rounded-2xl p-6 glow-sm">
                <div className="flex items-center justify-between">
                  <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Highlight</p>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-50">
                        {highlight
                          ? `$${highlight.final_balance_distribution.expected.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
                          : "No results yet"}
                        <span className="text-sm font-medium text-emerald-400">
                          {highlight ? " latest run" : " awaiting execution"}
                        </span>
                      </p>
                  </div>
                    <div className="flex gap-1.5 text-[11px] font-semibold">
                      <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-cyan-300">
                        {highlight && typeof latestCredit === "number" ? `${latestCredit.toFixed(0)} credit` : "Run to unlock"}
                      </span>
                      <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-slate-400 transition hover:bg-white/[0.06]">
                        {stats.pending} pending
                      </span>
                      <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-slate-400 transition hover:bg-white/[0.06]">
                        {stats.completed} ready
                      </span>
                    </div>
                </div>
                <div className="mt-6 h-56 overflow-hidden rounded-xl border border-white/[0.04] bg-gradient-to-br from-white/[0.02] to-transparent">
                    <div className="relative h-full w-full">
                      {highlight ? (
                        <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-300">
                          <div className="space-y-2 text-center">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Bankruptcy probability</p>
                            <p className="text-3xl font-semibold text-slate-50">
                              {(highlight.bankruptcy_probability * 100).toFixed(2)}%
                            </p>
                            <p className="text-xs text-slate-400">Derived from the highlighted simulation output.</p>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full w-full bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_top,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />
                      )}
                    </div>
                </div>
              </div>

              <div className="glass glass-hover rounded-2xl p-6 glow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Allocation</p>
                <div className="mt-5 space-y-4 text-sm">
                    {recentTimeline.map((point) => (
                      <div key={point.day} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full bg-cyan-300" />
                          <span className="text-slate-300">Day {point.day}</span>
                        </div>
                        <span className="font-semibold tabular-nums text-slate-100">
                          ${point.balance.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                    ))}
                    {(!highlight || highlight.timeline.length === 0) && (
                      <p className="text-xs text-slate-500">Run a simulation to populate recent trajectory snapshots.</p>
                    )}
                </div>
                <div className="mt-6 rounded-xl border border-white/[0.04] bg-gradient-to-br from-cyan-500/10 via-transparent to-emerald-400/5 p-4">
                    <p className="text-xs font-semibold text-cyan-200">Signal</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {highlight
                        ? `Latest liquidity ratio ${(highlight.liquidity_ratio * 100).toFixed(1)}%.`
                        : "No liquidity signals available yet."}
                    </p>
                </div>
              </div>
            </div>

            {/* liquidity + activity */}
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              <div className="glass glass-hover rounded-2xl p-6 glow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Liquidity</p>
                <div className="mt-5 flex items-end gap-3">
                    {recentLiquidity.map((point, idx) => {
                      const normalized = highlight
                        ? Math.min(100, Math.max(5, Math.round((point.nav / baselineNav) * 100)))
                        : 10;
                      return (
                        <div key={point.day} className="flex-1">
                          <div className="flex h-36 items-end justify-center rounded-lg bg-white/[0.02]">
                            <div
                              className="w-full max-w-[28px] rounded-t-md bg-gradient-to-t from-cyan-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                              style={{ height: `${normalized}%` }}
                            />
                          </div>
                          <p className="mt-2 text-center text-[10px] font-medium text-slate-500">D{idx + 1}</p>
                        </div>
                      );
                    })}
                    {(!highlight || highlight.timeline.length === 0) && (
                      <p className="text-xs text-slate-500">Liquidity history renders once a simulation timeline is available.</p>
                    )}
                </div>
              </div>

              <div className="glass glass-hover rounded-2xl p-6 glow-sm">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Recent Activity</p>
                  <div className="mt-5 space-y-3">
                    {simulations.length === 0 && !loading && (
                      <p className="text-xs text-slate-500">No simulations yet. Use the Setup page to launch your first scenario.</p>
                    )}

                    {loading && (
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-500/30 border-t-cyan-400" />
                        Loading activity…
                      </div>
                    )}

                    {error && (
                      <div className="rounded-xl border border-red-500/20 bg-red-500/[0.08] px-4 py-3 text-xs text-red-200">
                        {error}
                      </div>
                    )}

                    {simulations
                      .slice(-5)
                      .reverse()
                      .map((entry) => (
                        <div key={entry.id} className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3 transition-all duration-300 hover:border-white/[0.08] hover:bg-white/[0.04]">
                          <div className="flex items-center gap-3">
                            <span className={`h-1.5 w-1.5 rounded-full ${entry.hasResult ? "bg-emerald-400" : "bg-yellow-300"} dot-pulse`} />
                            <div className="text-sm text-slate-300">
                              <p className="font-semibold">Simulation {entry.id.slice(0, 8)}</p>
                              <p className="text-xs text-slate-500">Seed {entry.config.seed} · Income ${entry.config.monthly_income.toLocaleString()}</p>
                              <button
                                onClick={() => navigator.clipboard.writeText(entry.id)}
                                className="mt-0.5 text-[10px] font-mono text-slate-600 hover:text-cyan-400 transition-colors"
                                title="Click to copy full ID"
                              >
                                {entry.id}
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-cyan-300">
                            {entry.hasResult ? (
                              <Link href={`/results/${entry.id}`} className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-3 py-1">
                                View
                              </Link>
                            ) : (
                              <span className="rounded-lg border border-yellow-400/20 bg-yellow-400/10 px-3 py-1 text-yellow-200">Pending</span>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
              </div>
            </div>

              {simulations.length > 0 && (
                <div className="mt-8 rounded-2xl border border-white/[0.04] bg-white/[0.02] p-6 text-xs text-slate-400">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Tips</p>
                  <p className="mt-2">Branch any completed scenario from its results dashboard to explore alternative income/expense assumptions.</p>
                </div>
              )}
          </main>
        </div>
      </div>
    </div>
  );
}
