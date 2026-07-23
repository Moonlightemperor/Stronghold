"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Lock, Mail, User as UserIcon, Scale, Ruler, Target, Award, ArrowRight, AlertTriangle } from "lucide-react";
import { api } from "../../../utils/api";

export default function SignupPage() {
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [lifterType, setLifterType] = useState("ATHLETE");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("INTERMEDIATE");
  const [primaryGoal, setPrimaryGoal] = useState("STRENGTH");
  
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
      await api.signup({
        email,
        password,
        name,
        lifterType,
        weight: weight ? parseFloat(weight) : undefined,
        height: height ? parseFloat(height) : undefined,
        experienceLevel,
        primaryGoal
      });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create athlete profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 py-12 relative">
      {/* Background glow highlights */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] aspect-square rounded-full bg-emerald-highlight/5 blur-[160px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[45%] aspect-square rounded-full bg-bottle-green/10 blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-xl z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <Link href="/" className="flex items-center space-x-2 mb-2">
            <Shield className="w-8 h-8 text-emerald-highlight text-glow-green" />
            <span className="font-display font-black text-lg tracking-[0.2em] text-pure-white uppercase">
              STRONGHOLD
            </span>
          </Link>
          <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase">
            Initialize New Athlete System Profile
          </span>
        </div>

        {/* Signup Panel */}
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
            {/* Split row: Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Athlete Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Leonidas Holt"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Athletic Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="leonidas@stronghold.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Split row: Password & Lifter Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Secure Passkey
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Lifting Discipline
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <Shield className="w-4 h-4" />
                  </span>
                  <select
                    value={lifterType}
                    onChange={(e) => setLifterType(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white outline-none transition-all duration-300 appearance-none cursor-pointer"
                  >
                    <option value="ATHLETE">ATHLETE (ALL-ROUND)</option>
                    <option value="POWERLIFTER">POWERLIFTER (SBD)</option>
                    <option value="BODYBUILDER">BODYBUILDER (AESTHETIC)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Split row: Weight & Height */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Bodyweight (KG)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <Scale className="w-4 h-4" />
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="82.5"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Height (CM)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <Ruler className="w-4 h-4" />
                  </span>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="180"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* Split row: Experience Level & Primary Goal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Lifting Experience
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <Award className="w-4 h-4" />
                  </span>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white outline-none transition-all duration-300 appearance-none cursor-pointer"
                  >
                    <option value="BEGINNER">BEGINNER (&lt; 1 YEAR)</option>
                    <option value="INTERMEDIATE">INTERMEDIATE (1-4 YEARS)</option>
                    <option value="ADVANCED">ADVANCED (5+ YEARS)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-2">
                  Primary Objective
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-600">
                    <Target className="w-4 h-4" />
                  </span>
                  <select
                    value={primaryGoal}
                    onChange={(e) => setPrimaryGoal(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0F0F11] border border-white/5 focus:border-emerald-highlight/50 text-xs font-mono text-pure-white outline-none transition-all duration-300 appearance-none cursor-pointer"
                  >
                    <option value="STRENGTH">MAX STRENGTH (POWER)</option>
                    <option value="HYPERTROPHY">HYPERTROPHY (SIZE)</option>
                    <option value="POWERLIFTING">POWERLIFTING (SBD SPECIFIC)</option>
                    <option value="FITNESS">GENERAL FITNESS</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Action Trigger */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-4 rounded-lg bg-emerald-highlight hover:bg-emerald-glow disabled:bg-emerald-highlight/50 text-matte-black font-mono text-xs font-bold tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg shadow-emerald-highlight/10 cursor-pointer"
            >
              <span>{loading ? "INITIALIZING SYSTEMS..." : "GENERATE PROTOCOL ACCOUNT"}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>

        {/* Footer Links */}
        <div className="mt-8 text-center font-mono text-xs text-titanium-silver space-x-2">
          <span>Already registered?</span>
          <Link href="/auth/login" className="text-emerald-highlight hover:text-emerald-glow underline transition-colors">
            Start Cockpit Session
          </Link>
        </div>
      </div>
    </div>
  );
}
