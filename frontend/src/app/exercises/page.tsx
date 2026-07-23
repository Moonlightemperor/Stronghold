"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Dumbbell, ChevronRight, Compass } from "lucide-react";
import NavigationShell from "../../components/NavigationShell";
import ThreeMuscleMannequinCanvas from "../../components/ThreeMuscleMannequin";
import { api } from "../../utils/api";

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = [
    { id: "SBD", name: "SBD Movements" },
    { id: "CHEST", name: "Chest" },
    { id: "BACK", name: "Back" },
    { id: "SHOULDERS", name: "Shoulders" },
    { id: "LEGS", name: "Legs" },
    { id: "ARMS", name: "Arms" },
    { id: "CORE", name: "Core" }
  ];

  useEffect(() => {
    async function loadExercises() {
      setLoading(true);
      try {
        const data = await api.getExercises(selectedCategory || undefined, searchQuery || undefined);
        setExercises(data);
      } catch (err: any) {
        setError(err.message || "Failed to load exercises.");
      } finally {
        setLoading(false);
      }
    }
    loadExercises();
  }, [selectedCategory, searchQuery]);

  const handleSelectMuscleFrom3D = (muscle: string | null) => {
    if (muscle === "HEAD") return; // ignore
    setSelectedCategory(muscle);
  };

  return (
    <NavigationShell>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="font-display font-black text-3xl md:text-5xl text-pure-white uppercase tracking-tight">
            EXERCISE INTELLIGENCE
          </h1>
          <p className="font-mono text-[10px] tracking-widest text-emerald-highlight uppercase">
            DATABASE: STRENGTH_PATTERNS // METADATA: LATEST
          </p>
        </div>

        {/* Search and Quick Filters bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8 relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exercise library (e.g. Squat, Press, Curl)..."
              className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-deep-graphite border border-white/5 focus:border-emerald-highlight/50 text-sm font-mono text-pure-white placeholder-zinc-700 outline-none transition-all duration-300"
            />
          </div>
          <div className="md:col-span-4 flex">
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory(null)}
                className="w-full py-3 px-4 rounded-xl border border-dashed border-zinc-850 text-zinc-400 hover:text-pure-white hover:border-zinc-700 font-mono text-xs tracking-widest transition-all duration-300 uppercase cursor-pointer"
              >
                Clear Category Filters
              </button>
            )}
          </div>
        </div>

        {/* Split Grid: Mannequin & Exercise List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Category Sidebar & Mannequin (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Category Select Buttons */}
            <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-2.5">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block mb-2">
                MOVEMENT CATEGORIES:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                    className={`py-2 px-3 rounded-lg text-left font-mono text-[10px] tracking-wider uppercase border transition-all duration-200 cursor-pointer ${
                      selectedCategory === cat.id
                        ? "bg-emerald-highlight/10 text-emerald-highlight border-emerald-highlight/35 font-bold"
                        : "bg-white/2 text-titanium-silver border-white/5 hover:bg-white/5 hover:text-pure-white"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 3D Mannequin Filter Panel */}
            <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                BIOMETRIC MAP TARGET FILTER:
              </span>
              <div className="w-full rounded-xl bg-[#09090B] border border-white/5 overflow-hidden">
                <ThreeMuscleMannequinCanvas
                  selectedMuscle={selectedCategory}
                  onSelectMuscle={handleSelectMuscleFrom3D}
                />
              </div>
              <p className="font-sans text-[10px] text-zinc-500 text-center font-light">
                Click a muscle group on the 3D model to filter movements.
              </p>
            </div>
          </div>

          {/* Right Column: Exercise list (8 cols) */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="h-[40vh] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-emerald-highlight border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : error ? (
              <div className="p-6 bg-red-950/20 border border-red-900/40 rounded-xl text-red-400 font-mono text-sm">
                {error}
              </div>
            ) : exercises.length === 0 ? (
              <div className="glass-panel p-12 rounded-2xl border-white/5 text-center text-zinc-500 font-mono text-sm leading-relaxed">
                <Compass className="w-10 h-10 text-zinc-700 mx-auto mb-4" />
                No movements found matching the active filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {exercises.map((ex) => (
                  <Link
                    key={ex.id}
                    href={`/exercises/${ex.id}`}
                    className="glass-panel hover:glass-panel-glow p-6 rounded-xl border-white/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="px-2.5 py-1 rounded bg-emerald-highlight/5 border border-emerald-highlight/15 text-emerald-highlight font-mono text-[8px] font-bold tracking-widest uppercase">
                          {ex.category}
                        </span>
                        {ex.subCategory && (
                          <span className="px-2 py-0.5 rounded bg-white/5 text-titanium-silver font-mono text-[8px] tracking-wider uppercase">
                            {ex.subCategory}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display font-extrabold text-lg text-pure-white group-hover:text-emerald-highlight tracking-wide uppercase transition-colors mb-2">
                        {ex.name}
                      </h3>
                      <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed line-clamp-2 mb-6">
                        {ex.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/5 font-mono text-[9px] tracking-wider text-titanium-silver">
                      <span>Targets: {ex.primaryMuscles.split(",")[0]}</span>
                      <span className="flex items-center text-emerald-highlight group-hover:translate-x-1 transition-transform">
                        DETAILS <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </NavigationShell>
  );
}
