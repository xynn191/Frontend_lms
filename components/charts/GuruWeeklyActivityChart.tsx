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
      <div className="rounded-xl border border-[#CBD5E1] bg-white/95 p-3 shadow-xl backdrop-blur-md animate-fade-in text-xs min-w-32">
        <p className="font-bold text-[#260D14] border-b border-slate-100 pb-1 mb-1.5">
          Hari {item.day}
        </p>
        <div className="flex items-center justify-between gap-3 text-xs mb-1">
          <span className="text-[#64748B]">Partisipasi:</span>
          <span className="font-bold text-[#982040]">{item.activity}%</span>
        </div>
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-[#64748B]">Tugas Masuk:</span>
          <span className="font-bold text-emerald-600">+{item.submissions} tugas</span>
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
              <stop offset="60%" stopColor="#982040" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#260D14" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }}
            axisLine={{ stroke: "#E2E8F0" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#94A3B8", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="activity"
            stroke="#982040"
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
