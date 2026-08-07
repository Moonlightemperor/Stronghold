"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";

export interface SetLog {
  id: string;
  setNumber: number;
  weight: string;
  reps: string;
  rpe: string;
  completed: boolean;
}

export interface ExerciseLog {
  id: string;
  exerciseName: string;
  sets: SetLog[];
  isCompound: boolean;
}

export interface ActiveWorkoutState {
  userId?: string | null;
  programId: string | null;
  dayId: string | null;
  dayName: string;
  startTime: number; // Unix timestamp
  exerciseLogs: ExerciseLog[];
  restTimeLeft: number;
  restTimerDuration: number;
  restTimerRunning: boolean;
}

interface ActiveWorkoutContextType {
  activeWorkout: ActiveWorkoutState | null;
  startWorkout: (data: Partial<ActiveWorkoutState>) => void;
  updateWorkout: (data: Partial<ActiveWorkoutState>) => void;
  updateRestTimer: (timeLeft: number, duration: number, isRunning: boolean) => void;
  finishWorkout: () => void;
  discardWorkout: () => void;
  elapsedSeconds: number;
}

const ActiveWorkoutContext = createContext<ActiveWorkoutContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "stronghold_active_workout";

export function ActiveWorkoutProvider({ children }: { children: React.ReactNode }) {
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkoutState | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const sessionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const restIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to retrieve current logged in user ID
  const getCurrentUserId = () => {
    try {
      const userStr = localStorage.getItem("stronghold_user");
      if (userStr) {
        const u = JSON.parse(userStr);
        return u?.id || null;
      }
    } catch {}
    return null;
  };

  // Load active workout from localStorage on initial mount, validating user ownership
  useEffect(() => {
    try {
      const currentUserId = getCurrentUserId();
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved && currentUserId) {
        const parsed = JSON.parse(saved);
        // Only load if workout belongs to the active user
        if (!parsed.userId || parsed.userId === currentUserId) {
          setActiveWorkout(parsed);
        } else {
          localStorage.removeItem(LOCAL_STORAGE_KEY);
          setActiveWorkout(null);
        }
      } else if (!currentUserId) {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        setActiveWorkout(null);
      }
    } catch {
      // Ignore storage parse errors
    }
  }, []);

  // Sync active workout to localStorage
  useEffect(() => {
    if (activeWorkout) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(activeWorkout));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  }, [activeWorkout]);

  // Session elapsed timer ticker
  useEffect(() => {
    if (activeWorkout?.startTime) {
      const updateElapsed = () => {
        const now = Date.now();
        setElapsedSeconds(Math.floor((now - activeWorkout.startTime) / 1000));
      };
      updateElapsed();
      sessionIntervalRef.current = setInterval(updateElapsed, 1000);
    } else {
      setElapsedSeconds(0);
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
    }

    return () => {
      if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
    };
  }, [activeWorkout?.startTime]);

  // Rest timer ticker across all pages
  useEffect(() => {
    if (activeWorkout?.restTimerRunning && activeWorkout.restTimeLeft > 0) {
      restIntervalRef.current = setInterval(() => {
        setActiveWorkout((prev) => {
          if (!prev || !prev.restTimerRunning) return prev;
          if (prev.restTimeLeft <= 1) {
            return {
              ...prev,
              restTimeLeft: 0,
              restTimerRunning: false,
            };
          }
          return {
            ...prev,
            restTimeLeft: prev.restTimeLeft - 1,
          };
        });
      }, 1000);
    } else {
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    }

    return () => {
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    };
  }, [activeWorkout?.restTimerRunning, activeWorkout?.restTimeLeft]);

  const startWorkout = (data: Partial<ActiveWorkoutState>) => {
    const currentUserId = getCurrentUserId();
    const newState: ActiveWorkoutState = {
      userId: data.userId || currentUserId,
      programId: data.programId || null,
      dayId: data.dayId || null,
      dayName: data.dayName || "Freestyle Training Session",
      startTime: data.startTime || Date.now(),
      exerciseLogs: data.exerciseLogs || [],
      restTimeLeft: data.restTimeLeft || 180,
      restTimerDuration: data.restTimerDuration || 180,
      restTimerRunning: data.restTimerRunning || false,
    };
    setActiveWorkout(newState);
  };

  const updateWorkout = (data: Partial<ActiveWorkoutState>) => {
    const currentUserId = getCurrentUserId();
    setActiveWorkout((prev) => {
      if (!prev) {
        return {
          userId: data.userId || currentUserId,
          programId: data.programId || null,
          dayId: data.dayId || null,
          dayName: data.dayName || "Freestyle Training Session",
          startTime: Date.now(),
          exerciseLogs: data.exerciseLogs || [],
          restTimeLeft: data.restTimeLeft || 180,
          restTimerDuration: data.restTimerDuration || 180,
          restTimerRunning: data.restTimerRunning || false,
        };
      }
      return { ...prev, ...data, userId: prev.userId || currentUserId };
    });
  };

  const updateRestTimer = (timeLeft: number, duration: number, isRunning: boolean) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        restTimeLeft: timeLeft,
        restTimerDuration: duration,
        restTimerRunning: isRunning,
      };
    });
  };

  const finishWorkout = () => {
    setActiveWorkout(null);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  const discardWorkout = () => {
    setActiveWorkout(null);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  return (
    <ActiveWorkoutContext.Provider
      value={{
        activeWorkout,
        startWorkout,
        updateWorkout,
        updateRestTimer,
        finishWorkout,
        discardWorkout,
        elapsedSeconds,
      }}
    >
      {children}
    </ActiveWorkoutContext.Provider>
  );
}

export function useActiveWorkout() {
  const context = useContext(ActiveWorkoutContext);
  if (!context) {
    throw new Error("useActiveWorkout must be used within an ActiveWorkoutProvider");
  }
  return context;
}
