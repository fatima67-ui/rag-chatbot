import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookMarked, Mail, Lock, User, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(fullName, email, password);
      toast.success("Account created. Welcome to Archive.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-950 light:bg-parchment-50 px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <BookMarked size={30} className="text-brass-500 mb-2" />
          <h1 className="font-display text-2xl text-parchment-100 light:text-ink-900">Create your account</h1>
          <p className="text-sm text-parchment-300/50 mt-1">Start building your company's knowledge base</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 bg-ink-800/50 light:bg-parchment-100 border border-brass-700/15 rounded-xl p-6 shadow-card">
          <div>
            <label className="text-xs font-mono uppercase tracking-wider text-parchment-300/50">Full name</label>
            <div className="relative mt-1.5">
              <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-300/40" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-ink-900 light:bg-white border border-brass-700/20 rounded-lg pl-9 pr-3 py-2.5 text-sm text-parchment-100 light:text-ink-900 focus:border-brass-500 outline-none"
                placeholder="Zaman Ahmed"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-mono uppercase tracking-wider text-parchment-300/50">Email</label>
            <div className="relative mt-1.5">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-300/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-ink-900 light:bg-white border border-brass-700/20 rounded-lg pl-9 pr-3 py-2.5 text-sm text-parchment-100 light:text-ink-900 focus:border-brass-500 outline-none"
                placeholder="you@company.com"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-mono uppercase tracking-wider text-parchment-300/50">Password</label>
            <div className="relative mt-1.5">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-parchment-300/40" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-ink-900 light:bg-white border border-brass-700/20 rounded-lg pl-9 pr-3 py-2.5 text-sm text-parchment-100 light:text-ink-900 focus:border-brass-500 outline-none"
                placeholder="At least 6 characters"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-brass-500 hover:bg-brass-400 text-ink-950 font-medium rounded-lg py-2.5 text-sm transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            Create account
          </button>
        </form>

        <p className="text-center text-sm text-parchment-300/50 mt-5">
          Already have an account?{" "}
          <Link to="/login" className="text-brass-400 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
