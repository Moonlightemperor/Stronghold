"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  TrendingUp,
  Award,
  Zap,
  BarChart2,
  Activity,
  ChevronUp,
  Target,
  Scale,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import NavigationShell from "../../components/NavigationShell";
import { api } from "../../utils/api";

// ─────────────────────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────────────────────

/** Epley 1RM formula */
function epley1RM(weight: number, reps: number): number {
  return Math.round(weight * (1 + reps / 30));
}

function getWilksClassification(score: number) {
  if (score >= 400) return { label: "ELITE", color: "#F59E0B" };
  if (score >= 300) return { label: "ADVANCED", color: "#3B82F6" };
  if (score >= 200) return { label: "INTERMEDIATE", color: "#8E8E93" };
  return { label: "BEGINNER", color: "#3A3A3C" };
}

/** Percentile approximation for display purposes */
function wilksToPercentile(score: number): number {
  if (score >= 450) return 1;
  if (score >= 400) return 3;
  if (score >= 350) return 8;
  if (score >= 300) return 18;
  if (score >= 250) return 35;
  return 55;
}

// 12 weeks × 7 days = 84 cells
const INTENSITY_LEVELS = [0, 1, 2, 3] as const; // 0=rest,1=light,2=moderate,3=heavy
type IntensityLevel = (typeof INTENSITY_LEVELS)[number];

function getIntensityStyle(level: IntensityLevel): React.CSSProperties {
  switch (level) {
    case 0:
      return { backgroundColor: "#1C1C1E" };
    case 1:
      return { backgroundColor: "#064E3B" };
    case 2:
      return { backgroundColor: "#D97706" };
    case 3:
      return {
        backgroundColor: "#F59E0B",
        boxShadow: "0 0 6px rgba(245,158,11,0.5)",
      };
  }
}

// ─────────────────────────────────────────────────────────────
//  CHART TOOLTIPS
// ─────────────────────────────────────────────────────────────

