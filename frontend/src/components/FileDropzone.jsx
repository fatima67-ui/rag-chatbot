import React, { useState, useRef } from "react";
import { UploadCloud, FileText } from "lucide-react";

const ACCEPTED = [".pdf", ".docx", ".txt"];

export default function FileDropzone({ onFilesSelected, uploading }) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleDrag = (e, active) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(active);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      onFilesSelected(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e) => {
    if (e.target.files?.length) {
      onFilesSelected(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  return (
    <div
      onDragOver={(e) => handleDrag(e, true)}
      onDragLeave={(e) => handleDrag(e, false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer border-2 border-dashed rounded-xl px-8 py-14 text-center transition-colors ${
        dragActive
          ? "border-brass-500 bg-brass-500/5"
          : "border-brass-700/30 hover:border-brass-500/50 bg-ink-800/40 light:bg-parchment-100"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED.join(",")}
        className="hidden"
        onChange={handleChange}
      />
      <div className="flex flex-col items-center gap-3">
        {uploading ? (
          <div className="w-9 h-9 border-2 border-brass-500 border-t-transparent rounded-full animate-spin" />
        ) : (
          <UploadCloud size={34} className="text-brass-500" />
        )}
        <div>
          <p className="font-display text-lg text-parchment-100 light:text-ink-900">
            {uploading ? "Indexing documents…" : "Drop company documents here"}
          </p>
          <p className="text-xs text-parchment-300/50 mt-1">
            or click to browse — PDF, DOCX, TXT supported (multiple files allowed)
          </p>
        </div>
        <div className="flex gap-2 mt-1">
          {ACCEPTED.map((ext) => (
            <span
              key={ext}
              className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-brass-500/70 border border-brass-700/30 rounded px-2 py-0.5"
            >
              <FileText size={10} />
              {ext.replace(".", "")}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
