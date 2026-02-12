"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { TimelinePoint } from "@/app/types/simulation";

interface Props {
  data: TimelinePoint[];
  dataKey: keyof TimelinePoint;
  label: string;
  color?: string;
}

export default function TimelineChart({
  data,
  dataKey,
  label,
  color = "#22d3ee",
}: Props) {
  return (
    <div className="glass glass-hover rounded-2xl p-6 glow-sm">
      <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </p>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(255,255,255,0.03)" strokeDasharray="3 6" />
          <XAxis
            dataKey="day"
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.06)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={70}
            tickFormatter={(v: number) =>
              dataKey === "balance"
                ? `$${(v / 1000).toFixed(0)}k`
                : v.toLocaleString()
            }
          />
          <Tooltip
            contentStyle={{
              background: "rgba(15, 23, 42, 0.9)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 14,
              fontSize: 12,
              color: "#e2e8f0",
              backdropFilter: "blur(16px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
              padding: "10px 14px",
            }}
            formatter={(v: number | undefined) =>
              dataKey === "balance"
                ? [`$${(v ?? 0).toLocaleString()}`, label]
                : [(v ?? 0).toLocaleString(), label]
            }
            labelFormatter={(d) => `Day ${d}`}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: color, stroke: "rgba(255,255,255,0.2)", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
