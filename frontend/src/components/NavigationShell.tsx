"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Shield, 
  LayoutDashboard, 
  Dumbbell, 
  Cpu, 
  Bot, 
  LogOut, 
  User as UserIcon,
  Menu,
  X,
  TrendingUp,
  GraduationCap,
  Scale,
  Trophy
} from "lucide-react";
import { api } from "../utils/api";
import ActiveWorkoutWidget from "./ActiveWorkoutWidget";

export default function NavigationShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Check if user is logged in
    const storedUser = localStorage.getItem("stronghold_user");
    const token = localStorage.getItem("stronghold_token");
    
    if (!token) {
      router.push("/auth/login");
    } else if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // Fetch profile
      api.getProfile()
        .then(profile => {
          setUser(profile);
          localStorage.setItem("stronghold_user", JSON.stringify(profile));
        })
        .catch(() => {
          api.logout();
          router.push("/auth/login");
        });
    }
  }, [router]);

  const handleLogout = () => {
    api.logout();
    router.push("/auth/login");
  };

  const navGroups = [
    {
      title: "TRAIN",
      items: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Strength Analytics", href: "/analytics", icon: TrendingUp },
        { name: "Program Builder", href: "/builder", icon: Cpu },
      ]
    },
    {
      title: "LEARN",
      items: [
        { name: "Exercise Intel", href: "/exercises", icon: Dumbbell },
        { name: "Powerlifting Academy", href: "/academy", icon: GraduationCap },
        { name: "Technique Vault", href: "/vault", icon: Shield },
      ]
    },
    {
      title: "COMPETE",
      items: [
        { name: "Lift Comparison", href: "/compare", icon: Scale },
        { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
      ]
    },
    {
      title: "YOU",
      items: [
        { name: "Athlete Profile", href: "/profile", icon: UserIcon },
        { name: "AI Strength Coach", href: "/coach", icon: Bot },
      ]
    }
  ];

  if (!mounted || !user) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Shield className="w-12 h-12 text-emerald-highlight animate-pulse" />
          <p className="text-[12px] font-mono tracking-widest text-titanium-silver uppercase">
            Authorizing Athlete Session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#050505]">
      {/* Mobile Top Navbar */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 glass-panel border-b border-white/5 z-50">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <Shield className="w-6 h-6 text-emerald-highlight text-glow-green" />
          <span className="font-display font-bold text-sm tracking-[0.2em] text-pure-white">
            STRONGHOLD
          </span>
        </Link>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-pure-white hover:text-emerald-highlight transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Overlay Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-[#050505]/95 z-40 flex flex-col pt-24 px-8 space-y-6">
          <div className="flex-1 overflow-y-auto space-y-6 pr-2 max-h-[60vh]">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-2">
                <div className="font-mono text-[9px] tracking-widest text-[#8E8E93] uppercase font-bold px-1">
                  // {group.title}
                </div>
                <div className="flex flex-col space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center space-x-4 py-2 border-b border-white/2 text-md font-display tracking-wider ${
                          isActive ? "text-emerald-highlight font-bold" : "text-titanium-silver hover:text-pure-white"
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? "text-emerald-highlight" : "text-titanium-silver"}`} />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="pt-6 flex flex-col space-y-4">
            <div className="flex items-center space-x-3 text-titanium-silver">
              <UserIcon className="w-5 h-5" />
              <span className="font-mono text-sm">{user.name || user.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-4 py-3 text-red-500 font-display tracking-wider text-left"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out Session</span>
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-white/5 p-6 space-y-8 h-screen sticky top-0">
        <Link href="/dashboard" className="flex items-center space-x-3 py-2">
          <Shield className="w-8 h-8 text-emerald-highlight text-glow-green" />
          <div className="flex flex-col">
            <span className="font-display font-black text-md tracking-[0.2em] text-pure-white leading-tight">
              STRONGHOLD
            </span>
            <span className="font-mono text-[9px] tracking-widest text-emerald-highlight uppercase leading-none">
              ATHLETE_OS_V1.0
            </span>
          </div>
        </Link>

        {/* Sidebar Nav Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto pr-1">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-2">
              <span className="font-mono text-[9px] tracking-widest text-titanium-silver/50 uppercase block px-3">
                // {group.title}
              </span>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-mono tracking-wider transition-all duration-200 ${
                        isActive 
                          ? "bg-emerald-highlight/10 text-emerald-highlight border border-emerald-highlight/20 font-bold" 
                          : "text-titanium-silver hover:bg-white/5 hover:text-pure-white"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${isActive ? "text-emerald-highlight" : "text-titanium-silver"}`} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Profile / Footer */}
        <div className="pt-6 border-t border-white/5 flex flex-col space-y-4">
          <div className="flex items-center space-x-3 px-2">
            <div className="w-8 h-8 rounded-full bg-emerald-highlight/10 border border-emerald-highlight/20 flex items-center justify-center text-emerald-highlight font-mono font-bold text-sm">
              {user.name ? user.name.charAt(0) : "A"}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-mono text-[11px] font-bold text-pure-white truncate">
                {user.name || "Athlete"}
              </span>
              <span className="font-mono text-[8px] text-emerald-highlight tracking-widest uppercase">
                {user.lifterType || "POWERLIFTER"}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-mono tracking-widest text-red-500 hover:bg-red-950/20 hover:text-red-400 border border-transparent hover:border-red-900/30 transition-all duration-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>TERMINATE SESSION</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen relative overflow-x-hidden">
        {/* Background glow effects */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] aspect-square rounded-full bg-emerald-highlight/3 blur-[180px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] aspect-square rounded-full bg-bottle-green/10 blur-[150px] pointer-events-none"></div>
        
        <div className="flex-1 p-6 md:p-10 z-10">
          {children}
        </div>
        <ActiveWorkoutWidget />
      </main>
    </div>
  );
}