const DarkTooltip = ({ active, payload, label, unit = "kg" }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "rgba(18,18,20,0.95)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "10px",
        padding: "10px 14px",
        backdropFilter: "blur(12px)",
      }}
    >
      <p
        style={{
          color: "#8E8E93",
          fontFamily: "monospace",
          fontSize: 10,
          marginBottom: 4,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </p>
      {payload.map((p: any, i: number) => (
        <p
          key={i}
          style={{
            color: p.color || "#E5E5EA",
            fontFamily: "monospace",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {p.value}
          <span style={{ color: "#8E8E93", fontSize: 10, marginLeft: 4 }}>
            {unit}
          </span>
        </p>
      ))}
    </div>
  );
};

const VolTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "rgba(18,18,20,0.95)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "10px",
        padding: "10px 14px",
        backdropFilter: "blur(12px)",
      }}
    >
      <p
        style={{
          color: "#8E8E93",
          fontFamily: "monospace",
          fontSize: 10,
          marginBottom: 4,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </p>
      <p
        style={{
          color: "#F59E0B",
          fontFamily: "monospace",
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {payload[0]?.value?.toLocaleString()}
        <span style={{ color: "#8E8E93", fontSize: 10, marginLeft: 4 }}>
          KG
        </span>
      </p>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
//  SPARKLINE MINI CHART
// ─────────────────────────────────────────────────────────────

function Sparkline({
  data,
  color,
}: {
  data: number[];
  color: string;
}) {
  const mapped = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={mapped} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <defs>
          <linearGradient id={`spark-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#spark-${color.replace("#", "")})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─────────────────────────────────────────────────────────────
//  WILKS GAUGE (animated SVG ring)
// ─────────────────────────────────────────────────────────────

function WilksGauge({ score, max }: { score: number; max: number }) {
  const [animated, setAnimated] = useState(false);
  const radius = 90;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const pct = score > 0 ? Math.min(score / max, 1) : 0;
  const dash = circumference * pct;
  const classification = getWilksClassification(score);
  const percentile = wilksToPercentile(score);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 200);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* SVG Ring */}
      <div className="relative" style={{ width: 220, height: 220 }}>
        <svg
          width="220"
          height="220"
          viewBox="0 0 220 220"
          style={{ transform: "rotate(-90deg)" }}
        >
          {/* Track */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="#1C1C1E"
            strokeWidth={stroke}
          />
          {/* Classification band backgrounds */}
          {CLASSIFICATION_BANDS.map((band) => {
            const bandStart = (band.min / max) * circumference;
            const bandLen = ((band.max - band.min) / max) * circumference;
            return (
              <circle
                key={band.label}
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke={band.color}
                strokeWidth={stroke - 2}
                strokeDasharray={`${bandLen} ${circumference - bandLen}`}
                strokeDashoffset={-bandStart}
                opacity={0.25}
              />
            );
          })}
          {/* Score arc */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke={classification.color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${animated ? dash : 0} ${circumference}`}
            strokeDashoffset={0}
            style={{ transition: "stroke-dasharray 1.8s cubic-bezier(0.22,1,0.36,1)" }}
          />
        </svg>
        {/* Center text */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ gap: 4 }}
        >
          <span
            className="font-display font-black"
            style={{ fontSize: 42, color: "#E5E5EA", lineHeight: 1 }}
          >
            {score > 0 ? score : "--"}
          </span>
          <span
            className="font-mono"
            style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.1em" }}
          >
            WILKS SCORE
          </span>
          <span
            className="font-mono font-bold"
            style={{ fontSize: 11, color: score > 0 ? classification.color : "#4B5563", letterSpacing: "0.08em", marginTop: 4 }}
          >
            {score > 0 ? classification.label : "PENDING DATA"}
          </span>
        </div>
      </div>

      {/* Percentile badge */}
      <div
        className="glass-panel rounded-xl px-6 py-3 flex items-center gap-3"
        style={{ border: `1px solid ${score > 0 ? classification.color : "rgba(255,255,255,0.05)"}30` }}
      >
        <Award style={{ width: 16, height: 16, color: score > 0 ? classification.color : "#4B5563" }} />
        <span className="font-mono" style={{ fontSize: 11, color: "#8E8E93" }}>
          {score > 0 ? (
            <>
              TOP{" "}
              <span style={{ color: classification.color, fontWeight: 700 }}>
                {percentile}%
              </span>{" "}
              OF ATHLETES WORLDWIDE
            </>
          ) : (
            "Complete PRs to establish classification percentile"
          )}
        </span>
      </div>

      {/* Classification bands legend */}
      <div className="flex gap-3 flex-wrap justify-center">
        {CLASSIFICATION_BANDS.map((band) => (
          <div key={band.label} className="flex items-center gap-1.5">
            <div
              className="rounded-full"
              style={{ width: 8, height: 8, backgroundColor: band.color }}
            />
            <span
              className="font-mono"
              style={{
                fontSize: 9,
                color: score >= band.min && score < band.max ? "#E5E5EA" : "#3A3A3C",
                letterSpacing: "0.08em",
              }}
            >
              {band.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const WILKS_MAX = 500;
const CLASSIFICATION_BANDS = [
  { label: "BEGINNER", min: 0, max: 200, color: "#3A3A3C" },
  { label: "INTERMEDIATE", min: 200, max: 300, color: "#8E8E93" },
  { label: "ADVANCED", min: 300, max: 400, color: "#3B82F6" },
  { label: "ELITE", min: 400, max: 500, color: "#F59E0B" },
];

// ─────────────────────────────────────────────────────────────
//  MAIN PAGE
// ─────────────────────────────────────────────────────────────

function getCoachingFeedback(volumes: { Chest: number; Quads: number; Back: number; Shoulders: number; Arms: number }, hoverMuscle: string | null) {
  if (hoverMuscle) {
    switch (hoverMuscle) {
      case "Chest":
        if (volumes.Chest > 80) return "High chest volume detected. Ensure your back volume (rows/pulldowns) is at least equal to chest press volume to maintain scapular balance and prevent internal shoulder rotation.";
        if (volumes.Chest === 0) return "No Chest volume logged in the past week. Add bench press, dumbbell press, or chest dips to engage your pectorals.";
        return "Chest volume is in a healthy maintenance range. Support with high-intensity compound benching and direct tricep accessory work.";
      case "Back":
        if (volumes.Back > 80) return "Back lats and traps are highly stimulated. Excellent for deadlift power. Allow adequate recovery between heavy pull sessions to avoid spinal erector fatigue.";
        if (volumes.Back === 0) return "Back training is missing. Pulls, rows, and deadlifts are essential to brace your spine and secure a strong rack position.";
        return "Back volume is stable. Focus on vertical pulls for lat width and horizontal rows for thoracic thickness and bench press stability.";
      case "Shoulders":
        if (volumes.Shoulders > 80) return "Shoulders are highly loaded. Ensure you include rear deltoid work to counter front delt dominance from heavy pressing.";
        if (volumes.Shoulders === 0) return "No direct shoulder pressure logged. Consider incorporating overhead press or lateral raises to secure overhead joint stability.";
        return "Deltoids volume is steady. Keep an eye on overhead pushing strength to support bench press lockouts.";
      case "Arms":
        if (volumes.Arms > 80) return "Direct arm volume is high. Accessories can accumulate fatigue quickly; make sure it does not detract from your heavy compounds (bench/deadlift grip).";
        return "Arms (biceps/triceps) are engaged. Core tricep strength is crucial for lockout power, while biceps support elbow health during heavy pulls.";
      case "Quads":
        if (volumes.Quads > 80) return "Quads are under heavy load. Squats are highly taxative. Prioritize hamstring/glute accessory work and patella health recovery protocols.";
        if (volumes.Quads === 0) return "Quad loading is low. Include back squats, front squats, or leg press to build knee extension torque and leg drive.";
        return "Quad volume is optimal. Keep focusing on squat depth, knee positioning, and hip extension power.";
    }
  }

  // General evaluation if no hover
  const maxM = Object.entries(volumes).reduce((a: [string, number], b: [string, number]) => a[1] > b[1] ? a : b, ["None", 0]);
  if (maxM[1] === 0) {
    return "Complete and log a training session to start mapping your muscle stress and tracking biomechanical distribution.";
  }
  
  if (volumes.Chest > 70 && volumes.Back < 40) {
    return "ALERT: Pressing volume is dominant over pulling. Add heavy barbell rows or pullups to prevent front/back shoulder imbalance.";
  }
  if (volumes.Quads > 70 && volumes.Back < 40) {
    return "Lower body dominance. Your back stabilizers are lagging relative to leg drive. Add rack pulls or deadlifts to brace your trunk.";
  }
  
  return `Currently, your training is prioritizing ${maxM[0]}. Maintain balanced sets and adjust your upcoming program days as needed to fit your primary goal.`;
}

export default function AnalyticsPage() {
  const [user, setUser] = useState<any>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const u = await api.getProfile();
        setUser(u);
        const w = await api.getWorkouts();
        setWorkouts(w.data || w);
        const a = await api.getAnalytics();
        setAnalytics(a);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const get7DayMuscleVolume = () => {
    const scores = { Chest: 0, Quads: 0, Back: 0, Shoulders: 0, Arms: 0 };
    if (!analytics || analytics.length === 0) return scores;

    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);

    let count = 0;
    analytics.forEach(a => {
      const entryDate = new Date(a.date);
      if (entryDate >= sevenDaysAgo && a.activeMuscles) {
        try {
          const parsed = JSON.parse(a.activeMuscles);
          scores.Chest += parsed.Chest || 0;
          scores.Quads += parsed.Quads || 0;
          scores.Back += parsed.Back || 0;
          scores.Shoulders += parsed.Shoulders || 0;
          scores.Arms += parsed.Arms || 0;
          count++;
        } catch (e) {
          // ignore
        }
      }
    });

    if (count > 0) {
      const maxVal = Math.max(scores.Chest, scores.Quads, scores.Back, scores.Shoulders, scores.Arms, 1);
      scores.Chest = Math.round((scores.Chest / maxVal) * 100);
      scores.Quads = Math.round((scores.Quads / maxVal) * 100);
      scores.Back = Math.round((scores.Back / maxVal) * 100);
      scores.Shoulders = Math.round((scores.Shoulders / maxVal) * 100);
      scores.Arms = Math.round((scores.Arms / maxVal) * 100);
    }
    return scores;
  };

  const muscleVolumes = get7DayMuscleVolume();

  const getMuscleColor = (score: number, isHoveredValue: boolean) => {
    if (score === 0) return isHoveredValue ? "#2c2c2e" : "#1c1c1e";
    if (score <= 40) return isHoveredValue ? "#0f5a47" : "#064e3b"; // Jade/emerald tint
    if (score <= 75) return isHoveredValue ? "#e68a00" : "#d97706"; // Amber
    return isHoveredValue ? "#fbbf24" : "#f59e0b"; // Glowing gold
  };

  const getMuscleFilter = (score: number) => {
    return score > 75 ? "url(#glow)" : undefined;
  };

  const getPR = (exerciseKeyword: string) => {
    let max = 0;
    workouts.forEach(w => {
      w.logs.forEach((log: any) => {
        if (log.exerciseName.toLowerCase().includes(exerciseKeyword.toLowerCase())) {
          if (log.weight > max) max = log.weight;
        }
      });
    });
    return max;
  };

  const getPRDelta = (exerciseKeyword: string) => {
    const weights: number[] = [];
    const chronoWorkouts = [...workouts].reverse();
    chronoWorkouts.forEach(w => {
      w.logs.forEach((log: any) => {
        if (log.exerciseName.toLowerCase().includes(exerciseKeyword.toLowerCase())) {
          weights.push(log.weight);
        }
      });
    });
    if (weights.length < 2) return 0;
    return weights[weights.length - 1] - weights[0];
  };

  const getSparklineData = (exerciseKeyword: string) => {
    const weights: number[] = [];
    const chronoWorkouts = [...workouts].reverse();
    chronoWorkouts.forEach(w => {
      w.logs.forEach((log: any) => {
        if (log.exerciseName.toLowerCase().includes(exerciseKeyword.toLowerCase())) {
          weights.push(log.weight);
        }
      });
    });
    return weights.length > 0 ? weights.slice(-8) : [0, 0];
  };

  const getProgressionData = (exerciseKeyword: string) => {
    const data: { month: string; weight: number }[] = [];
    const chronoWorkouts = [...workouts].reverse();
    chronoWorkouts.forEach(w => {
      let maxWeight = 0;
      w.logs.forEach((log: any) => {
        if (log.exerciseName.toLowerCase().includes(exerciseKeyword.toLowerCase())) {
          if (log.weight > maxWeight) maxWeight = log.weight;
        }
      });
      if (maxWeight > 0) {
        const d = new Date(w.date);
        data.push({
          month: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          weight: maxWeight
        });
      }
    });
    return data;
  };

  const getWeeklyVolumeData = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dayName = days[d.getDay()];
      
      const dateString = d.toDateString();
      const dailyLog = analytics.find(a => new Date(a.date).toDateString() === dateString);
      const vol = dailyLog ? dailyLog.volumeLoad : 0;
      
      result.push({
        day: dayName,
        volume: vol,
        trained: vol > 0
      });
    }
    return result;
  };

  const getTrainingGrid = (): IntensityLevel[][] => {
    const grid: IntensityLevel[][] = [];
    const now = new Date();
    const startDate = new Date();
    startDate.setDate(now.getDate() - 83); // 12 weeks
    
    for (let w = 0; w < 12; w++) {
      const weekCells: IntensityLevel[] = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + (w * 7 + d));
        const dateStr = cellDate.toDateString();
        
        const dailyLog = analytics.find(a => new Date(a.date).toDateString() === dateStr);
        let level: IntensityLevel = 0;
        if (dailyLog && dailyLog.volumeLoad > 0) {
          if (dailyLog.volumeLoad > 8000) level = 3;
          else if (dailyLog.volumeLoad > 3000) level = 2;
          else level = 1;
        }
        weekCells.push(level);
      }
      grid.push(weekCells);
    }
    return grid;
  };

  const squatPR = getPR("squat");
  const benchPR = getPR("bench");
  const deadliftPR = getPR("deadlift");
  const totalPR = squatPR + benchPR + deadliftPR;

  const getWilksScore = () => {
    if (totalPR === 0) return 0;
    const w = parseFloat(user?.weight || '83');
    const a = -216.0475144;
    const b = 16.2606339;
    const c = -0.002388645;
    const d = -0.00113732;
    const e = 7.01863e-6;
    const f = -1.291e-8;
    
    const denom = a + b * w + c * Math.pow(w, 2) + d * Math.pow(w, 3) + e * Math.pow(w, 4) + f * Math.pow(w, 5);
    if (denom === 0) return 0;
    const coeff = 500 / denom;
    return Math.round(totalPR * coeff * 10) / 10;
  };
  const wilksScore = getWilksScore();

  const getDotsScore = () => {
    if (totalPR === 0) return 0;
    const w = parseFloat(user?.weight || '83');
    const a = -307.54937;
    const b = 8.21409;
    const c = -0.0721206;
    const d = 0.000305886;
    const e = -0.000000523;
    const denom = a + b * w + c * Math.pow(w, 2) + d * Math.pow(w, 3) + e * Math.pow(w, 4);
    if (denom === 0) return 0;
    const coeff = 500 / denom;
    return Math.round(totalPR * coeff * 10) / 10;
  };
  const dotsScore = getDotsScore();

  const ipfglPoints = Math.round(wilksScore * 1.18 * 10) / 10;

  const prCards = [
    {
      label: "BODYWEIGHT",
      key: "bw",
      value: user?.weight || 83,
      unit: "KG",
      reps: null,
      delta: 0,
      color: "#8E8E93",
      accentColor: "rgba(142,142,147,0.15)",
      borderColor: "rgba(142,142,147,0.2)",
      icon: Scale,
      sparkData: [user?.weight || 83, user?.weight || 83],
    },
    {
      label: "SQUAT",
      key: "squat",
      value: squatPR,
      unit: "KG",
      reps: 1,
      delta: getPRDelta("squat"),
      color: "#F59E0B",
      accentColor: "rgba(245,158,11,0.12)",
      borderColor: "rgba(245,158,11,0.25)",
      icon: TrendingUp,
      sparkData: getSparklineData("squat"),
    },
    {
      label: "BENCH PRESS",
      key: "bench",
      value: benchPR,
      unit: "KG",
      reps: 1,
      delta: getPRDelta("bench"),
      color: "#3B82F6",
      accentColor: "rgba(59,130,246,0.12)",
      borderColor: "rgba(59,130,246,0.25)",
      icon: Activity,
      sparkData: getSparklineData("bench"),
    },
    {
      label: "DEADLIFT",
      key: "dl",
      value: deadliftPR,
      unit: "KG",
      reps: 1,
      delta: getPRDelta("deadlift"),
      color: "#F59E0B",
      accentColor: "rgba(245,158,11,0.12)",
      borderColor: "rgba(245,158,11,0.25)",
      icon: Zap,
      sparkData: getSparklineData("deadlift"),
    },
  ];

  const squatProgress = getProgressionData("squat");
  const benchProgress = getProgressionData("bench");
  const deadliftProgress = getProgressionData("deadlift");

  const squatDelta = getPRDelta("squat");
  const benchDelta = getPRDelta("bench");
  const deadliftDelta = getPRDelta("deadlift");

  const weeklyVolume = getWeeklyVolumeData();
  const trainingGrid = getTrainingGrid();

  const totalSessions = trainingGrid.flat().filter(level => level > 0).length;
  const heavyDays = trainingGrid.flat().filter(level => level === 3).length;
  const restDays = trainingGrid.flat().filter(level => level === 0).length;
  const trainingFreq = totalSessions > 0 ? (Math.round((totalSessions / 12) * 10) / 10).toString() + " / WK" : "0 / WK";

  const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];
  const WEEK_LABELS = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);

  if (loading) {
    return (
      <NavigationShell>
        <div className="min-h-screen bg-[#050505] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-emerald-highlight border-t-transparent rounded-full animate-spin"></div>
        </div>
      </NavigationShell>
    );
  }

  return (
    <NavigationShell>
      <div className="space-y-10 pb-12">
        {/* ── PAGE HEADER ─────────────────────────────────── */}
        <div className="space-y-2">
          <div className="flex items-center gap-3 mb-1">
            <BarChart2
              style={{ width: 20, height: 20, color: "#F59E0B" }}
            />
            <span
              className="font-mono"
              style={{
                fontSize: 9,
                color: "#F59E0B",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
              }}
            >
              POWERLIFTING METRICS // PERFORMANCE INTELLIGENCE
            </span>
          </div>
          <h1
            className="font-display font-black uppercase"
            style={{
              fontSize: "clamp(2.25rem,6vw,3.75rem)",
              color: "#E5E5EA",
              lineHeight: 0.95,
              letterSpacing: "-0.02em",
            }}
          >
            STRENGTH
            <br />
            <span style={{ color: "#F59E0B" }}>ANALYTICS</span>
          </h1>
        </div>

        {/* ── PR TRACKER CARDS ────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {prCards.map((card) => {
            const estimated1RM =
              card.reps != null && card.value > 0 ? epley1RM(card.value, card.reps) : null;
            const Icon = card.icon;

            return (
              <div
                key={card.key}
                className="glass-panel rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden"
                style={{ border: `1px solid ${card.borderColor}` }}
              >
                {/* Background tint */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: card.accentColor }}
                />

                {/* Header */}
                <div className="flex items-center justify-between relative z-10">
                  <span
                    className="font-mono"
                    style={{
                      fontSize: 9,
                      color: "#8E8E93",
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                    }}
                  >
                    {card.label}
                  </span>
                  <div
                    className="rounded-lg flex items-center justify-center"
                    style={{
                      width: 28,
                      height: 28,
                      background: `${card.color}18`,
                      border: `1px solid ${card.color}30`,
                    }}
                  >
                    <Icon style={{ width: 13, height: 13, color: card.color }} />
                  </div>
                </div>

                {/* Main value */}
                <div className="relative z-10">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className="font-display font-black"
                      style={{ fontSize: 36, color: "#E5E5EA", lineHeight: 1 }}
                    >
                      {card.value > 0 ? card.value : "--"}
                    </span>
                    <span
                      className="font-mono"
                      style={{ fontSize: 11, color: "#8E8E93" }}
                    >
                      {card.unit}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    {estimated1RM !== null && (
                      <span
                        className="font-mono"
                        style={{ fontSize: 10, color: card.color }}
                      >
                        ~{estimated1RM}kg 1RM
                      </span>
                    )}
                    {card.delta > 0 && (
                      <span
                        className="font-mono flex items-center gap-0.5"
                        style={{
                          fontSize: 10,
                          color: "#F59E0B",
                        }}
                      >
                        <ChevronUp style={{ width: 10, height: 10 }} />
                        +{card.delta}kg / mo
                      </span>
                    )}
                  </div>
                </div>

                {/* Sparkline */}
                {card.value > 0 && (
                  <div className="relative z-10" style={{ marginLeft: -8, marginRight: -8 }}>
                    <Sparkline data={card.sparkData} color={card.color} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── LIFT PROGRESS CHARTS ────────────────────────── */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp style={{ width: 16, height: 16, color: "#F59E0B" }} />
            <h2
              className="font-display font-bold uppercase"
              style={{ fontSize: 13, color: "#E5E5EA", letterSpacing: "0.1em" }}
            >
              LIFT PROGRESSION TRACKER
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Squat */}
            <div className="glass-panel rounded-2xl p-5" style={{ border: "1px solid rgba(245,158,11,0.15)" }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.12em", textTransform: "uppercase", display: "block" }}
                  >
                    SQUAT
                  </span>
                  <span
                    className="font-display font-black"
                    style={{ fontSize: 20, color: "#F59E0B" }}
                  >
                    {squatPR > 0 ? `${squatPR} KG` : "--"}
                  </span>
                </div>
                {squatDelta > 0 && (
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#F59E0B", background: "rgba(245,158,11,0.1)", padding: "3px 8px", borderRadius: 6, letterSpacing: "0.08em" }}
                  >
                    +{squatDelta} KG
                  </span>
                )}
              </div>
              <div style={{ height: 160 }}>
                {squatProgress.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={squatProgress} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                      <CartesianGrid stroke="#1C1C1E" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="month"
                        stroke="#1C1C1E"
                        tick={{ fill: "#8E8E93", fontSize: 9, fontFamily: "monospace" }}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#1C1C1E"
                        tick={{ fill: "#8E8E93", fontSize: 9, fontFamily: "monospace" }}
                        tickLine={false}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip content={<DarkTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="weight"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "#F59E0B", strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: "#F59E0B" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 bg-matte-black/20 rounded-xl border border-white/5">
                    <TrendingUp className="w-6 h-6 text-zinc-600 mb-1" />
                    <span className="font-mono text-[10px] text-zinc-500 uppercase">No Squat Progression</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bench */}
            <div className="glass-panel rounded-2xl p-5" style={{ border: "1px solid rgba(59,130,246,0.15)" }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.12em", textTransform: "uppercase", display: "block" }}
                  >
                    BENCH PRESS
                  </span>
                  <span
                    className="font-display font-black"
                    style={{ fontSize: 20, color: "#3B82F6" }}
                  >
                    {benchPR > 0 ? `${benchPR} KG` : "--"}
                  </span>
                </div>
                {benchDelta > 0 && (
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#3B82F6", background: "rgba(59,130,246,0.1)", padding: "3px 8px", borderRadius: 6, letterSpacing: "0.08em" }}
                  >
                    +{benchDelta} KG
                  </span>
                )}
              </div>
              <div style={{ height: 160 }}>
                {benchProgress.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={benchProgress} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                      <CartesianGrid stroke="#1C1C1E" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="month"
                        stroke="#1C1C1E"
                        tick={{ fill: "#8E8E93", fontSize: 9, fontFamily: "monospace" }}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#1C1C1E"
                        tick={{ fill: "#8E8E93", fontSize: 9, fontFamily: "monospace" }}
                        tickLine={false}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip content={<DarkTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="weight"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "#3B82F6", strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: "#3B82F6" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 bg-matte-black/20 rounded-xl border border-white/5">
                    <TrendingUp className="w-6 h-6 text-zinc-600 mb-1" />
                    <span className="font-mono text-[10px] text-zinc-500 uppercase">No Bench Progression</span>
                  </div>
                )}
              </div>
            </div>

            {/* Deadlift */}
            <div className="glass-panel rounded-2xl p-5" style={{ border: "1px solid rgba(245,158,11,0.15)" }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.12em", textTransform: "uppercase", display: "block" }}
                  >
                    DEADLIFT
                  </span>
                  <span
                    className="font-display font-black"
                    style={{ fontSize: 20, color: "#F59E0B" }}
                  >
                    {deadliftPR > 0 ? `${deadliftPR} KG` : "--"}
                  </span>
                </div>
                {deadliftDelta > 0 && (
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#F59E0B", background: "rgba(245,158,11,0.1)", padding: "3px 8px", borderRadius: 6, letterSpacing: "0.08em" }}
                  >
                    +{deadliftDelta} KG
                  </span>
                )}
              </div>
              <div style={{ height: 160 }}>
                {deadliftProgress.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={deadliftProgress} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                      <CartesianGrid stroke="#1C1C1E" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="month"
                        stroke="#1C1C1E"
                        tick={{ fill: "#8E8E93", fontSize: 9, fontFamily: "monospace" }}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#1C1C1E"
                        tick={{ fill: "#8E8E93", fontSize: 9, fontFamily: "monospace" }}
                        tickLine={false}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip content={<DarkTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="weight"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "#F59E0B", strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: "#F59E0B" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 bg-matte-black/20 rounded-xl border border-white/5">
                    <TrendingUp className="w-6 h-6 text-zinc-600 mb-1" />
                    <span className="font-mono text-[10px] text-zinc-500 uppercase">No Deadlift Progression</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── WEEKLY VOLUME + WILKS ─────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Weekly Volume Bar Chart (3 cols) */}
          <div
            className="lg:col-span-3 glass-panel rounded-2xl p-6"
            style={{ border: "1px solid rgba(255,255,255,0.05)" }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <BarChart2 style={{ width: 15, height: 15, color: "#F59E0B" }} />
                <div>
                  <h3
                    className="font-display font-bold uppercase"
                    style={{ fontSize: 12, color: "#E5E5EA", letterSpacing: "0.1em" }}
                  >
                    WEEKLY TONNAGE
                  </h3>
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.08em" }}
                  >
                    Last 7 Days — KG Volume
                  </span>
                </div>
              </div>
              <div
                className="font-mono"
                style={{ fontSize: 10, color: "#F59E0B" }}
              >
                {weeklyVolume.reduce((acc, d) => acc + d.volume, 0).toLocaleString()} KG TOTAL
              </div>
            </div>
            {weeklyVolume.some(d => d.volume > 0) ? (
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={weeklyVolume}
                    margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    barSize={28}
                  >
                    <CartesianGrid stroke="#1C1C1E" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="day"
                      stroke="#1C1C1E"
                      tick={{ fill: "#8E8E93", fontSize: 10, fontFamily: "monospace" }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#1C1C1E"
                      tick={{ fill: "#8E8E93", fontSize: 9, fontFamily: "monospace" }}
                      tickLine={false}
                    />
                    <Tooltip content={<VolTooltip />} />
                    <Bar dataKey="volume" radius={[4, 4, 0, 0]}>
                      {weeklyVolume.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={
                            entry.trained
                              ? "#F59E0B"
                              : "#1C1C1E"
                          }
                          opacity={entry.trained ? 1 : 0.4}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[200px] flex flex-col items-center justify-center text-center p-6 bg-matte-black/20 rounded-xl border border-white/5">
                <BarChart2 className="w-8 h-8 text-zinc-600 mb-2 animate-pulse" />
                <span className="font-mono text-xs text-pure-white uppercase tracking-wider">No Tonnage Logged</span>
                <span className="font-sans text-[10px] text-titanium-silver mt-1 max-w-[280px]">
                  Weekly training volumes will appear here as soon as you record sessions.
                </span>
              </div>
            )}
            {/* Legend */}
            <div className="flex gap-5 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ background: "#F59E0B" }} />
                <span className="font-mono" style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.08em" }}>TRAINING DAY</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ background: "#1C1C1E" }} />
                <span className="font-mono" style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.08em" }}>REST DAY</span>
              </div>
            </div>
          </div>

          {/* Wilks Score Card (2 cols) */}
          <div
            className="lg:col-span-2 glass-panel rounded-2xl p-6"
            style={{ border: "1px solid rgba(245,158,11,0.12)" }}
          >
            <div className="flex items-center gap-3 mb-6">
              <Target style={{ width: 15, height: 15, color: "#F59E0B" }} />
              <div>
                <h3
                  className="font-display font-bold uppercase"
                  style={{ fontSize: 12, color: "#E5E5EA", letterSpacing: "0.1em" }}
                >
                  WILKS COEFFICIENT
                </h3>
                <span
                  className="font-mono"
                  style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.08em" }}
                >
                  Bodyweight-Adjusted Score
                </span>
              </div>
            </div>
            <WilksGauge score={wilksScore} max={WILKS_MAX} />
          </div>
        </div>

        {/* ── MUSCLE VOLUME HEATMAP ─────────────────────── */}
        <div
          className="glass-panel rounded-2xl p-6"
          style={{ border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex flex-col md:flex-row gap-8">
            {/* Left: Interactive SVGs */}
            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="flex items-center gap-3 self-start">
                <Activity style={{ width: 15, height: 15, color: "#F59E0B" }} />
                <div>
                  <h3
                    className="font-display font-bold uppercase"
                    style={{ fontSize: 12, color: "#E5E5EA", letterSpacing: "0.1em" }}
                  >
                    MUSCLE VOLUME HEATMAP
                  </h3>
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.08em" }}
                  >
                    7-Day Rolling Volume Stress // Click or Hover Muscle Group
                  </span>
                </div>
              </div>

              {/* SVGs Container */}
              <div className="flex justify-center gap-8 md:gap-16 w-full py-6 bg-[#0a0a0c]/40 rounded-2xl border border-white/5 relative">
                {/* SVG Filters */}
                <svg className="absolute w-0 h-0">
                  <defs>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="2.5" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>
                </svg>

                {/* Front Profile */}
                <div className="flex flex-col items-center gap-2">
                  <span className="font-mono text-[9px] text-[#3a3a3c] tracking-widest uppercase">FRONT</span>
                  <svg width="140" height="180" viewBox="0 0 200 240" className="select-none">
                    {/* Head */}
                    <circle cx="100" cy="25" r="16" fill="#2c2c2e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    {/* Neck */}
                    <rect x="95" y="41" width="10" height="8" fill="#2c2c2e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    
                    {/* Left Pec (Chest) */}
                    <path
                      d="M 80,65 L 100,65 L 100,88 L 78,85 Z"
                      fill={getMuscleColor(muscleVolumes.Chest, selectedMuscle === "Chest")}
                      filter={getMuscleFilter(muscleVolumes.Chest)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Chest")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />
                    {/* Right Pec (Chest) */}
                    <path
                      d="M 100,65 L 120,65 L 122,85 L 100,88 Z"
                      fill={getMuscleColor(muscleVolumes.Chest, selectedMuscle === "Chest")}
                      filter={getMuscleFilter(muscleVolumes.Chest)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Chest")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />

                    {/* Left Deltoid (Shoulders) */}
                    <path
                      d="M 78,49 L 60,60 L 72,78 L 90,65 Z"
                      fill={getMuscleColor(muscleVolumes.Shoulders, selectedMuscle === "Shoulders")}
                      filter={getMuscleFilter(muscleVolumes.Shoulders)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Shoulders")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />
                    {/* Right Deltoid (Shoulders) */}
                    <path
                      d="M 122,49 L 140,60 L 128,78 L 110,65 Z"
                      fill={getMuscleColor(muscleVolumes.Shoulders, selectedMuscle === "Shoulders")}
                      filter={getMuscleFilter(muscleVolumes.Shoulders)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Shoulders")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />

                    {/* Left Bicep/Forearm (Arms) */}
                    <path
                      d="M 60,60 L 45,95 L 56,100 L 72,78 Z"
                      fill={getMuscleColor(muscleVolumes.Arms, selectedMuscle === "Arms")}
                      filter={getMuscleFilter(muscleVolumes.Arms)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Arms")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />
                    {/* Right Bicep/Forearm (Arms) */}
                    <path
                      d="M 140,60 L 155,95 L 144,100 L 128,78 Z"
                      fill={getMuscleColor(muscleVolumes.Arms, selectedMuscle === "Arms")}
                      filter={getMuscleFilter(muscleVolumes.Arms)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Arms")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />

                    {/* Abs/Core (Static) */}
                    <path
                      d="M 80,87 L 120,87 L 114,130 L 86,130 Z"
                      fill="#1c1c1e"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="1"
                    />

                    {/* Left Quad (Quads) */}
                    <path
                      d="M 85,131 L 76,190 L 94,192 L 99,131 Z"
                      fill={getMuscleColor(muscleVolumes.Quads, selectedMuscle === "Quads")}
                      filter={getMuscleFilter(muscleVolumes.Quads)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Quads")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />
                    {/* Right Quad (Quads) */}
                    <path
                      d="M 101,131 L 106,192 L 124,190 L 115,131 Z"
                      fill={getMuscleColor(muscleVolumes.Quads, selectedMuscle === "Quads")}
                      filter={getMuscleFilter(muscleVolumes.Quads)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Quads")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />

                    {/* Left Calves (Static) */}
                    <path d="M 78,193 L 82,235 L 92,235 L 93,193 Z" fill="#1c1c1e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    {/* Right Calves (Static) */}
                    <path d="M 107,193 L 108,235 L 118,235 L 122,193 Z" fill="#1c1c1e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                  </svg>
                </div>

                {/* Back Profile */}
                <div className="flex flex-col items-center gap-2">
                  <span className="font-mono text-[9px] text-[#3a3a3c] tracking-widest uppercase">BACK</span>
                  <svg width="140" height="180" viewBox="0 0 200 240" className="select-none">
                    {/* Head */}
                    <circle cx="100" cy="25" r="16" fill="#2c2c2e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    {/* Neck */}
                    <rect x="95" y="41" width="10" height="8" fill="#2c2c2e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

                    {/* Back (Lats & Traps) */}
                    <path
                      d="M 80,49 L 120,49 L 114,120 L 86,120 Z"
                      fill={getMuscleColor(muscleVolumes.Back, selectedMuscle === "Back")}
                      filter={getMuscleFilter(muscleVolumes.Back)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Back")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />

                    {/* Left Deltoid (Shoulders) */}
                    <path
                      d="M 78,49 L 60,60 L 72,78 L 90,65 Z"
                      fill={getMuscleColor(muscleVolumes.Shoulders, selectedMuscle === "Shoulders")}
                      filter={getMuscleFilter(muscleVolumes.Shoulders)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Shoulders")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />
                    {/* Right Deltoid (Shoulders) */}
                    <path
                      d="M 122,49 L 140,60 L 128,78 L 110,65 Z"
                      fill={getMuscleColor(muscleVolumes.Shoulders, selectedMuscle === "Shoulders")}
                      filter={getMuscleFilter(muscleVolumes.Shoulders)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Shoulders")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />

                    {/* Left Tricep (Arms) */}
                    <path
                      d="M 60,60 L 45,95 L 56,100 L 72,78 Z"
                      fill={getMuscleColor(muscleVolumes.Arms, selectedMuscle === "Arms")}
                      filter={getMuscleFilter(muscleVolumes.Arms)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Arms")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />
                    {/* Right Tricep (Arms) */}
                    <path
                      d="M 140,60 L 155,95 L 144,100 L 128,78 Z"
                      fill={getMuscleColor(muscleVolumes.Arms, selectedMuscle === "Arms")}
                      filter={getMuscleFilter(muscleVolumes.Arms)}
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1.5"
                      style={{ cursor: "pointer", transition: "fill 0.2s, filter 0.2s" }}
                      onMouseEnter={() => setSelectedMuscle("Arms")}
                      onMouseLeave={() => setSelectedMuscle(null)}
                    />

                    {/* Glutes (Static) */}
                    <path d="M 85,120 L 115,120 L 114,145 L 86,145 Z" fill="#1c1c1e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    {/* Left Hamstring (Static) */}
                    <path d="M 86,146 L 76,195 L 94,195 L 99,146 Z" fill="#1c1c1e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    {/* Right Hamstring (Static) */}
                    <path d="M 101,146 L 106,195 L 124,195 L 114,146 Z" fill="#1c1c1e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    {/* Left Calves (Static) */}
                    <path d="M 78,196 L 82,235 L 92,235 L 93,196 Z" fill="#1c1c1e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    {/* Right Calves (Static) */}
                    <path d="M 107,196 L 108,235 L 118,235 L 122,196 Z" fill="#1c1c1e" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Right: Metrics & Suggestions */}
            <div className="w-full md:w-80 flex flex-col justify-between">
              {/* Muscle list grid */}
              <div className="space-y-3">
                <span className="font-mono text-[9px] tracking-widest text-[#8e8e93] uppercase block mb-1">Muscle Group Breakdown</span>
                {[
                  { name: "Chest", label: "Pectoralis Major", val: muscleVolumes.Chest },
                  { name: "Back", label: "Lats & Trapezius", val: muscleVolumes.Back },
                  { name: "Shoulders", label: "Deltoids", val: muscleVolumes.Shoulders },
                  { name: "Arms", label: "Biceps & Triceps", val: muscleVolumes.Arms },
                  { name: "Quads", label: "Quadriceps Femoris", val: muscleVolumes.Quads },
                ].map((m) => {
                  const isHovered = selectedMuscle === m.name;
                  return (
                    <div
                      key={m.name}
                      onMouseEnter={() => setSelectedMuscle(m.name)}
                      onMouseLeave={() => setSelectedMuscle(null)}
                      className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                        isHovered 
                          ? "bg-white/5 border-emerald-highlight/30 shadow-md shadow-emerald-highlight/5 translate-x-1" 
                          : "bg-white/2 border-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getMuscleColor(m.val, false) }} />
                          <span className="font-display font-bold text-xs text-pure-white">{m.name.toUpperCase()}</span>
                          <span className="font-mono text-[9px] text-[#8e8e93]">({m.label})</span>
                        </div>
                        <span className="font-mono text-xs font-bold text-pure-white">{m.val}%</span>
                      </div>
                      {/* Progress bar */}
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${m.val}%`,
                            backgroundColor: getMuscleColor(m.val, false)
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Coaching Tip */}
              <div className="mt-6 p-4 rounded-xl border border-emerald-highlight/10 bg-emerald-highlight/3 flex flex-col gap-1.5">
                <span className="font-mono text-[9px] tracking-widest text-emerald-highlight uppercase font-bold">AI CO-PILOT ANALYSIS</span>
                <p className="font-sans text-xs text-titanium-silver leading-relaxed font-light">
                  {getCoachingFeedback(muscleVolumes, selectedMuscle)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── TRAINING INTENSITY HEATMAP ────────────────── */}
        <div
          className="glass-panel rounded-2xl p-6"
          style={{ border: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Activity style={{ width: 15, height: 15, color: "#F59E0B" }} />
              <div>
                <h3
                  className="font-display font-bold uppercase"
                  style={{ fontSize: 12, color: "#E5E5EA", letterSpacing: "0.1em" }}
                >
                  TRAINING INTENSITY GRID
                </h3>
                <span
                  className="font-mono"
                  style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.08em" }}
                >
                  12-Week Rolling Window // Session Intensity by Day
                </span>
              </div>
            </div>
            {/* Legend */}
            <div className="flex items-center gap-4 flex-wrap">
              {[
                { label: "REST", level: 0 as IntensityLevel },
                { label: "LIGHT", level: 1 as IntensityLevel },
                { label: "MODERATE", level: 2 as IntensityLevel },
                { label: "HEAVY", level: 3 as IntensityLevel },
              ].map(({ label, level }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div
                    className="rounded-sm"
                    style={{ width: 10, height: 10, ...getIntensityStyle(level) }}
                  />
                  <span
                    className="font-mono"
                    style={{ fontSize: 8, color: "#8E8E93", letterSpacing: "0.08em" }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div style={{ overflowX: "auto" }}>
            <div style={{ minWidth: 580 }}>
              {/* Day headers */}
              <div style={{ display: "flex", marginLeft: 36 }}>
                {DAY_LABELS.map((d, i) => (
                  <div
                    key={i}
                    style={{
                      width: 18,
                      marginRight: 4,
                      textAlign: "center",
                      fontFamily: "monospace",
                      fontSize: 9,
                      color: "#3A3A3C",
                      flexShrink: 0,
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Weeks */}
              {trainingGrid.map((week, wi) => (
                <div
                  key={wi}
                  style={{ display: "flex", alignItems: "center", marginTop: 4 }}
                >
                  {/* Week label */}
                  <div
                    style={{
                      width: 32,
                      fontFamily: "monospace",
                      fontSize: 8,
                      color: "#3A3A3C",
                      flexShrink: 0,
                      letterSpacing: "0.06em",
                    }}
                  >
                    {WEEK_LABELS[wi]}
                  </div>

                  {/* Day cells */}
                  {week.map((level, di) => (
                    <div
                      key={di}
                      title={
                        level === 0
                          ? "Rest Day"
                          : level === 1
                          ? "Light Session"
                          : level === 2
                          ? "Moderate Session"
                          : "Heavy Session"
                      }
                      style={{
                        width: 18,
                        height: 18,
                        marginRight: 4,
                        borderRadius: 4,
                        flexShrink: 0,
                        cursor: "default",
                        transition: "transform 0.15s ease",
                        ...getIntensityStyle(level),
                      }}
                      onMouseEnter={(e) => {
                        (e.target as HTMLDivElement).style.transform = "scale(1.25)";
                      }}
                      onMouseLeave={(e) => {
                        (e.target as HTMLDivElement).style.transform = "scale(1)";
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap gap-6 mt-6 pt-5" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            {[
              { label: "TOTAL SESSIONS", value: totalSessions },
              { label: "HEAVY DAYS", value: heavyDays },
              { label: "REST DAYS", value: restDays },
              { label: "TRAINING FREQ", value: trainingFreq },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span
                  className="font-mono"
                  style={{ fontSize: 8, color: "#8E8E93", letterSpacing: "0.12em", textTransform: "uppercase" }}
                >
                  {stat.label}
                </span>
                <span
                  className="font-display font-black"
                  style={{ fontSize: 20, color: "#E5E5EA" }}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── TOTAL SCORE ROW ──────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: "TOTAL (S+B+D)",
              value: totalPR > 0 ? `${totalPR} KG` : "--",
              sub: "Raw powerlifting total",
              color: "#F59E0B",
              border: "rgba(245,158,11,0.2)",
            },
            {
              label: "DOTS COEFFICIENT",
              value: dotsScore > 0 ? dotsScore.toString() : "--",
              sub: dotsScore > 0 ? "Calculated dots index" : "Requires logged lift records",
              color: "#3B82F6",
              border: "rgba(59,130,246,0.2)",
            },
            {
              label: "IPFGL POINTS",
              value: ipfglPoints > 0 ? ipfglPoints.toString() : "--",
              sub: ipfglPoints > 0 ? "IPF Good Lift metric" : "Requires logged lift records",
              color: "#F59E0B",
              border: "rgba(245,158,11,0.2)",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="glass-panel rounded-2xl p-5 flex items-center justify-between"
              style={{ border: `1px solid ${item.border}` }}
            >
              <div>
                <span
                  className="font-mono block"
                  style={{ fontSize: 9, color: "#8E8E93", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}
                >
                  {item.label}
                </span>
                <span
                  className="font-display font-black block"
                  style={{ fontSize: 28, color: "#E5E5EA", lineHeight: 1 }}
                >
                  {item.value}
                </span>
                <span
                  className="font-mono"
                  style={{ fontSize: 9, color: "#8E8E93", marginTop: 4 }}
                >
                  {item.sub}
                </span>
              </div>
              <div
                className="rounded-xl flex items-center justify-center"
                style={{
                  width: 44,
                  height: 44,
                  background: `${item.color}12`,
                  border: `1px solid ${item.color}25`,
                }}
              >
                <Award style={{ width: 18, height: 18, color: item.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </NavigationShell>
  );
}
