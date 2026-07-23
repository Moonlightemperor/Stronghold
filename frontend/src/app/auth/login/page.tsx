"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Lock, Mail, ArrowRight, AlertTriangle } from "lucide-react";
import { api } from "../../../utils/api";

export default function LoginPage() {
  const router = useRouter();
  
  // Pre-populate with seed data for ease of testing
  const [email, setEmail] = useState("athlete@stronghold.com");
  const [password, setPassword] = useState("stronghold123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Redirect if already logged in
    const token = localStorage.getItem("stronghold_token");
    if (token) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      await api.login({ email, password });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 relative">
      {/* Background glow highlights */}
      <div className="absolute top-[-15%] left-[-15%] w-[45%] aspect-square rounded-full bg-emerald-highlight/5 blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-15%] right-[-15%] w-[45%] aspect-square rounded-full bg-bottle-green/15 blur-[180px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <Link href="/" className="flex items-center space-x-2 mb-3">
            <Shield className="w-10 h-10 text-emerald-highlight text-glow-green" />
            <span className="font-display font-black text-xl tracking-[0.2em] text-pure-white uppercase">
              STRONGHOLD
            </span>
          </Link>
          <span className="font-mono text-[10px] tracking-widest text-titanium-silver uppercase">
            Initialize Athlete OS Session
          </span>
        </div>

        {/* Login Panel */}
        <div className="glass-panel p-8 rounded-2xl border-white/5 shadow-2xl relative overflow-hidden">
          {/* Top green accent strip */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-emerald-highlight"></div>

          {error && (
            <div className="mb-6 p-4 bg-red-950/20 border border-red-900/40 rounded-lg flex items-start space-x-3 text-red-400">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="font-mono text-xs leading-relaxed">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                Athletic Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-titanium-silver">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="athlete@stronghold.com"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-sm font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                Access Passkey
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-titanium-silver">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-sm font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
                />
              </div>
            </div>

            {/* Action Trigger */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-4 rounded-lg bg-emerald-highlight hover:bg-emerald-glow disabled:bg-emerald-highlight/50 text-matte-black font-mono text-xs font-bold tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg shadow-emerald-highlight/10 cursor-pointer"
            >
              <span>{loading ? "ESTABLISHING LINK..." : "START COCKPIT SESSION"}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Test Account Notification Alert */}
          <div className="mt-6 p-3 bg-emerald-highlight/5 border border-emerald-highlight/15 rounded-lg text-center">
            <span className="font-mono text-[9px] text-emerald-highlight tracking-widest uppercase">
              🧪 TEST RUN READY: CLICK START SESSION
            </span>
          </div>
        </div>

        {/* Footer Links */}
        <div className="mt-8 text-center font-mono text-xs text-titanium-silver space-x-2">
          <span>First deployment?</span>
          <Link href="/auth/signup" className="text-emerald-highlight hover:text-emerald-glow underline transition-colors">
            Register Athlete Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
