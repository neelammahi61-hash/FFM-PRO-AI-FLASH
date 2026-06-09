/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Code2, Video, Palette, PenTool, Share2, Cpu, Check } from "lucide-react";
import { Ffmniche } from "../types";

interface NicheSelectorProps {
  selectedNiche: Ffmniche;
  onSelect: (niche: Ffmniche) => void;
}

export default function NicheSelector({ selectedNiche, onSelect }: NicheSelectorProps) {
  const niches = [
    {
      id: "web_dev" as Ffmniche,
      title: "Web & App Dev",
      desc: "Websites, custom SaaS tools, Framer, and Full-Stack apps.",
      icon: Code2,
      color: "from-blue-500/20 to-indigo-500/10 border-blue-500/30",
      activeColor: "border-blue-500 bg-blue-950/40 text-blue-400 ring-2 ring-blue-500/30",
    },
    {
      id: "video_editing" as Ffmniche,
      title: "Video Editing",
      desc: "Viral YouTube, premium ads, reels, and visual storytelling.",
      icon: Video,
      color: "from-purple-500/20 to-pink-500/10 border-purple-500/30",
      activeColor: "border-purple-500 bg-purple-950/40 text-purple-400 ring-2 ring-purple-500/30",
    },
    {
      id: "copywriting" as Ffmniche,
      title: "Copy & Funnel",
      desc: "High-converting emails, sales pages, and cold pitches.",
      icon: PenTool,
      color: "from-amber-500/20 to-orange-500/10 border-amber-500/30",
      activeColor: "border-amber-500 bg-amber-950/40 text-amber-400 ring-2 ring-amber-500/30",
    },
    {
      id: "ui_ux" as Ffmniche,
      title: "UI/UX & Figma",
      desc: "Wireframing, UI kits, design systems, and visual identity.",
      icon: Palette,
      color: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30",
      activeColor: "border-emerald-500 bg-emerald-950/40 text-emerald-400 ring-2 ring-emerald-500/30",
    },
    {
      id: "social_media" as Ffmniche,
      title: "Social Growth",
      desc: "LinkedIn, Twitter growth, content funnels, and accounts strategy.",
      icon: Share2,
      color: "from-cyan-500/20 to-sky-500/10 border-cyan-500/30",
      activeColor: "border-cyan-500 bg-cyan-950/40 text-cyan-400 ring-2 ring-cyan-500/30",
    },
    {
      id: "ai_automation" as Ffmniche,
      title: "AI Workflows",
      desc: "Make.com, Zapier automations, custom AI agents, and CRM syncs.",
      icon: Cpu,
      color: "from-rose-500/20 to-violet-500/10 border-rose-500/30",
      activeColor: "border-rose-500 bg-rose-950/40 text-rose-400 ring-2 ring-rose-500/30",
    },
  ];

  return (
    <div id="niche-selector-block" className="space-y-4">
      <div>
        <h3 className="font-heading text-lg font-semibold text-slate-100 flex items-center gap-2">
          <span>🎯 Select Your Primary Freelancing Niche</span>
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          This tunes your Masterclass Roadmap, calculated hourly goals, and AI proposal context.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {niches.map((n) => {
          const Icon = n.icon;
          const isActive = selectedNiche === n.id;
          return (
            <button
              id={`niche-${n.id}`}
              key={n.id}
              onClick={() => onSelect(n.id)}
              className={`p-4 rounded-xl text-left border bg-gradient-to-br transition-all duration-300 relative group cursor-pointer h-full flex flex-col justify-between ${
                isActive ? n.activeColor : `${n.color} hover:border-slate-500 hover:scale-[1.01]`
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-lg bg-slate-800/80 ${isActive ? 'text-slate-100' : 'text-slate-300'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  {isActive && (
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700">
                      <Check className="w-3.5 h-3.5 text-emerald-400" /> Selected
                    </span>
                  )}
                </div>
                <h4 className="font-heading font-semibold text-slate-200 mt-1">{n.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{n.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
