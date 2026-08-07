"use client";

import React, { useEffect, useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Shield, 
  Dumbbell, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Minus, 
  Check, 
  Trash2, 
  Sparkles, 
  Award,
  Zap,
  TrendingUp,
  Activity,
  ArrowRight,
  ChevronRight,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import NavigationShell from "../../components/NavigationShell";
import { api } from "../../utils/api";
import ThreePlateCalculator from "../../components/ThreePlateCalculator";
import { useActiveWorkout } from "../../context/ActiveWorkoutContext";

// ── TYPES ──
interface SetLog {
  id: string;
  setNumber: number;
  weight: string;
  reps: string;
  rpe: string;
  completed: boolean;
}

interface ExerciseLog {
  id: string;
  exerciseName: string;
  sets: SetLog[];
  isCompound: boolean;
}

// ── PLATE CONFIGURATION METRICS ──
const PLATE_COLORS: Record<number, { bg: string; border: string; text: string; size: string }> = {
  25: { bg: "bg-red-600", border: "border-red-500", text: "text-white", size: "h-20 w-5" },
  20: { bg: "bg-blue-600", border: "border-blue-500", text: "text-white", size: "h-18 w-5" },
  15: { bg: "bg-amber-500", border: "border-amber-400", text: "text-black", size: "h-16 w-5" },
  10: { bg: "bg-emerald-600", border: "border-emerald-500", text: "text-white", size: "h-14 w-5" },
  5: { bg: "bg-zinc-200", border: "border-zinc-300", text: "text-zinc-900", size: "h-12 w-5" },
  2.5: { bg: "bg-zinc-800", border: "border-zinc-700", text: "text-zinc-400", size: "h-10 w-4" },
  1.25: { bg: "bg-zinc-500", border: "border-zinc-400", text: "text-zinc-900", size: "h-8 w-3" },
};

function calculatePlates(totalWeight: number) {
  const barWeight = 20;
  if (totalWeight <= barWeight) return [];
  let sideWeight = (totalWeight - barWeight) / 2;
  const availablePlates = [25, 20, 15, 10, 5, 2.5, 1.25];
  const plates: number[] = [];
  
  for (const plate of availablePlates) {
    while (sideWeight >= plate - 0.01) {
      plates.push(plate);
      sideWeight -= plate;
    }
  }
  return plates;
}

// Wrap search params logic in a subcomponent for safe execution in Next.js Suspense
function LoggerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const programId = searchParams.get("programId");
  const dayId = searchParams.get("dayId");

  const { activeWorkout, startWorkout, updateWorkout, finishWorkout, discardWorkout } = useActiveWorkout();

  const [program, setProgram] = useState<any | null>(null);
  const [dayName, setDayName] = useState("Freestyle Session");
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [allExercises, setAllExercises] = useState<any[]>([]);
  
  // Custom exercise search & add
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Timer States
  const [timerDuration, setTimerDuration] = useState(180); // Default 3 mins
  const [timeLeft, setTimeLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [showTimerMinimized, setShowTimerMinimized] = useState(false);

  // Plate Calculator Modal States
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [calcWeightInput, setCalcWeightInput] = useState("100");
  
  // Loading & Submission States
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workoutFinished, setWorkoutFinished] = useState(false);
  
  // Celebration Dashboard Stats
  const [celebrationStats, setCelebrationStats] = useState({
    totalTonnage: 0,
    totalSets: 0,
    estimatedPRs: [] as string[]
  });

  // Fetch initial exercises & program day logs or restore active workout from context
  useEffect(() => {
    async function loadSession() {
      try {
        setLoading(true);
        const exercises = await api.getExercises();
        setAllExercises(exercises);

        // Priority 1: Restore active session from global context if present
        if (activeWorkout) {
          setDayName(activeWorkout.dayName);
          setExerciseLogs(activeWorkout.exerciseLogs);
          setTimeLeft(activeWorkout.restTimeLeft);
          setTimerDuration(activeWorkout.restTimerDuration);
          setTimerRunning(activeWorkout.restTimerRunning);
          return;
        }

        if (programId && dayId) {
          const progData = await api.getProgram(programId);
          setProgram(progData);
          const foundDay = progData.days.find((d: any) => d.id === dayId);
          if (foundDay) {
            setDayName(foundDay.name);
            
            // Build exercise log states based on template exercises
            const initialLogs: ExerciseLog[] = foundDay.exercises.map((ex: any, exIdx: number) => {
              const nameL = ex.exerciseName.toLowerCase();
              const isCompound = nameL.includes("squat") || nameL.includes("bench") || nameL.includes("deadlift") || nameL.includes("press");
              
              // Extract target reps and default weight from goals
              const templateReps = parseInt(ex.reps) || 5;
              const defaultWeight = isCompound ? "80" : "20";

              return {
                id: ex.id || `ex-${exIdx}`,
                exerciseName: ex.exerciseName,
                isCompound,
                sets: Array.from({ length: ex.sets }).map((_, sIdx) => ({
                  id: `set-${exIdx}-${sIdx}`,
                  setNumber: sIdx + 1,
                  weight: defaultWeight,
                  reps: templateReps.toString(),
                  rpe: "8",
                  completed: false,
                })),
              };
            });
            setExerciseLogs(initialLogs);

            startWorkout({
              programId,
              dayId,
              dayName: foundDay.name,
              exerciseLogs: initialLogs,
              restTimeLeft: 180,
              restTimerDuration: 180,
              restTimerRunning: false,
            });
          }
        } else {
          // Default empty freestyle state
          const dName = "Freestyle Training Session";
          setDayName(dName);
          setExerciseLogs([]);
          startWorkout({
            programId: null,
            dayId: null,
            dayName: dName,
            exerciseLogs: [],
            restTimeLeft: 180,
            restTimerDuration: 180,
            restTimerRunning: false,
          });
        }
      } catch (err: any) {
        setError(err.message || "Failed to initialize logging session.");
      } finally {
        setLoading(false);
      }
    }
    loadSession();
  }, [programId, dayId]);

  // Sync state changes to global ActiveWorkoutContext
  useEffect(() => {
    if (!loading && (exerciseLogs.length > 0 || timerRunning)) {
      updateWorkout({
        dayName,
        exerciseLogs,
        restTimeLeft: timeLeft,
        restTimerDuration: timerDuration,
        restTimerRunning: timerRunning,
      });
    }
  }, [exerciseLogs, timeLeft, timerDuration, timerRunning, dayName, loading]);

  // Handle rest timer tick
  useEffect(() => {
    if (timerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            // Quick visual notification flare
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerRunning]);

  // Auto-trigger timer when a set is checked
  const triggerRestTimer = (isCompound: boolean) => {
    const defaultSec = isCompound ? 180 : 90;
    setTimerDuration(defaultSec);
    setTimeLeft(defaultSec);
    setTimerRunning(true);
    setShowTimerMinimized(false);
  };

  // Add / Modify Sets
  const handleToggleSet = (exId: string, setId: string) => {
    setExerciseLogs((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        const targetSet = ex.sets.find((s) => s.id === setId);
        const wasCompleted = targetSet?.completed;
        
        // If transitioning from uncompleted to completed, launch timer
        if (!wasCompleted) {
          triggerRestTimer(ex.isCompound);
        }

        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, completed: !s.completed } : s)),
        };
      })
    );
  };

  const handleUpdateSet = (exId: string, setId: string, field: "weight" | "reps" | "rpe", value: string) => {
    setExerciseLogs((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
        };
      })
    );
  };

  const handleAddSet = (exId: string) => {
    setExerciseLogs((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        const lastSet = ex.sets[ex.sets.length - 1];
        const newSet: SetLog = {
          id: `set-added-${Date.now()}-${ex.sets.length}`,
          setNumber: ex.sets.length + 1,
          weight: lastSet ? lastSet.weight : "60",
          reps: lastSet ? lastSet.reps : "8",
          rpe: lastSet ? lastSet.rpe : "8",
          completed: false,
        };
        return {
          ...ex,
          sets: [...ex.sets, newSet],
        };
      })
    );
  };

  const handleRemoveSet = (exId: string, setId: string) => {
    setExerciseLogs((prev) =>
      prev.map((ex) => {
        if (ex.id !== exId) return ex;
        const filtered = ex.sets.filter((s) => s.id !== setId);
        return {
          ...ex,
          sets: filtered.map((s, idx) => ({ ...s, setNumber: idx + 1 })),
        };
      })
    );
  };

  const handleAddExercise = (exercise: any) => {
    const nameL = exercise.name.toLowerCase();
    const isCompound = nameL.includes("squat") || nameL.includes("bench") || nameL.includes("deadlift") || nameL.includes("press");
    const newEx: ExerciseLog = {
      id: `ex-added-${Date.now()}`,
      exerciseName: exercise.name,
      isCompound,
      sets: [
        {
          id: `set-added-${Date.now()}-0`,
          setNumber: 1,
          weight: isCompound ? "80" : "20",
          reps: "8",
          rpe: "8",
          completed: false,
        },
      ],
    };
    setExerciseLogs((prev) => [...prev, newEx]);
    setShowAddModal(false);
    setSearchQuery("");
  };

  const handleRemoveExercise = (exId: string) => {
    setExerciseLogs((prev) => prev.filter((ex) => ex.id !== exId));
  };

  // Submit log session to backend
  const handleFinalize = async () => {
    // Gather all completed logs
    const logsToSubmit: any[] = [];
    let calculatedTonnage = 0;
    let completedSetsCount = 0;
    const prDeltas: string[] = [];

    exerciseLogs.forEach((ex) => {
      ex.sets.forEach((set) => {
        if (set.completed) {
          const weightNum = parseFloat(set.weight) || 0;
          const repsNum = parseInt(set.reps) || 0;
          const rpeNum = parseFloat(set.rpe) || null;
          
          calculatedTonnage += weightNum * repsNum;
          completedSetsCount += 1;

          logsToSubmit.push({
            exerciseName: ex.exerciseName,
            setNumber: set.setNumber,
            weight: weightNum,
            reps: repsNum,
            rpe: rpeNum,
          });

          // Check if it's a SBD compound and estimate heavy 1RM achievements
          if (repsNum === 1 || repsNum <= 5) {
            const e1rm = repsNum === 1 ? weightNum : weightNum * (1 + repsNum / 30);
            if (ex.exerciseName.toLowerCase().includes("squat") && e1rm >= 140) {
              prDeltas.push(`Squat 1RM: ~${Math.round(e1rm)}kg`);
            } else if (ex.exerciseName.toLowerCase().includes("bench") && e1rm >= 100) {
              prDeltas.push(`Bench Press 1RM: ~${Math.round(e1rm)}kg`);
            } else if (ex.exerciseName.toLowerCase().includes("deadlift") && e1rm >= 180) {
              prDeltas.push(`Deadlift 1RM: ~${Math.round(e1rm)}kg`);
            }
          }
        }
      });
    });

    if (logsToSubmit.length === 0) {
      alert("Please complete at least one set before finalizing the training session.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await api.logWorkout({
        name: dayName || "Logged Training Session",
        logs: logsToSubmit,
      });

      // Populate celebration state
      setCelebrationStats({
        totalTonnage: Math.round(calculatedTonnage),
        totalSets: completedSetsCount,
        estimatedPRs: Array.from(new Set(prDeltas)).slice(0, 3)
      });
      
      setWorkoutFinished(true);
      finishWorkout();
    } catch (err: any) {
      setError(err.message || "Failed to finalize workout session.");
    } finally {
      setSubmitting(false);
    }
  };

  // Helper for timer visual progress
  const getTimerProgressPercent = () => {
    return (timeLeft / timerDuration) * 100;
  };

  const getTimerFormatted = () => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Filtered exercises for add modal
  const filteredExercises = allExercises.filter((ex) =>
    ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ex.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <NavigationShell>
        <div className="h-[75vh] flex flex-col items-center justify-center space-y-4">
          <Shield className="w-12 h-12 text-emerald-highlight animate-pulse" />
          <span className="font-mono text-xs tracking-widest text-titanium-silver uppercase">
            CALIBRATING LIFT COCKPIT LOGS...
          </span>
        </div>
      </NavigationShell>
    );
  }

  return (
    <NavigationShell>
      <div className="space-y-8 pb-32 max-w-6xl mx-auto relative">
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded bg-emerald-highlight/10 border border-emerald-highlight/25 text-emerald-highlight font-mono text-[8px] font-bold tracking-widest uppercase">
                ACTIVE TRAINING LOGGER
              </span>
              {program && (
                <span className="font-mono text-[9px] text-zinc-500 uppercase">
                  // CYCLE: {program.name}
                </span>
              )}
            </div>
            <h1 className="font-display font-black text-3xl md:text-5xl text-pure-white uppercase tracking-tight">
              {dayName}
            </h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:border-emerald-highlight/30 hover:text-emerald-highlight font-mono text-[10px] font-bold tracking-wider flex items-center space-x-2 transition-all duration-300"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ADD EXERCISE</span>
            </button>
            <button
              onClick={() => {
                setCalcWeightInput("100");
                setShowCalcModal(true);
              }}
              className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:border-emerald-highlight/30 hover:text-emerald-highlight font-mono text-[10px] font-bold tracking-wider flex items-center space-x-2 transition-all duration-300"
            >
              <Dumbbell className="w-3.5 h-3.5" />
              <span>PLATE CALC</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-xl text-red-400 font-mono text-xs">
            {error}
          </div>
        )}

        {/* Main logger grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Exercises checklist column */}
          <div className="lg:col-span-8 space-y-6">
            {exerciseLogs.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-white/1 border border-white/5 border-dashed space-y-4">
                <Dumbbell className="w-10 h-10 text-zinc-600 mx-auto animate-pulse" />
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-sm text-pure-white uppercase">Cockpit Empty</h3>
                  <p className="font-sans text-xs text-titanium-silver font-light max-w-sm mx-auto">
                    Add movements from the exercise library to construct your freestyle protocol for today.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2 rounded-lg bg-emerald-highlight hover:bg-emerald-glow text-matte-black font-mono text-[10px] font-bold tracking-widest transition-all"
                >
                  SELECT EXERCISE
                </button>
              </div>
            ) : (
              exerciseLogs.map((ex, exIdx) => (
                <div key={ex.id} className="glass-panel rounded-2xl border-white/5 overflow-hidden">
                  {/* Card header */}
                  <div className="bg-white/2 px-6 py-4 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-xs text-zinc-500">{(exIdx + 1).toString().padStart(2, "0")}</span>
                      <h3 className="font-display font-bold text-sm text-pure-white uppercase tracking-wide">
                        {ex.exerciseName}
                      </h3>
                      {ex.isCompound && (
                        <span className="px-1.5 py-0.25 rounded bg-amber-500/10 border border-amber-500/25 text-amber-500 font-mono text-[8px] tracking-wider uppercase">
                          Compound
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveExercise(ex.id)}
                      className="text-zinc-600 hover:text-red-400 transition-colors p-1"
                      title="Remove exercise from session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Sets table */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs font-mono">
                      <thead>
                        <tr className="border-b border-white/5 text-zinc-500 uppercase tracking-wider text-[9px]">
                          <th className="px-6 py-3 font-semibold w-12 text-center">Set</th>
                          <th className="px-4 py-3 font-semibold w-24">Weight (kg)</th>
                          <th className="px-4 py-3 font-semibold w-20">Reps</th>
                          <th className="px-4 py-3 font-semibold w-28">RPE</th>
                          <th className="px-4 py-3 font-semibold w-16 text-center">Done</th>
                          <th className="px-4 py-3 font-semibold w-12 text-center"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {ex.sets.map((set, sIdx) => (
                          <tr 
                            key={set.id} 
                            className={`transition-colors duration-150 ${
                              set.completed ? "bg-emerald-highlight/3 text-emerald-highlight/80" : "text-titanium-silver"
                            }`}
                          >
                            {/* Set Number */}
                            <td className="px-6 py-3.5 text-center font-bold">
                              {set.setNumber}
                            </td>
                            {/* Weight input */}
                            <td className="px-4 py-3.5">
                              <div className="flex items-center space-x-1">
                                <input
                                  type="number"
                                  value={set.weight}
                                  onChange={(e) => handleUpdateSet(ex.id, set.id, "weight", e.target.value)}
                                  disabled={set.completed}
                                  placeholder="0"
                                  className="w-16 bg-white/2 border border-white/10 rounded px-2 py-1 text-center text-pure-white focus:border-emerald-highlight/40 outline-none disabled:opacity-50"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCalcWeightInput(set.weight || "100");
                                    setShowCalcModal(true);
                                  }}
                                  className="p-1 text-zinc-500 hover:text-emerald-highlight transition-colors rounded"
                                  title="Calculate plates"
                                >
                                  <Dumbbell className="w-3 h-3" />
                                </button>
                              </div>
                            </td>
                            {/* Reps input */}
                            <td className="px-4 py-3.5">
                              <input
                                type="number"
                                value={set.reps}
                                onChange={(e) => handleUpdateSet(ex.id, set.id, "reps", e.target.value)}
                                disabled={set.completed}
                                placeholder="0"
                                className="w-12 bg-white/2 border border-white/10 rounded px-2 py-1 text-center text-pure-white focus:border-emerald-highlight/40 outline-none disabled:opacity-50"
                              />
                            </td>
                            {/* RPE select */}
                            <td className="px-4 py-3.5">
                              <select
                                value={set.rpe}
                                onChange={(e) => handleUpdateSet(ex.id, set.id, "rpe", e.target.value)}
                                disabled={set.completed}
                                className="w-full bg-white/2 border border-white/10 rounded px-1.5 py-1 text-pure-white focus:border-emerald-highlight/40 outline-none disabled:opacity-50 text-[10px]"
                              >
                                <option value="10">10 (Max Effort)</option>
                                <option value="9.5">9.5 (9.5 RPE)</option>
                                <option value="9">9 (1 Rep Left)</option>
                                <option value="8.5">8.5 (8.5 RPE)</option>
                                <option value="8">8 (2 Reps Left)</option>
                                <option value="7.5">7.5 (7.5 RPE)</option>
                                <option value="7">7 (3 Reps Left)</option>
                                <option value="6.5">6.5 (6.5 RPE)</option>
                                <option value="6">6 (Warmup / Light)</option>
                              </select>
                            </td>
                            {/* Checkbox trigger */}
                            <td className="px-4 py-3.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleSet(ex.id, set.id)}
                                className={`w-6 h-6 rounded border flex items-center justify-center mx-auto transition-all ${
                                  set.completed
                                    ? "bg-emerald-highlight border-emerald-highlight text-matte-black"
                                    : "border-white/10 hover:border-white/20 text-transparent"
                                }`}
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                            </td>
                            {/* Delete set */}
                            <td className="px-4 py-3.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveSet(ex.id, set.id)}
                                disabled={set.completed}
                                className="text-zinc-700 hover:text-red-400 disabled:opacity-30 disabled:hover:text-zinc-700 p-0.5 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Add set button row */}
                  <div className="bg-white/1 px-6 py-3 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => handleAddSet(ex.id)}
                      className="text-zinc-500 hover:text-pure-white font-mono text-[10px] tracking-wider flex items-center space-x-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>ADD SET</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Rest Timer Sidebar Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Visual rest timer panel */}
            <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-6 relative overflow-hidden">
              {/* background design */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-highlight/2 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                  CNS RECOVERY TIMER
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono tracking-wider font-bold ${
                  timerRunning ? "bg-emerald-highlight/10 text-emerald-highlight animate-pulse" : "bg-zinc-800 text-zinc-500"
                }`}>
                  {timerRunning ? "ACTIVE" : "STANDBY"}
                </span>
              </div>

              {/* Radial countdown display */}
              <div className="flex flex-col items-center py-4">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="80" cy="80" r="70" className="stroke-zinc-900" strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="80" 
                      cy="80" 
                      r="70" 
                      className={`transition-all duration-300 ${timeLeft === 0 ? "stroke-red-500 animate-pulse" : "stroke-emerald-highlight"}`}
                      strokeWidth="6" 
                      fill="transparent" 
                      strokeDasharray={440} 
                      strokeDashoffset={440 - (440 * getTimerProgressPercent()) / 100}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
                    <span className={`font-display font-black text-4xl leading-none transition-colors duration-300 ${
                      timeLeft === 0 ? "text-red-500 animate-pulse" : "text-pure-white"
                    }`}>
                      {getTimerFormatted()}
                    </span>
                    <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest">
                      REST TIME
                    </span>
                  </div>
                </div>
              </div>

              {/* Timer controls */}
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => setTimeLeft((t) => Math.max(0, t - 30))}
                  className="w-10 h-10 rounded-xl bg-white/3 border border-white/5 text-titanium-silver hover:text-pure-white flex items-center justify-center transition-all cursor-pointer"
                  title="Remove 30 seconds"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-lg cursor-pointer ${
                    timerRunning
                      ? "bg-amber-500 text-matte-black shadow-amber-500/10 hover:bg-amber-400"
                      : "bg-emerald-highlight text-matte-black shadow-emerald-highlight/10 hover:bg-emerald-glow"
                  }`}
                  title={timerRunning ? "Pause" : "Play"}
                >
                  {timerRunning ? <Pause className="w-5 h-5 fill-matte-black" /> : <Play className="w-5 h-5 fill-matte-black ml-0.5" />}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setTimeLeft(timerDuration);
                  }}
                  className="w-10 h-10 rounded-xl bg-white/3 border border-white/5 text-titanium-silver hover:text-pure-white flex items-center justify-center transition-all cursor-pointer"
                  title="Reset timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTimeLeft((t) => t + 30)}
                  className="w-10 h-10 rounded-xl bg-white/3 border border-white/5 text-titanium-silver hover:text-pure-white flex items-center justify-center transition-all cursor-pointer"
                  title="Add 30 seconds"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Tonnage status rollup */}
              <div className="pt-6 border-t border-white/5 space-y-2 text-xs font-mono">
                <span className="font-mono text-[9px] tracking-widest text-[#8E8E93] uppercase block mb-1">
                  CURRENT ACCUMULATION
                </span>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Completed Sets:</span>
                  <span className="text-pure-white font-bold">
                    {exerciseLogs.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Live Est. Tonnage:</span>
                  <span className="text-emerald-highlight font-bold">
                    {exerciseLogs.reduce((acc, ex) => 
                      acc + ex.sets.reduce((sAcc, s) => sAcc + (s.completed ? (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0) : 0), 0)
                    , 0).toLocaleString()} KG
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global sticky finalize bar */}
        <div className="fixed bottom-0 left-0 md:left-64 right-0 bg-[#050505]/80 backdrop-blur-md border-t border-white/5 py-4 px-6 md:px-10 flex items-center justify-between z-30">
          <div className="hidden sm:block space-y-0.5">
            <span className="font-mono text-[9px] text-[#8E8E93] uppercase block">
              TRAINING SESSION STATUS
            </span>
            <p className="font-sans text-xs text-titanium-silver font-light">
              Press finish to dump volume statistics to your SBD cockpit.
            </p>
          </div>
          <div className="flex items-center space-x-4 w-full sm:w-auto">
            <button
              onClick={() => {
                if (confirm("Are you sure you want to discard this workout session? All logged sets will be lost.")) {
                  discardWorkout();
                  router.push("/dashboard");
                }
              }}
              className="px-5 py-3 rounded-lg border border-white/5 hover:border-red-900/30 hover:bg-red-950/20 text-zinc-500 hover:text-red-400 font-mono text-xs font-bold tracking-widest transition-all w-1/2 sm:w-auto cursor-pointer"
            >
              DISCARD
            </button>
            <button
              onClick={handleFinalize}
              disabled={submitting}
              className="px-6 py-3 rounded-lg bg-emerald-highlight hover:bg-emerald-glow disabled:bg-emerald-highlight/50 text-matte-black font-mono text-xs font-bold tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 shadow-md shadow-emerald-highlight/10 w-1/2 sm:w-auto cursor-pointer"
            >
              <span>{submitting ? "CALCULATING..." : "FINALIZE SESSION"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── ADD EXERCISE MODAL ── */}
        <AnimatePresence>
          {showAddModal && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#0A0A0C] border border-white/8 rounded-2xl p-6 max-w-lg w-full max-h-[80vh] flex flex-col gap-4 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="font-display font-bold text-md text-pure-white uppercase tracking-wide">
                    Select Exercise Library
                  </h3>
                  <button 
                    onClick={() => {
                      setShowAddModal(false);
                      setSearchQuery("");
                    }} 
                    className="font-mono text-[9px] text-zinc-500 hover:text-pure-white transition-colors cursor-pointer"
                  >
                    [CLOSE]
                  </button>
                </div>

                {/* Search Bar */}
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search exercise library... (e.g. Squat)"
                  className="w-full bg-white/2 border border-white/10 rounded-xl px-4 py-2 text-sm text-pure-white focus:border-emerald-highlight/40 outline-none"
                />

                {/* Search Results */}
                <div className="flex-1 overflow-y-auto divide-y divide-white/5 pr-1 max-h-[50vh]">
                  {filteredExercises.length === 0 ? (
                    <div className="text-center py-8 text-xs font-mono text-zinc-600">No matching library movements found.</div>
                  ) : (
                    filteredExercises.map((ex) => (
                      <button
                        key={ex.id}
                        onClick={() => handleAddExercise(ex)}
                        className="w-full py-3 text-left flex items-center justify-between group hover:pl-2 transition-all"
                      >
                        <div>
                          <span className="font-mono text-xs text-pure-white font-bold group-hover:text-emerald-highlight transition-colors block">
                            {ex.name}
                          </span>
                          <span className="font-mono text-[8px] text-zinc-500 uppercase">{ex.category}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-emerald-highlight transition-colors" />
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── PLATE CALCULATOR MODAL ── */}
        <AnimatePresence>
          {showCalcModal && (
            <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="bg-[#0A0A0C] border border-white/8 rounded-2xl p-6 max-w-xl w-full flex flex-col gap-6 shadow-2xl"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center space-x-2">
                    <Dumbbell className="w-4 h-4 text-emerald-highlight" />
                    <h3 className="font-display font-bold text-md text-pure-white uppercase tracking-wide">
                      Barbell Plate Calculator
                    </h3>
                  </div>
                  <button 
                    onClick={() => setShowCalcModal(false)} 
                    className="font-mono text-[9px] text-zinc-500 hover:text-pure-white transition-colors cursor-pointer"
                  >
                    [CLOSE]
                  </button>
                </div>

                {/* Weight Input Row */}
                <div className="flex items-center space-x-4">
                  <span className="font-mono text-xs text-zinc-500 uppercase">Target Weight (kg):</span>
                  <input
                    type="number"
                    value={calcWeightInput}
                    onChange={(e) => setCalcWeightInput(e.target.value)}
                    className="bg-white/2 border border-white/10 rounded-xl px-4 py-2 text-center font-display font-black text-xl text-pure-white w-28 focus:border-emerald-highlight/40 outline-none"
                  />
                  <div className="flex gap-2">
                    {[100, 140, 180, 220].map((w) => (
                      <button
                        key={w}
                        onClick={() => setCalcWeightInput(w.toString())}
                        className="px-2.5 py-1.5 rounded bg-zinc-800 text-[10px] font-mono text-titanium-silver hover:bg-zinc-700 transition-colors"
                      >
                        {w}kg
                      </button>
                    ))}
                  </div>
                </div>

                {/* Barbell Visualizer */}
                {parseFloat(calcWeightInput) >= 20 ? (
                  <ThreePlateCalculator targetWeight={parseFloat(calcWeightInput)} />
                ) : (
                  <div className="bg-[#050505] rounded-xl border border-white/5 p-6 flex items-center justify-center min-h-48 w-full">
                    <div className="text-zinc-600 text-xs font-mono italic">Enter a weight equal to or greater than 20kg.</div>
                  </div>
                )}

                {/* Mathematical breakdown */}
                {parseFloat(calcWeightInput) >= 20 && (
                  <div className="p-4 rounded-xl bg-white/2 border border-white/5 space-y-2 text-xs font-mono">
                    <div className="flex justify-between text-zinc-500">
                      <span>Standard Barbell:</span>
                      <span className="text-pure-white">20.0 kg</span>
                    </div>
                    <div className="flex justify-between text-zinc-500">
                      <span>Side Load (Each Side):</span>
                      <span className="text-emerald-highlight font-bold">
                        {((parseFloat(calcWeightInput) - 20) / 2).toFixed(2)} kg
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-500 border-t border-white/5 pt-2 mt-2">
                      <span>Plates per side:</span>
                      <span className="text-pure-white font-bold">
                        {calculatePlates(parseFloat(calcWeightInput)).length > 0
                          ? calculatePlates(parseFloat(calcWeightInput)).map(p => `${p}kg`).join(", ")
                          : "No plates needed (Empty bar)"}
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── WORKOUT FINISHED OVERLAY ── */}
        <AnimatePresence>
          {workoutFinished && (
            <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full glass-panel border border-emerald-highlight/20 rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden"
              >
                {/* background flare */}
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-highlight/5 to-transparent pointer-events-none"></div>

                <div className="w-16 h-16 rounded-2xl bg-emerald-highlight/10 border border-emerald-highlight/20 flex items-center justify-center text-emerald-highlight mx-auto shadow-lg shadow-emerald-highlight/5">
                  <Award className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display font-black text-2xl md:text-3xl text-pure-white uppercase tracking-tight">
                    SESSION PROTOCOL COMPLETE
                  </h2>
                  <p className="font-mono text-[10px] tracking-widest text-emerald-highlight uppercase">
                    STATUS: ANCHORED // DATA LOADED
                  </p>
                </div>

                <div className="divide-y divide-white/5 bg-[#050505] rounded-2xl border border-white/5 p-5 text-sm font-mono text-left">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-zinc-500">Tonnage Lifted:</span>
                    <span className="text-pure-white font-bold">{celebrationStats.totalTonnage.toLocaleString()} KG</span>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-zinc-500">Sets Completed:</span>
                    <span className="text-pure-white font-bold">{celebrationStats.totalSets}</span>
                  </div>
                  {celebrationStats.estimatedPRs.length > 0 && (
                    <div className="py-2.5 space-y-1">
                      <span className="text-zinc-500 block">Biomechanical Achievements:</span>
                      <div className="space-y-1 pl-3 text-xs text-emerald-highlight">
                        {celebrationStats.estimatedPRs.map((pr, idx) => (
                          <div key={idx} className="flex items-center space-x-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{pr}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed">
                  Your raw lifting stats have been compiled. Muscle recovery fatigue indexes have been projected onto your dashboard's 3D mannequin cockpit.
                </p>

                <button
                  onClick={() => router.push("/dashboard")}
                  className="w-full py-4 rounded-xl bg-emerald-highlight hover:bg-emerald-glow text-matte-black font-mono text-xs font-bold tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg shadow-emerald-highlight/20 hover:shadow-emerald-highlight/40 cursor-pointer"
                >
                  <span>RETURN TO COCKPIT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </NavigationShell>
  );
}

export default function LoggerPage() {
  return (
    <Suspense fallback={
      <NavigationShell>
        <div className="h-[75vh] flex flex-col items-center justify-center space-y-4">
          <Shield className="w-12 h-12 text-emerald-highlight animate-pulse" />
          <span className="font-mono text-xs tracking-widest text-titanium-silver uppercase">
            CALIBRATING LIFT COCKPIT LOGS...
          </span>
        </div>
      </NavigationShell>
    }>
      <LoggerContent />
    </Suspense>
  );
}
