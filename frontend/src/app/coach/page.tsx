"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bot, 
  Send, 
  Zap, 
  Activity,
  Shield,
  ChevronRight,
  RotateCcw,
  Sparkles,
  MessageSquare,
  User,
  Camera,
  X
} from "lucide-react";
import NavigationShell from "../../components/NavigationShell";
import { api } from "../../utils/api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  { icon: "🏋️", text: "My squat is stuck at 140kg. How do I break the plateau?" },
  { icon: "📊", text: "Explain RPE 8 vs RPE 9 for my training." },
  { icon: "💪", text: "How do I fix knee caving in my squat?" },
  { icon: "🔥", text: "What's the best peaking protocol for a meet in 6 weeks?" },
  { icon: "😴", text: "My recovery is poor. What should I prioritize?" },
  { icon: "⚡", text: "Calculate plate setup for 145kg on a 20kg bar." },
];

const SESSION_TEMPLATES = [
  { name: "SBD Programming", icon: Activity, desc: "Periodization & strength cycles" },
  { name: "Technique Fixes", icon: Zap, desc: "Form corrections & cues" },
  { name: "Meet Prep", icon: Shield, desc: "Competition peaking & openers" },
  { name: "Recovery", icon: Sparkles, desc: "Fatigue management & deload" },
];

