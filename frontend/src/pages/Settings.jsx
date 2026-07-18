import React, { useState } from "react";
import { RefreshCcw, Trash2, Sun, Moon } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import api from "../services/api";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [rebuilding, setRebuilding] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleRebuild = async () => {
    setRebuilding(true);
    try {
      const res = await api.post("/api/admin/rebuild-vector-db");
      toast.success(`${res.data.message} (${res.data.total_chunks} chunks)`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Rebuild failed.");
    } finally {
      setRebuilding(false);
    }
  };

  const handleClearVectors = async () => {
    setClearing(true);
    try {
      const res = await api.delete("/api/admin/vectors");
      toast.info(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to clear vector store.");
    } finally {
      setClearing(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-8 py-10">
        <h1 className="font-display text-3xl text-parchment-100 light:text-ink-900">Settings</h1>
        <p className="text-sm text-parchment-300/50 mt-1">Manage your workspace and knowledge base.</p>

        <section className="mt-8 bg-ink-800/50 light:bg-parchment-100 border border-brass-700/15 rounded-xl p-5">
          <h2 className="font-display text-lg text-parchment-100 light:text-ink-900 mb-1">Appearance</h2>
          <p className="text-xs text-parchment-300/50 mb-4">Choose how Archive looks on your screen.</p>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 text-sm border border-brass-700/30 hover:border-brass-500 text-brass-400 rounded-lg px-4 py-2 transition-colors"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            Switch to {theme === "dark" ? "light" : "dark"} mode
          </button>
        </section>

        <section className="mt-6 bg-ink-800/50 light:bg-parchment-100 border border-brass-700/15 rounded-xl p-5">
          <h2 className="font-display text-lg text-parchment-100 light:text-ink-900 mb-1">Knowledge base</h2>
          <p className="text-xs text-parchment-300/50 mb-4">
            Rebuild re-indexes every uploaded document from scratch. Clearing removes the vector index only —
            your documents stay safe.
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleRebuild}
              disabled={rebuilding}
              className="flex items-center gap-2 text-sm bg-brass-500 hover:bg-brass-400 text-ink-950 rounded-lg px-4 py-2 transition-colors disabled:opacity-50"
            >
              <RefreshCcw size={14} className={rebuilding ? "animate-spin" : ""} />
              Rebuild vector database
            </button>
            <button
              onClick={handleClearVectors}
              disabled={clearing}
              className="flex items-center gap-2 text-sm border border-signal-bad/40 text-signal-bad hover:bg-signal-bad/10 rounded-lg px-4 py-2 transition-colors disabled:opacity-50"
            >
              <Trash2 size={14} />
              Clear vector index
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
