"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { SkeletonChart } from "@/components/ui/Skeleton";
import { useMounted } from "@/lib/use-mounted";

type WeeklyData = {
  day: string;
  activity: number;
  submissions: number;
};

type TooltipPayloadItem = {
  payload?: WeeklyData;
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
      <div className="rounded-xl border border-white/15 bg-[#16080B]/95 p-3 shadow-2xl backdrop-blur-xl animate-fade-in text-xs min-w-32">
        <p className="font-bold text-white border-b border-white/10 pb-1 mb-1.5">
          Hari {item.day}
        </p>
        <div className="flex items-center justify-between gap-3 text-xs mb-1">
          <span className="text-[#E2D9DC]/75">Partisipasi:</span>
          <span className="font-bold text-[#E5B869]">{item.activity}%</span>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-[#E2D9DC]/75">Tugas Masuk:</span>
          <span className="font-bold text-emerald-400">+{item.submissions} tugas</span>
        </div>
      </div>
    );
  }
  return null;
}

export function GuruWeeklyActivityChart({ data }: { data: WeeklyData[] }) {
  const mounted = useMounted();

  if (!mounted) {
    return <SkeletonChart />;
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E5B869" stopOpacity={0.45} />
              <stop offset="60%" stopColor="#982040" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#0A0306" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255, 255, 255, 0.08)"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            tick={{ fill: "#E2D9DC", fontSize: 11, fontWeight: 600 }}
            axisLine={{ stroke: "rgba(255, 255, 255, 0.12)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#9C8E93", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="activity"
            stroke="#E5B869"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorActivity)"
            activeDot={{
              r: 6,
              fill: "#E5B869",
              stroke: "#982040",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
