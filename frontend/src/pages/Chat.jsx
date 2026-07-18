import React, { useState, useRef, useEffect } from "react";
import { Send, Trash2, Sparkles } from "lucide-react";
import AppLayout from "../components/AppLayout";
import MessageBubble from "../components/MessageBubble";
import api from "../services/api";
import { streamChatMessage } from "../services/chatService";
import { useToast } from "../context/ToastContext";

const SUGGESTED_QUESTIONS = [
  "What are our company's core policies?",
  "Summarize the key points from the latest document.",
  "What does the onboarding process look like?",
];

const SESSION_ID = "default";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const scrollRef = useRef(null);
  const toast = useToast();

  useEffect(() => {
    api
      .get(`/api/chat/history/${SESSION_ID}`)
      .then((res) => {
        const restored = res.data.map((m) => ({
          role: m.role,
          content: m.content,
          sources: m.sources ? JSON.parse(m.sources) : [],
          confidenceScore: m.confidence_score,
        }));
        setMessages(restored);
      })
      .finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setSending(true);

    // Add a placeholder assistant message that streams in
    setMessages((prev) => [...prev, { role: "assistant", content: "", isStreaming: true }]);

    let accumulated = "";
    await streamChatMessage({
      message: trimmed,
      sessionId: SESSION_ID,
      onToken: (token) => {
        accumulated += token;
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: accumulated, isStreaming: true };
          return next;
        });
      },
      onDone: () => {
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: accumulated, isStreaming: false };
          return next;
        });
        setSending(false);
      },
      onError: () => {
        toast.error("Couldn't reach the assistant. Is the backend and Ollama running?");
        setMessages((prev) => prev.slice(0, -1));
        setSending(false);
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleClear = async () => {
    try {
      await api.delete(`/api/chat/history/${SESSION_ID}`);
      setMessages([]);
      toast.success("Chat cleared.");
    } catch {
      toast.error("Couldn't clear chat history.");
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-screen">
        <header className="flex items-center justify-between px-8 py-5 border-b border-brass-700/15">
          <div>
            <h1 className="font-display text-xl text-parchment-100 light:text-ink-900">Ask the archive</h1>
            <p className="text-xs text-parchment-300/50 mt-0.5">Answers are grounded only in your uploaded documents.</p>
          </div>
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 text-xs text-parchment-300/50 hover:text-signal-bad transition-colors"
          >
            <Trash2 size={13} /> Clear chat
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-6 space-y-5">
          {!loadingHistory && messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <Sparkles size={28} className="text-brass-500 mb-3" />
              <p className="font-display text-lg text-parchment-100 light:text-ink-900">
                What would you like to know?
              </p>
              <p className="text-sm text-parchment-300/50 mt-1 mb-6 max-w-sm">
                I only answer from the documents your team has uploaded — with sources cited every time.
              </p>
              <div className="flex flex-col gap-2 w-full max-w-md">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-left text-sm border border-brass-700/25 hover:border-brass-500/50 hover:bg-brass-500/5 rounded-lg px-4 py-2.5 text-parchment-200/80 light:text-ink-800 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <MessageBubble
              key={i}
              role={m.role}
              content={m.content}
              sources={m.sources}
              confidenceScore={m.confidenceScore}
              isStreaming={m.isStreaming}
            />
          ))}
        </div>

        <form onSubmit={handleSubmit} className="px-8 py-5 border-t border-brass-700/15">
          <div className="flex items-center gap-3 bg-ink-800/60 light:bg-parchment-100 border border-brass-700/20 rounded-xl px-4 py-2 focus-within:border-brass-500">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about your company documents…"
              disabled={sending}
              className="flex-1 bg-transparent text-sm text-parchment-100 light:text-ink-900 placeholder:text-parchment-300/40 outline-none py-2"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-brass-500 hover:bg-brass-400 text-ink-950 disabled:opacity-40 transition-colors shrink-0"
            >
              <Send size={15} />
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
