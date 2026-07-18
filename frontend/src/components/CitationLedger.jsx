import React, { useState } from "react";
import { FileText, ChevronDown } from "lucide-react";

export default function CitationLedger({ sources = [] }) {
  const [openIndex, setOpenIndex] = useState(null);

  if (!sources.length) return null;

  return (
    <div className="mt-3 border-t border-brass-700/20 pt-3">
      <p className="text-[10px] uppercase tracking-widest text-brass-500/80 font-mono mb-2">
        Cited from {sources.length} document{sources.length > 1 ? "s" : ""}
      </p>
      <div className="space-y-1.5">
        {sources.map((s, i) => (
          <div key={i} className="border border-brass-700/25 rounded-md bg-ink-800/50 light:bg-parchment-200/50 overflow-hidden">
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-brass-500/5 transition-colors"
            >
              <FileText size={13} className="text-brass-500 shrink-0" />
              <span className="text-xs font-mono text-parchment-200/90 light:text-ink-800 truncate flex-1">
                {s.document_name}
              </span>
              <span className="text-[10px] font-mono text-parchment-300/40 shrink-0">
                rel. {(1 / (1 + s.score)).toFixed(2)}
              </span>
              <ChevronDown
                size={13}
                className={`text-parchment-300/40 shrink-0 transition-transform ${openIndex === i ? "rotate-180" : ""}`}
              />
            </button>
            {openIndex === i && (
              <div className="px-3 pb-2.5 text-xs text-parchment-300/70 leading-relaxed border-t border-brass-700/15 pt-2">
                {s.snippet}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
