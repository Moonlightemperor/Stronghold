"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Dumbbell, 
  AlertOctagon, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import NavigationShell from "../../../components/NavigationShell";
import ThreeMuscleMannequinCanvas from "../../../components/ThreeMuscleMannequin";
import { api } from "../../../utils/api";

export default function ExerciseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [exercise, setExercise] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadExercise() {
      try {
        const data = await api.getExercise(id);
        setExercise(data);
      } catch (err: any) {
        setError(err.message || "Failed to load exercise details.");
      } finally {
        setLoading(false);
      }
    }
    loadExercise();
  }, [id]);

  // Map database muscle names to 3D Mannequin component body part nodes
  const mapMusclesTo3DNodes = (primaryStr: string, secondaryStr: string): string[] => {
    const nodes: string[] = [];
    const allMuscles = `${primaryStr},${secondaryStr}`.toLowerCase();

    if (allMuscles.includes("quad") || allMuscles.includes("glute") || allMuscles.includes("hamstring") || allMuscles.includes("leg") || allMuscles.includes("adductor") || allMuscles.includes("calf") || allMuscles.includes("calves")) {
      nodes.push("LEGS");
    }
    if (allMuscles.includes("chest") || allMuscles.includes("pectoral")) {
      nodes.push("CHEST");
    }
    if (allMuscles.includes("back") || allMuscles.includes("lat") || allMuscles.includes("rhomboid") || allMuscles.includes("trapezius") || allMuscles.includes("erector") || allMuscles.includes("spinal")) {
      nodes.push("BACK");
    }
    if (allMuscles.includes("shoulder") || allMuscles.includes("delt")) {
      nodes.push("SHOULDERS");
    }
    if (allMuscles.includes("arm") || allMuscles.includes("bicep") || allMuscles.includes("tricep") || allMuscles.includes("forearm")) {
      nodes.push("ARMS");
    }
    if (allMuscles.includes("abs") || allMuscles.includes("core") || allMuscles.includes("oblique") || allMuscles.includes("abdominis")) {
      nodes.push("CORE");
    }

    return nodes;
  };

  if (loading) {
    return (
      <NavigationShell>
        <div className="h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-emerald-highlight border-t-transparent rounded-full animate-spin"></div>
        </div>
      </NavigationShell>
    );
  }

  if (error || !exercise) {
    return (
      <NavigationShell>
        <div className="space-y-4">
          <Link href="/exercises" className="flex items-center space-x-2 text-zinc-500 hover:text-pure-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">Back to library</span>
          </Link>
          <div className="p-6 bg-red-950/20 border border-red-900/40 rounded-xl text-red-400 font-mono text-sm">
            {error || "Exercise not found."}
          </div>
        </div>
      </NavigationShell>
    );
  }

  // Parse lists
  const executionSteps = exercise.execution ? exercise.execution.split(";") : [];
  const primaryMuscles = exercise.primaryMuscles ? exercise.primaryMuscles.split(",") : [];
  const secondaryMuscles = exercise.secondaryMuscles ? exercise.secondaryMuscles.split(",") : [];
  const commonMistakes = exercise.commonMistakes ? exercise.commonMistakes.split(";") : [];
  const coachingCues = exercise.coachingCues ? exercise.coachingCues.split(";") : [];
  const alternatives = exercise.alternatives ? exercise.alternatives.split(",") : [];

  const mannequinHighlights = mapMusclesTo3DNodes(exercise.primaryMuscles, exercise.secondaryMuscles);

  return (
    <NavigationShell>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Back Link and Action Row */}
        <div className="flex items-center justify-between">
          <Link
            href="/exercises"
            className="flex items-center space-x-2 text-titanium-silver hover:text-emerald-highlight font-mono text-xs uppercase tracking-wider transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>BACK TO LIBRARY</span>
          </Link>
        </div>

        {/* Title Grid */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/5 pb-6 gap-4">
          <div>
            <div className="flex items-center space-x-3 mb-3">
              <span className="px-3 py-1 rounded bg-emerald-highlight/10 border border-emerald-highlight/25 text-emerald-highlight font-mono text-[9px] font-bold tracking-widest uppercase">
                {exercise.category}
              </span>
              {exercise.subCategory && (
                <span className="px-2.5 py-0.5 rounded bg-white/5 text-titanium-silver font-mono text-[9px] tracking-wider uppercase">
                  {exercise.subCategory}
                </span>
              )}
            </div>
            <h1 className="font-display font-black text-4xl md:text-6xl text-pure-white uppercase tracking-tight">
              {exercise.name}
            </h1>
          </div>
        </div>

        {/* main layout grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Descriptions, Cues, Mistakes (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Overview */}
            <div className="space-y-3">
              <h3 className="font-display font-bold text-sm tracking-widest text-pure-white uppercase">
                Movement Overview
              </h3>
              <p className="font-sans text-sm text-titanium-silver font-light leading-relaxed">
                {exercise.description}
              </p>
            </div>

            {/* Execution Steps */}
            <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
              <h3 className="font-display font-bold text-sm tracking-widest text-pure-white uppercase">
                Step-by-Step Execution
              </h3>
              <ol className="space-y-4 font-sans text-sm text-titanium-silver font-light leading-relaxed">
                {executionSteps.map((step: string, idx: number) => (
                  <li key={idx} className="flex space-x-3.5">
                    <span className="font-mono text-xs font-bold text-emerald-highlight mt-0.5 flex-shrink-0">
                      {(idx + 1).toString().padStart(2, "0")}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Cues & Mistakes Split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Coaching Cues */}
              <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
                <h4 className="font-display font-bold text-xs tracking-wider text-emerald-highlight uppercase flex items-center space-x-2">
                  <CheckCircle2 className="w-4.5 h-4.5 text-glow-green" />
                  <span>Coaching Cues</span>
                </h4>
                <ul className="space-y-2.5 font-mono text-xs text-titanium-silver">
                  {coachingCues.map((cue: string, idx: number) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-emerald-highlight mt-0.5">•</span>
                      <span>{cue}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Common Mistakes */}
              <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
                <h4 className="font-display font-bold text-xs tracking-wider text-red-500 uppercase flex items-center space-x-2">
                  <AlertCircle className="w-4.5 h-4.5" />
                  <span>Common Mistakes</span>
                </h4>
                <ul className="space-y-2.5 font-mono text-xs text-titanium-silver">
                  {commonMistakes.map((mistake: string, idx: number) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-red-500 mt-0.5">✕</span>
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Beginner & Advanced Tips */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Beginner Tips */}
              <div className="p-6 rounded-2xl bg-white/2 border border-white/5 space-y-3">
                <h4 className="font-display font-bold text-xs tracking-wider text-pure-white uppercase flex items-center space-x-2">
                  <HelpCircle className="w-4.5 h-4.5 text-zinc-500" />
                  <span>Beginner Guidance</span>
                </h4>
                <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed">
                  {exercise.beginnerTips}
                </p>
              </div>

              {/* Advanced Tips */}
              <div className="p-6 rounded-2xl bg-emerald-highlight/3 border border-emerald-highlight/5 space-y-3">
                <h4 className="font-display font-bold text-xs tracking-wider text-emerald-highlight uppercase flex items-center space-x-2">
                  <Sparkles className="w-4.5 h-4.5 text-glow-green" />
                  <span>Advanced Optimization</span>
                </h4>
                <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed">
                  {exercise.advancedTips}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: 3D Mannequin Highlight & Metadata (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* 3D Mannequin highlighting active muscles */}
            <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col items-center">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase mb-4 self-start">
                ANATOMICAL TARGET MATRIX:
              </span>
              <div className="w-full rounded-xl bg-[#09090B] border border-white/5 overflow-hidden">
                <ThreeMuscleMannequinCanvas
                  selectedMuscle={null}
                  onSelectMuscle={() => {}}
                  highlightedMuscles={mannequinHighlights}
                />
              </div>
              <span className="font-mono text-[8px] text-emerald-highlight uppercase mt-4 tracking-widest">
                GREEN HIGHLIGHTS WORKED REGIONS
              </span>
            </div>

            {/* Muscle Lists */}
            <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
              {/* Primary */}
              <div className="space-y-2">
                <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                  Primary Target Muscles:
                </span>
                <div className="flex flex-wrap gap-2">
                  {primaryMuscles.map((muscle: string) => (
                    <span 
                      key={muscle}
                      className="px-2.5 py-1 rounded bg-emerald-highlight/5 border border-emerald-highlight/25 text-emerald-highlight font-mono text-[10px]"
                    >
                      {muscle.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Secondary */}
              <div className="space-y-2 pt-2">
                <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                  Secondary Stabilizers:
                </span>
                <div className="flex flex-wrap gap-2">
                  {secondaryMuscles.map((muscle: string) => (
                    <span 
                      key={muscle}
                      className="px-2.5 py-1 rounded bg-white/2 border border-white/5 text-titanium-silver font-mono text-[10px]"
                    >
                      {muscle.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Alternatives */}
            <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-3">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                Suggested Alternatives:
              </span>
              <div className="flex flex-col space-y-2">
                {alternatives.map((alt: string) => {
                  const nameTrim = alt.trim();
                  return (
                    <button
                      key={nameTrim}
                      onClick={() => router.push(`/exercises?search=${encodeURIComponent(nameTrim)}`)}
                      className="w-full text-left p-3 rounded-lg bg-white/2 hover:bg-white/5 border border-white/5 hover:border-emerald-highlight/20 transition-all font-mono text-xs text-pure-white flex justify-between items-center group cursor-pointer"
                    >
                      <span>{nameTrim}</span>
                      <Dumbbell className="w-3.5 h-3.5 text-zinc-600 group-hover:text-emerald-highlight transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </NavigationShell>
  );
}
