"use client";
import type { Store } from "@/lib/model";
import DateStrip from "./date-strip";

export default function TrainerDateStrip({ value, onChange, data }: {
  value: string;
  onChange: (value: string) => void;
  data: Store;
}) {
  return (
    <section className="trainer-shared-date-strip" aria-label="Member date navigation">
      <DateStrip
        value={value}
        onChange={onChange}
        maxDate="2100-12-31"
        label="Month dates"
        hasPlan={(day) => Boolean(data.plans[`alex:${day}`] || data.logs[`alex:${day}`])}
      />
    </section>
  );
}
