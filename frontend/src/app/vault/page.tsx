'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NavigationShell from '../../components/NavigationShell';
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Zap,
  Target,
  Brain,
  ChevronRight,
  Activity,
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   TYPES
───────────────────────────────────────────────────────────────*/
type LiftKey = 'squat' | 'bench' | 'deadlift';

interface Cue {
  text: string;
  category: 'SETUP' | 'DESCENT' | 'BRACING' | 'EXECUTION' | 'LOCKOUT';
}

interface Mistake {
  name: string;
  mistake: string;
  fix: string;
  cue: string;
  severity: 'critical' | 'major';
  visual: 'kneeValgus' | 'forwardLean' | 'heelRise' | 'looseBack' | 'jCurve' | 'elbowFlare' | 'barFar' | 'hipShoot' | 'roundBack';
}

interface LiftData {
  label: string;
  tagline: string;
  setupPoints: string[];
  executionCues: { text: string; color: string }[];
  biomechanicsNote: string;
  mistakes: Mistake[];
  cues: Cue[];
}

/* ─────────────────────────────────────────────────────────────
   LIFT DATA
───────────────────────────────────────────────────────────────*/
const LIFT_DATA: Record<LiftKey, LiftData> = {
  squat: {
    label: 'SQUAT',
    tagline: 'The King of All Lifts',
    setupPoints: [
      'Bar position: low-bar in the shelf of rear delts, or high-bar across upper traps',
      'Stance: shoulder-width or slightly wider, toes 15-30° out based on hip anatomy',
      'Unrack with vertical shins, take 2-3 steps back — no more',
      'Big breath into belly, brace 360° — think about expanding your entire trunk',
      'Break at hip and knee simultaneously on descent',
      'Hit depth: crease of hip below top of knee (or below for raw powerlifting)',
    ],
    executionCues: [
      { text: 'SCREW FEET INTO FLOOR', color: '#F59E0B' },
      { text: 'KNEES TRACK TOES', color: '#3B82F6' },
      { text: 'CHEST UP', color: '#F59E0B' },
      { text: 'DRIVE HIPS THROUGH', color: '#8B5CF6' },
      { text: 'VALSALVA BRACE', color: '#EF4444' },
    ],
    biomechanicsNote:
      'The squat is a triple-extension movement — ankle, knee, and hip all extend simultaneously. Longer femurs demand greater forward lean; this is anatomical, not error. The goal is a vertical bar path over the mid-foot throughout the entire lift.',
    mistakes: [
      {
        name: 'Knee Valgus',
        mistake:
          'Knees collapse inward (medial knee drift) during descent or ascent. Puts extreme valgus stress on the MCL, ACL, and meniscus. Often indicates weak glutes or poor cue adherence.',
        fix:
          'Actively screw feet into the floor as if trying to spread the floor apart. Think "knees out" from the first inch of descent. Strengthen glute med with banded clamshells and hip thrusts.',
        cue: '"Knees out — spread the floor apart like you\'re trying to rip the platform in two."',
        severity: 'critical',
        visual: 'kneeValgus',
      },
      {
        name: 'Forward Lean / Good Morning Squat',
        mistake:
          'Excessive forward lean causing the lift to resemble a good morning. Weight shifts to lower back instead of legs. Often caused by weak quads, poor ankle mobility, or incorrect bar placement.',
        fix:
          'Brace harder before descent. Think "chest up, lead with the chest on the way up." For high-bar: sit straight down. For low-bar: controlled lean is expected but should be intentional, not collapsing.',
        cue: '"Proud chest on the way up — show the logo on your shirt to the wall in front of you."',
        severity: 'major',
        visual: 'forwardLean',
      },
      {
        name: 'Heel Rise / Depth Issue',
        mistake:
          'Heels lifting off the platform at the bottom, preventing full depth. Indicates severe ankle dorsiflexion restriction. Forces knee and hip into compromised positions.',
        fix:
          'Daily ankle mobility work: wall ankle stretches, deep squat holds, calf stretching. Temporarily use a small heel elevation (plates or squat shoes) while building mobility. Widen stance slightly.',
        cue: '"Drive your heels through the floor — imagine you\'re trying to leave footprints in concrete."',
        severity: 'major',
        visual: 'heelRise',
      },
    ],
    cues: [
      { text: 'Bar in shelf of rear delts (low-bar)', category: 'SETUP' },
      { text: 'Big breath, brace 360° before unracking', category: 'BRACING' },
      { text: 'Break hip and knee simultaneously', category: 'DESCENT' },
      { text: 'Screw feet into floor — knees track toes', category: 'EXECUTION' },
      { text: 'Drive hips up and through at lockout', category: 'LOCKOUT' },
    ],
  },
  bench: {
    label: 'BENCH PRESS',
    tagline: 'Horizontal Pressing Mastery',
    setupPoints: [
      'Eyes under the bar — not behind it. Barbell directly above eyes when setup',
      'Shoulder blade retraction and depression: squeeze blades together and push them into back pockets',
      'Arch is legal and recommended — keeps shoulders safe and reduces ROM',
      'Feet flat on floor, driving leg drive into the bench for stability',
      'Grip: slightly wider than shoulder-width, wrists stacked over elbows',
      'Take the bar out with straight arms, walk it over the pressing groove',
    ],
    executionCues: [
      { text: 'SCAPULAE PACKED', color: '#F59E0B' },
      { text: 'ELBOWS 45-60°', color: '#3B82F6' },
      { text: 'BAR TO STERNUM', color: '#F59E0B' },
      { text: 'LEG DRIVE', color: '#8B5CF6' },
      { text: 'LATS ENGAGED', color: '#EF4444' },
    ],
    biomechanicsNote:
      'The bench press is a horizontal push that loads the pec major, anterior deltoid, and triceps. The critical technical key is maintaining scapular retraction/depression throughout — this creates a stable "shelf" and protects the shoulder joint from impingement. Bar path should form a slight diagonal: touch low chest/sternum, press back toward the eyes.',
    mistakes: [
      {
        name: 'Loose Upper Back',
        mistake:
          'Shoulder blades not retracted or depressed, causing a flat, unstable upper back. The shoulder joint operates in a mechanically poor position, dramatically increasing impingement risk and reducing pressing power.',
        fix:
          'Before unracking: aggressively retract scapulae (squeeze them together) and depress them (push them down toward your back pockets). Create a rigid shelf. Maintain this throughout every rep.',
        cue: '"Put your shoulder blades in your back pockets and don\'t let them move an inch."',
        severity: 'critical',
        visual: 'looseBack',
      },
      {
        name: 'J-Curve Bar Path',
        mistake:
          'Pressing straight up from lower chest, then having to redirect the bar over the face — a J-curve. This is inefficient and dangerous. The bar should never travel in a J; it should travel in a clean diagonal.',
        fix:
          'Touch the bar at your lower chest/sternum junction. Press the bar back and slightly toward your eyes simultaneously. The bar path should be a straight diagonal line from touch point to lockout.',
        cue: '"Lower to nipple line, then press back toward your eyes — think about pressing the bar into the wall behind your head."',
        severity: 'major',
        visual: 'jCurve',
      },
      {
        name: 'Elbow Flare',
        mistake:
          'Elbows flaring out to 90° (perpendicular to the body). This is the fastest path to a shoulder injury. Dramatically reduces mechanical advantage and puts the rotator cuff under massive stress.',
        fix:
          'Tuck elbows to 45-60° from the torso. Think about "bending the bar" to engage the lats. Lat engagement naturally pulls elbows into the correct angle and creates a stable base.',
        cue: '"Bend the bar, tuck your elbows — your upper arms should form a 45° angle to your torso."',
        severity: 'critical',
        visual: 'elbowFlare',
      },
    ],
    cues: [
      { text: 'Eyes under the bar at setup', category: 'SETUP' },
      { text: 'Scaps retracted and depressed — create the shelf', category: 'SETUP' },
      { text: 'Controlled descent, bar to lower sternum', category: 'DESCENT' },
      { text: 'Elbows 45-60°, bend the bar, engage lats', category: 'EXECUTION' },
      { text: 'Lock out fully, squeeze triceps', category: 'LOCKOUT' },
    ],
  },
  deadlift: {
    label: 'DEADLIFT',
    tagline: 'Raw Strength. Absolute Power.',
    setupPoints: [
      'Bar position: directly over mid-foot (1 inch from shins when standing)',
      'Hip hinge to bar: push hips back, then reach to bar — do NOT squat down to it',
      'Grip: double overhand, hook grip, or mixed for heavy work',
      'Lats engaged: think "protect your armpits" or "bend the bar around your legs"',
      'Hips set to YOUR natural starting position — not too high, not too low',
      'Take slack out of bar before the pull begins (mechanical deadlift)',
    ],
    executionCues: [
      { text: 'BAR OVER MIDFOOT', color: '#F59E0B' },
      { text: 'LAT ENGAGEMENT', color: '#3B82F6' },
      { text: 'LEG PRESS FLOOR', color: '#F59E0B' },
      { text: 'NEUTRAL SPINE', color: '#8B5CF6' },
      { text: 'HIPS AND BAR TOGETHER', color: '#EF4444' },
    ],
    biomechanicsNote:
      'The deadlift is a hip-hinge movement where the bar should stay in contact with or within centimeters of the legs throughout the entire lift. The moment the bar drifts forward, the moment arm increases exponentially and lower back stress multiplies. Think of your arms as "hooks" — the legs and hips do the actual lifting.',
    mistakes: [
      {
        name: 'Bar Too Far Forward',
        mistake:
          'Bar starts over toes instead of over mid-foot. As the pull initiates, the bar swings out and away from the body, creating a massive mechanical disadvantage. Every inch the bar is away from the body multiplies lumbar stress dramatically.',
        fix:
          'Stand so the bar is directly over your mid-foot (about 1 inch from your shins). Engage lats hard ("protect armpits") to keep the bar close throughout the lift. Let the bar drag up your shins.',
        cue: '"Lat engagement — protect your armpits. The bar should drag up your legs the entire pull."',
        severity: 'critical',
        visual: 'barFar',
      },
      {
        name: 'Hips Shooting Up / Stripper Pull',
        mistake:
          'Hips rise faster than the shoulders at lift-off, turning the deadlift into a stiff-leg or back-dominant pull. The legs disengage and the back takes over as the primary mover — recipe for injury.',
        fix:
          'Think of initiating the pull as a "leg press" — you\'re pressing the floor away, not pulling the bar up. Hips and shoulders should rise at the same rate from the floor. Set your hips to your natural angle before the pull.',
        cue: '"Leg press the floor away. Shoulders and hips rise together — like a elevator, not a seesaw."',
        severity: 'critical',
        visual: 'hipShoot',
      },
      {
        name: 'Rounding Lower Back',
        mistake:
          'Lumbar flexion under load (losing the neutral spine). The discs take compressive shear forces they\'re not designed for. Most commonly caused by poor bracing, too much weight, or starting with hips too low.',
        fix:
          'Brace 360° — fill your belly with air and make it as big as possible. Think "proud chest" before the pull. Never deadlift heavier than you can maintain neutral spine for. Reduce weight and build up properly.',
        cue: '"Big air, proud chest — brace like someone is about to punch you in the stomach. Then pull."',
        severity: 'critical',
        visual: 'roundBack',
      },
    ],
    cues: [
      { text: 'Bar over mid-foot, 1 inch from shins', category: 'SETUP' },
      { text: '360° brace — big air into belly', category: 'BRACING' },
      { text: 'Hinge to bar, not squat to bar', category: 'DESCENT' },
      { text: 'Leg press the floor — hips and shoulders rise together', category: 'EXECUTION' },
      { text: 'Hip drive through, glutes squeeze at top', category: 'LOCKOUT' },
    ],
  },
};

