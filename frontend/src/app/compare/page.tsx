'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend
} from 'recharts'
import { CheckCircle2, XCircle, Zap, ChevronDown, Swords } from 'lucide-react'
import NavigationShell from '../../components/NavigationShell'

// ─── Exercise Database ────────────────────────────────────────────────────────
const exerciseDatabase = [
  {
    id: 'bench', name: 'Barbell Bench Press', category: 'CHEST',
    strength: 95, hypertrophy: 80, skill: 70, injuryRisk: 60, beginnerFriendly: 65,
    description: 'King of upper body pressing. Unmatched strength development for chest, front delts, and triceps.',
    pros: ['Maximum load potential', 'Bilateral strength', 'Competition standard'],
    cons: ['Shoulder stress at high loads', 'Requires spotter', 'Technique-dependent'],
  },
  {
    id: 'db-press', name: 'Dumbbell Bench Press', category: 'CHEST',
    strength: 70, hypertrophy: 90, skill: 55, injuryRisk: 35, beginnerFriendly: 80,
    description: 'Superior range of motion and unilateral development. Excellent hypertrophy stimulus.',
    pros: ['Greater ROM', 'Independent arm movement', 'Lower injury risk'],
    cons: ['Limited max load', 'Harder to progress linearly', 'Setup difficulty at heavy weights'],
  },
  {
    id: 'squat', name: 'Barbell Back Squat', category: 'LEGS',
    strength: 98, hypertrophy: 85, skill: 85, injuryRisk: 65, beginnerFriendly: 55,
    description: 'The king of all exercises. Maximum lower body strength and muscle development.',
    pros: ['Highest strength potential', 'Full body stimulus', 'Athletic carryover'],
    cons: ['High technique demand', 'Spinal loading', 'Long learning curve'],
  },
  {
    id: 'leg-press', name: 'Leg Press', category: 'LEGS',
    strength: 75, hypertrophy: 80, skill: 30, injuryRisk: 40, beginnerFriendly: 90,
    description: 'Controlled quad development without spinal loading. Excellent volume accumulation tool.',
    pros: ['Easy to learn', 'High volume capacity', 'Knee-friendly'],
    cons: ['Limited athletic transfer', 'No core engagement', 'False strength numbers'],
  },
  {
    id: 'deadlift', name: 'Conventional Deadlift', category: 'BACK',
    strength: 100, hypertrophy: 80, skill: 80, injuryRisk: 70, beginnerFriendly: 60,
    description: 'The ultimate test of raw strength. Full posterior chain development.',
    pros: ['Maximum weight moved', 'Full body tension', 'Grip strength'],
    cons: ['CNS demanding', 'Injury risk if form breaks', 'Slow to recover from'],
  },
  {
    id: 'rdl', name: 'Romanian Deadlift', category: 'BACK',
    strength: 70, hypertrophy: 90, skill: 60, injuryRisk: 40, beginnerFriendly: 70,
    description: 'Superior hamstring hypertrophy with controlled eccentric. Safer posterior chain builder.',
    pros: ['Great hamstring stretch', 'Lower back friendly', 'High hypertrophy signal'],
    cons: ['Limited max load', 'Proprioception required', 'Not competition legal'],
  },
  {
    id: 'ohp', name: 'Overhead Press', category: 'SHOULDERS',
    strength: 85, hypertrophy: 80, skill: 75, injuryRisk: 55, beginnerFriendly: 60,
    description: 'The definitive shoulder strength builder. Unmatched overhead pushing capacity.',
    pros: ['Full shoulder development', 'Core stability', 'Athletic pressing'],
    cons: ['Limited load vs bench', 'Shoulder mobility required', 'Spinal compression'],
  },
  {
    id: 'lat-pulldown', name: 'Lat Pulldown', category: 'BACK',
    strength: 65, hypertrophy: 88, skill: 45, injuryRisk: 30, beginnerFriendly: 85,
    description: 'Controlled lat development. Perfect for back width without pullup strength.',
    pros: ['Easy progression', 'Full ROM control', 'Beginner accessible'],
    cons: ['Less functional than pullup', 'Machine dependent', 'Lower strength ceiling'],
  },
]

