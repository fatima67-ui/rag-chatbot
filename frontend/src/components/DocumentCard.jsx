import React from "react";
import { FileText, Trash2, CheckCircle2, Clock } from "lucide-react";

export default function DocumentCard({ doc, onDelete, deleting }) {
  const uploadedDate = new Date(doc.uploaded_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="flex items-center gap-4 bg-ink-800/60 light:bg-parchment-100 border border-brass-700/15 rounded-lg px-4 py-3.5">
      <div className="w-10 h-10 rounded-md bg-brass-500/10 flex items-center justify-center shrink-0">
        <FileText size={18} className="text-brass-500" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-parchment-100 light:text-ink-900 truncate">{doc.filename}</p>
        <div className="flex items-center gap-3 mt-0.5 text-[11px] font-mono text-parchment-300/50">
          <span className="uppercase">{doc.file_type}</span>
          <span>{doc.file_size_kb} KB</span>
          <span>{doc.chunk_count} chunks</span>
          <span>{uploadedDate}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {doc.indexed ? (
          <span className="flex items-center gap-1 text-[11px] text-signal-good">
            <CheckCircle2 size={13} /> Indexed
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[11px] text-signal-warn">
            <Clock size={13} /> Pending
          </span>
        )}
        <button
          onClick={() => onDelete(doc.id)}
          disabled={deleting}
          className="text-parchment-300/40 hover:text-signal-bad transition-colors disabled:opacity-30"
          aria-label={`Delete ${doc.filename}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
