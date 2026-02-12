"use client";

import { useState } from "react";
import type { AIComparisonNarrative } from "@/app/types/simulation";
import { getAIComparisonNarrative } from "@/app/services/api";

interface Props {
  simA: string;
  simB: string;
}

const winnerColors: Record<string, string> = {
  A:   "border-cyan-400/25 bg-cyan-500/[0.08] text-cyan-300",
  B:   "border-violet-400/25 bg-violet-500/[0.08] text-violet-300",
  tie: "border-yellow-400/25 bg-yellow-500/[0.08] text-yellow-300",
};

export default function AIComparisonPanel({ simA, simB }: Props) {
  const [narrative, setNarrative] = useState<AIComparisonNarrative | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNarrative = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await getAIComparisonNarrative(simA, simB);
      setNarrative(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate AI comparison");
    } finally {
      setLoading(false);
    }
  };

  if (!narrative && !loading && !error) {
    return (
      <div className="glass glass-hover rounded-2xl p-7 glow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 border border-violet-400/20">
              <span className="text-sm font-bold text-violet-300">AI</span>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Gemini AI</p>
              <p className="text-sm font-semibold text-slate-200">Intelligent Comparison</p>
            </div>
          </div>
          <button
            onClick={fetchNarrative}
            className="btn-primary rounded-xl px-5 py-2.5 text-[11px] font-bold tracking-wide text-slate-950"
          >
            Analyze with AI
          </button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          Let Gemini analyze both scenarios and provide a detailed narrative comparison with actionable recommendation.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass rounded-2xl p-8 glow-sm">
        <div className="flex flex-col items-center gap-5 py-6">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-violet-400/20 border-t-violet-400" />
            <div className="absolute inset-2 animate-spin rounded-full border-2 border-cyan-400/20 border-b-cyan-400" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Comparing with Gemini AI…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass rounded-2xl p-6 glow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/15 text-sm">⚠️</span>
          <div>
            <p className="text-sm font-semibold text-red-300">AI Comparison Failed</p>
            <p className="mt-0.5 text-xs text-slate-400">{error}</p>
          </div>
        </div>
        <button
          onClick={fetchNarrative}
          className="mt-4 rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.08]"
        >
          Retry
        </button>
      </div>
    );
  }

  const winnerClass = winnerColors[narrative!.winner] ?? winnerColors.tie;

  return (
    <div className="space-y-5">
      <div className="glass glass-hover rounded-2xl p-7 glow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 border border-violet-400/20">
              <span className="text-sm font-bold text-violet-300">AI</span>
            </div>
            <p className="text-sm font-semibold text-slate-200">AI Comparison Analysis</p>
          </div>
          <button
            onClick={fetchNarrative}
            className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-400 transition hover:bg-white/[0.08] hover:text-slate-200"
          >
            Refresh
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-300">{narrative!.narrative}</p>

        {/* Winner badge */}
        <div className="mt-5 flex items-center gap-3">
          <span className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider ${winnerClass}`}>
            {narrative!.winner === "tie" ? "🤝 Tie" : `🏆 Scenario ${narrative!.winner} Wins`}
          </span>
          <span className="text-xs text-slate-400">{narrative!.winner_reason}</span>
        </div>
      </div>

      {/* Key Differences */}
      {narrative!.key_differences.length > 0 && (
        <div className="glass glass-hover rounded-2xl p-6 glow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Key Differences</p>
          <div className="mt-4 space-y-3">
            {narrative!.key_differences.map((diff, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-400/10 text-[10px] font-bold text-violet-300">
                  {i + 1}
                </span>
                <p className="text-sm leading-relaxed text-slate-300">{diff}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendation */}
      <div className="rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-cyan-500/[0.06] via-transparent to-violet-500/[0.04] p-6 backdrop-blur">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-400/60">AI Recommendation</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">{narrative!.recommendation}</p>
      </div>
    </div>
  );
}
