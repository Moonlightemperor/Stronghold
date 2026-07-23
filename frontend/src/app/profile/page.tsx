'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Calendar, Edit3, Trophy, Flame, Zap, Target,
  Dumbbell, TrendingUp, Award, Lock, ChevronRight, X,
  CheckCircle, BarChart3, Clock, Star, Shield, Medal
} from 'lucide-react';
import NavigationShell from '../../components/NavigationShell';
import { api } from '../../utils/api';

/* ─────────────────────────────────────────── types */
interface UserProfile {
  name: string;
  weight: string;
  height: string;
  experienceLevel: string;
  primaryGoal: string;
  lifterType: string;
  location?: string;
  joinDate?: string;
  createdAt?: string;
}

interface PRData {
  label: string;
  current: number;
  goal: number;
  unit: string;
  color: string;
  trackColor: string;
  glowColor: string;
}

interface Achievement {
  id: string;
  icon: React.ReactNode;
  label: string;
  desc: string;
  earned: boolean;
  earnedDate?: string;
  color: string;
}

interface WorkoutEntry {
  date: string;
  session: string;
  volume: string;
  topLift: string;
}

interface GoalCard {
  type: string;
  label: string;
  goal: string;
  progress: number;
  milestone: string;
  daysEst: number;
  color: string;
}

/* ─────────────────────────────────────────── mock data */
const mockPRs: PRData[] = [
  { label: 'Squat',     current: 180, goal: 200, unit: 'kg', color: '#F59E0B', trackColor: '#064E3B', glowColor: 'rgba(245,158,11,0.4)' },
  { label: 'Bench',     current: 130, goal: 150, unit: 'kg', color: '#3B82F6', trackColor: '#1E3A5F', glowColor: 'rgba(59,130,246,0.4)' },
  { label: 'Deadlift',  current: 220, goal: 250, unit: 'kg', color: '#F59E0B', trackColor: '#78350F', glowColor: 'rgba(245,158,11,0.4)' },
  { label: 'Total',     current: 530, goal: 600, unit: 'kg', color: '#A855F7', trackColor: '#4C1D95', glowColor: 'rgba(168,85,247,0.4)' },
];

const mockWorkouts: WorkoutEntry[] = [
  { date: 'Jun 9',  session: 'Squat Focus',      volume: '8,400kg', topLift: '175kg Squat'  },
  { date: 'Jun 7',  session: 'Bench Press Day',  volume: '6,200kg', topLift: '125kg Bench'  },
  { date: 'Jun 5',  session: 'Deadlift Session', volume: '9,100kg', topLift: '210kg Deadlift'},
  { date: 'Jun 3',  session: 'Upper Volume',     volume: '5,800kg', topLift: '115kg Bench'  },
  { date: 'Jun 1',  session: 'Lower Power',      volume: '7,600kg', topLift: '170kg Squat'  },
];

const mockGoals: GoalCard[] = [
  {
    type: 'Short-term',
    label: 'Hit 185kg Squat',
    goal: '185kg Squat 1RM',
    progress: 97,
    milestone: '5kg remaining',
    daysEst: 14,
    color: '#F59E0B',
  },
  {
    type: 'Mid-term',
    label: 'Break 600kg Total',
    goal: '600kg Powerlifting Total',
    progress: 88,
    milestone: '70kg remaining',
    daysEst: 60,
    color: '#3B82F6',
  },
  {
    type: 'Long-term',
    label: 'Elite Classification',
    goal: 'Achieve Elite Totals',
    progress: 55,
    milestone: 'Regional meet',
    daysEst: 180,
    color: '#A855F7',
  },
];

