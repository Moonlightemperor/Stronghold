"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Cpu, 
  Target, 
  Award, 
  Calendar, 
  ArrowRight, 
  Check, 
  History, 
  ChevronRight,
  TrendingUp,
  Dumbbell,
  Sparkles,
  Send,
  ArrowLeft,
  Loader2
} from "lucide-react";
import NavigationShell from "../../components/NavigationShell";
import { api } from "../../utils/api";

export default function BuilderPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<any | null>(null);
  
  // Form Wizard states
  const [goal, setGoal] = useState("POWERLIFTING");
  const [experienceLevel, setExperienceLevel] = useState("INTERMEDIATE");
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [step, setStep] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // AI Chat states
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      role: "assistant",
      content: "Hello! I am your STRONGHOLD AI Strength Coach. Let's design a custom training protocol together. Tell me about your training frequency, focus areas, injuries, or any specific exercise requirements you want me to write into your split."
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [draftProgram, setDraftProgram] = useState<any | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await api.getPrograms();
      setHistory(data);
      if (data.length > 0 && !selectedProgram) {
        setSelectedProgram(data[0]);
      }
    } catch (err) {
      console.error("Failed to load programs history", err);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const newProgram = await api.generateProgram({
        goal,
        experienceLevel,
        daysPerWeek
      });
      setSelectedProgram(newProgram);
      await loadHistory();
      setStep(4); // View program details step
    } catch (err: any) {
      setError(err.message || "Failed to generate program.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || chatLoading) return;

    const userMsg = inputMessage;
    setInputMessage("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);
    setError(null);

    try {
      const filteredHistory = chatMessages.slice(1);
      const res = await api.chatForProgram(userMsg, filteredHistory, draftProgram);
      
      setChatMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
      if (res.program) {
        setDraftProgram(res.program);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to send message to AI Builder.");
      setChatMessages((prev) => [...prev, { role: "assistant", content: "Apologies, I hit a snag compiling that response. Let's try again!" }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSaveCustomProgram = async () => {
    if (!draftProgram || saveLoading) return;
    setSaveLoading(true);
    setError(null);
    try {
      const saved = await api.saveCustomProgram(draftProgram);
      setSelectedProgram(saved);
      await loadHistory();
      setDraftProgram(null);
      setStep(4); // transition to program detail view
    } catch (err: any) {
      setError(err.message || "Failed to save program.");
    } finally {
      setSaveLoading(false);
    }
  };

  const formatCoachReply = (text: string) => {
    return text.split("\n").map((line, idx) => {
      let formatted = line;
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-bold text-emerald-highlight">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      const content = parts.length > 0 ? parts : formatted;

      if (line.startsWith("* ") || line.startsWith("- ")) {
        return <li key={idx} className="ml-4 list-disc font-sans text-xs text-titanium-silver mt-1">{content}</li>;
      }
      if (line.match(/^\d+\.\s/)) {
        return <li key={idx} className="ml-4 list-decimal font-sans text-xs text-titanium-silver mt-1">{content}</li>;
      }
      return <p key={idx} className="font-sans text-xs text-titanium-silver leading-relaxed mt-2 min-h-[1em]">{content}</p>;
    });
  };

  const goals = [
    { id: "POWERLIFTING", name: "Powerlifting", desc: "Focus on Maximizing Squat, Bench, and Deadlift 1RM.", icon: Target },
    { id: "STRENGTH", name: "Strength", desc: "Build overall compound mechanical force and power.", icon: TrendingUp },
    { id: "HYPERTROPHY", name: "Hypertrophy", desc: "Optimize volume and mechanical tension for muscle size.", icon: Dumbbell },
    { id: "FITNESS", name: "General Fitness", desc: "Develop balanced conditioning, health, and mobility.", icon: Cpu },
  ];

  const experiences = [
    { id: "BEGINNER", name: "Beginner", desc: "Under 1 year of consistent compound lifting. Build movement patterns." },
    { id: "INTERMEDIATE", name: "Intermediate", desc: "1-4 years of lifting. Structured progress and periodized blocks." },
    { id: "ADVANCED", name: "Advanced", desc: "5+ years of lifting. High fatigue tolerance and specific intensity peaks." }
  ];

  const daysOptions = [3, 4, 5, 6];

  const getProgressionInstructions = (progGoal: string) => {
    switch (progGoal.toUpperCase()) {
      case "POWERLIFTING":
        return "Daily Undulating Periodization (DUP). Rotate light speed days and heavy strength days. Add 2.5kg to Squat/Bench and 5kg to Deadlift only when target reps are hit at RPE 8-9.";
      case "STRENGTH":
        return "Linear Progression. Attempt to add 2.5kg/5kg to primary compound lifts weekly. Deload 10% after 2 consecutive failures to hit rep targets.";
      case "HYPERTROPHY":
        return "Double Progression. Pick a rep range (e.g. 8-12). Hold weight constant until all sets hit 12 reps, then increase weight and reset reps to 8.";
      default:
        return "Standard progression. Build consistency week-over-week. Focus on execution depth, tempos, and joint safety.";
    }
  };

  return (
    <NavigationShell>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="font-display font-black text-3xl md:text-5xl text-pure-white uppercase tracking-tight">
              PROGRAM BUILDER
            </h1>
            <p className="font-mono text-[10px] tracking-widest text-emerald-highlight uppercase">
              ENGINE: {step === 5 ? "AI_COACH_CHAT_COMPILER_V2.5" : "DYNAMIC_PERIODIZER_V1.0"} // AUTOREGULATION: ON
            </p>
          </div>
          {step === 5 && (
            <button
              onClick={() => { setStep(1); setDraftProgram(null); }}
              className="px-4 py-2 rounded border border-white/5 hover:border-white/10 text-titanium-silver hover:text-pure-white font-mono text-[9px] tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center space-x-1.5"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Exit AI Builder</span>
            </button>
          )}
        </div>

        {step === 5 ? (
          /* AI PROGRAM CHAT WORKSPACE (12 Cols Split) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Chat Container (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="glass-panel rounded-2xl border-white/5 overflow-hidden flex flex-col h-[65vh]">
                
                {/* Chat Panel Header */}
                <div className="bg-white/2 px-6 py-4 border-b border-white/5 flex items-center justify-between flex-shrink-0">
                  <div className="flex items-center space-x-2.5">
                    <Sparkles className="w-4 h-4 text-emerald-highlight animate-pulse" />
                    <h3 className="font-display font-bold text-xs text-pure-white uppercase tracking-wider">
                      STRONGHOLD AI COACH CHAT
                    </h3>
                  </div>
                  <span className="font-mono text-[8px] text-emerald-highlight tracking-widest uppercase px-1.5 py-0.5 rounded bg-emerald-highlight/10 border border-emerald-highlight/20">
                    {chatLoading ? "ANALYZING..." : "STANDBY"}
                  </span>
                </div>

                {/* Chat Messages Log */}
                <div className="flex-grow p-6 overflow-y-auto space-y-4 scrollbar-thin">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-xl p-4 border text-left leading-relaxed ${
                          msg.role === "user"
                            ? "bg-emerald-highlight/5 border-emerald-highlight/20 text-pure-white"
                            : "bg-white/1 border-white/5 text-titanium-silver"
                        }`}
                      >
                        {msg.role === "assistant" ? (
                          <div className="space-y-1">
                            {formatCoachReply(msg.content)}
                          </div>
                        ) : (
                          <p className="font-sans text-xs whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white/1 border border-white/5 rounded-xl p-4 text-left text-zinc-500 font-mono text-xs flex items-center space-x-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-highlight" />
                        <span>AI Coach is compiling program layout...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input Box */}
                <form
                  onSubmit={handleSendChatMessage}
                  className="p-4 bg-black/40 border-t border-white/5 flex items-center space-x-3 flex-shrink-0"
                >
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Describe changes or program goals (e.g. 'Add 1 more day for shoulder accessory' or 'make it hypertrophy')"
                    disabled={chatLoading}
                    className="flex-grow bg-[#050505] border border-white/5 focus:border-emerald-highlight/40 rounded-lg px-4 py-3 text-xs text-pure-white placeholder-zinc-600 focus:outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !inputMessage.trim()}
                    className="p-3 rounded-lg bg-emerald-highlight hover:bg-emerald-glow text-matte-black disabled:bg-white/5 disabled:text-zinc-600 transition-all flex items-center justify-center cursor-pointer shadow-lg shadow-emerald-highlight/5"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Live Preview Panel (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col h-[65vh]">
                <div className="border-b border-white/5 pb-3 mb-4 flex items-center justify-between flex-shrink-0">
                  <h3 className="font-display font-bold text-xs tracking-widest text-pure-white uppercase">
                    Live Program Preview
                  </h3>
                  <span className="font-mono text-[8px] text-zinc-500">AUTOSYNC: ACTIVE</span>
                </div>

                <div className="flex-grow overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                  {!draftProgram ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-3">
                      <div className="w-12 h-12 rounded-full border border-dashed border-white/10 flex items-center justify-center text-zinc-600">
                        <Dumbbell className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-mono text-xs font-bold text-zinc-500 uppercase">No Program Compiled Yet</h4>
                        <p className="font-sans text-[10px] text-zinc-600 mt-1 max-w-[200px] leading-relaxed">
                          Tell the coach on the left about your training routines to load a draft split.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Program Metadata */}
                      <div className="p-4 rounded-xl bg-white/2 border border-white/5 space-y-2">
                        <h4 className="font-display font-black text-sm text-pure-white uppercase tracking-wide">
                          {draftProgram.name}
                        </h4>
                        <p className="font-sans text-[11px] text-titanium-silver leading-relaxed font-light">
                          {draftProgram.description}
                        </p>
                        <div className="grid grid-cols-2 gap-2 pt-2 text-[9px] font-mono text-zinc-500 border-t border-white/5">
                          <div>GOAL: <span className="text-pure-white font-bold">{draftProgram.goal}</span></div>
                          <div>LEVEL: <span className="text-pure-white font-bold">{draftProgram.experienceLevel}</span></div>
                        </div>
                      </div>

                      {/* Days list */}
                      <div className="space-y-3">
                        {draftProgram.days.map((day: any, dayIdx: number) => (
                          <div key={dayIdx} className="rounded-xl border border-white/5 overflow-hidden bg-black/20">
                            <div className="bg-white/2 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                              <span className="font-display font-bold text-xs text-pure-white uppercase tracking-wide">{day.name || `Day ${dayIdx + 1}`}</span>
                              <span className="font-mono text-[8px] text-emerald-highlight uppercase">Day {dayIdx + 1}</span>
                            </div>
                            <div className="divide-y divide-white/5">
                              {(day.exercises || []).map((ex: any, exIdx: number) => (
                                <div key={exIdx} className="px-4 py-3 flex items-center justify-between text-xs">
                                  <div>
                                    <span className="font-mono font-bold text-pure-white block">{ex.name}</span>
                                    {ex.intensity && <span className="font-mono text-[9px] text-emerald-highlight">{ex.intensity}</span>}
                                  </div>
                                  <div className="font-mono text-[10px] text-zinc-500 text-right">
                                    <span>{ex.sets} sets × {ex.reps} reps</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {draftProgram && (
                  <div className="pt-4 border-t border-white/5 flex-shrink-0">
                    <button
                      onClick={handleSaveCustomProgram}
                      disabled={saveLoading}
                      className="w-full py-3 rounded-lg bg-emerald-highlight hover:bg-emerald-glow disabled:bg-emerald-highlight/50 text-matte-black font-mono text-xs font-bold tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 shadow-md shadow-emerald-highlight/10 cursor-pointer"
                    >
                      {saveLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>IMPORTING CYCLE...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>SAVE AND IMPORT PROGRAM</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* STANDARD BUILDER STEP LAYOUT (8 + 4 Grid) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Generator Wizard OR Active view (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {step === 1 && (
                <div className="glass-panel p-8 rounded-2xl border-white/5 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="font-display font-bold text-lg text-pure-white uppercase">
                      Step 1: Choose Your Objective
                    </h3>
                    <span className="font-mono text-xs text-emerald-highlight">01/03</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {goals.map((g) => {
                      const Icon = g.icon;
                      return (
                        <button
                          key={g.id}
                          onClick={() => { setGoal(g.id); setStep(2); }}
                          className={`p-6 rounded-xl border text-left flex flex-col justify-between h-40 hover:-translate-y-1 transition-all duration-300 group cursor-pointer ${
                            goal === g.id
                              ? "bg-emerald-highlight/5 border-emerald-highlight/40 shadow-lg shadow-emerald-highlight/2"
                              : "bg-[#0A0A0C] border-white/5 hover:border-white/10 hover:bg-white/2"
                          }`}
                        >
                          <div className="w-10 h-10 rounded-lg bg-white/2 border border-white/5 flex items-center justify-center text-titanium-silver group-hover:text-emerald-highlight group-hover:border-emerald-highlight/20 transition-all">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-display font-bold text-sm text-pure-white uppercase tracking-wide group-hover:text-emerald-highlight transition-colors">
                              {g.name}
                            </h4>
                            <p className="font-sans text-[11px] text-titanium-silver font-light leading-relaxed mt-1">
                              {g.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center my-6">
                    <div className="flex-grow border-t border-white/5"></div>
                    <span className="mx-4 font-mono text-[9px] text-zinc-600 uppercase tracking-widest">OR</span>
                    <div className="flex-grow border-t border-white/5"></div>
                  </div>

                  <button
                    onClick={() => setStep(5)}
                    className="w-full p-6 rounded-xl border border-emerald-highlight/20 bg-emerald-highlight/3 hover:bg-emerald-highlight/6 hover:border-emerald-highlight/40 flex items-center justify-between transition-all duration-300 group cursor-pointer"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-lg bg-emerald-highlight/10 border border-emerald-highlight/25 flex items-center justify-center text-emerald-highlight shadow-sm shadow-emerald-highlight/10">
                        <Sparkles className="w-6 h-6 animate-pulse" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-display font-bold text-sm text-pure-white uppercase tracking-wide group-hover:text-emerald-highlight transition-colors flex items-center space-x-2">
                          <span>Design with AI Strength Coach</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-highlight text-matte-black font-mono text-[8px] font-black tracking-widest uppercase">INTERACTIVE</span>
                        </h4>
                        <p className="font-sans text-[11px] text-titanium-silver font-light mt-0.5">
                          Build and refine your workout program in real time through structured chat guidance.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-emerald-highlight group-hover:translate-x-1 transition-all" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="glass-panel p-8 rounded-2xl border-white/5 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="font-display font-bold text-lg text-pure-white uppercase">
                      Step 2: Experience Tier
                    </h3>
                    <span className="font-mono text-xs text-emerald-highlight">02/03</span>
                  </div>

                  <div className="space-y-3">
                    {experiences.map((exp) => (
                      <button
                        key={exp.id}
                        onClick={() => { setExperienceLevel(exp.id); setStep(3); }}
                        className={`w-full p-6 rounded-xl border text-left flex items-center justify-between transition-all duration-200 group cursor-pointer ${
                          experienceLevel === exp.id
                            ? "bg-emerald-highlight/5 border-emerald-highlight/40"
                            : "bg-[#0A0A0C] border-white/5 hover:border-white/10 hover:bg-white/2"
                        }`}
                      >
                        <div className="space-y-1">
                          <h4 className="font-display font-bold text-sm text-pure-white uppercase tracking-wide group-hover:text-emerald-highlight transition-colors">
                            {exp.name}
                          </h4>
                          <p className="font-sans text-[11px] text-titanium-silver font-light">
                            {exp.desc}
                          </p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-emerald-highlight transition-all" />
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setStep(1)}
                    className="font-mono text-xs text-zinc-500 hover:text-pure-white transition-colors uppercase cursor-pointer"
                  >
                    ← BACK
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="glass-panel p-8 rounded-2xl border-white/5 space-y-8">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="font-display font-bold text-lg text-pure-white uppercase">
                      Step 3: Training Frequency
                    </h3>
                    <span className="font-mono text-xs text-emerald-highlight">03/03</span>
                  </div>

                  <div className="space-y-6">
                    <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                      TARGET DAYS PER WEEK:
                    </span>
                    
                    <div className="grid grid-cols-4 gap-4">
                      {daysOptions.map((dayOpt) => (
                        <button
                          key={dayOpt}
                          onClick={() => setDaysPerWeek(dayOpt)}
                          className={`py-6 rounded-xl border font-display font-bold text-xl transition-all duration-200 cursor-pointer ${
                            daysPerWeek === dayOpt
                              ? "bg-emerald-highlight/15 text-emerald-highlight border-emerald-highlight/40"
                              : "bg-[#0A0A0C] border-white/5 hover:border-white/10 hover:bg-white/2 text-titanium-silver"
                          }`}
                        >
                          {dayOpt}
                        </button>
                      ))}
                    </div>
                    
                    <p className="font-sans text-xs text-zinc-500 font-light leading-relaxed text-center">
                      Frequency selects programmatic muscle group pacing splits.
                    </p>
                  </div>

                  {error && (
                    <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-lg text-red-400 font-mono text-xs">
                      {error}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <button
                      onClick={() => setStep(2)}
                      className="font-mono text-xs text-zinc-500 hover:text-pure-white transition-colors uppercase cursor-pointer"
                    >
                      ← BACK
                    </button>
                    <button
                      onClick={handleGenerate}
                      disabled={loading}
                      className="px-6 py-3 rounded-lg bg-emerald-highlight hover:bg-emerald-glow disabled:bg-emerald-highlight/50 text-matte-black font-mono text-xs font-bold tracking-widest flex items-center space-x-2 transition-all duration-300 shadow-md shadow-emerald-highlight/10 cursor-pointer"
                    >
                      <span>{loading ? "GENERATING CYCLE..." : "COMPILE PROTOCOL"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Active generated program display */}
              {step === 4 && selectedProgram && (
                <div className="space-y-6">
                  {/* Program Header */}
                  <div className="glass-panel p-8 rounded-2xl border-white/5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded bg-emerald-highlight/10 border border-emerald-highlight/25 text-emerald-highlight font-mono text-[8px] font-bold tracking-widest uppercase">
                        ACTIVE CYCLE
                      </span>
                      <button
                        onClick={() => setStep(1)}
                        className="px-4 py-2 rounded border border-white/5 hover:border-white/10 text-titanium-silver hover:text-pure-white font-mono text-[9px] tracking-wider uppercase transition-all duration-200 cursor-pointer"
                      >
                        + Generate New Program
                      </button>
                    </div>
                    <h2 className="font-display font-black text-2xl md:text-3xl text-pure-white uppercase tracking-tight">
                      {selectedProgram.name}
                    </h2>
                    <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed">
                      {selectedProgram.description}
                    </p>

                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/5 text-center">
                      <div>
                        <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest block">GOAL</span>
                        <span className="font-mono text-xs text-pure-white font-bold">{selectedProgram.goal}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest block">EXPERIENCE</span>
                        <span className="font-mono text-xs text-pure-white font-bold">{selectedProgram.experienceLevel}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest block">FREQUENCY</span>
                        <span className="font-mono text-xs text-pure-white font-bold">{selectedProgram.daysPerWeek} DAYS/WK</span>
                      </div>
                    </div>
                  </div>

                  {/* Progression Recommendations Card */}
                  <div className="p-6 rounded-2xl bg-emerald-highlight/3 border border-emerald-highlight/10 flex items-start space-x-4">
                    <TrendingUp className="w-5 h-5 text-emerald-highlight flex-shrink-0 mt-0.5 text-glow-green" />
                    <div className="space-y-1">
                      <span className="font-mono text-[9px] font-bold text-emerald-highlight uppercase tracking-widest block">
                        CYCLE PROGRESSION SCHEME:
                      </span>
                      <p className="font-sans text-xs text-titanium-silver font-light leading-relaxed">
                        {getProgressionInstructions(selectedProgram.goal)}
                      </p>
                    </div>
                  </div>

                  {/* Workout Days Listing */}
                  <div className="space-y-4">
                    {selectedProgram.days.map((day: any) => (
                      <div key={day.id} className="glass-panel rounded-2xl border-white/5 overflow-hidden">
                        <div className="bg-white/2 px-6 py-4 border-b border-white/5 flex items-center justify-between">
                          <h4 className="font-display font-bold text-sm text-pure-white uppercase tracking-wide">
                            {day.name}
                          </h4>
                          <div className="flex items-center space-x-3">
                            <Link
                              href={`/logger?programId=${selectedProgram.id}&dayId=${day.id}`}
                              className="px-3 py-1.5 rounded bg-emerald-highlight/10 hover:bg-emerald-highlight hover:text-matte-black border border-emerald-highlight/25 text-emerald-highlight font-mono text-[9px] font-bold tracking-wider uppercase transition-all duration-200"
                            >
                              LOG SESSION
                            </Link>
                            <span className="font-mono text-[9px] text-emerald-highlight uppercase tracking-widest">
                              DAY 0{day.dayNumber}
                            </span>
                          </div>
                        </div>
                        <div className="divide-y divide-white/5">
                          {day.exercises.map((ex: any) => (
                            <div key={ex.id} className="px-6 py-4 flex items-center justify-between text-sm hover:bg-white/1 transition-all">
                              <div className="flex items-center space-x-3.5">
                                <span className="font-mono text-[10px] text-zinc-600">
                                  {ex.order.toString().padStart(2, "0")}.
                                </span>
                                <div>
                                  <span className="font-mono font-bold text-pure-white block">{ex.exerciseName}</span>
                                  <span className="font-mono text-[9px] text-zinc-500 uppercase">Primary Comp</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center space-x-6 text-right font-mono text-xs">
                                <div>
                                  <span className="text-zinc-500 text-[9px] uppercase block">Sets</span>
                                  <span className="text-pure-white">{ex.sets}</span>
                                </div>
                                <div>
                                  <span className="text-zinc-500 text-[9px] uppercase block">Reps</span>
                                  <span className="text-pure-white">{ex.reps}</span>
                                </div>
                                <div className="min-w-16">
                                  <span className="text-zinc-500 text-[9px] uppercase block">Intensity</span>
                                  <span className="text-emerald-highlight">{ex.intensity}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Program History / Sidebar (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="glass-panel p-6 rounded-2xl border-white/5 space-y-4">
                <h3 className="font-display font-bold text-sm tracking-widest text-pure-white uppercase flex items-center space-x-2">
                  <History className="w-4.5 h-4.5 text-emerald-highlight" />
                  <span>Program History</span>
                </h3>
                
                <div className="divide-y divide-white/5 max-h-[50vh] overflow-y-auto pr-1">
                  {history.length === 0 ? (
                    <p className="text-xs font-mono text-zinc-600 italic py-4">No program templates generated yet.</p>
                  ) : (
                    history.map((prog) => (
                      <button
                        key={prog.id}
                        onClick={() => { setSelectedProgram(prog); setStep(4); }}
                        className={`w-full py-4 text-left block group border-b border-transparent transition-all duration-200 ${
                          selectedProgram?.id === prog.id ? "border-l-2 border-emerald-highlight pl-2" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold text-pure-white truncate max-w-[80%] group-hover:text-emerald-highlight transition-colors block">
                            {prog.name}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-emerald-highlight transition-colors" />
                        </div>
                        <div className="flex justify-between items-center mt-1 text-[9px] font-mono text-zinc-500">
                          <span>{prog.goal} // {prog.daysPerWeek}D</span>
                          <span>{new Date(prog.createdAt).toLocaleDateString("en-US", {month:"numeric", day:"numeric"})}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </NavigationShell>
  );
}
