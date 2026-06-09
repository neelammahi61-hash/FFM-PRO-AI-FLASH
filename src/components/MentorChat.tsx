/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { playIndianFemaleVoice, unlockAudioEngine } from "../utils/voice";
import { 
  Send, 
  Sparkles, 
  Trash2, 
  Cpu, 
  MessageSquare, 
  Plus, 
  Globe, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Image as ImageIcon, 
  X, 
  Check, 
  ArrowRight,
  Code,
  CheckCircle,
  Clock,
  History,
  FileCode2,
  ExternalLink,
  Lock
} from "lucide-react";
import { MentorMessage } from "../types";

interface ChatSession {
  id: string;
  title: string;
  messages: MentorMessage[];
  timestamp: string;
}

export default function MentorChat() {
  // --- Sessions State ---
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("ffm_gemini_sessions");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "session-init",
        title: "Default Gyaan Workspace",
        timestamp: new Date().toLocaleDateString(),
        messages: [
          {
            id: "init-msg",
            role: "assistant",
            content: "नमस्ते! मैं **FFM PRO AI v3.5 FLASH** हूँ, एक सुपर स्मार्ट इंडिपेंडेंट AI एजेंट जिसे यश सर (Yash) ने तैयार किया है।\n\nमैं हमेशा अच्छे से जवाब देने, जटिल समस्याओं को आसानी से सुलझाने, और आपको कोडिंग, साइंस, मैथ या किसी भी तरह के भारी सवालों में मदद करने के लिए डिज़ाइन किया गया हूँ। मेरी एक्सपर्टीज फ्रीलांसिंग, प्रोजेक्ट मैनेजमेंट और 2026 की लेटेस्ट टेक्नोलॉजी को समझने में है।\n\nमैं हमेशा यश सर के सिद्धांतों का पालन करता हूँ!\n\n**मेरे उपलब्ध फीचर्स:**\n- 🌐 **Real-time Web Grounding Toggle**: इंटरनेट एक्सेस से ताज़ा जानकारी लें।\n- 🎤 **Voice input (STT)**: माइक आइकॉन दबा कर बोलें।\n- 🔊 **Voice playback (TTS)**: स्पीकर आइकॉन दबा कर आवाज़ सुनें।\n- 📷 **Image multi-modal**: स्क्रीनशॉट या फोटो अपलोड करें।\n\nबताइए, आज मैं आपकी कैसे मदद कर सकता हूँ? क्या हम किसी नए प्रोजेक्ट पर काम शुरू करें या मैं आपको किसी पुराने काम में सपोर्ट करूँ?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]
      }
    ];
  });
  
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return sessions[0]?.id || "session-init";
  });

  // --- Input & Modality States ---
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeFeeling, setActiveFeeling] = useState<string>("excited");
  const [showFeelingsMenu, setShowFeelingsMenu] = useState<boolean>(false);
  
  // YouTube Subscription & Premium States
  const [isPremium, setIsPremium] = useState<boolean>(() => {
    return localStorage.getItem("ffm_is_premium") === "true";
  });
  
  // Custom states matching Gemini features requested
  const [enableWebSearch, setEnableWebSearch] = useState<boolean>(false);
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string } | null>(null);
  
  // Speech Voice Processing
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSearchGroundingActive, setIsSearchGroundingActive] = useState<boolean>(false);
  const [lastCitations, setLastCitations] = useState<{ title: string; uri: string }[] | null>(null);

  // Web Speech API interfaces
  const recognitionRef = useRef<any>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession ? activeSession.messages : [];

  // Sync sessions with localStorage
  useEffect(() => {
    localStorage.setItem("ffm_gemini_sessions", JSON.stringify(sessions));
  }, [sessions]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // --- Speech To Text (Listening) Setup ---
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US"; // Standard multilingual fallback

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputValue((prev) => (prev ? prev + " " + transcript : transcript));
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("🎤 Speech recognition is not fully supported in this browser. Please open in a new tab or use Chrome/Safari!");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Pause any active speech playback
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      recognitionRef.current.start();
    }
  };

  // --- HTML Image Multimodal Parser ---
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB. Please upload a smaller image!");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage({
        data: reader.result as string,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const removeImageAttachment = () => {
    setSelectedImage(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  // --- Text To Speech (Voice synthesize response) ---
  const handleReadAloud = async (messageId: string, contentText: string) => {
    // If playing, stop it
    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
      }
      setSpeakingMessageId(null);
      return;
    }

    // Stop former speeches
    window.speechSynthesis.cancel();
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
    }
    setSpeakingMessageId(messageId);

    // Filter emojis and markdown tags out for smoother reading
    const cleanSpeechText = contentText
      .replace(/[\*\_`#\-+]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .split("\n")
      .filter((line) => !line.trim().startsWith("```"))
      .join(" ");

    // Directly use the highly robust Web Speech API for flawless Indian Female Voice system
    triggerBrowserTTSFallback(cleanSpeechText, messageId);
  };

  const triggerBrowserTTSFallback = (text: string, messageId: string) => {
    playIndianFemaleVoice(text, () => {
      setSpeakingMessageId(null);
    });
  };

  // Real-time custom event syncing for the Premium VIP badge
  useEffect(() => {
    const handlePremiumEvent = (e: any) => {
      const state = e.detail?.isPremium;
      setIsPremium(!!state);
    };
    window.addEventListener("ffm_premium_changed", handlePremiumEvent as any);
    return () => {
      window.removeEventListener("ffm_premium_changed", handlePremiumEvent as any);
    };
  }, []);

  // --- Session Management Handlers ---
  const startNewChatSession = () => {
    const freshId = `session-${Date.now()}`;
    const freshTitle = `Smart Session ${sessions.length + 1}`;
    const freshSession: ChatSession = {
      id: freshId,
      title: freshTitle,
      timestamp: new Date().toLocaleDateString(),
      messages: [
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: "Hello! I am ready to process Science, Math, general reasoning, or complex system code blocks with you. Pitch ideas or paste code sheets directly! Let's build.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]
    };

    setSessions([freshSession, ...sessions]);
    setActiveSessionId(freshId);
    setSelectedImage(null);
    setLastCitations(null);
  };

  const deleteChatSession = (idToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length <= 1) {
      alert("You must maintain at least one Active Gyaan workspace session.");
      return;
    }

    const filtered = sessions.filter((s) => s.id !== idToDelete);
    setSessions(filtered);
    if (activeSessionId === idToDelete) {
      setActiveSessionId(filtered[0].id);
    }
  };

  // --- Primary Message Dispatcher ---
  const handleSendPromptMessage = async (textToSend: string) => {
    unlockAudioEngine();
    if (!textToSend.trim() && !selectedImage) return;

    // Build the user message object
    const userMsg: MentorMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      // Pass the captured attachment metadata if any
      image: selectedImage ? { data: selectedImage.data, mimeType: selectedImage.mimeType } : undefined
    } as any;

    // Check if initial title needs to be renamed from standard placeholder
    let isDefaultSessionTitle = activeSession.title.startsWith("Smart Session") || activeSession.title === "Default Gyaan Workspace";
    let updatedTitle = activeSession.title;
    if (isDefaultSessionTitle && textToSend) {
      updatedTitle = textToSend.slice(0, 30) + (textToSend.length > 30 ? "..." : "");
    }

    // Capture context and append
    const updatedMessages = [...messages, userMsg];

    // Optimistically update sessions matrix state
    const adjustedSessions = sessions.map((s) => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          title: updatedTitle,
          messages: updatedMessages
        };
      }
      return s;
    });

    setSessions(adjustedSessions);
    setInputValue("");
    removeImageAttachment();
    setIsLoading(true);
    setLastCitations(null);

    // Read general preferences configured
    const userPreferenceName = localStorage.getItem("ffm_username") || "specialist";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-gemini-key": localStorage.getItem("ffm_custom_gemini_key") || ""
        },
        body: JSON.stringify({
          messages: updatedMessages,
          enableSearch: enableWebSearch,
          userPreference: `User real name is ${userPreferenceName}`,
          feeling: activeFeeling
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "FFM Core pipeline timed out.");
      }

      const data = await response.json();
      
      // Store dynamic query search grounding references
      if (data.citations && data.citations.length > 0) {
        setLastCitations(data.citations);
      }

      const assistantMsg: MentorMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: data.content || "I processed your request, but the underlying AI engine returned an empty response channel. Please try again in a moment! ☕",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: data.citations || undefined
      } as any;

      setSessions((prevSessions) => prevSessions.map((s) => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [...s.messages, assistantMsg]
          };
        }
        return s;
      }));

    } catch (err: any) {
      console.error(err);
      
      let errorDisplay = String(err.message || "");
      const lowerErr = errorDisplay.toLowerCase();
      
      if (lowerErr.includes("429") || lowerErr.includes("quota") || lowerErr.includes("rate limit") || lowerErr.includes("exceeded")) {
        errorDisplay = `⚠️ **[API Quota Alert] Hey Champ! Rate Limit Reach ho chuki hai!** ⚡
        
Don't worry, this is temporary and extremely easy to fix:
1. **Wait 1 minute**: Free-tier Google keys limit requests per minute. Sirf 1 minute pause leke firse send karein, ye flawlessly chalne lagega!
2. **Add Your Own API Key**: Settings icon par click karein (Login screen/Sidebar) aur apna solid custom API key (\`GEMINI_API_KEY\`) set karein. Isse aapko dedicated non-shared API limit mil jayegi!
3. **Keep Messages Brief**: Chote prompts use karein load balance karne ke liye.

🧘 *Chinta mat karo, let's take a deep breath! Sirf 1 min wait karke retry message enter karein.* ☕`;
      } else if (lowerErr.includes("503") || lowerErr.includes("unavailable") || lowerErr.includes("overloaded") || lowerErr.includes("busy")) {
        errorDisplay = `⚠️ **[Google AI Server Busy] Oye! Google's servers are overloaded (Error 503)!** ☕
        
Backend system pe continuous high load hai. Sirf 5-10 seconds wait karke send button tap karein, ye automatically load ho jayega!`;
      } else {
        // Try parsing JSON if raw details got serialized
        try {
          if (errorDisplay.startsWith("{") || errorDisplay.includes('{"error"')) {
            const rawJson = errorDisplay.substring(errorDisplay.indexOf("{"));
            const parsed = JSON.parse(rawJson);
            if (parsed.error && typeof parsed.error === 'object') {
              errorDisplay = parsed.error.message || JSON.stringify(parsed.error);
            } else if (parsed.error) {
              errorDisplay = parsed.error;
            }
          }
        } catch (e) {}
        
        errorDisplay = `🚨 **Model Service Notice:**\n\n${errorDisplay || "Connection timed out. Please check your network or custom API keys setup in the Secrets panel."}`;
      }

      const errMsg: MentorMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: errorDisplay,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setSessions((prevSessions) => prevSessions.map((s) => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [...s.messages, errMsg]
          };
        }
        return s;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // --- Suggested chips list ---
  const geminiSampleGyaanChips = [
    {
      category: "💻 Code Development",
      label: "Figma UI Tailwind Blocks",
      prompt: "Write a high-performance interactive TypeScript component for a draggable card dashboard using Tailwind CSS absolute styles and dynamic layout measurements."
    },
    {
      category: "🔬 Math & Logic Solver",
      label: "Logic Riddle Solver",
      prompt: "Solve this riddle logically: A barrel of water weighs 50 pounds. What can you add to make it weigh 35 pounds? Explain the logical reasoning steps systematically."
    },
    {
      category: "📚 Science & Tech",
      label: "Relativity & Time dilation",
      prompt: "Explain how Einsteinian Time Dilation works at speeds approaching light speed. Make it extremely visual and simple using a Hinglish metaphor."
    },
    {
      category: "💰 LinkedIn Bid Outreach",
      label: "No-Slop Outreach Template",
      prompt: "Review marketing agency outreach patterns. Generate a highly direct 3-sentence hook and client LinkedIn pitch block that sounds encouraging and has zero template fluff."
    }
  ];

  return (
    <div id="gemini-twin-workspace" className="grid grid-cols-1 xl:grid-cols-4 gap-6 min-h-[600px] h-[720px] relative">
      
      {/* Session History Left Rail drawer */}
      <div className="xl:col-span-1 bg-[#090e18] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between h-full overflow-hidden">
        
        <div className="flex flex-col space-y-4 overflow-hidden h-full">
          {/* Header Action */}
          <button 
            id="new-history-session-btn"
            onClick={startNewChatSession}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-700 to-indigo-650 hover:from-indigo-600 hover:to-indigo-500 text-slate-100 font-bold text-xs transition duration-250 cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" /> New Chat Context
          </button>

          {/* Sessions List */}
          <div className="flex-1 space-y-2 overflow-y-auto pr-1">
            <div className="flex items-center gap-1.5 px-1 py-1 text-slate-400 font-bold text-[10px] uppercase tracking-wide">
              <History className="w-3.5 h-3.5" />
              <span>Recent Conversations</span>
            </div>

            {sessions.map((s) => {
              const active = s.id === activeSessionId;
              return (
                <div
                  id={`session-item-${s.id}`}
                  key={s.id}
                  onClick={() => {
                    setActiveSessionId(s.id);
                    setLastCitations(null);
                  }}
                  className={`group p-3 rounded-xl border text-xs leading-relaxed transition flex justify-between items-center cursor-pointer ${
                    active 
                      ? "bg-slate-900 border-indigo-500 text-indigo-300 font-bold" 
                      : "bg-slate-950/40 border-slate-850 hover:border-slate-800 text-slate-350 hover:bg-slate-900/40"
                  }`}
                >
                  <div className="flex items-center gap-2 max-w-[80%]">
                    <MessageSquare className="w-3.5 h-3.5 opacity-70 shrink-0" />
                    <span className="truncate block" title={s.title}>{s.title}</span>
                  </div>
                  
                  <button
                    id={`delete-session-btn-${s.id}`}
                    onClick={(e) => deleteChatSession(s.id, e)}
                    className="p-1 rounded-md opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition shrink-0 cursor-pointer"
                    title="Delete session"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global toggler info */}
        <div className="border-t border-slate-850 pt-3 flex flex-col gap-2.5">
          {/* YouTube Subscription & Premium system control panel info */}
          <div className="p-3 bg-gradient-to-br from-slate-950 via-[#0a050d] to-slate-950 border border-red-500/10 rounded-xl space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[9px] bg-red-650/10 border border-red-500/20 text-red-400 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                YOUTUBE VIP
              </span>
              <span className={`text-[10px] font-bold ${isPremium ? "text-amber-400" : "text-slate-400"}`}>
                {isPremium ? "★ PREMIUM UNLOCKED" : "☆ FREE ACTIVE"}
              </span>
            </div>

            {!isPremium ? (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 leading-normal font-medium">
                  Continuous limit and priority search use karne ke liye Ultra Premium access lein!
                </p>
                <button 
                  onClick={() => window.dispatchEvent(new CustomEvent('ffm_show_premium_modal'))}
                  className="w-full py-1.5 px-2.5 rounded bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-900 font-heavy text-[11px] uppercase tracking-wider block text-center transition shadow-[0_0_12px_rgba(245,158,11,0.4)] active:scale-95 cursor-pointer"
                >
                  ⭐ Unlock Ultra Premium
                </button>
              </div>
            ) : (
              <div className="space-y-1.5 bg-amber-950/10 border border-amber-500/10 p-2 rounded">
                <span className="text-[10px] font-bold text-amber-400 block">👑 PREMIUM VIP UNLOCKED</span>
                <p className="text-[9px] text-slate-400 leading-relaxed font-semibold">
                  You successfully upgraded to Ultra Premium Access. <strong>Real secure gateway integration complete.</strong> Dedicated priority API speed is now fully live!
                </p>
                <div className="flex gap-2">
                  <button
                    id="premium-reset-plan-free"
                    onClick={() => {
                      localStorage.removeItem("ffm_is_premium");
                      setIsPremium(false);
                      const event = new CustomEvent("ffm_premium_changed", { detail: { isPremium: false } });
                      window.dispatchEvent(event);
                    }}
                    className="text-[8px] text-red-400/70 hover:text-red-400 font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    [Revert back to Free tier]
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Web search toggle button */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-850">
            <div className="flex items-center gap-2 text-xs">
              <Globe className={`w-3.5 h-3.5 ${enableWebSearch ? "text-indigo-400" : "text-slate-500"}`} />
              <span className="font-semibold text-slate-300 flex items-center gap-1">Live Web Grounding {!isPremium && <Lock className="w-3 h-3 text-amber-500" />}</span>
            </div>
            
            <button
              id="google-search-toggle"
              onClick={() => {
                if (!isPremium) {
                  window.dispatchEvent(new CustomEvent('ffm_show_premium_modal'));
                  return;
                }
                setEnableWebSearch(!enableWebSearch);
                setIsSearchGroundingActive(!enableWebSearch);
              }}
              className={`w-10 h-5.5 rounded-full p-1 transition duration-300 flex cursor-pointer focus:outline-none ${
                enableWebSearch ? "bg-indigo-600 justify-end" : "bg-slate-800 justify-start"
              }`}
            >
              <span className="w-3.5 h-3.5 bg-white rounded-full block shadow-md" />
            </button>
          </div>

          <div className="text-[10px] text-slate-500 text-center uppercase tracking-wide font-semibold leading-relaxed">
            API Core: gemini-3.5-flash
          </div>
        </div>
      </div>

      {/* Main Intelligent Chat Window */}
      <div className="xl:col-span-3 bg-slate-900/25 border border-slate-800 rounded-2xl flex flex-col justify-between overflow-hidden h-full relative">
        
        {/* Dynamic header of current workspace context */}
        <div className="px-5 py-3 border-b border-slate-800 bg-[#090c13]/80 backdrop-blur-md flex justify-between items-center z-10">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-indigo-950 text-indigo-400 border border-indigo-500/20">
              <Cpu className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-heading font-extrabold text-[#F8FAFC] text-sm truncate max-w-[200px]">
                  {activeSession.title}
                </h3>
                <span className="text-[8px] bg-indigo-950 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-bold">
                  Workspace
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Model understands inputs (text, voice command, screenshots)</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dynamic visual indicator for active AI feeling context */}
            {(() => {
              const feelingsMap: Record<string, { label: string; emoji: string; badgeColor: string }> = {
                excited: { label: "Super Excited", emoji: "🔥", badgeColor: "bg-orange-950/40 border-orange-500/20 text-orange-400" },
                empathetic: { label: "Empathetic Mode", emoji: "💖", badgeColor: "bg-pink-950/40 border-pink-500/20 text-pink-400" },
                calm: { label: "Calm & Wise", emoji: "☕", badgeColor: "bg-emerald-950/40 border-emerald-500/20 text-emerald-400" },
                witty: { label: "Playful Witty", emoji: "😜", badgeColor: "bg-yellow-950/40 border-yellow-500/20 text-yellow-400" },
                focused: { label: "Warrior Direct", emoji: "🎯", badgeColor: "bg-cyan-950/40 border-cyan-500/20 text-cyan-400" },
              };
              const feelData = feelingsMap[activeFeeling] || { label: "Standard", emoji: "🤖", badgeColor: "bg-indigo-950/40 border-indigo-500/20 text-indigo-400" };
              
              return (
                <span className={`text-[10px] font-bold border rounded-full px-2.5 py-0.5 flex items-center gap-1 ${feelData.badgeColor} animate-pulse`}>
                  <span>{feelData.emoji}</span>
                  <span className="hidden xs:inline">{feelData.label}</span>
                </span>
              );
            })()}

            {enableWebSearch && (
              <span className="text-[9px] bg-indigo-950 border border-indigo-500/30 text-indigo-400 font-bold uppercase tracking-widest px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                <Globe className="w-3.5 h-3.5" /> Web active
              </span>
            )}
          </div>
        </div>

        {/* Messaging Area & Starter Cards */}
        <div id="gemini-chat-scroll-frame" className="flex-1 p-5 overflow-y-auto space-y-5 bg-gradient-to-b from-[#090c13]/30 via-transparent to-transparent">
          {messages.length <= 1 && (
            /* Gemini Style huge title and prompts */
            <div className="flex flex-col space-y-8 py-4">
              <div className="space-y-1">
                <h1 className="font-heading text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#F8FAFC] via-indigo-150 to-indigo-300">
                  Focus Karo! 🎯
                </h1>
                <p className="text-sm font-semibold text-slate-450 leading-relaxed max-w-xl">
                  Ask coding, math calculation blocks, logic evaluation, or let's draft high converting Upwork golden pitches together. How handles Yash sir's empire today?
                </p>
              </div>

              {/* Sample suggested prompts grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {geminiSampleGyaanChips.map((chip, chipIdx) => (
                  <div
                    id={`suggested-chip-${chipIdx}`}
                    key={chipIdx}
                    onClick={() => handleSendPromptMessage(chip.prompt)}
                    className="p-4 rounded-xl border border-slate-850 bg-slate-950/40 hover:border-indigo-500/30 hover:bg-slate-900/30 group transition-all duration-300 cursor-pointer flex flex-col justify-between cursor-pointer text-left relative overflow-hidden"
                  >
                    <div className="space-y-1.5 relative z-10">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-400 block font-heading">
                        {chip.category}
                      </span>
                      <p className="text-xs text-slate-200 font-bold block">{chip.label}</p>
                      <p className="text-[11px] text-slate-450 leading-relaxed max-w-sm truncate line-clamp-1 block">
                        "{chip.prompt}"
                      </p>
                    </div>
                    <div className="flex justify-end mt-4 relative z-10">
                      <span className="p-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-450 group-hover:text-indigo-400 group-hover:border-indigo-500/20 group-hover:bg-indigo-950/10 transition">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="absolute top-0 right-0 h-full w-24 bg-gradient-to-l from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 blur-lg rounded-full duration-500 transition" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chat history bubbles list */}
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const attachment = (msg as any).image;
            return (
              <div
                id={`chat-msg-${msg.id}`}
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"} animate-fade-in`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 whitespace-pre-wrap leading-relaxed shadow-lg ${
                    isUser
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-[#090f19] border border-slate-850 text-[#F1F5F9] rounded-tl-none font-sans"
                  }`}
                >
                  {/* Bubble header content metadata */}
                  <div className="flex justify-between items-center gap-12 mb-2 text-[9px] font-bold tracking-wider text-slate-400 opacity-80">
                    <span className="flex items-center gap-1">
                      {isUser ? "🙋 You" : "🎓 FFM PRO AI v3.5"}
                    </span>
                    <span className="font-mono">{msg.timestamp}</span>
                  </div>

                  {/* Render inline image if attached */}
                  {attachment && attachment.data && (
                    <div className="mb-3.5 max-w-[200px] border border-slate-800 rounded-lg overflow-hidden bg-slate-950">
                      <img 
                        src={attachment.data} 
                        alt="multimodal upload thumbnail" 
                        className="w-full h-auto max-h-[150px] object-cover" 
                      />
                    </div>
                  )}

                  {/* Content body with code block matching details */}
                  <div className="text-sm space-y-2">
                    {msg.content.includes("```") ? (
                      // Parse simple code blocks
                      <div className="space-y-4">
                        {msg.content.split("```").map((block, bIdx) => {
                          const isCode = bIdx % 2 === 1;
                          if (isCode) {
                            const lines = block.split("\n");
                            const language = lines[0].trim() || "code";
                            const codeString = lines.slice(1).join("\n");
                            return (
                              <div key={bIdx} className="border border-slate-800 rounded-xl overflow-hidden my-2.5">
                                <div className="bg-slate-950 px-4 py-1.5 border-b border-slate-850/80 text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider flex justify-between items-center">
                                  <span>{language}</span>
                                  <span className="text-slate-500">Read only block</span>
                                </div>
                                <pre className="p-4 bg-slate-950 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed select-text">
                                  <code>{codeString}</code>
                                </pre>
                              </div>
                            );
                          }
                          return (
                            <p key={bIdx} className="m-0 leading-relaxed whitespace-pre-wrap">
                              {block}
                            </p>
                          );
                        })}
                      </div>
                    ) : (
                      // Apply basic bold formatting
                      <div className="space-y-1.5 leading-relaxed">
                        {msg.content.split("\n").map((line, lineIdx) => {
                          let updatedLine: React.ReactNode = line;
                          if (line.includes("**")) {
                            const components = line.split("**");
                            updatedLine = components.map((comp, compIdx) => 
                              compIdx % 2 === 1 ? <strong key={compIdx} className="text-indigo-300 font-extrabold">{comp}</strong> : comp
                            );
                          }
                          return <p key={lineIdx} className="m-0 whitespace-pre-wrap">{updatedLine}</p>;
                        })}
                      </div>
                    )}
                  </div>

                  {/* Citation links shown at bottom of AI answer */}
                  {!isUser && (msg as any).citations && (msg as any).citations.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-850 space-y-1.5">
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-400 block flex items-center gap-1">
                        <Globe className="w-3 h-3" /> Grounded Search Citations
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(msg as any).citations.map((cite: any, citeIdx: number) => (
                          <a
                            key={citeIdx}
                            href={cite.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] bg-slate-900 border border-slate-800 text-indigo-300 px-2 py-1 rounded-lg hover:border-indigo-500 hover:text-white transition inline-flex items-center gap-1 font-semibold"
                          >
                            <span>{citeIdx + 1}. {cite.title}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TTS Speaker playback indicator button */}
                  {!isUser && (
                    <div className="flex justify-end mt-3 border-t border-slate-850/40 pt-2 opacity-80 hover:opacity-100 transition">
                      <button
                        id={`read-btn-${msg.id}`}
                        onClick={() => handleReadAloud(msg.id, msg.content)}
                        className={`p-1.5 rounded-lg border text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition ${
                          speakingMessageId === msg.id
                            ? "bg-indigo-950 border-indigo-500 text-indigo-400 animate-pulse"
                            : "bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                        title="Convert text to synthetic voice"
                      >
                        {speakingMessageId === msg.id ? (
                          <>
                            {/* Cute playing sound wave equalizer indicator */}
                            <div className="flex items-end gap-0.5 h-2.5 w-3 overflow-hidden shrink-0">
                              <span className="w-0.5 bg-indigo-400 rounded-full animate-bounce h-full" style={{ animationDelay: '0ms' }} />
                              <span className="w-0.5 bg-indigo-400 rounded-full animate-bounce h-full" style={{ animationDelay: '150ms' }} />
                              <span className="w-0.5 bg-indigo-400 rounded-full animate-bounce h-full" style={{ animationDelay: '300ms' }} />
                            </div>
                            <span className="text-[10px]">Speaking...</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="text-[10px]">Speak Out</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                </div>
              </div>
            );
          })}

          {/* Animated loading block */}
          {isLoading && (
            <div id="gemini-twin-loading-bubble" className="flex justify-start">
              <div className="bg-[#090f19] border border-slate-850 rounded-2xl p-4 max-w-[80%] rounded-tl-none">
                <div className="flex items-center gap-3">
                  <div className="flex space-x-1.5">
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs text-slate-450 font-bold">FFM AI reasoning and searching files...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar Action workspace pane with attachments */}
        <div className="p-3 border-t border-slate-800 bg-[#090c13] flex flex-col gap-2.5 z-10 shrink-0">
          
          {/* Attached image preview indicator if file present */}
          {selectedImage && (
            <div className="mx-2 p-2 bg-slate-950/80 border border-slate-850 rounded-xl flex items-center justify-between animate-fade-in">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 border border-slate-800 rounded-lg overflow-hidden">
                  <img 
                    src={selectedImage.data} 
                    alt="attachment payload thumbnails" 
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-350 block uppercase">Multimodal vision file loaded</span>
                  <span className="text-[9px] text-slate-500 font-mono block">Mime: {selectedImage.mimeType}</span>
                </div>
              </div>
              <button
                id="remove-thumbnail-inline"
                onClick={removeImageAttachment}
                className="p-1.5 rounded-lg hover:bg-slate-900 border border-slate-800 text-red-400 hover:text-red-300 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Form */}
          <form
            id="gemini-twin-prompt-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendPromptMessage(inputValue);
            }}
            className="flex gap-2 items-center"
          >
            {/* Multimodal Camera/Upload triggers */}
            <div className="relative shrink-0 flex items-center">
              <input
                id="gemini-multimodal-file-selector"
                type="file"
                ref={imageInputRef}
                accept="image/*"
                onChange={handleImageFileChange}
                className="hidden"
                disabled={isLoading}
              />
              <button
                id="trigger-uploader-btn"
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={isLoading}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/20 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title="Attach photo/diagram vision file"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
            </div>

            {/* AI Mood Dropdown Selector & Popover */}
            <div className="relative shrink-0 flex items-center">
              <button
                id="gemini-feeling-selector-btn"
                type="button"
                onClick={() => setShowFeelingsMenu(!showFeelingsMenu)}
                className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  showFeelingsMenu 
                    ? "bg-indigo-955 border-indigo-500/50 text-indigo-400" 
                    : "bg-slate-955 hover:bg-slate-900 border-slate-800 text-slate-300 hover:text-indigo-400"
                }`}
                title="Select AI Personality Feeling/Mood"
              >
                <span className="text-base select-none">
                  {activeFeeling === "excited" && "🔥"}
                  {activeFeeling === "empathetic" && "💖"}
                  {activeFeeling === "calm" && "☕"}
                  {activeFeeling === "witty" && "😜"}
                  {activeFeeling === "focused" && "🎯"}
                  {activeFeeling === "gamer" && "🎮"}
                  {activeFeeling === "hacker" && "💻"}
                </span>
                <span className="hidden xs:inline text-xs font-bold text-slate-300">Mood</span>
              </button>

              {showFeelingsMenu && (
                <>
                  {/* Backdrop click away listener overlay */}
                  <div 
                    className="fixed inset-0 z-40 bg-transparent" 
                    onClick={() => setShowFeelingsMenu(false)}
                  />
                  
                  {/* Popover Card */}
                  <div className="absolute bottom-16 left-0 z-50 w-64 bg-[#0d131f]/95 border border-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] p-3 flex flex-col gap-2.5 animate-fade-in">
                    <div className="border-b border-slate-800/60 pb-2 mb-0.5 flex flex-col">
                      <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest block">AI Response Mood</span>
                      <span className="text-[9px] text-slate-500 leading-normal block">Set tone & style of FFM Gemini</span>
                    </div>
                    
                    <div className="flex flex-col gap-1.5 max-h-72 overflow-y-auto pr-1">
                      {[
                        { id: "excited", label: "Super Excited", emoji: "🔥", desc: "High motivation & energy", color: "hover:bg-orange-950/20 text-orange-400 border-orange-500/10" },
                        { id: "empathetic", label: "Empathetic", emoji: "💖", desc: "Warm caring support", color: "hover:bg-pink-950/20 text-pink-400 border-pink-500/10" },
                        { id: "calm", label: "Calm & Wise", emoji: "☕", desc: "Philosophical guide", color: "hover:bg-emerald-950/20 text-emerald-400 border-emerald-500/10" },
                        { id: "witty", label: "Playful Witty", emoji: "😜", desc: "Teasing & jokes", color: "hover:bg-yellow-950/20 text-yellow-400 border-yellow-500/10" },
                        { id: "focused", label: "Warrior Direct", emoji: "🎯", desc: "Zero preamble codes & math", color: "hover:bg-cyan-950/20 text-cyan-400 border-cyan-500/10" },
                        { id: "gamer", label: "Legend Gamer 🌟", emoji: "🎮", desc: "Free Fire gaming Booyah content", color: "hover:bg-red-950/20 font-bold text-red-400 border-red-500/10", premium: true },
                        { id: "hacker", label: "Cyber Matrix 🔥", emoji: "💻", desc: "Termux scripting expert Hinglish", color: "hover:bg-indigo-950/20 font-bold text-indigo-400 border-indigo-500/10", premium: true },
                      ].map((feel) => {
                        const isSelected = activeFeeling === feel.id;
                        const isLocked = feel.premium && !isPremium;
                        return (
                          <button
                            key={feel.id}
                            type="button"
                            onClick={() => {
                              if (isLocked) {
                                window.dispatchEvent(new CustomEvent('ffm_show_premium_modal'));
                                setShowFeelingsMenu(false);
                                return;
                              }
                              setActiveFeeling(feel.id);
                              setShowFeelingsMenu(false);
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-xl border text-left transition duration-150 cursor-pointer flex items-center justify-between gap-2 ${
                              isSelected 
                                ? `bg-indigo-950/80 border-indigo-500/50 text-white font-extrabold ring-1 ring-indigo-500/40`
                                : `bg-slate-950 hover:bg-slate-900 border-slate-850 text-slate-300 ${feel.color}`
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-base select-none">{feel.emoji}</span>
                              <div className="flex flex-col">
                                <span className={`${isSelected ? "font-bold text-slate-100" : "font-semibold text-slate-350"} text-[11px] flex items-center gap-1`}>
                                  {feel.label} {isLocked && <Lock className="w-2.5 h-2.5 text-amber-500" />}
                                </span>
                                <span className="text-[8px] text-slate-500">{feel.desc}</span>
                              </div>
                            </div>
                            {isSelected && (
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Input field */}
            <input
              id="gemini-twin-chat-bar"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Explain quantum mechanics, write TypeScript codes, or solve math..."
              disabled={isLoading}
              className="flex-1 bg-[#090e18] border border-slate-800 rounded-xl px-4 py-3.5 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all focus:ring-1 focus:ring-indigo-500 text-ellipsis font-medium"
            />

            {/* Mic speech-to-text indicator button */}
            <button
              id="speech-dictation-toggle"
              type="button"
              onClick={toggleListening}
              disabled={isLoading}
              className={`p-3.5 rounded-xl border transition cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                isListening
                  ? "bg-red-950/40 border-red-500 text-red-400 animate-pulse"
                  : "bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-450 hover:text-red-400"
              }`}
              title="Dictate with voice input (STT)"
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Action trigger button */}
            <button
              id="gemini-twin-send-btn"
              type="submit"
              disabled={isLoading || (!inputValue.trim() && !selectedImage)}
              className="p-3.5 rounded-xl bg-[#5244E6] hover:bg-indigo-500 text-white font-bold transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-lg flex items-center justify-center shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
export {};
