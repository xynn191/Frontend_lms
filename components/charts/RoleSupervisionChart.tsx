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
  Legend,
} from "recharts";
import { SkeletonChart } from "@/components/ui/Skeleton";
import { useMounted } from "@/lib/use-mounted";

type SupervisionData = {
  tingkat: string;
  realisasi: number;
  target: number;
};

const defaultData: SupervisionData[] = [
  { tingkat: "Kelas X", realisasi: 86, target: 80 },
  { tingkat: "Kelas XI", realisasi: 92, target: 85 },
  { tingkat: "Kelas XII", realisasi: 78, target: 85 },
  { tingkat: "Kejuruan", realisasi: 95, target: 90 },
];

type TooltipPayloadItem = {
  name?: string;
  value?: number;
  color?: string;
};

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-white/15 bg-[#16080B]/95 p-3 shadow-2xl backdrop-blur-xl animate-fade-in text-xs min-w-36">
        <p className="font-bold text-white border-b border-white/10 pb-1 mb-1.5">
          {label}
        </p>
        {payload.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between gap-3 my-0.5">
            <span className="flex items-center gap-1.5 text-[#E2D9DC]/75">
              <span
                className="h-2 w-2 rounded-full ring-1 ring-white/20"
                style={{ backgroundColor: item.color }}
              />
              {item.name}:
            </span>
            <span className="font-extrabold text-white">{item.value}%</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export function RoleSupervisionChart({
  data = defaultData,
}: {
  data?: SupervisionData[];
}) {
  const mounted = useMounted();

  if (!mounted) {
    return <SkeletonChart />;
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-subtle)"
            vertical={false}
          />
          <XAxis
            dataKey="tingkat"
            tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 600 }}
            axisLine={{ stroke: "var(--border-subtle)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--text-muted)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 11, paddingTop: 6 }}
            iconType="circle"
            formatter={(value) => (
              <span className="text-[var(--text-secondary)] font-medium">{value}</span>
            )}
          />
          <Bar
            name="Capaian Riil"
            dataKey="realisasi"
            fill="#982040"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            name="Standar Target"
            dataKey="target"
            fill="#E5B869"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
