/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Cpu, 
  Sparkles, 
  Compass, 
  FileText, 
  Flame, 
  Calculator, 
  Settings, 
  CheckCircle2, 
  Menu, 
  X, 
  User, 
  DollarSign, 
  Award,
  BookOpen,
  TrendingUp,
  Link2,
  LogOut,
  LogIn,
  Store,
  Image as ImageIcon,
  MonitorSmartphone,
  Lock
} from "lucide-react";
import { Ffmniche, RoadmapStep } from "./types";
import NicheSelector from "./components/NicheSelector";
import MentorChat from "./components/MentorChat";
import ProposalGenerator from "./components/ProposalGenerator";
import ObjectionNegotiator from "./components/ObjectionNegotiator";
import PricingCalculator from "./components/PricingCalculator";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import LoginScreen from "./components/LoginScreen";
import UltraPremiumModal from "./components/UltraPremiumModal";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("chat");
  const [selectedNiche, setSelectedNiche] = useState<Ffmniche>(() => {
    const saved = localStorage.getItem("ffm_selected_niche");
    return (saved as Ffmniche) || "web_dev";
  });
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [showPremiumModal, setShowPremiumModal] = useState<boolean>(false);

  // Premium Status State
  const [isPremium, setIsPremium] = useState<boolean>(() => {
    return localStorage.getItem("ffm_is_premium") === "true";
  });

  // Listen for premium changed events dynamically across files
  useEffect(() => {
    const handlePremiumEvent = (e: any) => {
      const state = e.detail?.isPremium;
      setIsPremium(!!state);
    };
    
    const handleShowPremiumModal = () => {
      setShowPremiumModal(true);
    };

    window.addEventListener("ffm_premium_changed", handlePremiumEvent as any);
    window.addEventListener("ffm_show_premium_modal", handleShowPremiumModal);

    return () => {
      window.removeEventListener("ffm_premium_changed", handlePremiumEvent as any);
      window.removeEventListener("ffm_show_premium_modal", handleShowPremiumModal);
    };
  }, []);

  // User Authentications States
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [bypassAuth, setBypassAuth] = useState<boolean>(false);

  // Intro Sky-blue Loader States 
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [isIntroDismissing, setIsIntroDismissing] = useState<boolean>(false);
  const [introPercent, setIntroPercent] = useState<number>(0);
  const [introStatusText, setIntroStatusText] = useState<string>("Preparing Yash Sir's Gyaani System...");

  // User Profile Preferences for Persona adaptation
  const [profile, setProfile] = useState({
    name: localStorage.getItem("ffm_username") || "Freelancer Specialist",
    weeklyGoal: localStorage.getItem("ffm_weekly_goal") || "1000",
    portfolioUrl: localStorage.getItem("ffm_portfolio_url") || ""
  });

  // User Custom Private Gemini API key state to permanently solve 429 limits
  const [customGeminiKey, setCustomGeminiKey] = useState<string>(() => {
    return localStorage.getItem("ffm_custom_gemini_key") || "";
  });

  // Listen to Auth state change
  useEffect(() => {
    // Check for real payment success URL params
    if (window.location.search.includes("upgrade_success=true")) {
      localStorage.setItem("ffm_is_premium", "true");
      setIsPremium(true);
      window.history.replaceState({}, document.title, window.location.pathname);
      alert("Payment Successful! Ultra Premium Features Unlocked.");
    } else if (window.location.search.includes("upgrade_canceled=true")) {
      window.history.replaceState({}, document.title, window.location.pathname);
      alert("Payment Canceled. Note: Ultra Premium features block limits will apply.");
    }

    // Safety fallback timeout: if firebase takes more than 1.5 seconds, unblock loading
    const safetyTimeout = setTimeout(() => {
      setIsAuthLoading(false);
    }, 1500);

    try {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        clearTimeout(safetyTimeout);
        setCurrentUser(user);
        setIsAuthLoading(false);
        if (user) {
          const name = user.displayName || user.email?.split("@")[0] || "Freelancer Specialist";
          setProfile((prev) => ({
            ...prev,
            name: localStorage.getItem("ffm_username") || name
          }));
        }
      }, (error) => {
        console.error("Auth state observer error:", error);
        clearTimeout(safetyTimeout);
        setIsAuthLoading(false);
      });

      return () => {
        clearTimeout(safetyTimeout);
        unsubscribe();
      };
    } catch (e) {
      console.error("Failed to run onAuthStateChanged:", e);
      clearTimeout(safetyTimeout);
      setIsAuthLoading(false);
    }
  }, []);

  const dismissIntro = () => {
    setIsIntroDismissing(true);
    setTimeout(() => {
      setShowIntro(false);
    }, 600);
  };

  // Intro loading percentage controller and automated status sequences
  useEffect(() => {
    let timer: any;
    
    const interval = setInterval(() => {
      setIntroPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          timer = setTimeout(() => {
            dismissIntro();
          }, 600);
          return 100;
        }

        // Beautiful sequential status comments
        if (prev < 20) {
          setIntroStatusText("Initializing FFM PRO AI v3.5 Flash core...");
        } else if (prev < 42) {
          setIntroStatusText("Compiling high-converting client pitches...");
        } else if (prev < 68) {
          setIntroStatusText("Synchronizing Google Search grounding parameters...");
        } else if (prev < 88) {
          setIntroStatusText("Booting real-time multimodals & realistic TTS voice systems...");
        } else {
          setIntroStatusText("Yash Sir's workspace optimized! let's crack it! 🎯");
        }

        const step = Math.floor(Math.random() * 8) + 4;
        const nextVal = prev + step;
        return nextVal > 100 ? 100 : nextVal;
      });
    }, 65);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

  // Track Roadmap status
  const [roadmapSteps, setRoadmapSteps] = useState<RoadmapStep[]>(() => {
    const saved = localStorage.getItem("ffm_roadmap_progress");
    if (saved) return JSON.parse(saved);

    return [
      {
        id: "step-1",
        title: "Mindset & Niche Domination",
        description: "De-program raw hourly begging. Pick a high-ticket niche where clients see massive direct business ROI.",
        category: "mindset",
        yashTip: "Arre waah! Web Dev, Video Editing standard roles have too much noise. Reposition yourself as an 'AI Integration Specialist' or 'Scale Copywriter' tonight!",
        checkboxes: [
          { id: "mind-1", text: "Choose your primary high-ticket focus niche in FFM Selector", done: true },
          { id: "mind-2", text: "Map your Target Hourly Goal using the FFM Calculator", done: false },
          { id: "mind-3", text: "Delete your old generic 'I can do anything' Upwork profile draft", done: false },
        ]
      },
      {
        id: "step-2",
        title: "Constructing Golden Proof Assets",
        description: "Clients hire specialists because of instant visible proof. Build solid proof before hunting for clients.",
        category: "setup",
        yashTip: "Focus karo! Do NOT build generic layouts. Create 3 laser-focused Google Drive proof links, mockups, or record a direct 2-min Loom walking through a sample solution.",
        checkboxes: [
          { id: "set-1", text: "Record a 2-minute Loom video walking through a custom solution breakdown", done: false },
          { id: "set-2", text: "Create an open-access Google Drive/Figma folder named 'Proof of Work'", done: false },
          { id: "set-3", text: "Write 2 case studies outlining exact before vs after client conversions", done: false },
        ]
      },
      {
        id: "step-3",
        title: "The FFM Outbound Acquisition Hunt",
        description: "Outreach is an empirical numbers game. Avoid generic cold copy-pasting. Use directHooks and custom audits.",
        category: "outbound",
        yashTip: "Bilkul sahi! Your first sentence in every LinkedIn message or Upwork bid must be a direct callback to their problem. Zero 'Hi, I am an expert' slop!",
        checkboxes: [
          { id: "out-1", text: "Draft 5 attention-grabbing proposal Hooks in the Pitch Creator Tab", done: false },
          { id: "out-2", text: "Identify and filter 10 active prospective clients on Upwork or LinkedIn", done: false },
          { id: "out-3", text: "Send 3 custom-tailored video audits to local business owners directly", done: false },
        ]
      },
      {
        id: "step-4",
        title: "Closing Dials & Retainer Loops",
        description: "Overcome price pushback by offering a modular paid milestone pilot. Transition high clients to monthly retains.",
        category: "closing",
        yashTip: "Let's crack it! If they say you are too expensive, pivot immediately to a smaller, low-friction $300 pilot. Once inside, delight them and pitch standard monthly services.",
        checkboxes: [
          { id: "close-1", text: "Complete 2 client simulation meetings in the Objection Negotiator Tab", done: false },
          { id: "close-2", text: "Audit client objections using Yash Sir's Evaluator Mode", done: false },
          { id: "close-3", text: "Create a formal retainer proposal offering 24/7 continuous pipeline flow", done: false },
        ]
      }
    ];
  });

  // Keep state synced inside localStorage
  useEffect(() => {
    localStorage.setItem("ffm_selected_niche", selectedNiche);
  }, [selectedNiche]);

  useEffect(() => {
    localStorage.setItem("ffm_roadmap_progress", JSON.stringify(roadmapSteps));
  }, [roadmapSteps]);

  const handleProfileChange = (key: string, val: string) => {
    const updated = { ...profile, [key]: val };
    setProfile(updated);
    localStorage.setItem(`ffm_${key === "weeklyGoal" ? "weekly_goal" : key === "portfolioUrl" ? "portfolio_url" : "username"}`, val);
  };

  const handleToggleCheckbox = (stepId: string, boxId: string) => {
    const updated = roadmapSteps.map((step) => {
      if (step.id === stepId) {
        return {
          ...step,
          checkboxes: step.checkboxes.map((box) => 
            box.id === boxId ? { ...box, done: !box.done } : box
          )
        };
      }
      return step;
    });
    setRoadmapSteps(updated);
  };

  // Compute overall roadmap progress percentage
  const totalBoxes = roadmapSteps.flatMap(s => s.checkboxes).length;
  const completedBoxes = roadmapSteps.flatMap(s => s.checkboxes).filter(b => b.done).length;
  const progressPercent = totalBoxes > 0 ? Math.round((completedBoxes / totalBoxes) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#080C14] text-slate-100 flex flex-col font-sans relative overflow-x-hidden select-none">
      
      {/* Sky-blue Premium Cyber Intro Animation Splash */}
      {showIntro && (
        <div 
          id="skyblue-cyber-intro-splash"
          className={`fixed inset-0 bg-[#05070D] z-[99999] flex flex-col items-center justify-center overflow-hidden transition-all duration-700 ease-out ${
            isIntroDismissing 
              ? "opacity-0 pointer-events-none scale-105 filter blur-md" 
              : "opacity-100 scale-100"
          }`}
        >
          {/* Neon sky-blue and cyan radial glowing background gradients */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.15)_0%,transparent_65%)] pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-[200%] bg-[linear-gradient(rgba(14,165,233,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.02)_1px,transparent_1px)] bg-[size:35px_35px] opacity-50 animate-scanline pointer-events-none" />
          
          {/* Cyber Dual concentric orbital rings scanning space in opposite directions */}
          <div className="absolute h-[420px] w-[420px] rounded-full border border-sky-500/10 animate-orbitspin flex items-center justify-center pointer-events-none">
            <div className="h-[400px] w-[400px] rounded-full border border-dashed border-sky-400/20" />
          </div>
          <div className="absolute h-[330px] w-[330px] rounded-full border border-cyan-400/20 border-dashed animate-orbitreverse flex items-center justify-center pointer-events-none">
            <div className="h-[310px] w-[310px] rounded-full border border-dotted border-sky-300/30" />
          </div>
          
          {/* Floating glowing light node particles in gorgeous sky blue */}
          <div className="absolute w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.9)] left-[20%] top-[25%] animate-particle-1 pointer-events-none" />
          <div className="absolute w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.8)] right-[25%] top-[20%] animate-particle-2 pointer-events-none" />
          <div className="absolute w-3 h-3 rounded-full bg-sky-200 shadow-[0_0_20px_rgba(186,230,253,0.9)] left-[30%] bottom-[22%] animate-particle-3 pointer-events-none" />
          <div className="absolute w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_15px_rgba(56,189,248,0.85)] right-[28%] bottom-[28%] animate-particle-4 pointer-events-none" />

          {/* Central content container */}
          <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-lg">
            
            {/* Spinning & pulsing cyber engine logo */}
            <div className="relative mb-6 flex items-center justify-center">
              <div className="absolute -inset-4 bg-gradient-to-r from-sky-500 to-cyan-500 rounded-2xl opacity-25 blur-2xl animate-pulse" />
              <div className="relative p-5 sm:p-6 rounded-2xl bg-slate-950/90 border border-sky-500/35 text-sky-450 shadow-[0_0_40px_rgba(14,165,233,0.3)] animate-skyglow">
                <Cpu className="w-11 h-11 animate-spin" style={{ animationDuration: '8s' }} />
              </div>
            </div>

            {/* Glowing system typography */}
            <div className="space-y-2 select-none">
              <h2 className="font-heading font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-white text-3xl sm:text-4.5xl drop-shadow-[0_0_25px_rgba(56,189,248,0.35)] uppercase animate-textpulse">
                FFM PRO AI
              </h2>
              <p className="text-[10px] font-mono font-bold tracking-[0.25em] text-sky-400/90 uppercase">
                v3.5 FLASH • ENGINE INITIALIZING
              </p>
            </div>

            {/* High precision loading percentage bar */}
            <div className="w-68 sm:w-85 bg-slate-950 p-1 border border-sky-500/30 rounded-full h-4 mt-8 overflow-hidden relative shadow-[0_0_20px_rgba(14,165,233,0.2)]">
              <div 
                className="bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-300 h-full rounded-full transition-all duration-200 shadow-[0_0_15px_rgba(56,189,248,0.8)]"
                style={{ width: `${introPercent}%` }}
              />
            </div>

            {/* Status dynamic values */}
            <div className="mt-4.5 flex flex-col items-center gap-1 min-h-[44px]">
              <span className="text-xs font-mono font-extrabold text-slate-150 flex items-center gap-1.5">
                <span>{introPercent}% Loaded</span>
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
              </span>
              <p className="text-[10px] font-bold text-sky-400/95 font-mono tracking-wider uppercase animate-pulse">
                {introStatusText}
              </p>
            </div>

            {/* Explanatory subtitle and manual enter key */}
            <button
              id="skip-intro-btn-action"
              onClick={dismissIntro}
              className="mt-8 flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-950/80 hover:bg-sky-950/30 text-sky-400 border border-sky-500/35 hover:border-sky-300 hover:text-white font-black text-xs uppercase tracking-wider transition-all duration-300 shadow-[0_0_20px_rgba(14,165,233,0.15)] active:scale-95 cursor-pointer"
            >
              <span>Let's Crack It!</span>
              <span className="px-1.5 py-0.5 rounded bg-sky-950 border border-sky-400/30 text-[9px] font-mono text-sky-300">SKIP 🚀</span>
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Login Portal Frame if not authenticated */}
      {!showIntro && !isAuthLoading && !currentUser && !bypassAuth && (
        <LoginScreen 
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            if (user) {
              const name = user.displayName || user.email?.split("@")[0] || "Freelancer Specialist";
              setProfile((prev) => ({
                ...prev,
                name: name
              }));
              localStorage.setItem("ffm_username", name);
            }
          }}
          onSkip={() => setBypassAuth(true)}
        />
      )}

      {(currentUser || bypassAuth) ? (
        <>
          {/* Background Aurora Radial Gradients */}
          <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-950/15 via-transparent to-transparent pointer-events-none" />
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute top-[40%] -left-32 w-80 h-80 bg-violet-500/5 blur-[120px] rounded-full pointer-events-none" />

          {/* Top Banner Branding Header */}
          <header className="border-b border-slate-800 bg-slate-950/60 backdrop-blur-md px-5 py-3.5 flex justify-between items-center relative z-20 shrink-0">
        <div className="flex items-center gap-3">
          <button 
            id="sidebar-toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white transition cursor-pointer"
            title="Toggle sidebar"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-slate-100 shadow-lg border border-indigo-400/20">
              <Cpu className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-heading font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-indigo-150 to-indigo-300 text-base">
                  FFM PRO AI
                </h1>
                {isPremium ? (
                  <span className="text-[9px] bg-amber-500/15 border border-amber-500/40 text-amber-400 px-2 py-0.5 rounded-full font-sans font-extrabold uppercase tracking-widest animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                    👑 PREMIUM VIP ACTIVE
                  </span>
                ) : (
                  <button 
                    onClick={() => setShowPremiumModal(true)}
                    className="text-[9px] bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 px-2 py-0.5 rounded-full font-sans font-extrabold uppercase tracking-wider transition duration-200 block text-center shadow-[0_0_10px_rgba(245,158,11,0.4)] cursor-pointer animate-pulse"
                    title="Unlock Ultra Premium VIP for ₹1!"
                  >
                    👑 ULTRA PREMIUM (₹1)
                  </button>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wide">Yash sir's Ultimate Freelance Engine</p>
            </div>
          </div>
        </div>

        {/* Global Progress and User Header Quick Info */}
        <div className="flex items-center gap-4 text-xs">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Class Progress</span>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-24 bg-slate-800 h-1.5 rounded-full overflow-hidden border border-slate-700">
                <div 
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="font-mono text-xs text-indigo-400 font-bold">{progressPercent}%</span>
            </div>
          </div>

          {!currentUser && bypassAuth ? (
            <button
              id="header-connect-auth-btn"
              onClick={() => {
                setBypassAuth(false);
              }}
              className="flex items-center gap-1.5 bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-heavy text-[11px] uppercase tracking-wider py-1.5 px-3 rounded-full cursor-pointer transition shadow-[0_0_15px_rgba(56,189,248,0.3)]"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login / Connect 🔒</span>
            </button>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5 bg-slate-900/65 py-1 px-3 border border-slate-800 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-slate-300 font-medium">Hello, {profile.name.split(" ")[0]}!</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Body Grid */}
      <div className="flex-1 flex overflow-hidden relative z-10 w-full">
        
        {/* Dynamic Sidebar menu */}
        <div 
          className={`shrink-0 border-r border-slate-850 bg-slate-950/40 backdrop-blur-sm transition-all duration-300 flex flex-col justify-between overflow-y-auto ${
            sidebarOpen ? "w-64" : "w-0 border-r-0 overflow-hidden"
          }`}
        >
          <div className="p-4 space-y-5">
            {/* Active profile card */}
            <div className="bg-gradient-to-b from-slate-900/80 to-slate-950/60 p-3.5 rounded-xl border border-slate-800 space-y-3">
              <span className="text-[9px] uppercase tracking-wider font-bold text-indigo-400 block font-heading">Active Persona Profile</span>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div>
                  <label className="text-slate-400 text-[10px] font-semibold block">Primary Niche:</label>
                  <span className="text-slate-200 capitalize font-bold font-mono mt-0.5 block flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                    {selectedNiche.replace("_", " ")}
                  </span>
                </div>
                <div>
                  <label className="text-slate-400 text-[10px] font-semibold block">Weekly Goal Target:</label>
                  <span className="text-emerald-400 font-bold font-mono mt-0.5 block">
                    ${parseFloat(profile.weeklyGoal).toLocaleString()} / week
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Lists */}
            <div className="space-y-1.5">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block px-2.5 mb-1.5">
                WORKSPACE TOOLSETS
              </span>
              
              <button
                id="tab-btn-chat"
                onClick={() => setActiveTab("chat")}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                  activeTab === "chat" 
                    ? "bg-indigo-600/90 text-white shadow-md shadow-indigo-950/40 border border-indigo-400/20" 
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>FFM PRO Gemini Chat</span>
                </div>
                {activeTab !== "chat" && <span className="text-[9px] bg-indigo-950 text-indigo-400 px-1.5 py-0.5 rounded-full border border-indigo-800/30">Clone</span>}
              </button>

              <button
                id="tab-btn-roadmap"
                onClick={() => setActiveTab("roadmap")}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                  activeTab === "roadmap" 
                    ? "bg-indigo-600/95 text-white shadow-md shadow-indigo-950/40 border border-indigo-400/20" 
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4" />
                  <span>Masterclass Roadmap</span>
                </div>
                <span className="text-[9px] bg-slate-900 text-slate-450 border border-slate-800 px-1.5 py-0.5 rounded-full font-bold">
                  {progressPercent}%
                </span>
              </button>

              <button
                id="tab-btn-proposal"
                onClick={() => setActiveTab("proposal")}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                  activeTab === "proposal" 
                    ? "bg-indigo-600/95 text-white shadow-md shadow-indigo-950/40 border border-indigo-400/20" 
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4" />
                  <span>Proposal Pitch Creator</span>
                </div>
              </button>

              <button
                id="tab-btn-negotiate"
                onClick={() => setActiveTab("negotiate")}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                  activeTab === "negotiate" 
                    ? "bg-indigo-600/95 text-white shadow-md shadow-indigo-950/40 border border-indigo-400/20" 
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Flame className="w-4 h-4" />
                  <span>Negotiation Sim Lab</span>
                </div>
              </button>

              <button
                id="tab-btn-calculator"
                onClick={() => setActiveTab("calculator")}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                  activeTab === "calculator" 
                    ? "bg-indigo-600/95 text-white shadow-md shadow-indigo-950/40 border border-indigo-400/20" 
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Calculator className="w-4 h-4" />
                  <span>Pricing Calculator</span>
                </div>
              </button>

              <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400 block px-2.5">
                PERSONAL memory
              </span>
              <button
                id="tab-btn-settings"
                onClick={() => setActiveTab("settings")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                  activeTab === "settings" 
                    ? "bg-indigo-600/95 text-white shadow-md border border-indigo-400/20" 
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>My Profile Preferences</span>
              </button>

              <button
                id="tab-btn-install"
                onClick={() => setActiveTab("install")}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
                  activeTab === "install" 
                    ? "bg-fuchsia-600/95 text-white shadow-md border border-fuchsia-400/20" 
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <MonitorSmartphone className="w-4 h-4" />
                <span>Install on Windows</span>
              </button>

              {!isPremium && (
                <button
                  onClick={() => setShowPremiumModal(true)}
                  className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer bg-gradient-to-r from-amber-500/10 hover:from-amber-500/20 to-transparent border border-amber-500/30 text-amber-400"
                >
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4" />
                    <span>Get Ultra Premium (₹99)</span>
                  </div>
                  <Lock className="w-3.5 h-3.5 opacity-60" />
                </button>
              )}

              {currentUser ? (
                <button
                  id="tab-btn-signout"
                  onClick={async () => {
                    await signOut(auth);
                    setCurrentUser(null);
                    setBypassAuth(false);
                    localStorage.removeItem("ffm_username");
                    setProfile((prev) => ({
                      ...prev,
                      name: "Guest Specialist"
                    }));
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer text-red-400 hover:bg-red-950/10 hover:text-red-300"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out Account</span>
                </button>
              ) : bypassAuth ? (
                <button
                  id="tab-btn-login-prompt"
                  onClick={() => {
                    setBypassAuth(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer text-sky-400 hover:bg-sky-950/10 hover:text-sky-300 animate-pulse"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Login Now 🔐</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="p-4 border-t border-slate-850 text-[11px] text-slate-500 bg-slate-950/20">
            <div className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-indigo-400" />
              <span>Created for FFM Group</span>
            </div>
            <p className="mt-1 leading-relaxed">Always make Yash sir proud tonight!</p>
          </div>
        </div>

        {/* Core Main Render Frame */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 flex flex-col justify-between max-w-full">
          <div>
            
            {/* Tab: FFM PRO Gemini Chat (Direct Gemini Clone Core interface) */}
            {activeTab === "chat" && (
              <div id="full-chat-module" className="space-y-4">
                <div className="mb-4">
                  <h2 className="font-heading text-xl font-bold text-slate-100 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                    <span>Gemini Core Workspace : FFM PRO AI</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Solve programming tasks, analyze historical databases, research general science topics with real-time web search grounding!
                  </p>
                </div>
                
                {/* Embedded component */}
                <MentorChat />
              </div>
            )}

            {/* Tab: Masterclass Roadmap */}
            {activeTab === "roadmap" && (
              <div id="roadmap-module" className="space-y-6">
                <div>
                  <h2 className="font-heading text-xl font-bold text-slate-100 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-400" />
                    <span>Free Freelancing Masterclass (FFM) Roadmap</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Your step-by-step milestone log. Finish checklists to upgrade your game and make international clients chase you!
                  </p>
                </div>

                {/* Progress bar info box */}
                <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="space-y-1 text-center md:text-left">
                    <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest block">Elite Freelancer Progress</span>
                    <h3 className="text-xl font-extrabold text-slate-150">Currently {progressPercent}% Completed</h3>
                    <p className="text-xs text-slate-400">Complete items systematically. Double back with proof of work samples.</p>
                  </div>
                  <div className="relative flex justify-center items-center h-20 w-20">
                    {/* Ring progression */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="34" stroke="#1e293b" strokeWidth="6" fill="transparent" />
                      <circle 
                        cx="40" 
                        cy="40" 
                        r="34" 
                        stroke="#4f46e5" 
                        strokeWidth="6" 
                        strokeDasharray={213} 
                        strokeDashoffset={213 - (213 * progressPercent) / 100} 
                        fill="transparent" 
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <span className="absolute text-sm font-mono font-bold text-slate-100">{progressPercent}%</span>
                  </div>
                </div>

                {/* Niche Selector directly coupled on top of the Roadmap */}
                <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-5">
                  <NicheSelector 
                    selectedNiche={selectedNiche} 
                    onSelect={setSelectedNiche} 
                  />
                </div>

                {/* Main Steps Accordion Render */}
                <div className="space-y-4">
                  {roadmapSteps.map((step, index) => (
                    <div 
                      id={`roadmap-step-${step.id}`}
                      key={step.id} 
                      className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 relative overflow-hidden group"
                    >
                      <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-indigo-500 to-indigo-700" />
                      
                      <div className="pl-3">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-950/40 border border-indigo-900/40 px-2.5 py-0.5 rounded-full inline-block mb-2">
                          Phase {index + 1}
                        </span>
                        <h4 className="font-heading font-extrabold text-lg text-slate-200">{step.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.description}</p>
                      </div>

                      {/* Checkbox item array */}
                      <div className="pl-3 space-y-2 mt-3 block">
                        {step.checkboxes.map((box) => (
                          <div 
                            id={`box-wrapper-${box.id}`}
                            key={box.id} 
                            onClick={() => handleToggleCheckbox(step.id, box.id)}
                            className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-850 hover:border-slate-700 transition cursor-pointer"
                          >
                            <input
                              id={`checkbox-${box.id}`}
                              type="checkbox"
                              checked={box.done}
                              onChange={() => {}} // Synced on click
                              className="w-4 h-4 accent-indigo-500 cursor-pointer shrink-0"
                            />
                            <span className={`text-xs ${box.done ? "line-through text-slate-500" : "text-slate-300 font-medium"}`}>
                              {box.text}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Yash Sir tip box */}
                      <div className="pl-3">
                        <div className="bg-emerald-950/15 border border-emerald-950/50 p-3.5 rounded-xl text-xs text-emerald-100 flex items-start gap-2">
                          <span className="p-1 rounded-md bg-emerald-950/50 text-emerald-400 font-extrabold shrink-0">Yash sir Advice:</span>
                          <p className="leading-relaxed text-slate-300">
                            "{step.yashTip}"
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Freelance Pitch Creator */}
            {activeTab === "proposal" && (
              <div id="proposal-wrapper" className="space-y-4">
                <div className="mb-4">
                  <h2 className="font-heading text-xl font-bold text-slate-100 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    <span>Upwork Proposal Pitch Generator</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Build a direct hook proposal without job-begging slop. Formulated directly according to Yash Sir's Golden Rules!
                  </p>
                </div>
                
                <ProposalGenerator currentNiche={selectedNiche} />
              </div>
            )}

            {/* Tab: Objection Negotiator simulation */}
            {activeTab === "negotiate" && (
              <div id="negotiation-wrapper" className="space-y-4">
                <div className="mb-4">
                  <h2 className="font-heading text-xl font-bold text-slate-100 flex items-center gap-2">
                    <Flame className="w-5 h-5 text-red-400" />
                    <span>Negotiation Objection Center</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Pitch high-ticket contracts, dodge discounts, and book the onboarding dial. Evaluate instantly with Yash Sir's Audit algorithm!
                  </p>
                </div>

                <ObjectionNegotiator />
              </div>
            )}

            {/* Tab: Pricing Calculator */}
            {activeTab === "calculator" && (
              <div id="calculator-wrapper" className="space-y-4">
                <div className="mb-4">
                  <h2 className="font-heading text-xl font-bold text-slate-100 flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-indigo-400" />
                    <span>Scoping Hourly & Fixed Price Configurator</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Calculate your exact hourly rates back-filling tax percentages, business SaaS dependencies, and platform payout commissions.
                  </p>
                </div>

                <PricingCalculator />
              </div>
            )}

            {/* Tab: Install Guide */}
            {activeTab === "install" && (
              <div id="install-guide-block" className="max-w-2xl mx-auto space-y-6">
                <div className="mb-4">
                  <h2 className="font-heading text-xl font-bold text-slate-100 flex items-center gap-2">
                    <MonitorSmartphone className="w-5 h-5 text-fuchsia-400" />
                    <span>Install on Windows</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Turn this web application into a native-feeling desktop app on your Windows PC.
                  </p>
                </div>

                <div className="bg-fuchsia-900/40 border border-fuchsia-500/30 p-6 rounded-2xl shadow-lg">
                  <div className="text-sm text-slate-300 space-y-4">
                    <p className="font-bold text-white text-base">Computer/Laptop (Windows) mein is AI app ko kaise daalein:</p>
                    <p>
                      Aap is AI app ko direct apne Windows taskbar aur desktop par "PWA (Progressive Web App)" ke taur par install kar sakte hain. Iske liye koi alag file download karne ki zarurat nahi hai!
                    </p>
                    
                    <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700">
                      <strong className="text-orange-300 block border-b border-slate-700 pb-2 mb-4 text-base">Sirf 3 Second Ka Process (Chrome ya Edge Browser se):</strong>
                      <ul className="space-y-5">
                        <li className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-700 font-bold text-white flex items-center justify-center text-xs">1</span>
                          <div>
                            <strong className="text-white">Website Kholo:</strong> Apne Google Chrome ya Microsoft Edge browser mein isi app ka live link (URL) kholo, jo upar address bar mein dikh raha hai.
                          </div>
                        </li>
                        <li className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-700 font-bold text-white flex items-center justify-center text-xs">2</span>
                          <div>
                            <strong className="text-white">Install Button Dhundo:</strong> URL bar ke ekdum Right side mein (jahan bookmark ka ⭐ star hota hai), wahan ek chota sa monitor/download ka icon dikhega, ya phir <strong>"Install App"</strong> likha aayega. Uspar click karo.
                            <div className="text-slate-400 text-xs mt-2 bg-slate-900/50 p-2 rounded">
                              💡 Agar wahan icon na dikhe: Browser ke upar right side mein <strong>3 dots (⋮)</strong> par click karo {">"} <strong>"Cast, save and share"</strong> ya <strong>"Save and share"</strong> mein jao {">"} Wahan <strong>"Install FFM PRO AI"</strong> par click kardo.
                            </div>
                          </div>
                        </li>
                        <li className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-700 font-bold text-white flex items-center justify-center text-xs">3</span>
                          <div>
                            <strong className="text-white">Taskbar par Pin kardo:</strong> Install karte hi yeh ekdum real software ki tarah alag window mein khul jayega. Niche Taskbar mein uske icon par right click karke <strong>"Pin to taskbar"</strong> karlo.
                          </div>
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-emerald-950/40 border border-emerald-500/20 p-4 rounded-xl flex gap-3 text-emerald-300">
                      <span>🎉</span>
                      <p className="font-semibold text-sm">Bas ho gaya! Ab roz aapke desktop aur taskbar par is AI app ka icon rahega. Us par double-click karo aur seedha Yash Sir ka AI hazir, bina browser khole!</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Settings Preferences */}
            {activeTab === "settings" && (
              <div id="settings-preferences-block" className="max-w-2xl mx-auto bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-6">
                <div className="border-b border-slate-800 pb-3 flex items-center gap-2.5">
                  <Settings className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="font-heading font-extrabold text-lg text-slate-100">My Memory Preferences</h3>
                    <p className="text-xs text-slate-400">Configure personalization fields that adapt the AI's dialogue answers to you!</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold text-slate-350 uppercase tracking-widest mb-1.5">
                      My Display Name
                    </label>
                    <input
                      id="pref-name-input"
                      type="text"
                      value={profile.name}
                      onChange={(e) => handleProfileChange("name", e.target.value)}
                      placeholder="e.g. Yash Lal"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-350 uppercase tracking-widest mb-1.5 flex justify-between">
                      <span>Weekly income goal ($)</span>
                      <span className="text-indigo-400 font-mono font-bold">${parseFloat(profile.weeklyGoal).toLocaleString()} / week</span>
                    </label>
                    <input
                      id="pref-goal-input"
                      type="number"
                      value={profile.weeklyGoal}
                      onChange={(e) => handleProfileChange("weeklyGoal", e.target.value)}
                      placeholder="e.g. 1500"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-350 uppercase tracking-widest mb-1.5">
                      General proof portfolio link (Loom/Figma/Drive URL)
                    </label>
                    <input
                      id="pref-portfolio-input"
                      type="url"
                      value={profile.portfolioUrl}
                      onChange={(e) => handleProfileChange("portfolioUrl", e.target.value)}
                      placeholder="e.g. https://drive.google.com/drive/folders/proof-sample"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-1.5 flex justify-between items-center">
                      <span>My Personal Gemini API Key (Bypasses Rate Limits Permanently)</span>
                      <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-sky-400 hover:underline text-[10px] uppercase font-bold tracking-wider">Get Free Key 🔑</a>
                    </label>
                    <input
                      id="pref-api-key-input"
                      type="password"
                      value={customGeminiKey}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomGeminiKey(val);
                        localStorage.setItem("ffm_custom_gemini_key", val);
                      }}
                      placeholder="Paste your private Google AI Studio API key (AIzaSy...)"
                      className="w-full bg-slate-950/80 border border-indigo-950 hover:border-indigo-500/50 rounded-xl px-4 py-2.5 text-slate-100 focus:outline-none focus:border-indigo-500 transition-all focus:ring-1 focus:ring-indigo-500 font-mono text-xs"
                    />
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      💡 **Champ note**: Free-tier public keys can run into Google API rate limits under heavy crowd traffic. Copy-pasting your **own separate Gemini API key** here completely bypasses rate limiting, routing you onto your dedicated safe quota with absolutely offline levels of rapid priority. Stored purely inside your local browser.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-950/35 border border-slate-850 p-4 rounded-xl flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-900/30">
                    <User className="w-4 h-4 border-full" />
                  </div>
                  <div>
                    <h5 className="text-slate-200 text-xs font-semibold">Preferences Saved Locally!</h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                      Our system couples this dynamically inside FFM PRO AI v3.5 FLASH as customized profile instructions. This keeps all generated pitches fully tailored to your true scope without manual copy pasting.
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Page absolute footer */}
          <footer className="mt-12 pt-4 border-t border-slate-900/80 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 gap-2 shrink-0">
            <span>© 2026 FFM PRO AI v3.5 FLASH • Yash Sir. All Rights Reserved.</span>
            <div className="flex gap-4">
              <span className="hover:text-slate-450 uppercase font-bold text-[9px] tracking-wider">Hinglish Core Activated</span>
              <span className="hover:text-slate-450 uppercase font-bold text-[9px] tracking-wider">Search Grounding Ready</span>
            </div>
          </footer>
          {showPremiumModal && (
            <UltraPremiumModal 
              onClose={() => setShowPremiumModal(false)}
              onUpgradeSuccess={() => setShowPremiumModal(false)}
            />
          )}
        </main>
      </div>
      </>
    ) : (
      !isAuthLoading ? null : (
        <div className="fixed inset-0 z-[8000] bg-[#03060E] flex flex-col items-center justify-center p-4">
          <div className="flex flex-col items-center space-y-4">
            <Cpu className="w-12 h-12 text-sky-400 animate-spin" style={{ animationDuration: '3s' }} />
            <p className="text-xs font-mono text-sky-300 uppercase tracking-widest animate-pulse">
              Authenticating FFM Portal...
            </p>
          </div>
        </div>
      )
    )}
    </div>
  );
}
