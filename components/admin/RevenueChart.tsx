"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR } from "@/lib/utils";

export interface RevenuePoint {
  month: string;
  inr: number;
  current?: boolean;
}

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#eee7d9" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11.5, fill: "#767a8a" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={54}
            tick={{ fontSize: 10.5, fill: "#767a8a" }}
            tickFormatter={(v: number) =>
              v >= 100000 ? `${(v / 100000).toFixed(1)}L` : `${Math.round(v / 1000)}k`
            }
          />
          <Tooltip
            cursor={{ fill: "rgba(26,43,74,0.04)" }}
            formatter={(value) => [formatINR(Number(value)), "Revenue"]}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid #e9e3d8",
              fontSize: 12.5,
              fontFamily: "inherit",
            }}
          />
          <Bar dataKey="inr" radius={[6, 6, 0, 0]} maxBarSize={44}>
            {data.map((entry) => (
              <Cell
                key={entry.month}
                fill={entry.current ? "#1a2b4a" : "#e8861a"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
