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
      <div className="rounded-xl border border-[#CBD5E1] bg-white/95 p-3 shadow-xl backdrop-blur-md animate-fade-in text-xs">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="font-bold text-[#260D14]">{item.name}</span>
        </div>
        <p className="text-sm font-extrabold text-[#982040]">
          {item.count.toLocaleString("id-ID")}{" "}
          <span className="text-[10px] font-medium text-[#64748B]">terdaftar</span>
        </p>
        <p className="text-[11px] text-[#64748B] mt-0.5">{item.desc}</p>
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
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }}
            axisLine={{ stroke: "#E2E8F0" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#94A3B8", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#FFF0F3", opacity: 0.5 }} />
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