// Simple markdown renderer (bold, italic, lists, headers)
function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^### (.+)$/gm, '<h3 class="text-emerald-400 font-bold text-sm mt-3 mb-1 uppercase tracking-wider">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-white font-bold text-base mt-4 mb-2">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-white font-bold text-lg mt-4 mb-2">$1</h1>')
    .replace(/^\* (.+)$/gm, '<li class="flex items-start gap-2 my-1"><span class="text-emerald-400 mt-0.5 flex-shrink-0">•</span><span>$1</span></li>')
    .replace(/^\d+\. (.+)$/gm, '<li class="flex items-start gap-2 my-1"><span class="text-emerald-400 font-mono text-xs font-bold mt-0.5 flex-shrink-0">›</span><span>$1</span></li>')
    .replace(/`(.+?)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded font-mono text-xs text-emerald-300">$1</code>')
    .replace(/\n\n/g, '<br/><br/>');
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="flex items-end gap-3 mb-4"
    >
      <div className="w-8 h-8 rounded-full bg-emerald-highlight/15 border border-emerald-highlight/30 flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-emerald-highlight" />
      </div>
      <div className="glass-panel px-4 py-3 rounded-2xl rounded-bl-sm">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-emerald-highlight"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex items-end gap-3 mb-4 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser 
          ? "bg-white/10 border border-white/20" 
          : "bg-emerald-highlight/15 border border-emerald-highlight/30"
      }`}>
        {isUser 
          ? <User className="w-4 h-4 text-titanium-silver" />
          : <Bot className="w-4 h-4 text-emerald-highlight" />
        }
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        {!isUser && (
          <span className="font-mono text-[9px] tracking-widest text-emerald-highlight uppercase ml-1">
            STRONGHOLD AI COACH
          </span>
        )}
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser 
            ? "bg-emerald-highlight/20 border border-emerald-highlight/30 text-pure-white rounded-br-sm text-right"
            : "glass-panel border-white/5 text-titanium-silver rounded-bl-sm"
        }`}>
          {message.image && (
            <div className="mb-3 rounded-xl overflow-hidden border border-white/5 max-h-60 shadow-lg shadow-black/25">
              <img src={message.image} alt="Form Check Stance" className="w-full object-contain max-h-60" />
            </div>
          )}
          {isUser ? (
            <p className="font-sans font-light">{message.content}</p>
          ) : (
            <div 
              className="font-sans font-light prose-sm"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
            />
          )}
        </div>
        <span className={`font-mono text-[9px] text-zinc-600 ${isUser ? "mr-1" : "ml-1"}`}>
          {message.timestamp.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </motion.div>
  );
}

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Welcome, Athlete. I am the **STRONGHOLD AI Strength Coach** — engineered for powerlifters, bodybuilders, and serious strength athletes.
 
I operate at the intersection of **biomechanics**, **periodization science**, and **elite coaching methodology**.
 
Ask me anything:
* **Technique corrections** — squat depth, bar path, bracing mechanics
* **Programming** — periodization, RPE, volume accumulation
* **Peaking** — meet prep, opener selection, attempt strategy
* **Recovery** — deload protocols, fatigue management, HRV
 
What challenge do you want to attack today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSession, setActiveSession] = useState("SBD Programming");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = useCallback(async (messageText: string) => {
    if ((!messageText.trim() && !selectedImage) || isLoading) return;

    const contentStr = messageText.trim() || "Analyze my lift form stance setup.";
    const currentImg = selectedImage || undefined;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: contentStr,
      image: currentImg,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const response = await api.chatWithCoach(contentStr, currentImg);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.reply,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `⚠️ **Connection error.** Unable to reach the coaching engine. Please ensure the backend server is running on port 5000 and retry.\n\n*Error: ${err.message}*`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, selectedImage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearSession = () => {
    setMessages([{
      id: "welcome-" + Date.now(),
      role: "assistant",
      content: "Session cleared. New coaching session initiated. What are we attacking today?",
      timestamp: new Date(),
    }]);
    setSelectedImage(null);
  };

  return (
    <NavigationShell>
      <div className="flex flex-col h-[calc(100vh-80px)] md:h-[calc(100vh-40px)] max-w-6xl mx-auto gap-0">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 flex-shrink-0">
          <div>
            <h1 className="font-display font-black text-3xl md:text-5xl text-pure-white uppercase tracking-tight">
              AI STRENGTH COACH
            </h1>
            <p className="font-mono text-[10px] tracking-widest text-emerald-highlight uppercase mt-1">
              BIOMECHANICAL INTELLIGENCE // GEMINI-POWERED COACHING ENGINE
            </p>
          </div>
          <div className="flex gap-3">
            {SESSION_TEMPLATES.map((s) => {
              const Icon = s.icon;
              const isActive = activeSession === s.name;
              return (
                <button
                  key={s.name}
                  onClick={() => setActiveSession(s.name)}
                  className={`hidden md:flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono transition-all ${
                    isActive 
                      ? "bg-emerald-highlight/10 border-emerald-highlight/30 text-emerald-highlight" 
                      : "border-white/10 text-zinc-500 hover:border-white/20 hover:text-titanium-silver"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span className="hidden lg:inline">{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main chat area */}
        <div className="flex-1 flex gap-6 min-h-0">
          {/* Chat Window */}
          <div className="flex-1 flex flex-col glass-panel rounded-2xl border-white/5 overflow-hidden">
            {/* Chat header bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-highlight animate-pulse" />
                <span className="font-mono text-[10px] tracking-widest text-emerald-highlight uppercase">
                  STRONGHOLD COACH ONLINE
                </span>
              </div>
              <button
                onClick={clearSession}
                className="flex items-center gap-2 text-zinc-600 hover:text-titanium-silver transition-colors font-mono text-[10px] tracking-wider"
              >
                <RotateCcw className="w-3 h-3" />
                <span>NEW SESSION</span>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-1 scrollbar-thin">
              <AnimatePresence>
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}
                {isLoading && <TypingIndicator />}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Selected Image Preview (Above input) */}
            <AnimatePresence>
              {selectedImage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-5 pb-3 flex items-center gap-3 flex-shrink-0 border-t border-white/5 pt-3 bg-black/20"
                >
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-emerald-highlight/30 shadow-lg shadow-emerald-highlight/5 flex-shrink-0">
                    <img src={selectedImage} alt="Stance Preview" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setSelectedImage(null)}
                      className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-950/85 hover:bg-red-900 border border-red-800/40 flex items-center justify-center text-[9px] text-red-200 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                  <div className="text-left">
                    <span className="font-mono text-[9px] text-emerald-highlight uppercase block tracking-wider font-bold">
                      IMAGE DETECTED // STANCE FORM ANALYSIS READY
                    </span>
                    <span className="font-sans text-[10px] text-zinc-500">
                      Write your question or click send to run biomechanics checks.
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Prompts */}
            <div className="px-5 pt-3 border-t border-white/5 flex-shrink-0">
              <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none">
                {QUICK_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(prompt.text)}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/3 hover:bg-white/6 border border-white/8 hover:border-emerald-highlight/20 text-zinc-400 hover:text-pure-white font-mono text-[10px] whitespace-nowrap transition-all duration-200 disabled:opacity-40"
                  >
                    <span>{prompt.icon}</span>
                    <span className="max-w-[120px] truncate">{prompt.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <div className="px-5 pb-5 flex-shrink-0">
              <div className="flex items-end gap-3 bg-white/3 border border-white/10 rounded-xl p-3 focus-within:border-emerald-highlight/40 transition-colors">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer"
                  title="Upload Form Check Image"
                >
                  <Camera className="w-4 h-4 text-titanium-silver hover:text-emerald-highlight transition-colors" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = "auto";
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask your coach anything... (Enter to send, Shift+Enter for new line)"
                  rows={1}
                  disabled={isLoading}
                  className="flex-1 bg-transparent text-pure-white font-sans text-sm placeholder-zinc-600 resize-none outline-none leading-relaxed max-h-32 disabled:opacity-50"
                  style={{ minHeight: "24px" }}
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={(!input.trim() && !selectedImage) || isLoading}
                  className="w-9 h-9 rounded-lg bg-emerald-highlight hover:bg-emerald-500 disabled:bg-zinc-700 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-200 flex-shrink-0 shadow-lg shadow-emerald-highlight/20"
                >
                  <Send className="w-4 h-4 text-matte-black" />
                </button>
              </div>
              <p className="font-mono text-[9px] text-zinc-600 mt-2 text-center tracking-widest">
                STRONGHOLD AI // BIOMECHANICAL PRECISION COACHING ENGINE
              </p>
            </div>
          </div>

          {/* Right sidebar — session info & tips (desktop only) */}
          <div className="hidden xl:flex flex-col w-64 gap-4 flex-shrink-0">
            {/* Session type */}
            <div className="glass-panel p-4 rounded-xl border-white/5 space-y-3">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                Active Session
              </span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-highlight" />
                <span className="font-display font-bold text-sm text-pure-white">{activeSession}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500">Messages</span>
                <span className="text-titanium-silver">{messages.length}</span>
              </div>
            </div>

            {/* Coach capabilities */}
            <div className="glass-panel p-4 rounded-xl border-white/5 space-y-3">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                Coach Specialties
              </span>
              {[
                { icon: "📸", label: "Image Form Analysis" },
                { icon: "🏋️", label: "SBD Technique Analysis" },
                { icon: "📈", label: "Progressive Overload" },
                { icon: "🔢", label: "Plate Calculator" },
                { icon: "⚡", label: "RPE Autoregulation" },
                { icon: "💤", label: "Recovery Optimization" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <span className="text-sm">{item.icon}</span>
                  <span className="font-mono text-[10px] text-titanium-silver">{item.label}</span>
                </div>
              ))}
            </div>

            {/* Power tip */}
            <div className="glass-panel p-4 rounded-xl border border-emerald-highlight/10 space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-emerald-highlight" />
                <span className="font-mono text-[9px] tracking-widest text-emerald-highlight uppercase">
                  Power Tip
                </span>
              </div>
              <p className="font-sans text-[11px] text-titanium-silver font-light leading-relaxed">
                Upload a side or front profile picture of your lift stance to get instant mechanical feedback.
              </p>
            </div>

            {/* Keyboard shortcut */}
            <div className="glass-panel p-4 rounded-xl border-white/5 space-y-2">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver uppercase block">
                Shortcuts
              </span>
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-zinc-500">Send message</span>
                <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-titanium-silver">⏎</kbd>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-zinc-500">New line</span>
                <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-titanium-silver">⇧⏎</kbd>
              </div>
            </div>
          </div>
        </div>
      </div>
    </NavigationShell>
  );
}
