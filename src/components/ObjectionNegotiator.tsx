/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Send, User, Flame, MessageSquare, Award, ArrowLeft, RotateCcw, AlertTriangle, ShieldCheck } from "lucide-react";
import { ClientPersona, MentorMessage } from "../types";

export default function ObjectionNegotiator() {
  const [selectedPersona, setSelectedPersona] = useState<ClientPersona | null>(null);
  const [projectDetails, setProjectDetails] = useState<string>("SaaS Application Development with custom CRM syncing & responsive animations.");
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasFeedback, setHasFeedback] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const clientPersonas: ClientPersona[] = [
    {
      id: "dave",
      name: "Dave (Agency Owner)",
      avatar: "👔",
      difficulty: "Easy",
      description: "Fast-moving, low-attention agency manager. Cares about outsourcing fast, keeping his clients happy, and margins. Will push back on pricing but is easily swayed by high confidence and immediate visual mockups.",
      projectGoal: "Edit 15 short-form reels for a continuous weekly delivery flow.",
      objections: ["Can you do cheaper if I guarantee bulk work?", "How fast can you deliver the first draft?"],
    },
    {
      id: "sarah",
      name: "Sarah (Tech Startup Founder)",
      avatar: "👩‍💻",
      difficulty: "Medium",
      description: "Skeptical, tech-savvy software founder. Despises fluff and boilerplate answers. Wants to ensure she's hire-ing an absolute specialist who won't introduce technical debt. Always asks for complex proof of architecture.",
      projectGoal: "Build a responsive web application dashboard with real-time Firebase syncing.",
      objections: ["Why should we choose an independent freelance team over a local dev shop?", "Show me a Figma or live demo of this dashboard custom built by you."],
    },
    {
      id: "deepak",
      name: "Deepak (E-commerce Brand Owner)",
      avatar: "🪙",
      difficulty: "Hard",
      description: "Ruthlessly ROI-focused store owner. He doesn't care about 'beautiful designs' - he only cares about conversation rates, sales, and speed of delivery. Highly suspicious of junior freelancers wasting his advertising budget.",
      projectGoal: "Redesign the product detail layout and rewrite high-converting sales funnel copy.",
      objections: ["What has your conversion rate impact been for past stores?", "If this layout doesn't increase sales, what's your backup strategy?"],
    },
    {
      id: "elon",
      name: "Elon (High-Demand Visionary)",
      avatar: "🚀",
      difficulty: "Legendary",
      description: "Extremely challenging, high-pressure entrepreneur. Expects work 'yesterday'. He hates long sentences, demands immediate clarity, is highly critical, and will instantly dismiss you if you show even a hint of insecurity or hesitation.",
      projectGoal: "Integrate multi-agent autonomous automation flows using Make.com and CRM.",
      objections: ["Why has this not been completed yet?", "Explain how this workflow scales under heavy payload spike failures within 20 words."],
    },
  ];

  const handleSelectPersona = (persona: ClientPersona) => {
    setSelectedPersona(persona);
    setProjectDetails(persona.projectGoal);
    setMessages([
      {
        id: "client-init",
        role: "assistant", // Client is the model
        content: `Hey, thanks for reaching out. Regarding our project to "${persona.projectGoal}" - what is your previous experience with this kind of work, and why should I choose you?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
    setHasFeedback(false);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || !selectedPersona) return;

    const userMsg: MentorMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/roleplay", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-gemini-key": localStorage.getItem("ffm_custom_gemini_key") || ""
        },
        body: JSON.stringify({
          messages: updatedMessages,
          clientPersona: selectedPersona,
          projectDetails: projectDetails,
        }),
      });

      if (!response.ok) {
        throw new Error("Client roleplay connection interrupted.");
      }

      const data = await response.json();
      const assistantMsg: MentorMessage = {
        id: `client-${Date.now()}`,
        role: "assistant",
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      if (data.content.includes("FEEDBACK ASSESSMENT") || data.content.includes("Yash Sir")) {
        setHasFeedback(true);
      }

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: "err-rp",
          role: "assistant",
          content: "*(The client walked away because of network failure. Let's restart the meeting.)*",
          timestamp: new Date().toLocaleTimeString(),
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const requestYashSirAdvice = async () => {
    if (isLoading || messages.length < 2 || !selectedPersona) return;
    setIsLoading(true);

    const checkMsg: MentorMessage = {
      id: `system-analyse-${Date.now()}`,
      role: "user",
      content: "Yash sir, please pause and analyze this client negotiation roleplay now! Read the full dialogue above and trigger the complete Feedback Assessment evaluation grid.",
      timestamp: new Date().toLocaleTimeString(),
    };

    const updatedMessages = [...messages, checkMsg];
    setMessages(updatedMessages);

    try {
      const response = await fetch("/api/roleplay", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-gemini-key": localStorage.getItem("ffm_custom_gemini_key") || ""
        },
        body: JSON.stringify({
          messages: updatedMessages,
          clientPersona: selectedPersona,
          projectDetails: projectDetails,
        }),
      });

      if (!response.ok) {
        throw new Error("Feedback lookup crashed.");
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `feedback-${Date.now()}`,
          role: "assistant",
          content: data.content,
          timestamp: new Date().toLocaleTimeString(),
        }
      ]);
      setHasFeedback(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const getDifficultyColor = (diff: ClientPersona["difficulty"]) => {
    switch (diff) {
      case "Easy": return "text-emerald-400 bg-emerald-950 border-emerald-800/30";
      case "Medium": return "text-blue-400 bg-blue-950 border-blue-800/30";
      case "Hard": return "text-amber-400 bg-amber-950 border-amber-800/30";
      case "Legendary": return "text-red-400 bg-red-950 border-red-800/30";
    }
  };

  return (
    <div id="objection-negotiator-block" className="space-y-6">
      {!selectedPersona ? (
        <div className="space-y-4">
          <div>
            <h3 className="font-heading text-xl font-bold text-slate-100 flex items-center gap-2">
              <Flame className="w-5 h-5 text-indigo-400" />
              <span>Yash Sir's Live Client Negotiation Simulator</span>
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Select or unlock a potential client. Chat with them, handle tough objections, and secure the booking. At any point, ask Yash Sir to evaluate!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {clientPersonas.map((persona) => (
              <div
                id={`card-${persona.id}`}
                key={persona.id}
                className="bg-slate-900/60 border border-slate-800/80 hover:border-indigo-500/40 hover:scale-[1.005] duration-300 rounded-2xl p-5 flex flex-col justify-between space-y-4 transition"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl p-2 bg-slate-950/60 rounded-xl border border-slate-800">
                        {persona.avatar}
                      </span>
                      <div>
                        <h4 className="font-heading font-bold text-slate-100">{persona.name}</h4>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border mt-1 inline-block ${getDifficultyColor(persona.difficulty)}`}>
                          {persona.difficulty} Mode
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-450 mt-3 leading-relaxed">
                    <strong>Persona:</strong> {persona.description}
                  </p>

                  <div className="mt-3 bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-indigo-400">Target Project Goal</span>
                    <p className="text-xs text-slate-200 mt-0.5 font-medium leading-relaxed">
                      "{persona.projectGoal}"
                    </p>
                  </div>
                </div>

                <button
                  id={`start-rp-btn-${persona.id}`}
                  onClick={() => handleSelectPersona(persona)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600/20 hover:border-indigo-500 hover:text-indigo-300 border border-slate-800 text-slate-200 font-bold text-xs transition duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Start Negotiation Call
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Chat view */
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl flex flex-col h-[600px] overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <button
                id="back-list-btn"
                onClick={() => setSelectedPersona(null)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h4 className="font-heading font-semibold text-slate-100 flex items-center gap-2">
                  <span>Chatting with {selectedPersona.name}</span>
                  <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${getDifficultyColor(selectedPersona.difficulty)}`}>
                    {selectedPersona.difficulty}
                  </span>
                </h4>
                <p className="text-xs text-slate-400 truncate max-w-lg">Goal: {projectDetails}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                id="analyse-yash-btn"
                disabled={messages.length < 2 || isLoading || hasFeedback}
                onClick={requestYashSirAdvice}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 font-bold text-xs text-slate-100 transition cursor-pointer disabled:cursor-not-allowed shadow-md"
              >
                <Award className="w-4 h-4" /> Yash Sir Audit
              </button>

              <button
                id="reset-rp-btn"
                onClick={() => handleSelectPersona(selectedPersona)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-semibold text-xs text-slate-300 border border-slate-700 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Meet
              </button>
            </div>
          </div>

          {/* Dynamic Instructions */}
          <div className="bg-slate-950/20 border-b border-slate-800/50 px-5 py-2 text-xs text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-indigo-400 text-[10px]" /> 
              <span>Objection practice. Handle issues smoothly. Reply with solutions!</span>
            </span>
            <span className="text-slate-500 text-[10px]">Close the deal, then click 'Yash Sir Audit'</span>
          </div>

          {/* Messages */}
          <div id="rp-messages-container" className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.map((msg) => {
              const isYashReview = msg.content.includes("FEEDBACK ASSESSMENT") || msg.content.includes("Yash Sir");
              return (
                <div
                  id={`rp-msg-${msg.id}`}
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-4 whitespace-pre-wrap leading-relaxed text-sm shadow-md ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-white rounded-tr-none"
                        : isYashReview
                        ? "bg-slate-950 border-2 border-emerald-500/30 text-emerald-100 rounded-tl-none ring-2 ring-emerald-500/10 placeholder-slate-700"
                        : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none font-sans"
                    }`}
                  >
                    <div className="flex justify-between items-center gap-12 mb-1.5 text-[10px] font-semibold tracking-wider text-slate-400">
                      <span className="flex items-center gap-1">
                        {msg.role === "user" ? (
                          "🙋 You (Freelancer)"
                        ) : isYashReview ? (
                          <span className="text-emerald-400 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> MENTOR REVIEW BY YASH SIR</span>
                        ) : (
                          `👤 Client Context`
                        )}
                      </span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div>
                      {isYashReview ? (
                        <div className="space-y-2">
                          {msg.content.split("\n").map((line, lIdx) => {
                            if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
                              return <p key={lIdx} className="m-0 pl-3 border-l-2 border-emerald-500/40 text-slate-300">{line.trim()}</p>;
                            }
                            if (line.includes("**")) {
                              const parts = line.split("**");
                              return (
                                <p key={lIdx} className="m-0">
                                  {parts.map((p, idx) => idx % 2 === 1 ? <strong key={idx} className="text-emerald-300 font-bold">{p}</strong> : p)}
                                </p>
                              );
                            }
                            return <p key={lIdx} className="m-0 leading-relaxed text-slate-200">{line}</p>;
                          })}
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Loading */}
            {isLoading && (
              <div id="rp-loading-bubble" className="flex justify-start">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 max-w-[80%] rounded-tl-none">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-ping" />
                    <span className="text-xs text-slate-400">Processing client reaction...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Form */}
          <form
            id="rp-submit-form"
            onSubmit={handleSendMessage}
            className="p-3 border-t border-slate-800 bg-slate-950/20 flex gap-2 items-center"
          >
            <input
              id="rp-text-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Address objections, pitch value, or ask to book a call..."
              disabled={isLoading || hasFeedback}
              className="flex-1 bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all focus:ring-1 focus:ring-indigo-500 text-ellipsis"
            />
            <button
              id="rp-submit-btn"
              type="submit"
              disabled={isLoading || !inputValue.trim() || hasFeedback}
              className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-lg flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
