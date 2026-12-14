"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { SkeletonChart } from "@/components/ui/Skeleton";
import { useMounted } from "@/lib/use-mounted";

type AdminChartProps = {
  data: {
    name: string;
    count: number;
    color: string;
    desc: string;
  }[];
};

type TooltipPayloadItem = {
  payload?: {
    name: string;
    count: number;
    desc: string;
    color: string;
  };
};

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    if (!item) return null;
    return (
      <div className="rounded-xl border border-white/15 bg-[#16080B]/95 p-3 shadow-2xl backdrop-blur-xl animate-fade-in text-xs">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="h-2.5 w-2.5 rounded-full ring-1 ring-white/20"
            style={{ backgroundColor: item.color }}
          />
          <span className="font-bold text-white">{item.name}</span>
        </div>
        <p className="text-sm font-extrabold text-[#E5B869]">
          {item.count.toLocaleString("id-ID")}{" "}
          <span className="text-[10px] font-medium text-[#E2D9DC]/70">terdaftar</span>
        </p>
        <p className="text-[11px] text-[#E2D9DC]/80 mt-0.5">{item.desc}</p>
      </div>
    );
  }
  return null;
}

export function AdminDistributionChart({ data }: AdminChartProps) {
  const mounted = useMounted();

  if (!mounted) {
    return <SkeletonChart />;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-subtle)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 600 }}
            axisLine={{ stroke: "var(--border-subtle)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--text-muted)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(152, 32, 64, 0.2)" }} />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={48}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
