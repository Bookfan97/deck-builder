"use client";

import { Bar, BarChart, LabelList, XAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const config = {
  count: { label: "Cards", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function CurveChart({
  curve,
}: {
  curve: { label: string; count: number }[];
}) {
  return (
    <>
      <ChartContainer
        config={config}
        className="aspect-auto h-28 w-full font-mono"
        aria-hidden="true"
      >
        <BarChart
          data={curve}
          margin={{ top: 16, right: 0, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={4} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="count"
            fill="var(--color-count)"
            radius={[2, 2, 0, 0]}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="count"
              position="top"
              className="fill-foreground"
              formatter={(value) => value || ""}
            />
          </Bar>
        </BarChart>
      </ChartContainer>
      <ul className="sr-only">
        {curve.map((bar) => (
          <li key={bar.label}>
            Mana value {bar.label}: {bar.count}
          </li>
        ))}
      </ul>
    </>
  );
}
