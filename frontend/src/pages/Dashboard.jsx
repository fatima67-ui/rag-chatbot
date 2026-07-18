import React, { useEffect, useState } from "react";
import { FileText, MessageSquare, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";
import { SkeletonList } from "../components/Skeleton";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api
      .get("/api/dashboard")
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto px-8 py-10">
        <h1 className="font-display text-3xl text-parchment-100 light:text-ink-900">
          Good to see you, {user?.full_name?.split(" ")[0]}.
        </h1>
        <p className="text-sm text-parchment-300/50 mt-1">
          Here's what's in your company's knowledge archive.
        </p>

        {loading ? (
          <div className="mt-8">
            <SkeletonList rows={3} />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              <StatCard icon={FileText} label="Documents indexed" value={stats?.total_documents ?? 0} accent="brass" />
              <StatCard icon={MessageSquare} label="Questions asked" value={stats?.total_chats ?? 0} accent="good" />
              <StatCard icon={Clock} label="Recent uploads" value={stats?.recent_uploads?.length ?? 0} accent="warn" />
            </div>

            <div className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg text-parchment-100 light:text-ink-900">Recent uploads</h2>
                <Link to="/upload" className="text-xs text-brass-400 hover:underline flex items-center gap-1">
                  Manage documents <ArrowRight size={12} />
                </Link>
              </div>

              {stats?.recent_uploads?.length ? (
                <div className="space-y-2">
                  {stats.recent_uploads.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between bg-ink-800/50 light:bg-parchment-100 border border-brass-700/15 rounded-lg px-4 py-3"
                    >
                      <span className="text-sm text-parchment-100 light:text-ink-900 truncate">{doc.filename}</span>
                      <span className="text-[11px] font-mono text-parchment-300/40 uppercase">{doc.file_type}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-dashed border-brass-700/20 rounded-lg px-6 py-10 text-center">
                  <p className="text-sm text-parchment-300/50">No documents yet.</p>
                  <Link to="/upload" className="text-sm text-brass-400 hover:underline mt-1 inline-block">
                    Upload your first document →
                  </Link>
                </div>
              )}
            </div>

            <div className="mt-10">
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 bg-brass-500 hover:bg-brass-400 text-ink-950 font-medium rounded-lg px-5 py-2.5 text-sm transition-colors"
              >
                <MessageSquare size={16} />
                Ask the archive a question
              </Link>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
