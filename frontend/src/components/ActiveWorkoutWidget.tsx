"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Play, Dumbbell, ArrowRight, Clock, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useActiveWorkout } from "../context/ActiveWorkoutContext";

export default function ActiveWorkoutWidget() {
  const router = useRouter();
  const pathname = usePathname();
  const { activeWorkout, elapsedSeconds } = useActiveWorkout();

  // Hide widget if no active workout or if user is already on the logger page
  if (!activeWorkout || pathname === "/logger") {
    return null;
  }

  // Format session elapsed time
  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Format rest timer
  const formatRest = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s.toString().padStart(2, "0")}`;
  };

  const completedSetsCount = activeWorkout.exerciseLogs.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );

  const handleResume = () => {
    let url = "/logger";
    if (activeWorkout.programId && activeWorkout.dayId) {
      url += `?programId=${activeWorkout.programId}&dayId=${activeWorkout.dayId}`;
    }
    router.push(url);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:right-6 sm:left-auto sm:w-[450px] z-50 pointer-events-auto"
      >
        <div 
          onClick={handleResume}
          className="glass-panel-glow p-4 rounded-2xl border border-amber-500/30 bg-[#0A0A0C]/90 backdrop-blur-xl shadow-2xl hover:border-amber-500/60 transition-all cursor-pointer group relative overflow-hidden"
        >
          {/* Subtle animated glowing border line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 via-emerald-highlight to-amber-500 animate-pulse"></div>

          <div className="flex items-center justify-between gap-3">
            {/* Left Info Column */}
            <div className="flex items-center space-x-3 min-w-0">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 group-hover:scale-105 transition-transform">
                  <Dumbbell className="w-5 h-5 animate-pulse" />
                </div>
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                </span>
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="px-1.5 py-0.25 rounded bg-amber-500/10 text-amber-400 font-mono text-[8px] font-bold tracking-widest uppercase border border-amber-500/20">
                    ACTIVE WORKOUT
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {completedSetsCount} {completedSetsCount === 1 ? "Set" : "Sets"} Logged
                  </span>
                </div>
                <h4 className="font-display font-bold text-xs text-pure-white truncate group-hover:text-amber-400 transition-colors uppercase">
                  {activeWorkout.dayName}
                </h4>
              </div>
            </div>

            {/* Right Timers & CTA */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              {/* Rest Timer or Session Timer Display */}
              <div className="flex flex-col items-end font-mono">
                {activeWorkout.restTimerRunning && activeWorkout.restTimeLeft > 0 ? (
                  <div className="flex items-center space-x-1.5 px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400">
                    <Clock className="w-3 h-3 animate-spin" />
                    <span className="font-bold text-xs">{formatRest(activeWorkout.restTimeLeft)}</span>
                    <span className="text-[8px] uppercase tracking-wider text-amber-300">REST</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1 text-emerald-highlight">
                    <Zap className="w-3.5 h-3.5 fill-emerald-highlight" />
                    <span className="font-bold text-xs">{formatTime(elapsedSeconds)}</span>
                  </div>
                )}
              </div>

              {/* Resume Button */}
              <div className="px-3 py-2 rounded-xl bg-amber-500 group-hover:bg-amber-400 text-matte-black font-mono text-[10px] font-bold tracking-wider flex items-center space-x-1 transition-all shadow-md shadow-amber-500/20">
                <span>RESUME</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
