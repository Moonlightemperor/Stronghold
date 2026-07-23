'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  TrendingUp,
  Calendar,
  RefreshCw,
  Flame,
  Heart,
  BarChart3,
  X,
  ChevronRight,
  Zap,
  Moon,
  Apple,
  Brain,
  CheckCircle2,
  ArrowRight,
  Dumbbell,
  Target,
} from 'lucide-react';
import NavigationShell from '../../components/NavigationShell';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Topic {
  id: string;
  name: string;
  tagline: string;
  color: string;
  glow: string;
  borderFrom: string;
  borderTo: string;
  Icon: any;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const topics: Topic[] = [
  {
    id: 'rpe',
    name: 'RPE',
    tagline: 'Rate of Perceived Exertion — train by feel with precision',
    color: '#F59E0B',
    glow: 'rgba(245,158,11,0.35)',
    borderFrom: '#F59E0B',
    borderTo: '#D97706',
    Icon: Activity,
  },
  {
    id: 'progressive-overload',
    name: 'Progressive Overload',
    tagline: 'The foundational driver of every strength adaptation',
    color: '#3B82F6',
    glow: 'rgba(59,130,246,0.35)',
    borderFrom: '#3B82F6',
    borderTo: '#1D4ED8',
    Icon: TrendingUp,
  },
  {
    id: 'periodization',
    name: 'Periodization',
    tagline: 'Structured training phases that build peak performance',
    color: '#8B5CF6',
    glow: 'rgba(139,92,246,0.35)',
    borderFrom: '#8B5CF6',
    borderTo: '#6D28D9',
    Icon: Calendar,
  },
  {
    id: 'deloading',
    name: 'Deloading',
    tagline: 'Strategic recovery that supercharges your next training block',
    color: '#F59E0B',
    glow: 'rgba(245,158,11,0.35)',
    borderFrom: '#F59E0B',
    borderTo: '#B45309',
    Icon: RefreshCw,
  },
  {
    id: 'peaking',
    name: 'Peaking',
    tagline: 'Precision programming to hit maximal strength on meet day',
    color: '#EF4444',
    glow: 'rgba(239,68,68,0.35)',
    borderFrom: '#EF4444',
    borderTo: '#B91C1C',
    Icon: Flame,
  },
  {
    id: 'recovery',
    name: 'Recovery',
    tagline: 'Sleep, nutrition and stress — the hidden pillars of strength',
    color: '#06B6D4',
    glow: 'rgba(6,182,212,0.35)',
    borderFrom: '#06B6D4',
    borderTo: '#0E7490',
    Icon: Heart,
  },
  {
    id: 'volume-intensity',
    name: 'Volume vs Intensity',
    tagline: 'Mastering the dual levers of hypertrophy and strength',
    color: '#F97316',
    glow: 'rgba(249,115,22,0.35)',
    borderFrom: '#F97316',
    borderTo: '#C2410C',
    Icon: BarChart3,
  },
];

const rpeDescriptions: { level: number; label: string; description: string }[] = [
  { level: 1, label: 'Very Easy', description: 'Active recovery, walking pace' },
  { level: 2, label: 'Easy', description: 'Could go all day, barely noticeable' },
  { level: 3, label: 'Light', description: 'Comfortable, slight effort' },
  { level: 4, label: 'Moderate', description: 'Noticeable but sustainable' },
  { level: 5, label: 'Somewhat Hard', description: '~5 reps in reserve, talking possible' },
  { level: 6, label: 'Hard', description: '~4 reps in reserve, focused breathing' },
  { level: 7, label: 'Very Hard', description: '~3 reps in reserve, strong focus needed' },
  { level: 8, label: 'Extremely Hard', description: '~2 reps in reserve, near limit' },
  { level: 9, label: 'Near Max', description: '~1 rep in reserve, max effort' },
  { level: 10, label: 'Absolute Max', description: 'Could not do 1 more rep at any cost' },
];

const weeklyProgression = [
  { week: 1, weight: 100 },
  { week: 2, weight: 102.5 },
  { week: 3, weight: 105 },
  { week: 4, weight: 107.5 },
  { week: 5, weight: 110 },
  { week: 6, weight: 112.5 },
  { week: 7, weight: 115 },
  { week: 8, weight: 120 },
];

const periodizationPhases = [
  { name: 'Accumulation', weeks: '4–6 wks', color: '#8B5CF6', description: 'High volume, lower intensity. Build work capacity and muscle.' },
  { name: 'Intensification', weeks: '3–4 wks', color: '#3B82F6', description: 'Moderate volume, higher intensity. Convert mass to strength.' },
  { name: 'Realization', weeks: '2–3 wks', color: '#EF4444', description: 'Low volume, peak intensity. Express maximal strength.' },
  { name: 'Deload', weeks: '1 wk', color: '#F59E0B', description: 'Full recovery. Restore CNS and prepare next block.' },
];

const deloadChecklist = [
  { icon: Zap, text: 'Performance declining over 2+ weeks' },
  { icon: Moon, text: 'Sleep quality poor despite good habits' },
  { icon: Brain, text: 'Motivation and mood notably reduced' },
  { icon: Activity, text: 'Persistent joint or tendon soreness' },
  { icon: Target, text: 'Completing a training block (4–8 weeks)' },
  { icon: Dumbbell, text: 'Pre-competition preparation phase' },
];

const competitionChecklist = [
  'Weigh in and rehydrate immediately',
  'First attempts at 90% of expected max',
  'Warm-up jumps: 50% → 70% → 80% → opener',
  'Rest 45–60 minutes between flight attempts',
  "Stay warm between attempts — don't cool down",
  'Attempt selection: conservative on 2nd, aggressive on 3rd',
];

// ─── Overlay Content Components ──────────────────────────────────────────────

function RPEContent() {
  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93] text-lg leading-relaxed max-w-2xl">
        RPE is a self-regulatory training tool that lets athletes calibrate daily effort to their actual readiness — not a fixed prescription.
      </p>

      {/* RPE Scale */}
      <div className="space-y-3">
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase">RPE Scale</h3>
        <div className="space-y-2">
          {rpeDescriptions.map(({ level, label, description }) => {
            const pct = level / 10;
            const r = Math.round(255 * pct * 0.3 + 0 * (1 - pct));
            const g = Math.round(16 + (255 - 16) * (1 - pct) * 0.7);
            const b = Math.round(16 * (1 - pct));
            const color = level <= 4 ? '#6B7280' : level <= 6 ? '#F59E0B' : level <= 8 ? '#F59E0B' : '#EF4444';
            return (
              <motion.div
                key={level}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: level * 0.05 }}
                className="flex items-center gap-4"
              >
                <span className="font-mono text-sm w-6 text-right" style={{ color }}>{level}</span>
                <div className="flex-1 h-6 rounded-sm overflow-hidden bg-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${level * 10}%` }}
                    transition={{ delay: level * 0.05 + 0.3, duration: 0.6, ease: 'easeOut' }}
                    className="h-full rounded-sm"
                    style={{ backgroundColor: color, opacity: 0.85 }}
                  />
                </div>
                <div className="w-56">
                  <span className="font-mono text-xs text-white font-semibold">{label}</span>
                  <span className="font-sans text-xs text-[#8E8E93] ml-2">— {description}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Key Principle */}
      <div className="p-6 rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/5">
        <p className="font-display text-[#F59E0B] text-sm uppercase tracking-widest mb-2">Key Principle</p>
        <p className="text-white text-xl font-semibold leading-relaxed">
          "Autoregulation allows training to match daily readiness — eliminating the gap between prescribed load and actual capacity."
        </p>
      </div>

      {/* Practical RPE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { rpe: '6–7', use: 'Technique & Speed Work', bg: '#6B7280' },
          { rpe: '7–8', use: 'Hypertrophy & Volume', bg: '#F59E0B' },
          { rpe: '8–10', use: 'Strength & Peaking', bg: '#EF4444' },
        ].map((r) => (
          <div key={r.rpe} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="font-display text-3xl font-black mb-1" style={{ color: r.bg }}>{r.rpe}</div>
            <div className="font-sans text-sm text-[#8E8E93]">{r.use}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgressiveOverloadContent() {
  const maxWeight = Math.max(...weeklyProgression.map((w) => w.weight));
  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93] text-lg leading-relaxed max-w-2xl">
        Progressive overload is the systematic increase in training stimulus over time. Without it, adaptation ceases and progress stalls.
      </p>

      {/* Animated Bar Chart */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">8-Week Linear Progression — Squat (kg)</h3>
        <div className="flex items-end gap-3 h-40 bg-white/3 rounded-xl p-4 border border-white/10">
          {weeklyProgression.map(({ week, weight }, i) => (
            <div key={week} className="flex-1 flex flex-col items-center gap-1">
              <span className="font-mono text-xs text-[#3B82F6]">{weight}</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(weight / maxWeight) * 100}%` }}
                transition={{ delay: i * 0.1, duration: 0.6, ease: 'easeOut' }}
                className="w-full rounded-t-sm"
                style={{ background: `linear-gradient(to top, #1D4ED8, #3B82F6)`, minHeight: 4 }}
              />
              <span className="font-mono text-[10px] text-[#8E8E93]">W{week}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Methods */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">3 Core Methods</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Dumbbell, method: 'Add Weight', detail: '+2.5kg to the bar every session or weekly', color: '#3B82F6' },
            { icon: TrendingUp, method: 'Add Reps', detail: 'Same weight, more reps per set over weeks', color: '#F59E0B' },
            { icon: BarChart3, method: 'Add Sets', detail: 'Same weight & reps, add 1 working set per week', color: '#8B5CF6' },
          ].map(({ icon: Icon, method, detail, color }) => (
            <div key={method} className="p-5 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-3">
              <Icon size={28} style={{ color }} />
              <div className="font-display font-bold text-white text-lg">{method}</div>
              <div className="font-sans text-sm text-[#8E8E93]">{detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quote */}
      <blockquote className="border-l-4 border-[#3B82F6] pl-6 py-3">
        <p className="text-white text-xl font-semibold italic leading-relaxed">
          "The body adapts to the stimulus you apply. Without progression, there is no growth."
        </p>
      </blockquote>
    </div>
  );
}

function PeriodizationContent() {
  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93] text-lg leading-relaxed max-w-2xl">
        Periodization is the deliberate variation of training variables across structured phases — turning chronic adaptation into peak performance at the right time.
      </p>

      {/* Phase Timeline */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-6">Training Block Timeline</h3>
        <div className="relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/10 -translate-y-1/2 z-0" />
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4">
            {periodizationPhases.map(({ name, weeks, color, description }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex flex-col gap-2"
              >
                <div
                  className="p-4 rounded-xl border text-center"
                  style={{ borderColor: color + '40', backgroundColor: color + '12' }}
                >
                  <div className="font-display font-black text-base mb-1" style={{ color }}>{name}</div>
                  <div className="font-mono text-xs text-[#8E8E93]">{weeks}</div>
                </div>
                <p className="font-sans text-xs text-[#8E8E93] text-center leading-relaxed">{description}</p>
                {i < periodizationPhases.length - 1 && (
                  <div className="hidden md:flex absolute top-1/2 -translate-y-1/2" style={{ left: `${(i + 1) * 25}%` }}>
                    <ArrowRight size={16} className="text-white/20" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Callouts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { metric: '4–6', label: 'Weeks per Block', color: '#8B5CF6' },
          { metric: '15–25%', label: 'Volume Deload Drop', color: '#F59E0B' },
          { metric: '85–95%', label: 'Peak Intensity Range', color: '#EF4444' },
          { metric: '3–4x', label: 'Blocks per Annual Plan', color: '#3B82F6' },
        ].map(({ metric, label, color }) => (
          <div key={label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="font-display text-3xl font-black mb-1" style={{ color }}>{metric}</div>
            <div className="font-sans text-xs text-[#8E8E93]">{label}</div>
          </div>
        ))}
      </div>

      {/* Types */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">Periodization Models</h3>
        <div className="space-y-3">
          {[
            { name: 'Linear', desc: 'Steady increase in intensity week-over-week. Ideal for beginners.' },
            { name: 'Undulating (DUP)', desc: 'Different rep ranges daily/weekly. Great for intermediates.' },
            { name: 'Block', desc: 'Distinct phases of accumulation, intensification, realization.' },
            { name: 'Conjugate', desc: 'Concurrent max effort and dynamic effort days. Advanced lifters.' },
          ].map(({ name, desc }) => (
            <div key={name} className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <ChevronRight size={16} className="text-[#8B5CF6] mt-0.5 shrink-0" />
              <div>
                <span className="font-display font-bold text-white">{name}: </span>
                <span className="font-sans text-sm text-[#8E8E93]">{desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DeloadingContent() {
  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93] text-lg leading-relaxed max-w-2xl">
        A deload is a planned reduction in training stress that allows accumulated fatigue to dissipate, revealing the fitness gains hidden beneath.
      </p>

      {/* Wave Visualization */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">Volume Wave Pattern</h3>
        <div className="relative h-28 bg-white/3 rounded-xl border border-white/10 overflow-hidden flex items-end p-4 gap-1.5">
          {[55, 65, 75, 85, 90, 95, 85, 40, 60, 70, 80, 90].map((h, i) => {
            const isDeload = i === 7;
            return (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: i * 0.06, duration: 0.5, ease: 'easeOut' }}
                className="flex-1 rounded-t-sm"
                style={{ backgroundColor: isDeload ? '#F59E0B' : '#F59E0B44' }}
              />
            );
          })}
          <div className="absolute top-2 right-3">
            <span className="font-mono text-xs text-[#F59E0B]">DELOAD</span>
            <span className="font-mono text-xs text-[#8E8E93] ml-1">↑ highlighted</span>
          </div>
        </div>
      </div>

      {/* When to deload checklist */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">When to Deload</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {deloadChecklist.map(({ icon: Icon, text }, i) => (
            <motion.div
              key={text}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10"
            >
              <Icon size={18} className="text-[#F59E0B] shrink-0" />
              <span className="font-sans text-sm text-[#E5E5EA]">{text}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Protocol */}
      <div className="p-6 rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/5">
        <h3 className="font-display font-bold text-[#F59E0B] text-lg uppercase tracking-widest mb-4">Deload Protocol</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { metric: '40–60%', label: 'Volume Reduction', note: 'Cut sets and total reps significantly' },
            { metric: 'Same', label: 'Intensity Maintained', note: 'Keep weight on bar near working loads' },
            { metric: '1 Week', label: 'Standard Duration', note: 'Longer if very fatigued (1.5–2 weeks)' },
          ].map(({ metric, label, note }) => (
            <div key={label} className="text-center">
              <div className="font-display text-3xl font-black text-[#F59E0B] mb-1">{metric}</div>
              <div className="font-bold text-white text-sm mb-1">{label}</div>
              <div className="font-sans text-xs text-[#8E8E93]">{note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PeakingContent() {
  const funnelSteps = [
    { label: 'Week -6', volume: 100, intensity: 50, vol_pct: 100, int_pct: 50 },
    { label: 'Week -5', volume: 90, intensity: 57, vol_pct: 90, int_pct: 57 },
    { label: 'Week -4', volume: 80, intensity: 65, vol_pct: 80, int_pct: 65 },
    { label: 'Week -3', volume: 65, intensity: 75, vol_pct: 65, int_pct: 75 },
    { label: 'Week -2', volume: 50, intensity: 85, vol_pct: 50, int_pct: 85 },
    { label: 'Week -1', volume: 30, intensity: 92, vol_pct: 30, int_pct: 92 },
    { label: 'Meet Day', volume: 5, intensity: 100, vol_pct: 5, int_pct: 100 },
  ];

  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93] text-lg leading-relaxed max-w-2xl">
        Peaking is the final phase of competition prep — systematically reducing fatigue while maintaining or expressing maximal strength exactly when it counts.
      </p>

      {/* Funnel Chart */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">Peak Phase: Volume ↓ vs Intensity ↑</h3>
        <div className="bg-white/3 rounded-xl border border-white/10 p-5 space-y-2">
          <div className="flex justify-between text-xs font-mono text-[#8E8E93] mb-3">
            <span>Volume (blue) / Intensity (red)</span>
            <span>% of max</span>
          </div>
          {funnelSteps.map(({ label, vol_pct, int_pct }, i) => (
            <div key={label} className="space-y-1">
              <div className="font-mono text-[10px] text-[#8E8E93]">{label}</div>
              <div className="flex gap-2 items-center">
                <div className="flex-1 h-3 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${vol_pct}%` }}
                    transition={{ delay: i * 0.08, duration: 0.5 }}
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(to right, #1D4ED8, #3B82F6)' }}
                  />
                </div>
                <div className="flex-1 h-3 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${int_pct}%` }}
                    transition={{ delay: i * 0.08, duration: 0.5 }}
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(to right, #B91C1C, #EF4444)' }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Competition checklist */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">Competition Day Protocol</h3>
        <div className="space-y-3">
          {competitionChecklist.map((item, i) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10"
            >
              <CheckCircle2 size={18} className="text-[#EF4444] shrink-0 mt-0.5" />
              <span className="font-sans text-sm text-[#E5E5EA]">{item}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Peak week metrics */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { val: '90%', label: 'Opener Load', color: '#EF4444' },
          { val: '95%', label: '2nd Attempt', color: '#EF4444' },
          { val: '100%+', label: '3rd Attempt', color: '#EF4444' },
        ].map(({ val, label, color }) => (
          <div key={label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="font-display text-3xl font-black mb-1" style={{ color }}>{val}</div>
            <div className="font-sans text-xs text-[#8E8E93]">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecoveryContent() {
  const pillars = [
    {
      icon: Moon,
      name: 'Sleep',
      color: '#06B6D4',
      points: ['7–9 hours per night minimum', 'Deep sleep drives GH release', 'Consistent sleep/wake times', 'Avoid screens 1hr before bed'],
    },
    {
      icon: Apple,
      name: 'Nutrition',
      color: '#F59E0B',
      points: ['1.6–2.2g protein/kg/day', 'Caloric surplus for mass gain', 'Carbs pre/post training', 'Hydration: 35–45ml/kg/day'],
    },
    {
      icon: Brain,
      name: 'Stress Management',
      color: '#8B5CF6',
      points: ['CNS fatigue mirrors physical fatigue', 'Meditation reduces cortisol', 'Social support improves recovery', 'Life stress competes with training stress'],
    },
  ];

  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93] text-lg leading-relaxed max-w-2xl">
        Recovery is not passive — it is a trainable, manageable variable that determines how much of your training effort is actually converted into adaptation.
      </p>

      {/* Triangle Visual */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">The Recovery Triangle</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pillars.map(({ icon: Icon, name, color, points }) => (
            <div key={name} className="p-5 rounded-xl border bg-white/3 flex flex-col gap-3" style={{ borderColor: color + '40' }}>
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2 rounded-lg" style={{ backgroundColor: color + '20' }}>
                  <Icon size={22} style={{ color }} />
                </div>
                <span className="font-display font-bold text-white text-lg">{name}</span>
              </div>
              <div className="space-y-2">
                {points.map((pt) => (
                  <div key={pt} className="flex items-start gap-2">
                    <div className="w-1 h-1 rounded-full mt-2 shrink-0" style={{ backgroundColor: color }} />
                    <span className="font-sans text-sm text-[#8E8E93]">{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* HRV */}
      <div className="p-6 rounded-2xl border border-[#06B6D4]/30 bg-[#06B6D4]/5">
        <h3 className="font-display font-bold text-[#06B6D4] text-lg uppercase tracking-widest mb-4">HRV & Readiness</h3>
        <p className="text-[#E5E5EA] text-sm leading-relaxed mb-4">
          Heart Rate Variability (HRV) is the variation in time between consecutive heartbeats. A higher HRV indicates better autonomic nervous system recovery and readiness to train hard.
        </p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { indicator: 'HRV ↑', meaning: 'Train hard — CNS ready', color: '#F59E0B' },
            { indicator: 'HRV →', meaning: 'Moderate session recommended', color: '#F59E0B' },
            { indicator: 'HRV ↓', meaning: 'Recovery focus, reduce volume', color: '#EF4444' },
          ].map(({ indicator, meaning, color }) => (
            <div key={indicator} className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
              <div className="font-display text-xl font-black mb-1" style={{ color }}>{indicator}</div>
              <div className="font-sans text-xs text-[#8E8E93]">{meaning}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recovery metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { metric: '48h', label: 'Muscle repair window', color: '#06B6D4' },
          { metric: '72h', label: 'CNS recovery post-max', color: '#06B6D4' },
          { metric: '20–30min', label: 'Optimal nap duration', color: '#06B6D4' },
          { metric: '7–9h', label: 'Nightly sleep target', color: '#06B6D4' },
        ].map(({ metric, label, color }) => (
          <div key={label} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            <div className="font-display text-2xl font-black mb-1" style={{ color }}>{metric}</div>
            <div className="font-sans text-xs text-[#8E8E93]">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VolumeIntensityContent() {
  return (
    <div className="space-y-8">
      <p className="text-[#8E8E93] text-lg leading-relaxed max-w-2xl">
        Volume and intensity are the two primary levers of training adaptation. Understanding how to manipulate them in concert is the hallmark of elite programming.
      </p>

      {/* Quadrant Chart */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">The Volume–Intensity Matrix</h3>
        <div className="relative aspect-square max-w-lg mx-auto border border-white/20 rounded-xl overflow-hidden bg-white/3">
          {/* Axis labels */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 font-mono text-xs text-[#8E8E93]">HIGH VOLUME</div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-xs text-[#8E8E93]">LOW VOLUME</div>
          <div className="absolute left-2 top-1/2 -translate-y-1/2 -rotate-90 font-mono text-xs text-[#8E8E93]">LOW INTENSITY</div>
          <div className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 font-mono text-xs text-[#8E8E93]">HIGH INTENSITY</div>

          {/* Dividers */}
          <div className="absolute top-1/2 left-0 right-0 h-px bg-white/15" />
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/15" />

          {/* Quadrants */}
          {[
            { pos: 'top-4 left-4', bg: '#3B82F620', text: '#3B82F6', title: 'Hypertrophy', sub: 'High Vol / Low Int\nMuscle growth focus' },
            { pos: 'top-4 right-4', bg: '#EF444420', text: '#EF4444', title: 'Peaking', sub: 'Low Vol / High Int\nStrength expression' },
            { pos: 'bottom-4 left-4', bg: '#6B728020', text: '#6B7280', title: 'Recovery', sub: 'Low Vol / Low Int\nActive deload zone' },
            { pos: 'bottom-4 right-4', bg: '#F59E0B20', text: '#F59E0B', title: 'Overtraining Risk', sub: 'High Vol / High Int\nUnsustainable zone' },
          ].map(({ pos, bg, text, title, sub }) => (
            <div
              key={title}
              className={`absolute ${pos} p-3 rounded-lg max-w-[140px]`}
              style={{ backgroundColor: bg, border: `1px solid ${text}40` }}
            >
              <div className="font-display font-bold text-sm mb-1" style={{ color: text }}>{title}</div>
              <div className="font-sans text-[10px] text-[#8E8E93] whitespace-pre-line leading-relaxed">{sub}</div>
            </div>
          ))}

          {/* Center label */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="font-display font-black text-[#F97316] text-xs">OPTIMAL</div>
            <div className="font-sans text-[9px] text-[#8E8E93]">Zone</div>
          </div>
        </div>
      </div>

      {/* Definitions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-white/5 border border-[#3B82F6]/30">
          <h4 className="font-display font-bold text-[#3B82F6] text-lg mb-2">Volume</h4>
          <p className="font-sans text-sm text-[#8E8E93] mb-3">Total work = Sets × Reps × Load. Volume drives muscle growth and work capacity.</p>
          <div className="font-mono text-xs text-white bg-white/5 rounded-lg p-3">
            Weekly Volume = Σ (Sets × Reps × kg)
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white/5 border border-[#EF4444]/30">
          <h4 className="font-display font-bold text-[#EF4444] text-lg mb-2">Intensity</h4>
          <p className="font-sans text-sm text-[#8E8E93] mb-3">Relative load expressed as % of 1RM. Intensity recruits high-threshold motor units.</p>
          <div className="font-mono text-xs text-white bg-white/5 rounded-lg p-3">
            Intensity % = (Working Weight / 1RM) × 100
          </div>
        </div>
      </div>

      {/* Practical guide */}
      <div>
        <h3 className="font-display font-bold text-white text-xl tracking-wide uppercase mb-4">Practical Application</h3>
        <div className="space-y-3">
          {[
            { phase: 'Beginner', vol: 'Low–Moderate', int: '60–75%', focus: 'Learn movement patterns, build base', color: '#F59E0B' },
            { phase: 'Intermediate', vol: 'Moderate–High', int: '70–85%', focus: 'Drive hypertrophy, accumulate strength', color: '#3B82F6' },
            { phase: 'Advanced', vol: 'Periodized', int: '80–95%', focus: 'Phase-specific manipulation per block', color: '#8B5CF6' },
            { phase: 'Competition', vol: 'Low', int: '90–100%', focus: 'Express maximal strength, reduce fatigue', color: '#EF4444' },
          ].map(({ phase, vol, int: intensity, focus, color }) => (
            <div key={phase} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="font-display font-bold text-sm w-28 shrink-0" style={{ color }}>{phase}</div>
              <div className="flex-1 grid grid-cols-3 gap-2 text-xs">
                <div><span className="text-[#8E8E93]">Vol: </span><span className="text-white">{vol}</span></div>
                <div><span className="text-[#8E8E93]">Int: </span><span className="text-white">{intensity}</span></div>
                <div className="col-span-1 text-[#8E8E93] hidden md:block">{focus}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Overlay Content Router ───────────────────────────────────────────────────

function OverlayContent({ topicId }: { topicId: string }) {
  switch (topicId) {
    case 'rpe': return <RPEContent />;
    case 'progressive-overload': return <ProgressiveOverloadContent />;
    case 'periodization': return <PeriodizationContent />;
    case 'deloading': return <DeloadingContent />;
    case 'peaking': return <PeakingContent />;
    case 'recovery': return <RecoveryContent />;
    case 'volume-intensity': return <VolumeIntensityContent />;
    default: return null;
  }
}

// ─── Topic Card ───────────────────────────────────────────────────────────────

function TopicCard({ topic, onClick }: { topic: Topic; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  const { Icon } = topic;

  return (
    <motion.button
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.4 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className="relative text-left w-full rounded-2xl overflow-hidden p-px cursor-pointer group"
      style={{
        background: hovered
          ? `linear-gradient(135deg, ${topic.borderFrom}, ${topic.borderTo})`
          : 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))',
      }}
    >
      {/* Glow */}
      <motion.div
        className="absolute inset-0 rounded-2xl blur-xl"
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ backgroundColor: topic.glow }}
      />

      {/* Content */}
      <div className="relative rounded-2xl bg-[#0A0A0C] p-6 h-full flex flex-col gap-5">
        {/* Icon */}
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: topic.color + '18', border: `1px solid ${topic.color}30` }}
        >
          <Icon size={28} style={{ color: topic.color }} />
        </div>

        {/* Text */}
        <div className="flex-1">
          <h3
            className="font-display font-bold text-xl text-white mb-2 leading-tight"
          >
            {topic.name}
          </h3>
          <p className="font-sans text-sm text-[#8E8E93] leading-relaxed">{topic.tagline}</p>
        </div>

        {/* CTA */}
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-xs font-bold tracking-widest uppercase transition-colors duration-200"
            style={{ color: hovered ? topic.color : '#8E8E93' }}
          >
            EXPLORE
          </span>
          <motion.div animate={{ x: hovered ? 4 : 0 }} transition={{ duration: 0.2 }}>
            <ArrowRight size={14} style={{ color: hovered ? topic.color : '#8E8E93' }} />
          </motion.div>
        </div>

        {/* Accent line */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
          animate={{ opacity: hovered ? 1 : 0, scaleX: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          style={{ backgroundColor: topic.color, transformOrigin: 'left' }}
        />
      </div>
    </motion.button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AcademyPage() {
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);

  return (
    <NavigationShell>
      <div className="min-h-screen bg-[#050505]">
        {/* Background grid texture */}
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(245,158,11,0.02) 1px, transparent 1px),
              linear-gradient(90deg, rgba(245,158,11,0.02) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />

        {/* Ambient blobs */}
        <div className="fixed top-0 left-0 w-[600px] h-[600px] rounded-full opacity-5 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #F59E0B 0%, transparent 70%)', transform: 'translate(-30%, -30%)' }} />
        <div className="fixed bottom-0 right-0 w-[600px] h-[600px] rounded-full opacity-4 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #8B5CF6 0%, transparent 70%)', transform: 'translate(30%, 30%)' }} />

        <div className="relative z-10 px-6 md:px-12 lg:px-20 py-16">

          {/* ── PAGE HEADER ── */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-16"
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-[#F59E0B]" />
              <span className="font-mono text-xs text-[#F59E0B] tracking-[0.3em] uppercase">Education System</span>
            </div>

            <h1 className="font-display font-black text-6xl md:text-7xl lg:text-8xl text-[#E5E5EA] leading-none tracking-tight mb-6">
              POWERLIFTING
              <br />
              <span
                className="text-transparent bg-clip-text"
                style={{ backgroundImage: 'linear-gradient(90deg, #F59E0B, #3B82F6)' }}
              >
                ACADEMY
              </span>
            </h1>

            <p className="font-mono text-sm text-[#8E8E93] tracking-[0.25em] uppercase mb-8">
              THE SCIENCE OF STRENGTH // EDUCATION INTELLIGENCE SYSTEM
            </p>

            {/* Decorative element */}
            <div className="flex items-center gap-3">
              <div className="h-px w-24 bg-gradient-to-r from-[#F59E0B] to-transparent" />
              <div className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
              <div className="h-px w-12 bg-gradient-to-r from-[#F59E0B]/40 to-transparent" />
            </div>
          </motion.div>

          {/* ── STATS ROW ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-16"
          >
            {[
              { val: '7', label: 'Modules' },
              { val: '40+', label: 'Concepts' },
              { val: 'RPE 1-10', label: 'Scale Depth' },
              { val: '100%', label: 'Evidence Based' },
              { val: '4', label: 'Periodization Models' },
              { val: '∞', label: 'Progress Potential' },
            ].map(({ val, label }) => (
              <div key={label} className="p-4 rounded-xl bg-white/3 border border-white/8 text-center">
                <div className="font-display font-black text-xl text-[#F59E0B] mb-1">{val}</div>
                <div className="font-sans text-[10px] text-[#8E8E93] uppercase tracking-wider">{label}</div>
              </div>
            ))}
          </motion.div>

          {/* ── SECTION LABEL ── */}
          <div className="flex items-center gap-4 mb-8">
            <span className="font-mono text-xs text-[#8E8E93] tracking-[0.2em] uppercase">Core Modules</span>
            <div className="flex-1 h-px bg-white/8" />
            <span className="font-mono text-xs text-[#8E8E93]">{topics.length} topics</span>
          </div>

          {/* ── TOPIC GRID ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {topics.map((topic, i) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
              >
                <TopicCard topic={topic} onClick={() => setActiveTopic(topic)} />
              </motion.div>
            ))}
          </div>

          {/* ── BOTTOM CTA ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-20 text-center"
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full border border-white/10 bg-white/3">
              <Zap size={14} className="text-[#F59E0B]" />
              <span className="font-mono text-xs text-[#8E8E93] tracking-wider">
                CLICK ANY MODULE TO EXPLORE DEEP CONTENT
              </span>
              <Zap size={14} className="text-[#F59E0B]" />
            </div>
          </motion.div>
        </div>

        {/* ── EXPANDED OVERLAY ── */}
        <AnimatePresence>
          {activeTopic && (
            <>
              {/* Backdrop */}
              <motion.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-40"
                style={{ backgroundColor: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }}
                onClick={() => setActiveTopic(null)}
              />

              {/* Panel */}
              <motion.div
                key="panel"
                initial={{ opacity: 0, y: 60, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 40, scale: 0.97 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-4 md:inset-8 lg:inset-16 z-50 rounded-3xl overflow-hidden flex flex-col"
                style={{
                  background: 'linear-gradient(145deg, #0A0A0C, #050505)',
                  border: `1px solid ${activeTopic.color}25`,
                  boxShadow: `0 0 60px ${activeTopic.glow}, 0 0 120px ${activeTopic.glow}`,
                }}
              >
                {/* Header */}
                <div
                  className="flex items-start justify-between p-8 shrink-0 border-b border-white/8"
                  style={{ background: `linear-gradient(to right, ${activeTopic.color}08, transparent)` }}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: activeTopic.color + '20' }}
                      >
                        <activeTopic.Icon size={22} style={{ color: activeTopic.color }} />
                      </div>
                      <span className="font-mono text-xs tracking-[0.3em] uppercase" style={{ color: activeTopic.color }}>
                        Academy Module
                      </span>
                    </div>
                    <h2
                      className="font-display font-black text-4xl md:text-5xl leading-none"
                      style={{ color: activeTopic.color }}
                    >
                      {activeTopic.name.toUpperCase()}
                    </h2>
                    <p className="font-sans text-sm text-[#8E8E93] mt-2">{activeTopic.tagline}</p>
                  </div>
                  <button
                    onClick={() => setActiveTopic(null)}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors duration-200 shrink-0"
                  >
                    <X size={20} className="text-[#8E8E93]" />
                  </button>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-y-auto p-8">
                  <OverlayContent topicId={activeTopic.id} />
                </div>

                {/* Footer */}
                <div className="shrink-0 px-8 py-4 border-t border-white/8 flex items-center justify-between">
                  <span className="font-mono text-xs text-[#8E8E93]">STRONGHOLD // POWERLIFTING ACADEMY</span>
                  <button
                    onClick={() => setActiveTopic(null)}
                    className="font-mono text-xs text-[#8E8E93] hover:text-white transition-colors flex items-center gap-2"
                  >
                    <X size={12} /> CLOSE MODULE
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </NavigationShell>
  );
}