const mockAchievements: Achievement[] = [
  { id: 'a1', icon: <Trophy size={20} />,    label: 'First PR',         desc: 'Set your first personal record',      earned: true,  earnedDate: 'Jan 2024', color: '#F59E0B' },
  { id: 'a2', icon: <Flame size={20} />,     label: 'On Fire',          desc: '7-day training streak',               earned: true,  earnedDate: 'Mar 2024', color: '#EF4444' },
  { id: 'a3', icon: <Zap size={20} />,       label: 'Power Surge',      desc: 'Logged 100 workouts',                 earned: true,  earnedDate: 'Apr 2024', color: '#F59E0B' },
  { id: 'a4', icon: <Star size={20} />,      label: 'Iron Will',        desc: '30-day training streak',              earned: true,  earnedDate: 'May 2024', color: '#6366F1' },
  { id: 'a5', icon: <Shield size={20} />,    label: 'Battle Tested',    desc: 'Compete in your first meet',          earned: true,  earnedDate: 'Jun 2024', color: '#8B5CF6' },
  { id: 'a6', icon: <Medal size={20} />,     label: 'Century Club',     desc: 'Squat 100kg for the first time',      earned: true,  earnedDate: 'Feb 2024', color: '#F59E0B' },
  { id: 'a7', icon: <BarChart3 size={20} />, label: 'Volume King',      desc: 'Log 100,000kg total volume',          earned: false, color: '#64748B' },
  { id: 'a8', icon: <Award size={20} />,     label: 'Elite Status',     desc: 'Achieve elite classification',        earned: false, color: '#64748B' },
  { id: 'a9', icon: <Target size={20} />,    label: 'Goal Crusher',     desc: 'Complete 10 personal goals',          earned: false, color: '#64748B' },
];

const earnedCount = mockAchievements.filter(a => a.earned).length;
const recentAchievement = [...mockAchievements].filter(a => a.earned).pop()!;

const defaultUser: UserProfile = {
  name: 'Alex Mercer',
  weight: '83',
  height: '178',
  experienceLevel: 'Advanced',
  primaryGoal: 'Powerlifting Total',
  lifterType: 'POWERLIFTER',
  location: 'Chicago, IL',
  joinDate: 'March 2021',
};

