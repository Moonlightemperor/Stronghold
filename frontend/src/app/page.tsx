"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, ArrowRight, Dumbbell, Cpu, Bot, ChevronDown } from "lucide-react";
import ThreeBarbellCanvas from "../components/ThreeBarbell";

// Smooth trapezoidal fade-in & fade-out calculator for scroll scenes
function calcFade(progress: number, start: number, peakStart: number, peakEnd: number, end: number) {
  if (progress < start || progress > end) return 0;
  if (progress >= peakStart && progress <= peakEnd) return 1;
  if (progress < peakStart) {
    return (progress - start) / (peakStart - start); // Smooth 0 -> 1 fade in
  }
  return 1 - (progress - peakEnd) / (end - peakEnd); // Smooth 1 -> 0 fade out
}

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Track window scroll progress for R3F canvas and section triggers
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const totalHeight = containerRef.current.scrollHeight - window.innerHeight;
      const scrolled = window.scrollY;
      const progress = Math.min(1, Math.max(0, scrolled / Math.max(1, totalHeight)));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial evaluation
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth opacity values driven by scroll progress
  const heroOpacity = calcFade(scrollProgress, 0, 0, 0.12, 0.22);
  const heroScale = Math.max(0.88, 1 - scrollProgress * 0.5);

  const feat1Opacity = calcFade(scrollProgress, 0.18, 0.25, 0.42, 0.50);
  const feat1Y = (1 - feat1Opacity) * 24;

  const feat2Opacity = calcFade(scrollProgress, 0.43, 0.50, 0.67, 0.75);
  const feat2Y = (1 - feat2Opacity) * 24;

  const feat3Opacity = calcFade(scrollProgress, 0.68, 0.75, 0.88, 0.96);
  const feat3Y = (1 - feat3Opacity) * 24;

  return (
    <div ref={containerRef} className="relative bg-[#050505] min-h-[400vh]" id="hero-container">
      {/* Sticky 3D Barbell Background Canvas */}
      <div className="fixed inset-0 w-full h-screen z-0 pointer-events-none">
        <ThreeBarbellCanvas scrollProgress={scrollProgress} />
      </div>

      {/* Floating Header */}
      <header className="fixed top-0 left-0 w-full z-50 px-6 py-6 md:px-12 flex justify-between items-center bg-gradient-to-b from-[#050505]/80 via-[#050505]/40 to-transparent backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <Shield className="w-8 h-8 text-emerald-highlight text-glow-green" />
          <span className="font-display font-extrabold text-lg tracking-[0.2em] text-pure-white">
            STRONGHOLD
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <Link
            href="/dashboard"
            className="px-5 py-2.5 rounded-lg font-mono text-xs tracking-widest text-pure-white glass-panel hover:bg-white/5 border border-white/10 hover:border-emerald-highlight/30 transition-all duration-300"
          >
            ATHLETE LOGIN
          </Link>
        </div>
      </header>

      {/* Section 1: Hero Typography Overlay (Scroll 0.0 - 0.22) */}
      <section className="relative z-10 w-full h-screen flex flex-col justify-center items-center px-6 text-center select-none pointer-events-none">
        <div 
          style={{ opacity: heroOpacity, transform: `scale(${heroScale})` }} 
          className="transition-all duration-300 ease-out max-w-4xl flex flex-col items-center pointer-events-auto"
        >
          <span className="font-mono text-xs tracking-[0.35em] text-emerald-highlight uppercase mb-4 text-glow-green animate-pulse">
            Introducing the Athlete OS
          </span>
          <h1 className="font-display font-black text-5xl md:text-8xl tracking-tight leading-none text-pure-white uppercase mb-6">
            BUILD STRENGTH<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pure-white via-titanium-silver to-emerald-highlight">
              WITH PURPOSE
            </span>
          </h1>
          <p className="font-sans text-sm md:text-lg text-titanium-silver max-w-xl mb-10 tracking-wide font-light">
            The premium operating system and biomechanical coach built specifically for powerlifters, bodybuilders, and elite strength athletes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/builder"
              className="px-8 py-4 rounded-lg bg-emerald-highlight hover:bg-emerald-glow text-matte-black font-mono text-xs font-bold tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg shadow-emerald-highlight/20 hover:shadow-emerald-highlight/40"
            >
              <span>BUILD PROGRAM</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/exercises"
              className="px-8 py-4 rounded-lg glass-panel hover:bg-white/5 border border-white/10 text-pure-white font-mono text-xs tracking-widest flex items-center justify-center space-x-2 transition-all duration-300"
            >
              <span>EXPLORE TRAINING</span>
            </Link>
          </div>
        </div>

        {/* Floating Scroll Indicator */}
        <div 
          style={{ opacity: heroOpacity }}
          className="absolute bottom-10 flex flex-col items-center space-y-2 font-mono text-[9px] tracking-[0.2em] text-titanium-silver uppercase animate-bounce"
        >
          <span>Scroll to load barbell</span>
          <ChevronDown className="w-4 h-4 text-emerald-highlight" />
        </div>
      </section>

      {/* Section 2: Animated Feature 1 - Biometric Engine (Scroll 0.25 - 0.42) */}
      <section className="relative z-10 w-full h-screen flex items-center px-6 md:px-24 select-none pointer-events-none">
        <div 
          style={{ 
            opacity: feat1Opacity, 
            transform: `translateY(${feat1Y}px)` 
          }} 
          className="transition-all duration-300 ease-out max-w-xl pointer-events-auto"
        >
          <span className="font-mono text-[10px] tracking-[0.3em] text-emerald-highlight uppercase block mb-3">
            MODULE 01 // CORE_ANALYTICS
          </span>
          <h2 className="font-display font-extrabold text-3xl md:text-5xl text-pure-white uppercase mb-4 tracking-tight">
            WHOOP-LEVEL READINESS
          </h2>
          <p className="font-sans text-sm md:text-base text-titanium-silver font-light leading-relaxed mb-6">
            Track daily volume load, biological readiness, and localized muscle fatigue. Auto-regulate training blocks in real-time based on actual mechanical output.
          </p>
          <div className="flex items-center space-x-3 text-emerald-highlight text-glow-green font-mono text-xs tracking-widest uppercase">
            <Cpu className="w-5 h-5 animate-pulse" />
            <span>INTELLIGENT AUTOREGULATION ACTIVE</span>
          </div>
        </div>
      </section>

      {/* Section 3: Animated Feature 2 - Exercise Intel (Scroll 0.50 - 0.67) */}
      <section className="relative z-10 w-full h-screen flex items-center justify-end px-6 md:px-24 select-none pointer-events-none">
        <div 
          style={{ 
            opacity: feat2Opacity, 
            transform: `translateY(${feat2Y}px)` 
          }} 
          className="transition-all duration-300 ease-out max-w-xl text-right pointer-events-auto flex flex-col items-end"
        >
          <span className="font-mono text-[10px] tracking-[0.3em] text-emerald-highlight uppercase block mb-3">
            MODULE 02 // BIOMECHANICS
          </span>
          <h2 className="font-display font-extrabold text-3xl md:text-5xl text-pure-white uppercase mb-4 tracking-tight">
            EXERCISE INTELLIGENCE
          </h2>
          <p className="font-sans text-sm md:text-base text-titanium-silver font-light leading-relaxed mb-6">
            A world-class exercise database mapping primary and secondary target groups on our interactive 3D anatomical mannequin. Perfect execution using cues and mistake analyses.
          </p>
          <div className="flex items-center space-x-3 text-emerald-highlight text-glow-green font-mono text-xs tracking-widest uppercase">
            <span>EXPLORE MOVEMENT PATTERNS</span>
            <Dumbbell className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* Section 4: Animated Feature 3 - AI Coach (Scroll 0.75 - 0.88) */}
      <section className="relative z-10 w-full h-screen flex items-center px-6 md:px-24 select-none pointer-events-none">
        <div 
          style={{ 
            opacity: feat3Opacity, 
            transform: `translateY(${feat3Y}px)` 
          }} 
          className="transition-all duration-300 ease-out max-w-xl pointer-events-auto"
        >
          <span className="font-mono text-[10px] tracking-[0.3em] text-emerald-highlight uppercase block mb-3">
            MODULE 03 // COGNITIVE_ASSISTANT
          </span>
          <h2 className="font-display font-extrabold text-3xl md:text-5xl text-pure-white uppercase mb-4 tracking-tight">
            GEMINI-POWERED STRENGTH COACH
          </h2>
          <p className="font-sans text-sm md:text-base text-titanium-silver font-light leading-relaxed mb-6">
            An elite, scientific AI strength coach context-aware of your lifting profiles, training blocks, and biomechanical weaknesses. Calculate plates, estimate 1RM, and request program critiques instantly.
          </p>
          <div className="flex items-center space-x-3 text-emerald-highlight text-glow-green font-mono text-xs tracking-widest uppercase">
            <Bot className="w-5 h-5" />
            <span>GEMINI INTELLIGENCE LOADED</span>
          </div>
        </div>
      </section>

      {/* Footer CTA & Action Cards */}
      <section className="relative z-10 w-full min-h-screen flex flex-col justify-center items-center bg-gradient-to-t from-[#020202] via-[#050505]/95 to-[#0A0A0C]/80 px-6 py-24">
        <div className="max-w-5xl w-full text-center mb-16">
          <span className="font-mono text-xs tracking-[0.3em] text-emerald-highlight uppercase mb-4 block">
            ACCESS PROTOCOL
          </span>
          <h2 className="font-display font-black text-4xl md:text-6xl text-pure-white uppercase tracking-tight mb-4">
            CHOOSE YOUR SYSTEM ACCESS
          </h2>
          <p className="font-sans text-sm md:text-base text-titanium-silver max-w-lg mx-auto font-light">
            Initialize your profile now to log compound sets, monitor fatigue maps, and consult the AI coach.
          </p>
        </div>

        {/* CTA Modules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
          {/* Card 1: Dashboard */}
          <div className="glass-panel hover:glass-panel-glow p-8 rounded-2xl flex flex-col justify-between hover:-translate-y-2 transition-all duration-300 group border-white/5">
            <div>
              <div className="w-12 h-12 rounded-lg bg-emerald-highlight/10 border border-emerald-highlight/20 flex items-center justify-center text-emerald-highlight mb-6 group-hover:bg-emerald-highlight/20 transition-all">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-pure-white uppercase mb-2 tracking-wide">
                Athlete Hub
              </h3>
              <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed mb-8">
                Access your training cockpit. Visualize readiness, volume logs, and track daily fatigue on the 3D mannequin.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="py-3 px-4 rounded-lg bg-white/5 group-hover:bg-emerald-highlight group-hover:text-matte-black font-mono text-[11px] font-bold tracking-widest uppercase flex items-center justify-center space-x-2 transition-all duration-300"
            >
              <span>ENTER HUB</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2: Program Builder */}
          <div className="glass-panel hover:glass-panel-glow p-8 rounded-2xl flex flex-col justify-between hover:-translate-y-2 transition-all duration-300 group border-white/5">
            <div>
              <div className="w-12 h-12 rounded-lg bg-emerald-highlight/10 border border-emerald-highlight/20 flex items-center justify-center text-emerald-highlight mb-6 group-hover:bg-emerald-highlight/20 transition-all">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-pure-white uppercase mb-2 tracking-wide">
                Program Builder
              </h3>
              <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed mb-8">
                Generate periodized strength blocks. Fully tailored to goals, target training frequencies, and lifter experience.
              </p>
            </div>
            <Link
              href="/builder"
              className="py-3 px-4 rounded-lg bg-white/5 group-hover:bg-emerald-highlight group-hover:text-matte-black font-mono text-[11px] font-bold tracking-widest uppercase flex items-center justify-center space-x-2 transition-all duration-300"
            >
              <span>GENERATE PROGRAM</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3: Exercise Intel */}
          <div className="glass-panel hover:glass-panel-glow p-8 rounded-2xl flex flex-col justify-between hover:-translate-y-2 transition-all duration-300 group border-white/5">
            <div>
              <div className="w-12 h-12 rounded-lg bg-emerald-highlight/10 border border-emerald-highlight/20 flex items-center justify-center text-emerald-highlight mb-6 group-hover:bg-emerald-highlight/20 transition-all">
                <Dumbbell className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-pure-white uppercase mb-2 tracking-wide">
                Exercise Intel
              </h3>
              <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed mb-8">
                Master squat, bench, and deadlift biomechanics. Review execution paths, target muscles, and common mistakes.
              </p>
            </div>
            <Link
              href="/exercises"
              className="py-3 px-4 rounded-lg bg-white/5 group-hover:bg-emerald-highlight group-hover:text-matte-black font-mono text-[11px] font-bold tracking-widest uppercase flex items-center justify-center space-x-2 transition-all duration-300"
            >
              <span>EXPLORE INTEL</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Footer legal/credit */}
        <footer className="mt-24 text-center font-mono text-[10px] text-titanium-silver/50 tracking-wider">
          © 2026 STRONGHOLD. BUILD STRENGTH WITH PURPOSE. ALL RIGHTS RESERVED.
        </footer>
      </section>
    </div>
  );
}
