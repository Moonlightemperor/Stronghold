'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown,
  Medal,
  Trophy,
  Lock,
  Star,
  Zap,
  Shield,
  Target,
  Flame,
  TrendingUp,
  Users,
  ChevronUp,
  ChevronDown,
  Minus,
  Award,
  Dumbbell,
} from 'lucide-react';
import NavigationShell from '../../components/NavigationShell';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Athlete {
  rank: number;
  name: string;
  initials: string;
  type: 'POWERLIFTING' | 'BODYBUILDING' | 'STRENGTH SPORT';
  squat: number;
  bench: number;
  deadlift: number;
  total: number;
  wilks: number;
  trend: 'up' | 'down' | 'same';
  trendDelta?: number;
  isCurrentUser?: boolean;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';
  icon: React.ReactNode;
  unlocked: boolean;
  color: string;
  glowColor: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PODIUM_ATHLETES = [
  {
    rank: 2,
    name: 'ELENA ROSS',
    initials: 'ER',
    wilks: 498,
    total: 487.5,
    color: '#9CA3AF',
    glow: 'rgba(156,163,175,0.3)',
    label: 'SILVER',
  },
  {
    rank: 1,
    name: 'MARCUS STEEL',
    initials: 'MS',
    wilks: 512,
    total: 712.5,
    color: '#F59E0B',
    glow: 'rgba(245,158,11,0.4)',
    label: 'GOLD',
  },
  {
    rank: 3,
    name: 'JAMES FORD',
    initials: 'JF',
    wilks: 487,
    total: 685.0,
    color: '#B45309',
    glow: 'rgba(180,83,9,0.3)',
    label: 'BRONZE',
  },
];

const ALL_ATHLETES: Athlete[] = [
  { rank: 1,  name: 'Marcus Steel',   initials: 'MS', type: 'POWERLIFTING',   squat: 250, bench: 185, deadlift: 277.5, total: 712.5, wilks: 512, trend: 'same' },
  { rank: 2,  name: 'Elena Ross',     initials: 'ER', type: 'POWERLIFTING',   squat: 165, bench: 105, deadlift: 217.5, total: 487.5, wilks: 498, trend: 'up',   trendDelta: 1 },
  { rank: 3,  name: 'James Ford',     initials: 'JF', type: 'STRENGTH SPORT', squat: 240, bench: 175, deadlift: 270,   total: 685.0, wilks: 487, trend: 'down', trendDelta: 2 },
  { rank: 4,  name: 'Priya Nair',     initials: 'PN', type: 'POWERLIFTING',   squat: 175, bench: 110, deadlift: 220,   total: 505.0, wilks: 471, trend: 'up',   trendDelta: 3 },
  { rank: 5,  name: 'Cole Weston',    initials: 'CW', type: 'BODYBUILDING',   squat: 210, bench: 160, deadlift: 255,   total: 625.0, wilks: 459, trend: 'same' },
  { rank: 6,  name: 'Zara Malik',     initials: 'ZM', type: 'POWERLIFTING',   squat: 160, bench: 100, deadlift: 205,   total: 465.0, wilks: 446, trend: 'up',   trendDelta: 1 },
  { rank: 7,  name: 'Devin Cross',    initials: 'DC', type: 'STRENGTH SPORT', squat: 230, bench: 170, deadlift: 260,   total: 660.0, wilks: 432, trend: 'down', trendDelta: 1 },
  { rank: 8,  name: 'You',            initials: 'YO', type: 'POWERLIFTING',   squat: 190, bench: 130, deadlift: 235,   total: 555.0, wilks: 418, trend: 'up',   trendDelta: 4, isCurrentUser: true },
  { rank: 9,  name: 'Sofia Reyes',    initials: 'SR', type: 'BODYBUILDING',   squat: 150, bench:  95, deadlift: 195,   total: 440.0, wilks: 409, trend: 'same' },
  { rank: 10, name: 'Liam Carter',    initials: 'LC', type: 'POWERLIFTING',   squat: 220, bench: 155, deadlift: 250,   total: 625.0, wilks: 401, trend: 'down', trendDelta: 3 },
  { rank: 11, name: 'Aisha Thompson', initials: 'AT', type: 'STRENGTH SPORT', squat: 145, bench:  92, deadlift: 188,   total: 425.0, wilks: 391, trend: 'up',   trendDelta: 2 },
  { rank: 12, name: 'Ryan Blaze',     initials: 'RB', type: 'POWERLIFTING',   squat: 215, bench: 148, deadlift: 242,   total: 605.0, wilks: 382, trend: 'same' },
  { rank: 13, name: 'Mei Lin',        initials: 'ML', type: 'BODYBUILDING',   squat: 140, bench:  90, deadlift: 180,   total: 410.0, wilks: 374, trend: 'down', trendDelta: 1 },
  { rank: 14, name: 'Noah Steele',    initials: 'NS', type: 'STRENGTH SPORT', squat: 205, bench: 142, deadlift: 235,   total: 582.0, wilks: 365, trend: 'up',   trendDelta: 5 },
  { rank: 15, name: 'Kira Volkov',    initials: 'KV', type: 'POWERLIFTING',   squat: 155, bench:  93, deadlift: 200,   total: 448.0, wilks: 352, trend: 'same' },
];

const FILTER_TABS = ['ALL', 'POWERLIFTING', 'BODYBUILDING', 'STRENGTH SPORT'] as const;
type FilterTab = typeof FILTER_TABS[number];

const TICKER_ITEMS = [
  '🏋️ STRONGEST SQUAT THIS WEEK: 280KG — DEVIN CROSS',
  '📈 MOST IMPROVED: +15KG ON BENCH — NOAH STEELE',
  '🔥 NEW WILKS RECORD: 512 — MARCUS STEEL',
  '🎯 DEADLIFT OF THE WEEK: 277.5KG — MARCUS STEEL',
  '⚡ RISING STAR: PRIYA NAIR CLIMBS 3 RANKS',
  '🏆 MONTHLY CHAMPION: MARCUS STEEL — 712.5KG TOTAL',
  '💪 TOTAL LIFT MILESTONE: COMMUNITY REACHED 500,000KG',
];

// ─── Achievement Badges ───────────────────────────────────────────────────────

function getBadges(): Badge[] {
  return [
    {
      id: 'iron-beginner',
      name: 'IRON BEGINNER',
      description: 'First 100kg lift',
      rarity: 'common',
      icon: <Dumbbell size={20} />,
      unlocked: true,
      color: '#6B7280',
      glowColor: 'rgba(107,114,128,0.5)',
    },
    {
      id: 'century-squatter',
      name: 'CENTURY SQUATTER',
      description: '100kg squat achieved',
      rarity: 'uncommon',
      icon: <Target size={20} />,
      unlocked: true,
      color: '#B45309',
      glowColor: 'rgba(180,83,9,0.5)',
    },
    {
      id: 'double-bw',
      name: 'DOUBLE BODYWEIGHT',
      description: '2× BW deadlift',
      rarity: 'rare',
      icon: <TrendingUp size={20} />,
      unlocked: true,
      color: '#9CA3AF',
      glowColor: 'rgba(156,163,175,0.5)',
    },
    {
      id: 'elite-bench',
      name: 'ELITE BENCH',
      description: '1.5× BW bench press',
      rarity: 'rare',
      icon: <Star size={20} />,
      unlocked: false,
      color: '#F59E0B',
      glowColor: 'rgba(245,158,11,0.5)',
    },
    {
      id: 'pl-total',
      name: 'POWERLIFTING TOTAL',
      description: '500kg total achieved',
      rarity: 'epic',
      icon: <Trophy size={20} />,
      unlocked: false,
      color: '#F59E0B',
      glowColor: 'rgba(245,158,11,0.5)',
    },
    {
      id: 'iron-elite',
      name: 'IRON ELITE',
      description: '650kg total achieved',
      rarity: 'legendary',
      icon: <Shield size={20} />,
      unlocked: false,
      color: '#A855F7',
      glowColor: 'rgba(168,85,247,0.5)',
    },
    {
      id: 'wilks-warrior',
      name: 'WILKS WARRIOR',
      description: '400+ Wilks score',
      rarity: 'legendary',
      icon: <Flame size={20} />,
      unlocked: false,
      color: '#F59E0B',
      glowColor: 'rgba(245,158,11,0.6)',
    },
    {
      id: 'the-stronghold',
      name: 'THE STRONGHOLD',
      description: 'Platform champion',
      rarity: 'mythic',
      icon: <Crown size={20} />,
      unlocked: false,
      color: '#F59E0B',
      glowColor: 'rgba(245,158,11,0.7)',
    },
  ];
}

// ─── Helper Components ────────────────────────────────────────────────────────

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span style={{ color: '#F59E0B', fontWeight: 700 }} className="font-mono text-lg">#1</span>;
  if (rank === 2) return <span style={{ color: '#9CA3AF', fontWeight: 700 }} className="font-mono text-lg">#2</span>;
  if (rank === 3) return <span style={{ color: '#B45309', fontWeight: 700 }} className="font-mono text-lg">#3</span>;
  return <span className="font-mono text-base" style={{ color: '#8E8E93' }}>#{rank}</span>;
}