/* ─────────────────────────────────────────── SVG ring gauge */
function RingGauge({ pr }: { pr: PRData }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(pr.current / pr.goal, 1);
  const offset = circ * (1 - pct);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="glass-panel flex flex-col items-center gap-3 p-5 hover:scale-105 transition-transform duration-300"
         style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="relative" style={{ width: 130, height: 130 }}>
        {/* glow */}
        <div className="absolute inset-0 rounded-full"
             style={{ boxShadow: `0 0 30px ${pr.glowColor}`, opacity: animated ? 0.6 : 0, transition: 'opacity 1s' }} />
        <svg width="130" height="130" style={{ transform: 'rotate(-90deg)' }}>
          {/* track */}
          <circle cx="65" cy="65" r={r} fill="none" stroke={pr.trackColor} strokeWidth="10" />
          {/* progress */}
          <circle
            cx="65" cy="65" r={r}
            fill="none"
            stroke={pr.color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={animated ? offset : circ}
            style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
          />
        </svg>
        {/* center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-black text-2xl" style={{ color: pr.color }}>{pr.current}</span>
          <span className="font-mono text-xs" style={{ color: '#8E8E93' }}>{pr.unit}</span>
        </div>
      </div>
      <div className="text-center">
        <p className="font-display font-bold text-sm text-white tracking-wider">{pr.label}</p>
        <p className="font-mono text-xs mt-0.5" style={{ color: '#8E8E93' }}>/ {pr.goal}{pr.unit} goal</p>
        <div className="mt-2 flex items-center justify-center gap-1">
          <div className="h-1 rounded-full" style={{ width: 60, background: pr.trackColor }}>
            <div className="h-1 rounded-full transition-all duration-1000"
                 style={{ width: `${pct * 100}%`, background: pr.color }} />
          </div>
          <span className="font-mono text-xs" style={{ color: pr.color }}>{Math.round(pct * 100)}%</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────── stat card */
function StatCard({ icon, value, label, color }: { icon: React.ReactNode; value: string | number; label: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel flex flex-col gap-2 p-5 hover:scale-[1.02] transition-transform duration-200 cursor-default"
      style={{ border: '1px solid rgba(255,255,255,0.06)' }}
    >
      <div className="flex items-center justify-between">
        <div className="p-2 rounded-lg" style={{ background: `${color}22` }}>
          <div style={{ color }}>{icon}</div>
        </div>
        <TrendingUp size={14} style={{ color: '#8E8E93' }} />
      </div>
      <div>
        <p className="font-display font-black text-3xl text-white">{value}</p>
        <p className="font-sans text-xs mt-0.5" style={{ color: '#8E8E93' }}>{label}</p>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────── toast */
function Toast({ show, msg }: { show: boolean; msg: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.9 }}
          className="fixed bottom-8 left-1/2 z-[200] flex items-center gap-3 px-5 py-3 rounded-xl font-sans text-sm text-white"
          style={{
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #F59E0B, #D97706)',
            boxShadow: '0 8px 32px rgba(245,158,11,0.4)',
          }}
        >
          <CheckCircle size={18} />
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────────────────────── edit modal */
interface EditModalProps {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSave: (u: UserProfile) => void;
}

function EditModal({ open, user, onClose, onSave }: EditModalProps) {
  const [form, setForm] = useState<UserProfile>(user);
  useEffect(() => { setForm(user); }, [user]);

  const field = (key: keyof UserProfile, label: string, opts?: string[]) => (
    <div className="flex flex-col gap-1.5">
      <label className="font-mono text-xs tracking-widest uppercase" style={{ color: '#8E8E93' }}>{label}</label>
      {opts ? (
        <select
          value={form[key] as string}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className="w-full rounded-lg px-4 py-2.5 font-sans text-sm text-white focus:outline-none"
          style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          {opts.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input
          value={form[key] as string}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          className="w-full rounded-lg px-4 py-2.5 font-sans text-sm text-white focus:outline-none"
          style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.1)' }}
        />
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 30, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 300 }}
            className="w-full max-w-lg rounded-2xl overflow-hidden"
            style={{ background: '#0D0D0F', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 40px 80px rgba(0,0,0,0.7)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* modal header */}
            <div className="flex items-center justify-between px-6 py-5"
                 style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(135deg, rgba(245,158,11,0.08), transparent)' }}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ background: 'rgba(245,158,11,0.15)' }}>
                  <Edit3 size={18} style={{ color: '#F59E0B' }} />
                </div>
                <div>
                  <h2 className="font-display font-black text-white text-lg">Edit Profile</h2>
                  <p className="font-mono text-xs" style={{ color: '#8E8E93' }}>Update your athlete details</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
                <X size={18} style={{ color: '#8E8E93' }} />
              </button>
            </div>

            {/* form */}
            <div className="px-6 py-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
              {field('name', 'Display Name')}
              <div className="grid grid-cols-2 gap-4">
                {field('weight', 'Body Weight (kg)')}
                {field('height', 'Height (cm)')}
              </div>
              {field('experienceLevel', 'Experience Level', ['Beginner', 'Intermediate', 'Advanced', 'Elite'])}
              {field('lifterType', 'Lifter Type', ['POWERLIFTER', 'WEIGHTLIFTER', 'BODYBUILDER', 'ATHLETE', 'GENERAL'])}
              {field('primaryGoal', 'Primary Goal', ['Powerlifting Total', 'Max Strength', 'Hypertrophy', 'General Fitness', 'Competition Prep'])}
              {field('location', 'Location')}
            </div>

            {/* footer */}
            <div className="px-6 py-5 flex gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl font-display font-bold text-sm tracking-widest transition-colors"
                style={{ background: 'rgba(255,255,255,0.06)', color: '#8E8E93' }}
              >
                CANCEL
              </button>
              <button
                onClick={() => onSave(form)}
                className="flex-1 py-3 rounded-xl font-display font-bold text-sm tracking-widest text-white transition-all hover:brightness-110 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)', boxShadow: '0 4px 20px rgba(245,158,11,0.3)' }}
              >
                SAVE CHANGES
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─────────────────────────────────────────── main page */
export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [toast, setToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('stronghold_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
    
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

  const handleSave = (updated: UserProfile) => {
    setUser(updated);
    localStorage.setItem('stronghold_user', JSON.stringify(updated));
    setEditOpen(false);
    setToastMsg('Profile updated successfully!');
    setToast(true);
    setTimeout(() => setToast(false), 3000);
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

  const getTrainingDaysThisMonth = () => {
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const dates = new Set<string>();
    workouts.forEach(w => {
      const d = new Date(w.date);
      if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
        dates.add(d.toDateString());
      }
    });
    analytics.forEach(a => {
      const d = new Date(a.date);
      if (d.getMonth() === thisMonth && d.getFullYear() === thisYear && a.volumeLoad > 0) {
        dates.add(d.toDateString());
      }
    });
    return dates.size;
  };

  const getStreak = () => {
    if (analytics.length === 0) return 0;
    const dates = analytics
      .filter(a => a.volumeLoad > 0)
      .map(a => new Date(a.date).toDateString());
    
    const uniqueDates = Array.from(new Set(dates)).map(d => new Date(d));
    uniqueDates.sort((a, b) => b.getTime() - a.getTime());
    
    if (uniqueDates.length === 0) return 0;
    
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const firstDate = uniqueDates[0];
    firstDate.setHours(0,0,0,0);
    
    const diffTime = today.getTime() - firstDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > 1) return 0;
    
    let streakCount = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const current = new Date(uniqueDates[i]);
      current.setHours(0,0,0,0);
      const next = new Date(uniqueDates[i+1]);
      next.setHours(0,0,0,0);
      
      const diff = current.getTime() - next.getTime();
      const days = Math.round(diff / (1000 * 60 * 60 * 24));
      if (days === 1) {
        streakCount++;
      } else if (days > 1) {
        break;
      }
    }
    return streakCount;
  };

  const getPRCount = () => {
    const exercises = new Set<string>();
    workouts.forEach(w => {
      w.logs.forEach((log: any) => {
        exercises.add(log.exerciseName.toLowerCase());
      });
    });
    return exercises.size;
  };

  const getTotalVolume = () => {
    let total = 0;
    workouts.forEach(w => {
      w.logs.forEach((log: any) => {
        total += (log.weight || 0) * (log.reps || 0);
      });
    });
    return total;
  };

  const squatPR = getPR("squat");
  const benchPR = getPR("bench");
  const deadliftPR = getPR("deadlift");
  const totalPR = squatPR + benchPR + deadliftPR;
  const totalVolume = getTotalVolume();
  const streakValue = getStreak();

  const getWilksScore = () => {
    if (totalPR === 0) return 0;
    const w = parseFloat(user.weight || '83');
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

  const squatGoal = squatPR > 0 ? Math.ceil(squatPR * 1.1 / 5) * 5 : 100;
  const benchGoal = benchPR > 0 ? Math.ceil(benchPR * 1.1 / 5) * 5 : 80;
  const deadliftGoal = deadliftPR > 0 ? Math.ceil(deadliftPR * 1.1 / 5) * 5 : 120;
  const totalGoal = squatGoal + benchGoal + deadliftGoal;

  const dynamicPRs: PRData[] = [
    { label: 'Squat',     current: squatPR, goal: squatGoal, unit: 'kg', color: '#F59E0B', trackColor: '#064E3B', glowColor: 'rgba(245,158,11,0.4)' },
    { label: 'Bench',     current: benchPR, goal: benchGoal, unit: 'kg', color: '#3B82F6', trackColor: '#1E3A5F', glowColor: 'rgba(59,130,246,0.4)' },
    { label: 'Deadlift',  current: deadliftPR, goal: deadliftGoal, unit: 'kg', color: '#F59E0B', trackColor: '#78350F', glowColor: 'rgba(245,158,11,0.4)' },
    { label: 'Total',     current: totalPR, goal: totalGoal, unit: 'kg', color: '#A855F7', trackColor: '#4C1D95', glowColor: 'rgba(168,85,247,0.4)' },
  ];

  const goals = [
    {
      type: 'Short-term',
      label: squatPR > 0 ? `Hit ${squatGoal}kg Squat` : 'Hit 100kg Squat',
      goal: squatPR > 0 ? `${squatGoal}kg Squat 1RM` : '100kg Squat 1RM',
      progress: squatPR > 0 ? Math.min(Math.round((squatPR / squatGoal) * 100), 99) : 0,
      milestone: squatPR > 0 ? `${squatGoal - squatPR}kg remaining` : '100kg remaining',
      daysEst: 14,
      color: '#F59E0B',
    },
    {
      type: 'Mid-term',
      label: totalPR > 0 ? `Break ${totalGoal}kg Total` : 'Break 300kg Total',
      goal: totalPR > 0 ? `${totalGoal}kg Powerlifting Total` : '300kg Powerlifting Total',
      progress: totalPR > 0 ? Math.min(Math.round((totalPR / totalGoal) * 100), 99) : 0,
      milestone: totalPR > 0 ? `${totalGoal - totalPR}kg remaining` : '300kg remaining',
      daysEst: 60,
      color: '#3B82F6',
    },
    {
      type: 'Long-term',
      label: 'Elite Classification',
      goal: 'Achieve Elite Totals (400 Wilks)',
      progress: wilksScore > 0 ? Math.min(Math.round((wilksScore / 400) * 100), 100) : 0,
      milestone: wilksScore > 0 && wilksScore < 400 ? `${Math.round(400 - wilksScore)} Wilks remaining` : 'Elite status target',
      daysEst: 180,
      color: '#A855F7',
    },
  ];

  const achievementsList = [
    { id: 'a1', icon: <Trophy size={20} />,    label: 'First PR',         desc: 'Set your first personal record',      earned: totalPR > 0,  earnedDate: workouts.length > 0 ? new Date(workouts[workouts.length - 1].date).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : undefined, color: '#F59E0B' },
    { id: 'a2', icon: <Flame size={20} />,     label: 'On Fire',          desc: '3-day training streak',               earned: streakValue >= 3,  color: '#EF4444' },
    { id: 'a3', icon: <Zap size={20} />,       label: 'Power Surge',      desc: 'Logged 10 workouts',                 earned: workouts.length >= 10, color: '#F59E0B' },
    { id: 'a4', icon: <Star size={20} />,      label: 'Iron Will',        desc: 'Logged 30 workouts',                 earned: workouts.length >= 30, color: '#6366F1' },
    { id: 'a5', icon: <Shield size={20} />,    label: 'Battle Tested',    desc: 'Logged 5 workouts',                  earned: workouts.length >= 5,  color: '#8B5CF6' },
    { id: 'a6', icon: <Medal size={20} />,     label: 'Century Club',     desc: 'Squat 100kg for the first time',      earned: squatPR >= 100, color: '#F59E0B' },
    { id: 'a7', icon: <BarChart3 size={20} />, label: 'Volume King',      desc: 'Log 50,000kg total volume',          earned: totalVolume >= 50000, color: '#F59E0B' },
    { id: 'a8', icon: <Award size={20} />,     label: 'Elite Status',     desc: 'Achieve elite classification (400 Wilks)', earned: wilksScore >= 400, color: '#F59E0B' },
    { id: 'a9', icon: <Target size={20} />,    label: 'Goal Crusher',     desc: 'Log your first workout session',      earned: workouts.length >= 1, color: '#F59E0B' },
  ];

  const earnedCount = achievementsList.filter(a => a.earned).length;
  const recentAchievement = achievementsList.filter(a => a.earned).pop() || null;

  const getRecentWorkoutsFormatted = () => {
    return workouts.slice(0, 5).map(w => {
      const d = new Date(w.date);
      const dateString = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      
      let vol = 0;
      let topLiftWeight = 0;
      let topLiftName = "";
      w.logs.forEach((log: any) => {
        vol += (log.weight || 0) * (log.reps || 0);
        if (log.weight > topLiftWeight) {
          topLiftWeight = log.weight;
          topLiftName = `${log.weight}kg ${log.exerciseName}`;
        }
      });
      
      return {
        date: dateString,
        session: w.name || "Logged Session",
        volume: `${vol.toLocaleString()}kg`,
        topLift: topLiftName || "None"
      };
    });
  };
  
  const recentWorkouts = getRecentWorkoutsFormatted();
  const initial = (user.name || 'A').charAt(0).toUpperCase();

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
      <div className="min-h-screen" style={{ background: '#050505' }}>

        {/* ── HERO BANNER */}
        <div className="relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0A0A0C 0%, #050505 100%)' }}>
          {/* radial glow */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: 'radial-gradient(ellipse 800px 400px at 50% -50%, rgba(245,158,11,0.12) 0%, transparent 70%)',
          }} />
          {/* decorative grid */}
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: 'linear-gradient(rgba(245,158,11,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.3) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }} />

          <div className="relative max-w-6xl mx-auto px-6 pt-14 pb-10">
            {/* edit button top-right */}
            <button
              onClick={() => setEditOpen(true)}
              className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 rounded-xl font-display font-bold text-xs tracking-widest transition-all hover:brightness-110 active:scale-95"
              style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)' }}
            >
              <Edit3 size={14} />
              EDIT PROFILE
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
              {/* avatar */}
              <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                className="relative flex-shrink-0"
              >
                <div className="w-24 h-24 rounded-full flex items-center justify-center font-display font-black text-4xl text-white"
                     style={{
                       background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                       boxShadow: '0 0 0 4px rgba(245,158,11,0.25), 0 0 40px rgba(245,158,11,0.3)',
                     }}>
                  {initial}
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
                     style={{ background: '#F59E0B', border: '2px solid #050505' }}>
                  <CheckCircle size={14} color="#fff" />
                </div>
              </motion.div>

              {/* name + badges */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="flex flex-col gap-3 text-center sm:text-left"
              >
                <h1 className="font-display font-black text-white leading-none"
                    style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
                  {user.name || "Athlete"}
                </h1>

                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <span className="px-3 py-1 rounded-full font-mono text-xs tracking-widest font-bold"
                        style={{ background: 'rgba(245,158,11,0.18)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.35)' }}>
                    {user.lifterType || "ATHLETE"}
                  </span>
                  <span className="px-3 py-1 rounded-full font-mono text-xs tracking-widest"
                        style={{ background: 'rgba(255,255,255,0.06)', color: '#8E8E93', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <Dumbbell size={10} className="inline mr-1" />
                    {workouts.length > 0 ? `${workouts.length} SESSIONS ACTIVE` : "0 SESSIONS ACTIVE"}
                  </span>
                  <span className="px-3 py-1 rounded-full font-mono text-xs tracking-widest"
                        style={{ background: 'rgba(255,255,255,0.06)', color: '#8E8E93', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {user.experienceLevel || "INTERMEDIATE"}
                  </span>
                </div>

                <div className="flex gap-4 justify-center sm:justify-start">
                  {user.location && (
                    <span className="flex items-center gap-1 font-mono text-xs" style={{ color: '#8E8E93' }}>
                      <MapPin size={11} /> {user.location}
                    </span>
                  )}
                  <span className="flex items-center gap-1 font-mono text-xs" style={{ color: '#8E8E93' }}>
                    <Calendar size={11} /> Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : 'June 2026'}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* ── CONTENT */}
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col gap-12">

          {/* ── STATS OVERVIEW */}
          <section>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: <Dumbbell size={20} />, value: workouts.length,     label: 'Total Workouts Logged', color: '#F59E0B' },
                { icon: <Calendar size={20} />, value: getTrainingDaysThisMonth(), label: 'Training Days This Month', color: '#3B82F6' },
                { icon: <Trophy size={20} />,   value: getPRCount(),      label: 'Personal Records Set', color: '#F59E0B' },
                { icon: <Flame size={20} />,    value: `${streakValue} day${streakValue === 1 ? '' : 's'}`, label: 'Current Streak', color: '#EF4444' },
              ].map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  <StatCard {...s} />
                </motion.div>
              ))}
            </div>
          </section>

          {/* ── PR SHOWCASE */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display font-black text-white text-xl tracking-wide">PR SHOWCASE</h2>
                <p className="font-mono text-xs mt-0.5" style={{ color: '#8E8E93' }}>Current personal records vs goals</p>
              </div>
              <div className="px-3 py-1 rounded-lg font-mono text-xs" style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B' }}>
                Powerlifting Big 3
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {dynamicPRs.map((pr, i) => (
                <motion.div key={pr.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}>
                  <RingGauge pr={pr} />
                </motion.div>
              ))}
            </div>
          </section>

          {/* ── GOAL TRACKER */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display font-black text-white text-xl tracking-wide">GOAL TRACKER</h2>
                <p className="font-mono text-xs mt-0.5" style={{ color: '#8E8E93' }}>Your training objectives</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {goals.map((g, i) => (
                <motion.div
                  key={g.type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-panel p-6 flex flex-col gap-4 hover:scale-[1.02] transition-transform duration-200"
                  style={{ border: `1px solid ${g.color}22` }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-widest uppercase px-2.5 py-1 rounded-md"
                          style={{ background: `${g.color}18`, color: g.color }}>
                      {g.type}
                    </span>
                    <Target size={16} style={{ color: g.color }} />
                  </div>

                  <div>
                    <p className="font-display font-bold text-white text-lg leading-tight">{g.label}</p>
                    <p className="font-mono text-xs mt-1" style={{ color: '#8E8E93' }}>{g.goal}</p>
                  </div>

                  {/* progress bar */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs" style={{ color: '#8E8E93' }}>Progress</span>
                      <span className="font-display font-bold text-sm" style={{ color: g.color }}>{g.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <motion.div
                        className="h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${g.progress}%` }}
                        transition={{ duration: 1.2, delay: 0.3 + i * 0.1, ease: [0.34, 1.56, 0.64, 1] }}
                        style={{ background: `linear-gradient(90deg, ${g.color}, ${g.color}99)` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} style={{ color: '#8E8E93' }} />
                      <span className="font-mono text-xs" style={{ color: '#8E8E93' }}>~{g.daysEst} days</span>
                    </div>
                    <span className="font-mono text-xs" style={{ color: g.color }}>{g.milestone}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ── ACHIEVEMENTS */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display font-black text-white text-xl tracking-wide">ACHIEVEMENTS</h2>
                <p className="font-mono text-xs mt-0.5" style={{ color: '#8E8E93' }}>
                  <span style={{ color: '#F59E0B' }}>{earnedCount}</span> / {achievementsList.length} badges earned
                </p>
              </div>
            </div>

            {/* recent achievement highlight */}
            {recentAchievement && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel p-5 mb-5 flex items-center gap-4"
                style={{ border: '1px solid rgba(245,158,11,0.25)', background: 'linear-gradient(135deg, rgba(245,158,11,0.06), transparent)' }}
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                     style={{ background: `${recentAchievement.color}22`, color: recentAchievement.color }}>
                  {recentAchievement.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-mono text-xs tracking-widest px-2 py-0.5 rounded" style={{ background: 'rgba(245,158,11,0.15)', color: '#F59E0B' }}>RECENT ACHIEVEMENT</span>
                  </div>
                  <p className="font-display font-bold text-white">{recentAchievement.label}</p>
                  <p className="font-mono text-xs mt-0.5" style={{ color: '#8E8E93' }}>{recentAchievement.desc}{recentAchievement.earnedDate ? ` · ${recentAchievement.earnedDate}` : ''}</p>
                </div>
                <Star size={20} style={{ color: '#F59E0B' }} />
              </motion.div>
            )}

            {/* badge grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-9 gap-3">
              {achievementsList.map((ach, i) => (
                <motion.div
                  key={ach.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  title={`${ach.label}: ${ach.desc}`}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl cursor-default transition-all duration-200 hover:scale-110"
                  style={{
                     background: ach.earned ? `${ach.color}15` : 'rgba(255,255,255,0.03)',
                     border: `1px solid ${ach.earned ? `${ach.color}35` : 'rgba(255,255,255,0.05)'}`,
                     opacity: ach.earned ? 1 : 0.45,
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                       style={{
                         background: ach.earned ? `${ach.color}25` : 'rgba(255,255,255,0.05)',
                         color: ach.earned ? ach.color : '#4B5563',
                       }}>
                    {ach.earned ? ach.icon : <Lock size={16} />}
                  </div>
                  <p className="font-mono text-[9px] text-center leading-tight"
                     style={{ color: ach.earned ? '#E5E5EA' : '#4B5563' }}>
                    {ach.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* ── TRAINING HISTORY */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display font-black text-white text-xl tracking-wide">TRAINING HISTORY</h2>
                <p className="font-mono text-xs mt-0.5" style={{ color: '#8E8E93' }}>Recent sessions</p>
              </div>
              <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg font-mono text-xs tracking-widest transition-all hover:brightness-110"
                style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)' }}
              >
                VIEW ALL <ChevronRight size={14} />
              </button>
            </div>

            {recentWorkouts.length > 0 ? (
              <div className="glass-panel overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                {recentWorkouts.map((w, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.025] transition-colors cursor-pointer group"
                    style={{ borderBottom: i < recentWorkouts.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                  >
                    {/* date */}
                    <div className="w-14 flex-shrink-0 text-center">
                      <span className="font-mono text-xs font-bold" style={{ color: '#F59E0B' }}>{w.date}</span>
                    </div>

                    {/* icon */}
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                         style={{ background: 'rgba(245,158,11,0.1)' }}>
                      <Dumbbell size={16} style={{ color: '#F59E0B' }} />
                    </div>

                    {/* session name */}
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-sm text-white truncate">{w.session}</p>
                      <p className="font-mono text-xs mt-0.5 truncate" style={{ color: '#8E8E93' }}>Top lift: {w.topLift}</p>
                    </div>

                    {/* volume */}
                    <div className="text-right flex-shrink-0">
                      <p className="font-display font-bold text-sm text-white">{w.volume}</p>
                      <p className="font-mono text-xs" style={{ color: '#8E8E93' }}>volume</p>
                    </div>

                    {/* chevron */}
                    <ChevronRight size={16} style={{ color: '#8E8E93' }} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center glass-panel border border-white/5 rounded-2xl flex flex-col items-center justify-center">
                <Dumbbell className="w-8 h-8 text-zinc-600 mb-2 animate-pulse" />
                <span className="font-mono text-xs text-pure-white uppercase tracking-wider">No Logged Sessions</span>
                <span className="font-sans text-[10px] text-titanium-silver mt-1 max-w-[280px]">
                  Your training history is clean. Complete and log a workout session in the Coach page to see it here.
                </span>
              </div>
            )}
          </section>

          {/* bottom padding */}
          <div className="h-8" />
        </div>

        {/* ── EDIT MODAL */}
        <EditModal open={editOpen} user={user} onClose={() => setEditOpen(false)} onSave={handleSave} />

        {/* ── TOAST */}
        <Toast show={toast} msg={toastMsg} />
      </div>
    </NavigationShell>
  );
}
