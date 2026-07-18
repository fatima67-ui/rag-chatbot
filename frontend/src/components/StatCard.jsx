import React from "react";

const accentMap = {
  brass: "text-brass-500",
  good: "text-signal-good",
  warn: "text-signal-warn",
};

export default function StatCard({ icon: Icon, label, value, accent = "brass" }) {
  return (
    <div className="bg-ink-800/60 light:bg-parchment-100 border border-brass-700/15 rounded-xl p-5 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-widest font-mono text-parchment-300/50">{label}</span>
        <Icon size={16} className={accentMap[accent] || accentMap.brass} />
      </div>
      <p className="font-display text-3xl text-parchment-100 light:text-ink-900">{value}</p>
    </div>
  );
}
