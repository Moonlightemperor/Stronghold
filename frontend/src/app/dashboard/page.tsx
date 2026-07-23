"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Shield, 
  Activity, 
  TrendingUp, 
  Zap, 
  Calendar,
  ChevronRight,
  Plus,
  Dumbbell
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import NavigationShell from "../../components/NavigationShell";
import ThreeMuscleMannequinCanvas from "../../components/ThreeMuscleMannequin";
import { api } from "../../utils/api";

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeProgram, setActiveProgram] = useState<any | null>(null);
  const [workoutsCount, setWorkoutsCount] = useState<number>(0);
  
  // Selected muscle from 3D mannequin to show details
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [recommendedExercises, setRecommendedExercises] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getAnalytics();
        setAnalytics(data);
        
        // Fetch baseline exercises for recommendations
        const exercises = await api.getExercises();
        setRecommendedExercises(exercises);

        // Fetch active program
        const programs = await api.getPrograms();
        if (programs.length > 0) {
          setActiveProgram(programs[0]);
        }

        // Fetch workouts count to recommend correct program day
        const workoutsData = await api.getWorkouts(1, 1);
        setWorkoutsCount(workoutsData.pagination?.total || 0);
      } catch (err: any) {
        setError(err.message || "Failed to load dashboard metrics.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Format date labels for graphs
  const getGraphData = () => {
    return analytics.map(item => {
      const d = new Date(item.date);
      return {
        ...item,
        dateString: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      };
    });
  };

  const getLatestMetrics = () => {
    if (analytics.length === 0) return { readiness: 0, volume: 0, fatigue: 0, muscles: {} };
    const latest = analytics[analytics.length - 1];
    let muscles = {};
    try {
      muscles = typeof latest.activeMuscles === "string" ? JSON.parse(latest.activeMuscles) : latest.activeMuscles || {};
    } catch (e) {
      muscles = {};
    }
    return {
      readiness: latest.readinessScore,
      volume: latest.volumeLoad,
      fatigue: latest.fatigueIndex,
      muscles
    };
  };

  const current = getLatestMetrics();
  const graphData = getGraphData();

  // Filter exercises based on selected muscle group
  const getFilteredRecommendations = () => {
    if (!selectedMuscle) return [];
    return recommendedExercises.filter(ex => 
      ex.category.toUpperCase() === selectedMuscle.toUpperCase() ||
      ex.primaryMuscles.toUpperCase().includes(selectedMuscle.toUpperCase())
    ).slice(0, 3);
  };

  const selectedMuscleExercises = getFilteredRecommendations();

  return (
    <NavigationShell>
      <div className="space-y-8">
        {/* Top welcome row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-black text-3xl md:text-5xl text-pure-white uppercase tracking-tight">
              ATHLETE COCKPIT
            </h1>
            <p className="font-mono text-[10px] tracking-widest text-emerald-highlight uppercase">
              STATUS: READY // GOAL: SBD_PROGRESSION
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/builder"
              className="px-5 py-3 rounded-lg bg-emerald-highlight hover:bg-emerald-glow text-matte-black font-mono text-xs font-bold tracking-widest flex items-center space-x-2 transition-all duration-300 shadow-md shadow-emerald-highlight/10"
            >
              <Plus className="w-4 h-4" />
              <span>NEW PROGRAM CYCLE</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="h-[60vh] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-emerald-highlight border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="p-6 bg-red-950/20 border border-red-900/40 rounded-xl text-red-400 font-mono text-sm">
            {error}
          </div>
        ) : (
          <>
            {/* KPI Cards (WHOOP style) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Readiness Score Card */}
              <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex items-center justify-between border-white/5">
                <div className="space-y-2">
                  <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                    BIOLOGICAL READINESS
                  </span>
                  <div className="flex items-baseline space-x-2">
                    <span className="font-display font-black text-4xl text-pure-white">
                      {analytics.length > 0 ? `${current.readiness}%` : "--"}
                    </span>
                    <span className={`font-mono text-[10px] ${analytics.length > 0 ? "text-emerald-highlight" : "text-zinc-500"}`}>
                      {analytics.length > 0 ? "OPTIMAL" : "NO DATA"}
                    </span>
                  </div>
                  <p className="font-sans text-[11px] text-titanium-silver font-light leading-relaxed">
                    {analytics.length > 0 
                      ? "HRV and CNS recovery allow high intensity loads today." 
                      : "Log a training session to compute your baseline biological recovery and readiness score."}
                  </p>
                </div>
                {/* Circular Gauge */}
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="32" cy="32" r="28" className="stroke-[#1C1C1E]" strokeWidth="4" fill="transparent" />
                    <circle 
                      cx="32" 
                      cy="32" 
                      r="28" 
                      className="stroke-[#F59E0B]" 
                      strokeWidth="4" 
                      fill="transparent" 
                      strokeDasharray={175} 
                      strokeDashoffset={analytics.length > 0 ? (175 - (175 * current.readiness) / 100) : 175}
                    />
                  </svg>
                  <Activity className="absolute w-5 h-5 text-emerald-highlight" />
                </div>
              </div>

              {/* Volume Load Card */}
              <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex items-center justify-between border-white/5">
                <div className="space-y-2">
                  <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                    LAST SESSION VOLUME
                  </span>
                  <div className="flex items-baseline space-x-1">
                    <span className="font-display font-black text-4xl text-pure-white">
                      {analytics.length > 0 ? current.volume.toLocaleString() : "--"}
                    </span>
                    <span className="font-mono text-xs text-titanium-silver">KG</span>
                  </div>
                  <p className="font-sans text-[11px] text-titanium-silver font-light leading-relaxed">
                    {analytics.length > 0 
                      ? "Tonnage load accumulated across SBD compound rotations." 
                      : "No training volume recorded yet. Register a workout session to calculate tonnage load."}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-highlight/10 border border-emerald-highlight/20 flex items-center justify-center text-emerald-highlight">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              {/* Fatigue Index Card */}
              <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex items-center justify-between border-white/5">
                <div className="space-y-2">
                  <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                    LOCAL FATIGUE INDEX
                  </span>
                  <div className="flex items-baseline space-x-2">
                    <span className="font-display font-black text-4xl text-pure-white">
                      {analytics.length > 0 ? `${current.fatigue}%` : "--"}
                    </span>
                    <span className={`font-mono text-[10px] ${analytics.length > 0 ? "text-amber-500" : "text-emerald-highlight"}`}>
                      {analytics.length > 0 ? "ACCUMULATED" : "FRESH"}
                    </span>
                  </div>
                  <p className="font-sans text-[11px] text-titanium-silver font-light leading-relaxed">
                    {analytics.length > 0 
                      ? "Localized muscular mechanical stress index." 
                      : "Muscles are currently fresh. Fatigue metrics will calculate after your next training cycle."}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                  <Zap className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Active Protocol Dynamic Card */}
            {activeProgram ? (
              (() => {
                const nextDay = activeProgram.days.length > 0 
                  ? activeProgram.days[workoutsCount % activeProgram.days.length] 
                  : null;

                if (!nextDay) return null;

                return (
                  <div className="glass-panel p-6 rounded-2xl border border-emerald-highlight/15 bg-emerald-highlight/1 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md shadow-emerald-highlight/2">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-highlight/2 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-highlight/10 border border-emerald-highlight/25 text-emerald-highlight font-mono text-[8px] font-bold tracking-widest uppercase">
                          NEXT UP IN PROGRAM CYCLE
                        </span>
                        <span className="font-mono text-[9px] text-zinc-500 uppercase">
                          // CYCLE: {activeProgram.name}
                        </span>
                      </div>
                      <h3 className="font-display font-black text-xl md:text-2xl text-pure-white uppercase tracking-tight">
                        {nextDay.name}
                      </h3>
                      <div className="flex flex-wrap gap-2 text-zinc-400 text-xs font-mono">
                        {nextDay.exercises.map((ex: any, idx: number) => (
                          <span key={ex.id || idx} className="flex items-center">
                            {idx > 0 && <span className="text-zinc-700 mx-2">•</span>}
                            <span>{ex.exerciseName} ({ex.sets}x{ex.reps})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <Link
                      href={`/logger?programId=${activeProgram.id}&dayId=${nextDay.id}`}
                      className="px-6 py-3.5 rounded-xl bg-emerald-highlight hover:bg-emerald-glow text-matte-black font-mono text-xs font-bold tracking-widest flex items-center space-x-2 transition-all duration-300 shadow-lg shadow-emerald-highlight/10 shrink-0 w-full md:w-auto justify-center cursor-pointer"
                    >
                      <Zap className="w-4 h-4 fill-matte-black" />
                      <span>START WORKOUT</span>
                    </Link>
                  </div>
                );
              })()
            ) : (
              <div className="glass-panel p-6 rounded-2xl border-white/5 bg-white/1 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <span className="font-mono text-[9px] tracking-widest text-titanium-silver/50 uppercase block">
                    PROGRAM CYCLE PROTOCOL
                  </span>
                  <h3 className="font-display font-bold text-sm text-pure-white uppercase">
                    No active strength cycle initialized
                  </h3>
                  <p className="font-sans text-xs text-titanium-silver font-light">
                    Generate an auto-regulated periodization schedule to launch visual telemetry.
                  </p>
                </div>
                <Link
                  href="/builder"
                  className="px-5 py-3 rounded-lg border border-white/10 hover:border-emerald-highlight/30 hover:text-emerald-highlight font-mono text-[10px] font-bold tracking-wider transition-all duration-300 w-full md:w-auto text-center cursor-pointer"
                >
                  CREATE PROTOCOL
                </Link>
              </div>
            )}
 
            {/* Split Section: Graphs & 3D Mannequin */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Visualizations (8 cols) */}
              <div className="lg:col-span-7 space-y-8">
                {/* Graph 1: Weekly Volume Load Area Chart */}
                <div className="glass-panel p-6 rounded-2xl border-white/5">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="w-4 h-4 text-emerald-highlight" />
                      <h3 className="font-display font-bold text-sm tracking-widest text-pure-white uppercase">
                        Training Tonnage (Volume Load)
                      </h3>
                    </div>
                    <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase">
                      Last 14 Days
                    </span>
                  </div>
                  {analytics.length > 0 ? (
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={graphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="volumeColor" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis 
                            dataKey="dateString" 
                            stroke="#3A3A3C" 
                            tick={{ fill: "#8E8E93", fontSize: 10, fontFamily: "monospace" }} 
                          />
                          <YAxis 
                            stroke="#3A3A3C" 
                            tick={{ fill: "#8E8E93", fontSize: 10, fontFamily: "monospace" }} 
                          />
                          <Tooltip 
                            contentStyle={{ background: "#121214", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px" }}
                            labelStyle={{ color: "#E5E5EA", fontFamily: "monospace", fontSize: 11 }}
                            itemStyle={{ color: "#F59E0B", fontSize: 12 }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="volumeLoad" 
                            stroke="#F59E0B" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#volumeColor)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-64 w-full flex flex-col items-center justify-center text-center p-6 bg-matte-black/40 rounded-xl border border-white/5">
                      <TrendingUp className="w-8 h-8 text-zinc-600 mb-2 animate-pulse" />
                      <span className="font-mono text-xs text-pure-white uppercase tracking-wider">No Tonnage Data Available</span>
                      <span className="font-sans text-[10px] text-titanium-silver mt-1 max-w-[280px]">
                        Log your first completed training session to visualize volume loads and progression.
                      </span>
                    </div>
                  )}
                </div>
 
                {/* Graph 2: CNS & Muscular Fatigue Index */}
                <div className="glass-panel p-6 rounded-2xl border-white/5">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <Zap className="w-4 h-4 text-amber-500" />
                      <h3 className="font-display font-bold text-sm tracking-widest text-pure-white uppercase">
                        Fatigue & CNS Readiness Trajectory
                      </h3>
                    </div>
                  </div>
                  {analytics.length > 0 ? (
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={graphData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <XAxis 
                            dataKey="dateString" 
                            stroke="#3A3A3C" 
                            tick={{ fill: "#8E8E93", fontSize: 10, fontFamily: "monospace" }} 
                          />
                          <YAxis 
                            stroke="#3A3A3C" 
                            tick={{ fill: "#8E8E93", fontSize: 10, fontFamily: "monospace" }} 
                          />
                          <Tooltip 
                            contentStyle={{ background: "#121214", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px" }}
                            labelStyle={{ color: "#E5E5EA", fontFamily: "monospace", fontSize: 11 }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="fatigueIndex" 
                            name="Fatigue Index"
                            stroke="#F59E0B" 
                            strokeWidth={2}
                            dot={{ r: 3 }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="readinessScore" 
                            name="Readiness Score"
                            stroke="#F59E0B" 
                            strokeWidth={2}
                            dot={{ r: 3 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-64 w-full flex flex-col items-center justify-center text-center p-6 bg-matte-black/40 rounded-xl border border-white/5">
                      <Zap className="w-8 h-8 text-zinc-600 mb-2 animate-pulse" />
                      <span className="font-mono text-xs text-pure-white uppercase tracking-wider">No CNS Recovery Data</span>
                      <span className="font-sans text-[10px] text-titanium-silver mt-1 max-w-[280px]">
                        Biological readiness metrics will populate automatically as training sessions are logged.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: 3D Mannequin & Localized Load (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-bold text-sm tracking-widest text-pure-white uppercase">
                      Biometric Fatigue Map
                    </h3>
                    <span className="font-mono text-[9px] text-emerald-highlight uppercase tracking-wider">
                      Interactive 3D model
                    </span>
                  </div>

                  {/* 3D Model Container */}
                  <div className="w-full rounded-xl bg-[#09090B] border border-white/5 overflow-hidden shadow-inner">
                    <ThreeMuscleMannequinCanvas
                      selectedMuscle={selectedMuscle}
                      onSelectMuscle={setSelectedMuscle}
                      highlightedMuscles={Object.keys(current.muscles)}
                    />
                  </div>

                  {/* Muscle List display */}
                  <div className="mt-6 space-y-3">
                    <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                      MUSCLE ROTATION STRESS INDEX:
                    </span>
                    {Object.keys(current.muscles).length === 0 ? (
                      <div className="text-xs font-mono text-zinc-600 italic">No muscles actively stressed. Log a workout to generate fatigue overlays.</div>
                    ) : (
                      Object.entries(current.muscles).map(([muscle, score]: [string, any]) => (
                        <div key={muscle} className="space-y-1">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-pure-white">{muscle}</span>
                            <span className="text-emerald-highlight">{score}%</span>
                          </div>
                          <div className="w-full h-1 bg-[#1C1C1E] rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-highlight" 
                              style={{ width: `${score}%` }}
                            ></div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Detailed selection breakdown */}
                  {selectedMuscle && (
                    <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-display font-bold text-md text-emerald-highlight uppercase tracking-wide">
                          {selectedMuscle} Intel
                        </h4>
                        <button 
                          onClick={() => setSelectedMuscle(null)}
                          className="font-mono text-[9px] text-zinc-500 hover:text-pure-white transition-colors"
                        >
                          [DESELECT]
                        </button>
                      </div>
                      
                      <div className="space-y-3">
                        <span className="font-mono text-[8px] tracking-widest text-titanium-silver uppercase block">
                          SUGGESTED MOVEMENT PATTERNS:
                        </span>
                        {selectedMuscleExercises.length === 0 ? (
                          <p className="text-xs text-zinc-500 italic font-light">Loading recommendations...</p>
                        ) : (
                          selectedMuscleExercises.map((ex) => (
                            <Link 
                              key={ex.id}
                              href={`/exercises/${ex.id}`}
                              className="flex items-center justify-between p-3 rounded-lg bg-white/2 hover:bg-white/5 border border-white/5 hover:border-emerald-highlight/20 transition-all group"
                            >
                              <div className="flex items-center space-x-3">
                                <Dumbbell className="w-4 h-4 text-emerald-highlight" />
                                <span className="font-mono text-xs text-pure-white">{ex.name}</span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-emerald-highlight transition-colors" />
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </NavigationShell>
  );
}
