"use client";

import { useState } from "react";
import type { AIInsights } from "@/app/types/simulation";
import { getAIInsights } from "@/app/services/api";

interface Props {
  simulationId: string;
}

const riskColors: Record<string, { border: string; bg: string; text: string; glow: string }> = {
  low:      { border: "border-emerald-400/25", bg: "bg-emerald-500/[0.08]", text: "text-emerald-300", glow: "shadow-[0_0_20px_rgba(16,185,129,0.08)]" },
  medium:   { border: "border-yellow-400/25",  bg: "bg-yellow-500/[0.08]",  text: "text-yellow-300",  glow: "shadow-[0_0_20px_rgba(234,179,8,0.08)]" },
  high:     { border: "border-orange-400/25",   bg: "bg-orange-500/[0.08]",  text: "text-orange-300",  glow: "shadow-[0_0_20px_rgba(249,115,22,0.08)]" },
  critical: { border: "border-red-400/25",      bg: "bg-red-500/[0.08]",     text: "text-red-300",     glow: "shadow-[0_0_20px_rgba(239,68,68,0.08)]" },
};

function ScoreRing({ score, label }: { score: number; label: string }) {
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 75 ? "#34d399" : score >= 50 ? "#fbbf24" : score >= 25 ? "#fb923c" : "#f87171";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-24">
        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="none" />
          <circle
            cx="50" cy="50" r="40"
            stroke={color}
            strokeWidth="6"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-slate-50">{score}</span>
        </div>
      </div>
      <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">{label}</span>
    </div>
  );
}

export default function AIInsightsPanel({ simulationId }: Props) {
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await getAIInsights(simulationId);
      setInsights(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate AI insights");
    } finally {
      setLoading(false);
    }
  };

  if (!insights && !loading && !error) {
    return (
      <div className="glass glass-hover rounded-2xl p-8 glow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 border border-violet-400/20">
              <span className="text-sm font-bold text-violet-300">AI</span>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Gemini AI</p>
              <p className="text-sm font-semibold text-slate-200">Financial Intelligence</p>
            </div>
          </div>
          <button
            onClick={fetchInsights}
            className="btn-primary rounded-xl px-5 py-2.5 text-[11px] font-bold tracking-wide text-slate-950 transition-all duration-300"
          >
            Generate Insights
          </button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          Get AI-powered financial analysis, personalized recommendations, risk assessment, and growth opportunities powered by Gemini.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass rounded-2xl p-8 glow-sm">
        <div className="flex flex-col items-center gap-5 py-8">
          <div className="relative h-14 w-14">
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-violet-400/20 border-t-violet-400" />
            <div className="absolute inset-2 animate-spin rounded-full border-2 border-cyan-400/20 border-b-cyan-400" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
            <div className="absolute inset-4 flex items-center justify-center">
              <span className="text-[10px] font-bold text-violet-300">AI</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Analyzing with Gemini</p>
            <p className="mt-1 text-[11px] text-slate-500">Processing simulation data for personalized insights…</p>
          </div>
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
            <p className="text-sm font-semibold text-red-300">AI Analysis Failed</p>
            <p className="mt-0.5 text-xs text-slate-400">{error}</p>
          </div>
        </div>
        <button
          onClick={fetchInsights}
          className="mt-4 rounded-lg border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.08]"
        >
          Retry
        </button>
      </div>
    );
  }

  const risk = riskColors[insights!.risk_level] ?? riskColors.medium;

  return (
    <div className="space-y-5">
      {/* Header + Score */}
      <div className="glass glass-hover rounded-2xl p-7 glow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 border border-violet-400/20">
              <span className="text-sm font-bold text-violet-300">AI</span>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Gemini AI Analysis</p>
              <p className="text-sm font-semibold text-slate-200">Financial Intelligence Report</p>
            </div>
          </div>
          <button
            onClick={fetchInsights}
            className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-400 transition hover:bg-white/[0.08] hover:text-slate-200"
          >
            Refresh
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
          <ScoreRing score={insights!.score} label={insights!.score_label} />
          <div className="flex-1 space-y-3">
            <p className="text-sm leading-relaxed text-slate-300">{insights!.summary}</p>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${risk.border} ${risk.bg} ${risk.text}`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {insights!.risk_level} risk
            </span>
          </div>
        </div>
      </div>

      {/* Risk Assessment */}
      <div className={`rounded-2xl border p-6 backdrop-blur ${risk.border} ${risk.bg} ${risk.glow}`}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-60">Risk Assessment</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">{insights!.risk_assessment}</p>
      </div>

      {/* Recommendations */}
      <div className="glass glass-hover rounded-2xl p-6 glow-sm">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Recommendations</p>
        <div className="mt-4 space-y-3">
          {insights!.recommendations.map((rec, i) => (
            <div key={i} className="flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3 transition hover:border-white/[0.08] hover:bg-white/[0.04]">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-400/10 text-[10px] font-bold text-cyan-300">
                {i + 1}
              </span>
              <p className="text-sm leading-relaxed text-slate-300">{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Opportunities & Warnings */}
      <div className="grid gap-5 sm:grid-cols-2">
        {insights!.opportunities.length > 0 && (
          <div className="glass glass-hover rounded-2xl p-6 glow-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400/70">Opportunities</p>
            <div className="mt-3 space-y-2">
              {insights!.opportunities.map((opp, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <p className="text-sm leading-relaxed text-slate-300">{opp}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {insights!.warnings.length > 0 && (
          <div className="glass glass-hover rounded-2xl p-6 glow-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400/70">Warnings</p>
            <div className="mt-3 space-y-2">
              {insights!.warnings.map((warn, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <p className="text-sm leading-relaxed text-slate-300">{warn}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