/* ─────────────────────────────────────────────────────────────
   CSS-ONLY ANIMATED STICK FIGURES
───────────────────────────────────────────────────────────────*/
const figureStyles = `
  @keyframes kneeValgusWrong {
    0%, 40% { transform: rotate(15deg); background: #EF4444; }
    60%, 100% { transform: rotate(0deg); background: #F59E0B; }
  }
  @keyframes kneeValgusRight {
    0%, 40% { transform: rotate(-15deg); background: #EF4444; }
    60%, 100% { transform: rotate(0deg); background: #F59E0B; }
  }
  @keyframes torsoLean {
    0%, 40% { transform: rotate(40deg); background: #EF4444; }
    60%, 100% { transform: rotate(15deg); background: #F59E0B; }
  }
  @keyframes heelLift {
    0%, 40% { transform: translateY(-8px) rotate(-10deg); background: #EF4444; }
    60%, 100% { transform: translateY(0) rotate(0deg); background: #F59E0B; }
  }
  @keyframes scapFlare {
    0%, 40% { transform: scaleX(1.3); background: #EF4444; }
    60%, 100% { transform: scaleX(1); background: #F59E0B; }
  }
  @keyframes barPath {
    0% { transform: translateX(0) translateY(0); background: #EF4444; }
    40% { transform: translateX(8px) translateY(-20px); background: #EF4444; }
    60% { transform: translateX(-4px) translateY(-10px); background: #F59E0B; }
    100% { transform: translateX(-4px) translateY(-20px); background: #F59E0B; }
  }
  @keyframes elbowOut {
    0%, 40% { transform: rotate(90deg); background: #EF4444; }
    60%, 100% { transform: rotate(45deg); background: #F59E0B; }
  }
  @keyframes barDrift {
    0%, 40% { transform: translateX(14px); background: #EF4444; }
    60%, 100% { transform: translateX(2px); background: #F59E0B; }
  }
  @keyframes hipShootAnim {
    0%, 40% { transform: translateY(-10px) rotate(-20deg); background: #EF4444; }
    60%, 100% { transform: translateY(0) rotate(-5deg); background: #F59E0B; }
  }
  @keyframes backRound {
    0%, 40% { transform: rotate(25deg) scaleY(0.85); background: #EF4444; border-radius: 40% 0 0 40%; }
    60%, 100% { transform: rotate(5deg) scaleY(1); background: #F59E0B; border-radius: 4px; }
  }
  @keyframes headBob {
    0%, 40% { background: #EF4444; }
    60%, 100% { background: #F59E0B; }
  }
  @keyframes colorPulse {
    0%, 40% { border-color: #EF4444; }
    60%, 100% { border-color: #F59E0B; }
  }
`;

function KneeValgusVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center', position: 'relative' }}>
      {/* Head */}
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite', animationDelay: '0s' }} />
      {/* Torso */}
      <div style={{ width: 10, height: 22, borderRadius: 3, animation: 'headBob 3s ease-in-out infinite' }} />
      {/* Hips row */}
      <div style={{ display: 'flex', gap: 2, marginTop: 1 }}>
        {/* Left knee — caves inward */}
        <div style={{ width: 8, height: 18, borderRadius: 2, transformOrigin: 'top center', animation: 'kneeValgusWrong 3s ease-in-out infinite' }} />
        {/* Right knee — caves inward */}
        <div style={{ width: 8, height: 18, borderRadius: 2, transformOrigin: 'top center', animation: 'kneeValgusRight 3s ease-in-out infinite' }} />
      </div>
      {/* Feet */}
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ width: 10, height: 5, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 10, height: 5, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

function ForwardLeanVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center' }}>
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
      <div style={{ width: 10, height: 28, borderRadius: 3, transformOrigin: 'bottom center', animation: 'torsoLean 3s ease-in-out infinite' }} />
      <div style={{ display: 'flex', gap: 4 }}>
        <div style={{ width: 8, height: 20, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 8, height: 20, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

function HeelRiseVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center' }}>
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
      <div style={{ width: 10, height: 24, borderRadius: 3, animation: 'headBob 3s ease-in-out infinite' }} />
      <div style={{ display: 'flex', gap: 4 }}>
        <div style={{ width: 8, height: 18, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 8, height: 18, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
      {/* Heel */}
      <div style={{ display: 'flex', gap: 6 }}>
        <div style={{ width: 10, height: 5, borderRadius: 2, transformOrigin: 'right center', animation: 'heelLift 3s ease-in-out infinite' }} />
        <div style={{ width: 10, height: 5, borderRadius: 2, transformOrigin: 'right center', animation: 'heelLift 3s ease-in-out infinite', animationDelay: '0.1s' }} />
      </div>
    </div>
  );
}

function LooseBackVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center' }}>
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
      {/* Shoulder block — flares wide when wrong */}
      <div style={{ width: 30, height: 10, borderRadius: 3, transformOrigin: 'center', animation: 'scapFlare 3s ease-in-out infinite' }} />
      <div style={{ width: 10, height: 22, borderRadius: 3, animation: 'headBob 3s ease-in-out infinite' }} />
      <div style={{ display: 'flex', gap: 4 }}>
        <div style={{ width: 8, height: 16, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 8, height: 16, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

function JCurveVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center', position: 'relative' }}>
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
      <div style={{ width: 10, height: 24, borderRadius: 3, animation: 'headBob 3s ease-in-out infinite' }} />
      {/* Bar indicator */}
      <div style={{ position: 'absolute', top: 20, width: 30, height: 6, borderRadius: 3, animation: 'barPath 3s ease-in-out infinite' }} />
      <div style={{ display: 'flex', gap: 4, marginTop: 24 }}>
        <div style={{ width: 8, height: 16, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 8, height: 16, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

function ElbowFlareVisual() {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', height: 100, justifyContent: 'center' }}>
      {/* Left arm */}
      <div style={{ width: 7, height: 24, borderRadius: 2, transformOrigin: 'top center', animation: 'elbowOut 3s ease-in-out infinite' }} />
      {/* Torso + head */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 12, height: 28, borderRadius: 3, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
      {/* Right arm */}
      <div style={{ width: 7, height: 24, borderRadius: 2, transformOrigin: 'top center', animation: 'elbowOut 3s ease-in-out infinite', animationDelay: '0.05s' }} />
    </div>
  );
}

function BarFarVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center', position: 'relative' }}>
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
      <div style={{ width: 10, height: 20, borderRadius: 3, transformOrigin: 'bottom center', animation: 'hipShootAnim 3s ease-in-out infinite' }} />
      <div style={{ display: 'flex', gap: 4 }}>
        <div style={{ width: 8, height: 18, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 8, height: 18, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
      {/* Bar */}
      <div style={{ position: 'absolute', bottom: 8, width: 36, height: 6, borderRadius: 3, animation: 'barDrift 3s ease-in-out infinite' }} />
    </div>
  );
}

function HipShootVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center' }}>
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
      {/* Torso — shoots up */}
      <div style={{ width: 10, height: 22, borderRadius: 3, transformOrigin: 'bottom center', animation: 'hipShootAnim 3s ease-in-out infinite' }} />
      <div style={{ display: 'flex', gap: 4 }}>
        <div style={{ width: 8, height: 20, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 8, height: 20, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

function RoundBackVisual() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, height: 100, justifyContent: 'center' }}>
      <div style={{ width: 14, height: 14, borderRadius: '50%', animation: 'headBob 3s ease-in-out infinite' }} />
      {/* Spine — rounds */}
      <div style={{ width: 12, height: 26, animation: 'backRound 3s ease-in-out infinite' }} />
      <div style={{ display: 'flex', gap: 4 }}>
        <div style={{ width: 8, height: 18, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
        <div style={{ width: 8, height: 18, borderRadius: 2, animation: 'headBob 3s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

const VISUAL_MAP: Record<Mistake['visual'], React.ReactNode> = {
  kneeValgus: <KneeValgusVisual />,
  forwardLean: <ForwardLeanVisual />,
  heelRise: <HeelRiseVisual />,
  looseBack: <LooseBackVisual />,
  jCurve: <JCurveVisual />,
  elbowFlare: <ElbowFlareVisual />,
  barFar: <BarFarVisual />,
  hipShoot: <HipShootVisual />,
  roundBack: <RoundBackVisual />,
};

/* ─────────────────────────────────────────────────────────────
   CUE CATEGORY COLORS
───────────────────────────────────────────────────────────────*/
const CUE_COLORS: Record<Cue['category'], string> = {
  SETUP: '#3B82F6',
  DESCENT: '#8B5CF6',
  BRACING: '#F59E0B',
  EXECUTION: '#F59E0B',
  LOCKOUT: '#EF4444',
};

/* ─────────────────────────────────────────────────────────────
   SUB-COMPONENTS
───────────────────────────────────────────────────────────────*/
function MistakeCard({ mistake, index }: { mistake: Mistake; index: number }) {
  const borderColor = mistake.severity === 'critical' ? '#EF4444' : '#F59E0B';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.12, duration: 0.5 }}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderLeft: `3px solid ${borderColor}`,
        borderRadius: 12,
        padding: '20px 20px 20px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span
              style={{
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: '0.15em',
                padding: '2px 8px',
                borderRadius: 20,
                background: mistake.severity === 'critical' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                color: borderColor,
                fontFamily: 'monospace',
              }}
            >
              {mistake.severity.toUpperCase()}
            </span>
          </div>
          <h4
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: '#E5E5EA',
              letterSpacing: '-0.01em',
              fontFamily: 'var(--font-display, sans-serif)',
            }}
          >
            {mistake.name}
          </h4>
        </div>

        {/* Animated Visual */}
        <div
          style={{
            width: 80,
            height: 100,
            background: 'rgba(0,0,0,0.4)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: '1px solid rgba(255,255,255,0.06)',
            overflow: 'hidden',
          }}
        >
          {VISUAL_MAP[mistake.visual]}
        </div>
      </div>

      {/* Mistake */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <XCircle size={16} color="#EF4444" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', color: '#EF4444', marginBottom: 3, fontFamily: 'monospace' }}>
            THE MISTAKE
          </div>
          <p style={{ fontSize: 13, color: '#EF4444', opacity: 0.85, lineHeight: 1.6 }}>{mistake.mistake}</p>
        </div>
      </div>

      {/* Fix */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <CheckCircle size={16} color="#F59E0B" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', color: '#F59E0B', marginBottom: 3, fontFamily: 'monospace' }}>
            THE FIX
          </div>
          <p style={{ fontSize: 13, color: '#F59E0B', opacity: 0.9, lineHeight: 1.6 }}>{mistake.fix}</p>
        </div>
      </div>

      {/* Coaching Cue */}
      <div
        style={{
          background: 'rgba(255,255,255,0.04)',
          borderLeft: '2px solid rgba(255,255,255,0.2)',
          borderRadius: '0 6px 6px 0',
          padding: '10px 14px',
          display: 'flex',
          gap: 8,
          alignItems: 'flex-start',
        }}
      >
        <Zap size={13} color="#F59E0B" style={{ flexShrink: 0, marginTop: 1 }} />
        <p style={{ fontSize: 12, color: '#8E8E93', fontStyle: 'italic', lineHeight: 1.5 }}>{mistake.cue}</p>
      </div>
    </motion.div>
  );
}

function FormOverviewCard({ data }: { data: LiftData }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(245,158,11,0.2)',
        borderRadius: 16,
        padding: 28,
        backdropFilter: 'blur(12px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: 'rgba(245,158,11,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Target size={18} color="#F59E0B" />
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', color: '#F59E0B', fontFamily: 'monospace' }}>FORM OVERVIEW</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#E5E5EA' }}>Setup & Execution Protocol</div>
        </div>
      </div>

      {/* Setup Points */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        {data.setupPoints.map((point, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: 'rgba(245,158,11,0.15)',
                border: '1px solid rgba(245,158,11,0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: 10,
                fontWeight: 800,
                color: '#F59E0B',
                fontFamily: 'monospace',
              }}
            >
              {i + 1}
            </div>
            <p style={{ fontSize: 13.5, color: '#C5C5CA', lineHeight: 1.55, marginTop: 2 }}>{point}</p>
          </div>
        ))}
      </div>

      {/* Execution Cues */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', color: '#8E8E93', marginBottom: 10, fontFamily: 'monospace' }}>
          EXECUTION CUES
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {data.executionCues.map((cue, i) => (
            <span
              key={i}
              style={{
                padding: '5px 12px',
                borderRadius: 20,
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '0.1em',
                fontFamily: 'monospace',
                background: `${cue.color}18`,
                color: cue.color,
                border: `1px solid ${cue.color}40`,
              }}
            >
              {cue.text}
            </span>
          ))}
        </div>
      </div>

      {/* Biomechanics Note */}
      <div
        style={{
          background: 'rgba(245,158,11,0.06)',
          border: '1px solid rgba(245,158,11,0.15)',
          borderRadius: 10,
          padding: '14px 16px',
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
        }}
      >
        <Brain size={14} color="#F59E0B" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.15em', color: '#F59E0B', marginBottom: 4, fontFamily: 'monospace' }}>
            KEY BIOMECHANICS
          </div>
          <p style={{ fontSize: 12.5, color: '#8E8E93', lineHeight: 1.6 }}>{data.biomechanicsNote}</p>
        </div>
      </div>
    </motion.div>
  );
}

function CoachingCues({ cues }: { cues: Cue[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 16,
        padding: 28,
        backdropFilter: 'blur(12px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: 'rgba(245,158,11,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Zap size={18} color="#F59E0B" />
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', color: '#F59E0B', fontFamily: 'monospace' }}>COACHING CUES</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#E5E5EA' }}>Elite Verbal Triggers</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {cues.map((cue, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 + 0.3 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              background: 'rgba(255,255,255,0.025)',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <ChevronRight size={13} color={CUE_COLORS[cue.category]} />
            <span style={{ fontSize: 13.5, color: '#C5C5CA', flex: 1, lineHeight: 1.4 }}>{cue.text}</span>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 20,
                fontSize: 9,
                fontWeight: 800,
                letterSpacing: '0.1em',
                fontFamily: 'monospace',
                background: `${CUE_COLORS[cue.category]}18`,
                color: CUE_COLORS[cue.category],
                border: `1px solid ${CUE_COLORS[cue.category]}40`,
                flexShrink: 0,
              }}
            >
              {cue.category}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────────────────*/
const TABS: { key: LiftKey; icon: string }[] = [
  { key: 'squat', icon: '🏋️' },
  { key: 'bench', icon: '💪' },
  { key: 'deadlift', icon: '⚡' },
];

export default function VaultPage() {
  const [activeTab, setActiveTab] = useState<LiftKey>('squat');
  const data = LIFT_DATA[activeTab];

  return (
    <NavigationShell>
      <style>{figureStyles}</style>

      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(160deg, #050505 0%, #0A0A0C 60%, #050505 100%)',
          paddingBottom: 80,
        }}
      >
        {/* ── PAGE HEADER ── */}
        <div
          style={{
            padding: '60px 32px 40px',
            maxWidth: 1200,
            margin: '0 auto',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Eyebrow */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Activity size={14} color="#F59E0B" />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.25em',
                  color: '#F59E0B',
                  fontFamily: 'monospace',
                }}
              >
                STRONGHOLD // KNOWLEDGE BASE
              </span>
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: 'clamp(40px, 8vw, 72px)',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                color: '#E5E5EA',
                lineHeight: 0.95,
                fontFamily: 'var(--font-display, sans-serif)',
                marginBottom: 14,
              }}
            >
              TECHNIQUE
              <br />
              <span
                style={{
                  background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                VAULT
              </span>
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: '0.2em',
                color: '#8E8E93',
                fontFamily: 'monospace',
              }}
            >
              BIOMECHANICAL MASTERY // ELITE FORM INTELLIGENCE
            </p>

            {/* Decorative line */}
            <div
              style={{
                marginTop: 24,
                height: 1,
                background: 'linear-gradient(90deg, #F59E0B 0%, rgba(245,158,11,0.2) 40%, transparent 100%)',
                maxWidth: 400,
              }}
            />
          </motion.div>
        </div>

        {/* ── LIFT SELECTOR TABS ── */}
        <div style={{ padding: '0 32px', maxWidth: 1200, margin: '0 auto', marginBottom: 40 }}>
          <div
            style={{
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            {TABS.map(({ key, icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  style={{
                    position: 'relative',
                    padding: '12px 28px',
                    borderRadius: 10,
                    border: isActive ? '1px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.08)',
                    background: isActive ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.03)',
                    color: isActive ? '#F59E0B' : '#8E8E93',
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: '0.15em',
                    fontFamily: 'monospace',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    backdropFilter: 'blur(12px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 10,
                        background: 'rgba(245,158,11,0.08)',
                        border: '1px solid rgba(245,158,11,0.4)',
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                  <span>{icon}</span>
                  <span style={{ position: 'relative', zIndex: 1 }}>{LIFT_DATA[key].label}</span>
                </button>
              );
            })}
          </div>

          {/* Lift tagline */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + '_tagline'}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
              style={{
                marginTop: 14,
                fontSize: 13,
                color: '#8E8E93',
                fontFamily: 'monospace',
                letterSpacing: '0.05em',
              }}
            >
              <span style={{ color: '#F59E0B' }}>▸</span> {data.tagline}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── MAIN CONTENT ── */}
        <div style={{ padding: '0 32px', maxWidth: 1200, margin: '0 auto' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 32 }}
            >
              {/* Row 1: Form Overview + Coaching Cues */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                  gap: 20,
                }}
              >
                <FormOverviewCard data={data} />
                <CoachingCues cues={data.cues} />
              </div>

              {/* Row 2: Mistakes Section Header */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: 'rgba(239,68,68,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <AlertTriangle size={18} color="#EF4444" />
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.15em', color: '#EF4444', fontFamily: 'monospace' }}>
                      COMMON MISTAKES
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#E5E5EA' }}>
                      Error Analysis + Correction Protocol
                    </div>
                  </div>
                  <div
                    style={{
                      marginLeft: 'auto',
                      height: 1,
                      flex: 1,
                      background: 'linear-gradient(90deg, rgba(239,68,68,0.4) 0%, transparent 100%)',
                    }}
                  />
                </div>

                {/* Mistakes Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: 18,
                  }}
                >
                  {data.mistakes.map((mistake, i) => (
                    <MistakeCard key={mistake.name} mistake={mistake} index={i} />
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── FOOTER NOTE ── */}
        <div
          style={{
            padding: '40px 32px 0',
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ height: 1, flex: 1, background: 'rgba(255,255,255,0.06)' }} />
          <span style={{ fontSize: 10, color: '#8E8E93', fontFamily: 'monospace', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>
            STRONGHOLD TECHNIQUE VAULT // BIOMECHANICAL INTELLIGENCE SYSTEM
          </span>
          <div style={{ height: 1, flex: 1, background: 'rgba(255,255,255,0.06)' }} />
        </div>
      </div>
    </NavigationShell>
  );
}
