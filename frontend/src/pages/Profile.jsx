import React from "react";
import { Mail, Calendar, User } from "lucide-react";
import AppLayout from "../components/AppLayout";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  const joined = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : "—";

  return (
    <AppLayout>
      <div className="max-w-xl mx-auto px-8 py-10">
        <h1 className="font-display text-3xl text-parchment-100 light:text-ink-900">Profile</h1>
        <p className="text-sm text-parchment-300/50 mt-1">Your account details.</p>

        <div className="mt-8 bg-ink-800/50 light:bg-parchment-100 border border-brass-700/15 rounded-xl p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-brass-500/15 flex items-center justify-center font-display text-2xl text-brass-400">
              {user?.full_name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <p className="font-display text-xl text-parchment-100 light:text-ink-900">{user?.full_name}</p>
              <p className="text-sm text-parchment-300/50">{user?.email}</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 text-parchment-300/70">
              <User size={15} className="text-brass-500" />
              <span>{user?.full_name}</span>
            </div>
            <div className="flex items-center gap-3 text-parchment-300/70">
              <Mail size={15} className="text-brass-500" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-parchment-300/70">
              <Calendar size={15} className="text-brass-500" />
              <span>Joined {joined}</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