function TrendIndicator({ trend, delta }: { trend: Athlete['trend']; delta?: number }) {
  if (trend === 'up') return (
    <span className="flex items-center gap-0.5" style={{ color: '#F59E0B', fontSize: '0.75rem' }}>
      <ChevronUp size={14} />{delta && <span className="font-mono">{delta}</span>}
    </span>
  );
  if (trend === 'down') return (
    <span className="flex items-center gap-0.5" style={{ color: '#EF4444', fontSize: '0.75rem' }}>
      <ChevronDown size={14} />{delta && <span className="font-mono">{delta}</span>}
    </span>
  );
  return <Minus size={14} style={{ color: '#8E8E93' }} />;
}

function TypePill({ type }: { type: Athlete['type'] }) {
  const map: Record<Athlete['type'], { bg: string; color: string; short: string }> = {
    'POWERLIFTING':   { bg: 'rgba(245,158,11,0.12)',  color: '#F59E0B', short: 'PL' },
    'BODYBUILDING':   { bg: 'rgba(168,85,247,0.12)',  color: '#A855F7', short: 'BB' },
    'STRENGTH SPORT': { bg: 'rgba(245,158,11,0.12)',  color: '#F59E0B', short: 'SS' },
  };
  const s = map[type];
  return (
    <span
      className="font-mono text-xs px-2 py-0.5 rounded"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.color}33` }}
    >
      {s.short}
    </span>
  );
}

function RarityLabel({ rarity }: { rarity: Badge['rarity'] }) {
  const map: Record<Badge['rarity'], string> = {
    common: '#6B7280',
    uncommon: '#B45309',
    rare: '#9CA3AF',
    epic: '#F59E0B',
    legendary: '#F59E0B',
    mythic: '#A855F7',
  };
  return (
    <span className="font-mono text-xs uppercase" style={{ color: map[rarity] }}>
      {rarity}
    </span>
  );
}

// ─── Podium Section ───────────────────────────────────────────────────────────

function PodiumSection() {
  const heights = { 1: 180, 2: 130, 3: 100 };
  const order = [PODIUM_ATHLETES[0], PODIUM_ATHLETES[1], PODIUM_ATHLETES[2]]; // 2nd, 1st, 3rd

  return (
    <div className="glass-panel rounded-2xl p-8 mb-8">
      <div className="flex items-end justify-center gap-4" style={{ minHeight: 340 }}>
        {order.map((athlete, i) => {
          const isFirst = athlete.rank === 1;
          const pedH = heights[athlete.rank as 1 | 2 | 3];
          return (
            <motion.div
              key={athlete.rank}
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, duration: 0.6, ease: 'easeOut' }}
            >
              {/* Crown for 1st */}
              {isFirst && (
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="mb-2"
                >
                  <Crown size={32} fill="#F59E0B" style={{ color: '#F59E0B', filter: 'drop-shadow(0 0 12px #F59E0B)' }} />
                </motion.div>
              )}

              {/* Avatar */}
              <motion.div
                whileHover={{ scale: 1.08 }}
                className="rounded-full flex items-center justify-center font-display font-bold mb-3 relative"
                style={{
                  width: isFirst ? 88 : 72,
                  height: isFirst ? 88 : 72,
                  fontSize: isFirst ? '1.4rem' : '1.1rem',
                  background: `radial-gradient(circle at 30% 30%, ${athlete.color}55, ${athlete.color}22)`,
                  border: `2px solid ${athlete.color}`,
                  boxShadow: `0 0 ${isFirst ? '32px' : '16px'} ${athlete.glow}, inset 0 1px 0 ${athlete.color}66`,
                  color: athlete.color,
                }}
              >
                {athlete.initials}
                {isFirst && (
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{ boxShadow: `0 0 40px ${athlete.glow}`, borderRadius: '50%' }}
                  />
                )}
              </motion.div>

              {/* Name & Stats */}
              <div className="text-center mb-3" style={{ maxWidth: 120 }}>
                <p className="font-display font-bold text-sm mb-0.5" style={{ color: athlete.color, letterSpacing: '0.08em' }}>
                  {athlete.name}
                </p>
                <p className="font-mono text-xs mb-0.5" style={{ color: '#E5E5EA' }}>
                  WILKS <span style={{ color: athlete.color }}>{athlete.wilks}</span>
                </p>
                <p className="font-mono text-xs" style={{ color: '#8E8E93' }}>
                  {athlete.total}KG
                </p>
              </div>

              {/* Pedestal */}
              <div
                className="flex items-center justify-center w-28 rounded-t-lg font-display font-bold text-sm"
                style={{
                  height: pedH,
                  background: `linear-gradient(180deg, ${athlete.color}22 0%, ${athlete.color}08 100%)`,
                  border: `1px solid ${athlete.color}44`,
                  borderBottom: 'none',
                  color: athlete.color,
                  boxShadow: `inset 0 1px 0 ${athlete.color}44`,
                  letterSpacing: '0.1em',
                  writingMode: 'vertical-rl',
                  textOrientation: 'mixed',
                  transform: 'rotate(180deg)',
                }}
              >
                {athlete.label}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Rankings Table ───────────────────────────────────────────────────────────

function RankingsTable({ athletes }: { athletes: Athlete[] }) {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden mb-8">
      {/* Table Header */}
      <div
        className="grid font-mono text-xs uppercase px-6 py-3"
        style={{
          gridTemplateColumns: '60px 1fr 60px 80px 80px 90px 90px 70px 70px',
          color: '#8E8E93',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(255,255,255,0.02)',
          letterSpacing: '0.1em',
        }}
      >
        <span>RANK</span>
        <span>ATHLETE</span>
        <span>TYPE</span>
        <span className="text-right">SQUAT</span>
        <span className="text-right">BENCH</span>
        <span className="text-right">DEADLIFT</span>
        <span className="text-right">TOTAL</span>
        <span className="text-right">WILKS</span>
        <span className="text-center">BADGE</span>
      </div>

      {/* Rows */}
      {athletes.map((a, idx) => {
        const isGold   = a.rank === 1;
        const isSilver = a.rank === 2;
        const isBronze = a.rank === 3;
        const isUser   = a.isCurrentUser;

        let rowBg = idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent';
        if (isGold)   rowBg = 'rgba(245,158,11,0.06)';
        if (isSilver) rowBg = 'rgba(156,163,175,0.06)';
        if (isBronze) rowBg = 'rgba(180,83,9,0.06)';
        if (isUser)   rowBg = 'rgba(245,158,11,0.06)';

        return (
          <motion.div
            key={a.rank}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.04, duration: 0.4 }}
            whileHover={{ background: 'rgba(245,158,11,0.04)', transition: { duration: 0.15 } }}
            className="grid items-center px-6 py-3 cursor-default relative"
            style={{
              gridTemplateColumns: '60px 1fr 60px 80px 80px 90px 90px 70px 70px',
              background: rowBg,
              borderBottom: '1px solid rgba(255,255,255,0.04)',
              borderLeft: isUser ? '3px solid #F59E0B' : '3px solid transparent',
            }}
          >
            {/* Rank */}
            <div className="flex items-center gap-2">
              <RankBadge rank={a.rank} />
              <TrendIndicator trend={a.trend} delta={a.trendDelta} />
            </div>

            {/* Athlete */}
            <div className="flex items-center gap-3">
              <div
                className="rounded-full flex items-center justify-center font-mono text-xs font-bold flex-shrink-0"
                style={{
                  width: 34,
                  height: 34,
                  background: isUser
                    ? 'rgba(245,158,11,0.2)'
                    : isGold
                    ? 'rgba(245,158,11,0.15)'
                    : isSilver
                    ? 'rgba(156,163,175,0.15)'
                    : isBronze
                    ? 'rgba(180,83,9,0.15)'
                    : 'rgba(255,255,255,0.08)',
                  border: `1px solid ${isUser ? '#F59E0B' : isGold ? '#F59E0B' : isSilver ? '#9CA3AF' : isBronze ? '#B45309' : 'rgba(255,255,255,0.12)'}`,
                  color: isUser ? '#F59E0B' : isGold ? '#F59E0B' : isSilver ? '#9CA3AF' : isBronze ? '#B45309' : '#E5E5EA',
                }}
              >
                {a.initials}
              </div>
              <div>
                <span
                  className="font-sans font-semibold text-sm"
                  style={{ color: isUser ? '#F59E0B' : isGold ? '#F59E0B' : isSilver ? '#9CA3AF' : isBronze ? '#B45309' : '#E5E5EA' }}
                >
                  {a.name}
                </span>
                {isUser && (
                  <span
                    className="ml-2 font-mono text-xs px-1.5 py-0.5 rounded"
                    style={{ background: 'rgba(245,158,11,0.2)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.4)' }}
                  >
                    YOU
                  </span>
                )}
              </div>
            </div>

            {/* Type */}
            <div><TypePill type={a.type} /></div>

            {/* Stats */}
            <span className="font-mono text-sm text-right" style={{ color: '#E5E5EA' }}>{a.squat}kg</span>
            <span className="font-mono text-sm text-right" style={{ color: '#E5E5EA' }}>{a.bench}kg</span>
            <span className="font-mono text-sm text-right" style={{ color: '#E5E5EA' }}>{a.deadlift}kg</span>
            <span className="font-mono text-sm font-bold text-right" style={{ color: '#E5E5EA' }}>{a.total}kg</span>
            <span
              className="font-mono text-sm font-bold text-right"
              style={{ color: isGold ? '#F59E0B' : isSilver ? '#9CA3AF' : isBronze ? '#B45309' : '#F59E0B' }}
            >
              {a.wilks}
            </span>

            {/* Badge */}
            <div className="flex justify-center">
              {a.rank <= 3 ? (
                <Medal
                  size={18}
                  style={{
                    color: isGold ? '#F59E0B' : isSilver ? '#9CA3AF' : '#B45309',
                    filter: `drop-shadow(0 0 6px ${isGold ? '#F59E0B' : isSilver ? '#9CA3AF' : '#B45309'})`,
                  }}
                />
              ) : a.wilks >= 400 ? (
                <Zap size={16} style={{ color: '#F59E0B' }} />
              ) : (
                <Minus size={14} style={{ color: '#8E8E93' }} />
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Achievement Badges Section ───────────────────────────────────────────────

function AchievementSection() {
  const badges = getBadges();
  const unlockedCount = badges.filter(b => b.unlocked).length;

  return (
    <div className="mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Award size={22} style={{ color: '#F59E0B' }} />
          <h2 className="font-display font-bold text-xl" style={{ color: '#E5E5EA', letterSpacing: '0.15em' }}>
            ACHIEVEMENT SYSTEM
          </h2>
        </div>
        <div
          className="font-mono text-sm px-4 py-1.5 rounded-full"
          style={{
            background: 'rgba(245,158,11,0.12)',
            border: '1px solid rgba(245,158,11,0.3)',
            color: '#F59E0B',
          }}
        >
          {unlockedCount}/8 UNLOCKED
        </div>
      </div>

      {/* Badge Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {badges.map((badge, i) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.07, duration: 0.4, ease: 'backOut' }}
            whileHover={badge.unlocked ? { scale: 1.05, transition: { duration: 0.2 } } : {}}
            className="glass-panel rounded-xl p-4 flex flex-col items-center text-center gap-2 relative overflow-hidden"
            style={{
              border: badge.unlocked
                ? `1px solid ${badge.color}55`
                : '1px solid rgba(255,255,255,0.06)',
              opacity: badge.unlocked ? 1 : 0.55,
            }}
          >
            {/* Glow BG for unlocked */}
            {badge.unlocked && (
              <motion.div
                className="absolute inset-0 rounded-xl"
                animate={{ opacity: badge.rarity === 'mythic' ? [0.2, 0.5, 0.2] : [0, 0.15, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ background: `radial-gradient(circle at 50% 30%, ${badge.glowColor}, transparent 70%)` }}
              />
            )}

            {/* Icon circle */}
            <div
              className="rounded-full flex items-center justify-center relative z-10"
              style={{
                width: 52,
                height: 52,
                background: badge.unlocked
                  ? `radial-gradient(circle, ${badge.color}33, ${badge.color}11)`
                  : 'rgba(255,255,255,0.05)',
                border: `2px solid ${badge.unlocked ? badge.color : 'rgba(255,255,255,0.1)'}`,
                boxShadow: badge.unlocked ? `0 0 20px ${badge.glowColor}` : 'none',
                color: badge.unlocked ? badge.color : '#8E8E93',
              }}
            >
              {badge.unlocked ? badge.icon : <Lock size={18} style={{ color: '#8E8E93' }} />}
            </div>

            <div className="relative z-10">
              <p
                className="font-display font-bold text-xs mb-0.5"
                style={{ color: badge.unlocked ? badge.color : '#8E8E93', letterSpacing: '0.08em' }}
              >
                {badge.name}
              </p>
              <p className="font-sans text-xs mb-1" style={{ color: '#8E8E93', fontSize: '0.7rem' }}>
                {badge.description}
              </p>
              <RarityLabel rarity={badge.rarity} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Stats Ticker ─────────────────────────────────────────────────────────────

function StatsTicker() {
  const text = TICKER_ITEMS.join('   ——   ');
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'rgba(245,158,11,0.06)',
        border: '1px solid rgba(245,158,11,0.2)',
      }}
    >
      <div className="flex items-center">
        {/* Label */}
        <div
          className="flex items-center gap-2 px-4 py-3 flex-shrink-0 font-mono text-xs"
          style={{
            background: 'rgba(245,158,11,0.15)',
            borderRight: '1px solid rgba(245,158,11,0.3)',
            color: '#F59E0B',
            letterSpacing: '0.1em',
          }}
        >
          <Zap size={14} />
          LIVE
        </div>

        {/* Scrolling text */}
        <div className="overflow-hidden flex-1 py-3">
          <div className="ticker-track font-mono text-xs whitespace-nowrap" style={{ color: '#8E8E93' }}>
            {text}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{text}
          </div>
        </div>
      </div>


    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LeaderboardPage() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');

  const filteredAthletes = activeFilter === 'ALL'
    ? ALL_ATHLETES
    : ALL_ATHLETES.filter(a => a.type === activeFilter);

  return (
    <NavigationShell>
      <div
        className="min-h-screen"
        style={{ background: 'linear-gradient(180deg, #050505 0%, #0A0A0C 40%, #121214 100%)' }}
      >
        <div className="max-w-6xl mx-auto px-4 py-12">

          {/* ── PAGE HEADER ── */}
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-12"
          >
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-2">
              <div>
                <h1
                  className="font-display font-black"
                  style={{
                    fontSize: 'clamp(3rem, 8vw, 6rem)',
                    letterSpacing: '0.08em',
                    background: 'linear-gradient(135deg, #E5E5EA 0%, #F59E0B 50%, #E5E5EA 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    lineHeight: 1,
                  }}
                >
                  LEADERBOARD
                </h1>
                <p
                  className="font-mono text-sm mt-2"
                  style={{ color: '#8E8E93', letterSpacing: '0.12em' }}
                >
                  GLOBAL STRENGTH RANKINGS // POWERLIFTING COMPETITION BOARD
                </p>
              </div>

              {/* Live count */}
              <motion.div
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="flex items-center gap-2 px-4 py-2 rounded-full self-start sm:self-auto"
                style={{
                  background: 'rgba(245,158,11,0.1)',
                  border: '1px solid rgba(245,158,11,0.3)',
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: '#F59E0B', boxShadow: '0 0 8px #F59E0B' }}
                />
                <span className="font-mono text-sm font-bold" style={{ color: '#F59E0B', letterSpacing: '0.1em' }}>
                  2,847 ATHLETES RANKED
                </span>
                <Users size={14} style={{ color: '#F59E0B' }} />
              </motion.div>
            </div>

            {/* Decorative line */}
            <div
              style={{
                height: 1,
                background: 'linear-gradient(90deg, transparent, #F59E0B 30%, #F59E0B 70%, transparent)',
                marginTop: '1rem',
                opacity: 0.4,
              }}
            />
          </motion.div>

          {/* ── PODIUM ── */}
          <PodiumSection />

          {/* ── FILTER TABS ── */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {FILTER_TABS.map(tab => (
              <motion.button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="font-mono text-xs px-4 py-2 rounded-lg transition-all"
                style={{
                  background: activeFilter === tab ? '#F59E0B' : 'rgba(255,255,255,0.05)',
                  color: activeFilter === tab ? '#050505' : '#8E8E93',
                  border: activeFilter === tab ? '1px solid #F59E0B' : '1px solid rgba(255,255,255,0.08)',
                  fontWeight: activeFilter === tab ? 700 : 400,
                  letterSpacing: '0.1em',
                  cursor: 'pointer',
                }}
              >
                {tab}
              </motion.button>
            ))}
          </div>

          {/* ── RANKINGS TABLE ── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <RankingsTable athletes={filteredAthletes} />
            </motion.div>
          </AnimatePresence>

          {/* ── ACHIEVEMENTS ── */}
          <AchievementSection />

          {/* ── STATS TICKER ── */}
          <StatsTicker />

          {/* Bottom padding */}
          <div className="h-8" />
        </div>
      </div>
    </NavigationShell>
  );
}
