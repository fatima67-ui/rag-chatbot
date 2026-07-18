import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, User, BookMarked } from "lucide-react";
import CitationLedger from "./CitationLedger";
import ConfidenceBar from "./ConfidenceBar";

export default function MessageBubble({ role, content, sources, confidenceScore, isStreaming }) {
  const [copied, setCopied] = useState(false);
  const isUser = role === "user";

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser ? "bg-brass-500/20 text-brass-400" : "bg-ink-700 light:bg-parchment-300 text-parchment-200 light:text-ink-800"
        }`}
      >
        {isUser ? <User size={15} /> : <BookMarked size={15} />}
      </div>

      <div className={`max-w-[75%] group ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "bg-brass-500/15 text-parchment-100 light:text-ink-900 rounded-tr-sm"
              : "bg-ink-800 light:bg-parchment-100 text-parchment-100 light:text-ink-900 rounded-tl-sm shadow-card"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content || " "}</ReactMarkdown>
              {isStreaming && (
                <span className="inline-flex gap-1 ml-1 align-middle">
                  <span className="typing-dot w-1 h-1 rounded-full bg-brass-400 inline-block" />
                  <span className="typing-dot w-1 h-1 rounded-full bg-brass-400 inline-block" />
                  <span className="typing-dot w-1 h-1 rounded-full bg-brass-400 inline-block" />
                </span>
              )}
            </div>
          )}

          {!isUser && !isStreaming && sources?.length > 0 && <CitationLedger sources={sources} />}
          {!isUser && !isStreaming && typeof confidenceScore === "number" && (
            <ConfidenceBar score={confidenceScore} />
          )}
        </div>

        {!isUser && !isStreaming && content && (
          <button
            onClick={handleCopy}
            className="mt-1 flex items-center gap-1 text-[11px] text-parchment-300/40 hover:text-brass-400 opacity-0 group-hover:opacity-100 transition-opacity px-1"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
}