type Exercise = typeof exerciseDatabase[number]

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getRadarData(ex1: Exercise, ex2: Exercise) {
  return [
    { axis: 'Strength',     ex1: ex1.strength,              ex2: ex2.strength },
    { axis: 'Hypertrophy',  ex1: ex1.hypertrophy,           ex2: ex2.hypertrophy },
    { axis: 'Skill Req',    ex1: ex1.skill,                 ex2: ex2.skill },
    { axis: 'Safety',       ex1: 100 - ex1.injuryRisk,      ex2: 100 - ex2.injuryRisk },
    { axis: 'Beginner',     ex1: ex1.beginnerFriendly,      ex2: ex2.beginnerFriendly },
  ]
}

function generateVerdict(ex1: Exercise, ex2: Exercise): string {
  const winner = (metric: keyof Exercise) =>
    (ex1[metric] as number) >= (ex2[metric] as number) ? ex1.name : ex2.name

  const strengthWinner   = winner('strength')
  const hypertrophyWinner = winner('hypertrophy')
  const saferOne = (100 - ex1.injuryRisk) >= (100 - ex2.injuryRisk) ? ex1.name : ex2.name
  const beginnerOne = winner('beginnerFriendly')

  if (strengthWinner === hypertrophyWinner) {
    return `${strengthWinner} dominates both strength and hypertrophy metrics. ${saferOne} carries a lower injury profile, making it the safer long-term pick.`
  }
  return `For pure strength, choose ${strengthWinner}. For maximum hypertrophy stimulus, ${hypertrophyWinner} wins. ${beginnerOne} is the more beginner-friendly entry point.`
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ExerciseSelector({
  value, onChange, label, color,
}: {
  value: Exercise; onChange: (e: Exercise) => void; label: string; color: string
}) {
  return (
    <div className="selector-wrapper" style={{ flex: 1 }}>
      <p className="selector-label">{label}</p>
      <div className="selector-box" style={{ borderColor: color }}>
        <select
          value={value.id}
          onChange={e => {
            const found = exerciseDatabase.find(x => x.id === e.target.value)
            if (found) onChange(found)
          }}
          className="selector-select"
          aria-label={label}
        >
          {exerciseDatabase.map(ex => (
            <option key={ex.id} value={ex.id}>{ex.name}</option>
          ))}
        </select>
        <ChevronDown size={16} color={color} className="selector-chevron" />
      </div>
      <p className="selector-category" style={{ color }}>{value.category}</p>
      <p className="selector-desc">{value.description}</p>
    </div>
  )
}

function MetricBar({
  label, val1, val2, animate,
}: {
  label: string; val1: number; val2: number; animate: boolean
}) {
  const [widths, setWidths] = useState({ w1: 0, w2: 0 })
  useEffect(() => {
    if (animate) {
      const timer = setTimeout(() => setWidths({ w1: val1, w2: val2 }), 80)
      return () => clearTimeout(timer)
    }
    setWidths({ w1: val1, w2: val2 })
  }, [val1, val2, animate])

  return (
    <div className="metric-row">
      <span className="metric-score metric-score-left" style={{ color: '#F59E0B' }}>{val1}</span>
      <div className="metric-bar-track metric-bar-track-left">
        <div
          className="metric-bar-fill metric-bar-fill-left"
          style={{ width: `${widths.w1}%`, background: '#F59E0B' }}
        />
      </div>
      <span className="metric-label">{label}</span>
      <div className="metric-bar-track metric-bar-track-right">
        <div
          className="metric-bar-fill metric-bar-fill-right"
          style={{ width: `${widths.w2}%`, background: '#3B82F6' }}
        />
      </div>
      <span className="metric-score metric-score-right" style={{ color: '#3B82F6' }}>{val2}</span>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ComparePage() {
  const [ex1, setEx1] = useState<Exercise>(exerciseDatabase[0])
  const [ex2, setEx2] = useState<Exercise>(exerciseDatabase[1])
  const [animateBars, setAnimateBars] = useState(false)

  // Re-trigger bar animation whenever exercises change
  useEffect(() => {
    setAnimateBars(false)
    const t = setTimeout(() => setAnimateBars(true), 50)
    return () => clearTimeout(t)
  }, [ex1, ex2])

  const radarData = getRadarData(ex1, ex2)
  const verdict   = generateVerdict(ex1, ex2)

  const metrics = [
    { label: 'STRENGTH POTENTIAL',  val1: ex1.strength,        val2: ex2.strength },
    { label: 'HYPERTROPHY SCORE',   val1: ex1.hypertrophy,     val2: ex2.hypertrophy },
    { label: 'SKILL REQUIREMENT',   val1: ex1.skill,           val2: ex2.skill },
    { label: 'INJURY RISK',         val1: ex1.injuryRisk,      val2: ex2.injuryRisk },
    { label: 'BEGINNER FRIENDLY',   val1: ex1.beginnerFriendly, val2: ex2.beginnerFriendly },
  ]

  return (
    <NavigationShell>
      <style>{`
        /* ── Page root ── */
        .compare-root {
          min-height: 100vh;
          background: #050505;
          padding: 40px 24px 80px;
          max-width: 1100px;
          margin: 0 auto;
        }

        /* ── Header ── */
        .compare-header { text-align: center; margin-bottom: 56px; }
        .compare-title {
          font-family: var(--font-display, 'Bebas Neue', sans-serif);
          font-size: clamp(2.4rem, 6vw, 4.5rem);
          letter-spacing: 0.12em;
          color: #E5E5EA;
          line-height: 1;
          margin: 0 0 12px;
        }
        .compare-title span { color: #F59E0B; }
        .compare-subtitle {
          font-family: var(--font-mono, 'JetBrains Mono', monospace);
          font-size: 0.72rem;
          letter-spacing: 0.22em;
          color: #8E8E93;
          text-transform: uppercase;
        }
        .compare-divider {
          width: 80px; height: 2px;
          background: linear-gradient(90deg, transparent, #F59E0B, transparent);
          margin: 18px auto 0;
        }

        /* ── Selector row ── */
        .selector-row {
          display: flex;
          align-items: flex-start;
          gap: 0;
          margin-bottom: 48px;
        }
        .vs-separator {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 0 20px;
          min-width: 80px;
          margin-top: 28px;
        }
        .vs-text {
          font-family: var(--font-display, 'Bebas Neue', sans-serif);
          font-size: 2.6rem;
          letter-spacing: 0.1em;
          background: linear-gradient(135deg, #F59E0B, #3B82F6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          filter: drop-shadow(0 0 16px rgba(245, 158, 11, 0.5));
        }
        .vs-line {
          width: 2px;
          height: 40px;
          background: linear-gradient(180deg, #F59E0B, #3B82F6);
          opacity: 0.4;
          margin: 4px 0;
        }

        .selector-wrapper { display: flex; flex-direction: column; gap: 10px; }
        .selector-label {
          font-family: var(--font-mono, monospace);
          font-size: 0.65rem;
          letter-spacing: 0.2em;
          color: #8E8E93;
          text-transform: uppercase;
          margin: 0;
        }
        .selector-box {
          position: relative;
          border: 1.5px solid #F59E0B;
          border-radius: 10px;
          background: rgba(245, 158, 11, 0.04);
          transition: box-shadow 0.2s;
        }
        .selector-box:focus-within {
          box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.18), 0 0 24px rgba(245, 158, 11, 0.12);
        }
        .selector-select {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: #E5E5EA;
          font-family: var(--font-sans, sans-serif);
          font-size: 1rem;
          font-weight: 600;
          padding: 14px 44px 14px 16px;
          appearance: none;
          cursor: pointer;
        }
        .selector-select option { background: #121214; color: #E5E5EA; }
        .selector-chevron {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
        }
        .selector-category {
          font-family: var(--font-mono, monospace);
          font-size: 0.62rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          margin: 0;
          font-weight: 600;
        }
        .selector-desc {
          font-size: 0.82rem;
          color: #8E8E93;
          line-height: 1.55;
          margin: 0;
          min-height: 52px;
        }

        /* ── Section title ── */
        .section-title {
          font-family: var(--font-mono, monospace);
          font-size: 0.65rem;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #F59E0B;
          margin: 0 0 20px;
        }

        /* ── Radar card ── */
        .radar-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 32px 24px;
          margin-bottom: 32px;
          backdrop-filter: blur(12px);
        }
        .radar-legend {
          display: flex;
          justify-content: center;
          gap: 32px;
          margin-top: 16px;
        }
        .radar-legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          color: #E5E5EA;
          font-family: var(--font-mono, monospace);
          font-weight: 600;
          letter-spacing: 0.05em;
        }
        .radar-legend-dot {
          width: 12px; height: 12px;
          border-radius: 50%;
        }

        /* ── Metric bars card ── */
        .metrics-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 32px 24px;
          margin-bottom: 32px;
          backdrop-filter: blur(12px);
        }
        .metric-row {
          display: grid;
          grid-template-columns: 36px 1fr 180px 1fr 36px;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }
        .metric-row:last-child { margin-bottom: 0; }
        .metric-score {
          font-family: var(--font-mono, monospace);
          font-size: 0.78rem;
          font-weight: 700;
          text-align: center;
        }
        .metric-score-left { text-align: right; }
        .metric-score-right { text-align: left; }
        .metric-label {
          font-family: var(--font-mono, monospace);
          font-size: 0.6rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: #8E8E93;
          text-align: center;
          white-space: nowrap;
        }
        .metric-bar-track {
          height: 6px;
          background: rgba(255,255,255,0.06);
          border-radius: 99px;
          overflow: hidden;
        }
        .metric-bar-track-left { direction: rtl; }
        .metric-bar-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 0.7s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .metric-bar-fill-left { float: left; }
        .metric-bar-fill-right { float: left; }

        /* ── Pros/cons row ── */
        .proscons-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 32px;
        }
        .proscons-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 24px;
          backdrop-filter: blur(12px);
        }
        .proscons-exercise-name {
          font-family: var(--font-display, 'Bebas Neue', sans-serif);
          font-size: 1.25rem;
          letter-spacing: 0.08em;
          color: #E5E5EA;
          margin: 0 0 16px;
        }
        .proscons-section-label {
          font-family: var(--font-mono, monospace);
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          margin: 0 0 8px;
        }
        .proscons-list { list-style: none; padding: 0; margin: 0 0 16px; }
        .proscons-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 6px 0;
          font-size: 0.82rem;
          color: #E5E5EA;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .proscons-item:last-child { border-bottom: none; }
        .proscons-icon { flex-shrink: 0; margin-top: 1px; }

        /* ── Verdict card ── */
        .verdict-card {
          background: linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(10,10,12,0.6) 60%);
          border: 1px solid rgba(245,158,11,0.3);
          border-radius: 16px;
          padding: 32px;
          backdrop-filter: blur(12px);
          position: relative;
          overflow: hidden;
        }
        .verdict-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at top left, rgba(245,158,11,0.1), transparent 60%);
          pointer-events: none;
        }
        .verdict-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }
        .verdict-badge {
          font-family: var(--font-mono, monospace);
          font-size: 0.6rem;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #F59E0B;
          background: rgba(245,158,11,0.12);
          border: 1px solid rgba(245,158,11,0.25);
          border-radius: 4px;
          padding: 4px 10px;
        }
        .verdict-text {
          font-size: 1rem;
          color: #E5E5EA;
          line-height: 1.7;
          margin: 0;
          position: relative;
          z-index: 1;
        }
        .verdict-highlight { color: #F59E0B; font-weight: 600; }

        /* ── Responsive ── */
        @media (max-width: 680px) {
          .selector-row { flex-direction: column; }
          .vs-separator { flex-direction: row; padding: 8px 0; width: 100%; justify-content: center; }
          .vs-line { width: 40px; height: 2px; margin: 0 8px; }
          .metric-row { grid-template-columns: 28px 1fr 120px 1fr 28px; gap: 6px; }
          .metric-label { font-size: 0.52rem; }
          .proscons-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="compare-root">
        {/* ── Header ── */}
        <motion.div
          className="compare-header"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="compare-title">
            LIFT <span>COMPARISON</span> ENGINE
          </h1>
          <p className="compare-subtitle">MOVEMENT INTELLIGENCE // EXERCISE ANALYSIS MATRIX</p>
          <div className="compare-divider" />
        </motion.div>

        {/* ── Dual Selector ── */}
        <motion.div
          className="selector-row"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
        >
          <ExerciseSelector
            label="EXERCISE A"
            value={ex1}
            onChange={setEx1}
            color="#F59E0B"
          />

          <div className="vs-separator">
            <div className="vs-line" />
            <span className="vs-text">VS</span>
            <div className="vs-line" />
          </div>

          <ExerciseSelector
            label="EXERCISE B"
            value={ex2}
            onChange={setEx2}
            color="#3B82F6"
          />
        </motion.div>

        {/* ── Radar Chart ── */}
        <motion.div
          className="radar-card"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <p className="section-title">// PERFORMANCE RADAR</p>
          <ResponsiveContainer width="100%" height={360}>
            <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid stroke="#1C1C1E" strokeWidth={1} />
              <PolarAngleAxis
                dataKey="axis"
                tick={{
                  fill: '#8E8E93',
                  fontSize: 11,
                  fontFamily: 'var(--font-mono, monospace)',
                  letterSpacing: '0.08em',
                }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={false}
                axisLine={false}
              />
              <Radar
                name={ex1.name}
                dataKey="ex1"
                stroke="#F59E0B"
                strokeWidth={2}
                fill="#F59E0B"
                fillOpacity={0.28}
                dot={{ fill: '#F59E0B', r: 3 }}
              />
              <Radar
                name={ex2.name}
                dataKey="ex2"
                stroke="#3B82F6"
                strokeWidth={2}
                fill="#3B82F6"
                fillOpacity={0.28}
                dot={{ fill: '#3B82F6', r: 3 }}
              />
            </RadarChart>
          </ResponsiveContainer>

          <div className="radar-legend">
            <div className="radar-legend-item">
              <div className="radar-legend-dot" style={{ background: '#F59E0B' }} />
              {ex1.name}
            </div>
            <div className="radar-legend-item">
              <div className="radar-legend-dot" style={{ background: '#3B82F6' }} />
              {ex2.name}
            </div>
          </div>
        </motion.div>

        {/* ── Metric Bars ── */}
        <motion.div
          className="metrics-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          <p className="section-title">// METRIC BREAKDOWN</p>

          {/* Column headers */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '36px 1fr 180px 1fr 36px',
            gap: '10px',
            marginBottom: '16px',
          }}>
            <div />
            <p style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.6rem', letterSpacing: '0.15em', color: '#F59E0B', textAlign: 'right', margin: 0 }}>
              {ex1.name.toUpperCase()}
            </p>
            <div />
            <p style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: '0.6rem', letterSpacing: '0.15em', color: '#3B82F6', textAlign: 'left', margin: 0 }}>
              {ex2.name.toUpperCase()}
            </p>
            <div />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${ex1.id}-${ex2.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {metrics.map(m => (
                <MetricBar
                  key={m.label}
                  label={m.label}
                  val1={m.val1}
                  val2={m.val2}
                  animate={animateBars}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* ── Pros & Cons ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
        >
          <p className="section-title">// PROS & CONS ANALYSIS</p>
          <div className="proscons-row">
            {[
              { ex: ex1, color: '#F59E0B' },
              { ex: ex2, color: '#3B82F6' },
            ].map(({ ex, color }) => (
              <div key={ex.id} className="proscons-card" style={{ borderColor: `${color}22` }}>
                <p className="proscons-exercise-name" style={{ color }}>{ex.name}</p>

                <p className="proscons-section-label" style={{ color: '#F59E0B' }}>ADVANTAGES</p>
                <ul className="proscons-list">
                  {ex.pros.map((pro, i) => (
                    <li key={i} className="proscons-item">
                      <CheckCircle2 size={14} color="#F59E0B" className="proscons-icon" />
                      {pro}
                    </li>
                  ))}
                </ul>

                <p className="proscons-section-label" style={{ color: '#EF4444' }}>LIMITATIONS</p>
                <ul className="proscons-list">
                  {ex.cons.map((con, i) => (
                    <li key={i} className="proscons-item">
                      <XCircle size={14} color="#EF4444" className="proscons-icon" />
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Coach Verdict ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.55 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`verdict-${ex1.id}-${ex2.id}`}
              className="verdict-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
            >
              <div className="verdict-header">
                <Zap size={18} color="#F59E0B" />
                <span className="verdict-badge">// COACH VERDICT</span>
                <Swords size={16} color="#8E8E93" style={{ marginLeft: 'auto' }} />
              </div>
              <p className="verdict-text">
                <span className="verdict-highlight">{ex1.name}</span>
                {' '}vs{' '}
                <span style={{ color: '#3B82F6', fontWeight: 600 }}>{ex2.name}</span>
                {' — '}
                {verdict}
              </p>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </NavigationShell>
  )
}
