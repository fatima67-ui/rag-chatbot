import React from "react";

export default function ConfidenceBar({ score = 0 }) {
  const pct = Math.round(score * 100);
  const color = score >= 0.66 ? "bg-signal-good" : score >= 0.35 ? "bg-signal-warn" : "bg-signal-bad";
  const label = score >= 0.66 ? "High confidence" : score >= 0.35 ? "Moderate confidence" : "Low confidence";

  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 h-1.5 rounded-full bg-ink-700/60 light:bg-parchment-300/60 overflow-hidden flex gap-[2px]">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-full ${i < pct / 5 ? color : "bg-transparent"}`}
          />
        ))}
      </div>
      <span className="text-[11px] font-mono text-parchment-300/60 whitespace-nowrap">
        {label} · {pct}%
      </span>
    </div>
  );
}
