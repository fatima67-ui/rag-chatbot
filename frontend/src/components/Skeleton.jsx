import React from "react";

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-ink-700/50 light:bg-parchment-300/50 rounded ${className}`} />;
}

export function SkeletonList({ rows = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  );
}
