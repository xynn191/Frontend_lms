"use client";

import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { useMounted } from "@/lib/use-mounted";

type ProgressItem = {
  name: string;
  value: number;
  color: string;
};

const defaultData: ProgressItem[] = [
  { name: "Tugas Selesai", value: 45, color: "#982040" },
  { name: "Materi Dipelajari", value: 30, color: "#260D14" },
  { name: "Kuis Tuntas", value: 15, color: "#B0284D" },
  { name: "Belum Selesai", value: 10, color: "#FFE4E8" },
];

type TooltipPayloadItem = {
  payload?: ProgressItem;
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
      <div className="rounded-xl border border-[#CBD5E1] bg-white/95 p-2.5 shadow-xl backdrop-blur-md animate-fade-in text-xs">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="font-bold text-[#260D14]">{item.name}</span>
        </div>
        <p className="text-xs font-extrabold text-[#982040] mt-1">
          {item.value}% dari total
        </p>
      </div>
    );
  }
  return null;
}

export function SiswaProgressChart({ data = defaultData }: { data?: ProgressItem[] }) {
  const mounted = useMounted();

  if (!mounted) {
    return <div className="h-44 w-44 rounded-full bg-slate-100 animate-pulse" />;
  }

  return (
    <div className="relative flex items-center justify-center h-44 w-44 mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<CustomTooltip />} />
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={48}
            outerRadius={68}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {/* Center Label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-2xl font-black text-white leading-none drop-shadow-xs">84%</span>
        <span className="text-[10px] font-bold text-rose-200/90 uppercase tracking-widest mt-0.5">
          Tuntas
        </span>
      </div>
    </div>
  );
}
