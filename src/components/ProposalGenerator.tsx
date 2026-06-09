/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Copy, Check, FileText, Send, Sparkles, HelpCircle, ArrowRight } from "lucide-react";
import { Ffmniche, CustomProposalInput, SavedProposal } from "../types";

interface ProposalGeneratorProps {
  currentNiche: Ffmniche;
}

export default function ProposalGenerator({ currentNiche }: ProposalGeneratorProps) {
  const [formData, setFormData] = useState<CustomProposalInput>({
    clientJobPosting: "",
    myServiceDescription: "",
    sampleLinks: "",
    tone: "confident",
    niche: currentNiche,
  });

  const [generatedProposal, setGeneratedProposal] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [savedProposals, setSavedProposals] = useState<SavedProposal[]>(() => {
    const saved = localStorage.getItem("ffm_saved_proposals");
    return saved ? JSON.parse(saved) : [];
  });

  // Sync niche when prop changes
  React.useEffect(() => {
    setFormData((prev) => ({ ...prev, niche: currentNiche }));
  }, [currentNiche]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientJobPosting.trim() || isLoading) return;

    setIsLoading(true);
    setCopied(false);

    const promptText = `Please write a highly tailored, conversion-focused freelancing proposal.
  
NICHE: ${formData.niche}
TONE: ${formData.tone}
CLIENT'S JOB POSTING: 
"""
${formData.clientJobPosting}
"""

MY SERVICE OVERVIEW:
"""
${formData.myServiceDescription || "Standard premium services and high-quality deliverables in this niche."}
"""

PROOF OF WORK / RELEVANT LINKS:
"""
${formData.sampleLinks || "No specific links attached. Advise the user gently about proving work, but generate a placeholder mockup reference they can use."}
"""

Ensure you strictly follow the FFM Golden Proposal Rules:
1. Start with a direct, custom HOOK addressing the client's bottleneck instantly. No generic greeting slop or "My name is... and I have X years of experience."
2. Explicitly lay out a conceptual AUDIT/SOLUTION in 2-3 brief bullet points (what is wrong, how to solve it today).
3. Call out the PROOF/links directly, explaining how they relate to the client's task.
4. Keep the Call to Action (CTA) low-friction, casual, and conversational (e.g. "Do you have the assets so we can run a test tonight?" or "Let's align this on a 5-min Loom script?").
5. Translate into Yash Sir's recommended style: professional, deeply analytical, and confident. Specify the breakdown beautifully.`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-gemini-key": localStorage.getItem("ffm_custom_gemini_key") || ""
        },
        body: JSON.stringify({
          messages: [
            { id: "proposal-gen-req", role: "user", content: promptText, timestamp: new Date().toLocaleTimeString() }
          ]
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to produce proposal");
      }

      const data = await response.json();
      setGeneratedProposal(data.content);
    } catch (err) {
      console.error(err);
      setGeneratedProposal(
        "⚠️ **Yash Sir's server connection is offline temporarily!**\n\nDouble check your server connections. Meanwhile, remember: Always begin with a custom HOOK addressing the client's biggest pain point. Never start with 'Hi I am...'!"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedProposal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (!generatedProposal) return;
    const keyTitle = formData.clientJobPosting.slice(0, 35) + "...";
    const newProposal: SavedProposal = {
      id: `prop-${Date.now()}`,
      title: keyTitle,
      niche: formData.niche,
      generatedProposal: generatedProposal,
      timestamp: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };

    const updated = [newProposal, ...savedProposals];
    setSavedProposals(updated);
    localStorage.setItem("ffm_saved_proposals", JSON.stringify(updated));
    alert("Proposal saved successfully in your local FFM storage!");
  };

  const handleDeleteSaved = (id: string) => {
    const filtered = savedProposals.filter((p) => p.id !== id);
    setSavedProposals(filtered);
    localStorage.setItem("ffm_saved_proposals", JSON.stringify(filtered));
  };

  const selectSavedProposal = (prop: SavedProposal) => {
    setGeneratedProposal(prop.generatedProposal);
    setFormData((prev) => ({ ...prev, niche: prop.niche }));
  };

  return (
    <div id="proposal-generator-block" className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Input Form Column */}
      <div className="xl:col-span-5 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <FileText className="w-5 h-5 text-indigo-400" />
          <h3 className="font-heading font-bold text-slate-100">FFM Golden Pitch Creator</h3>
        </div>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              📋 Client's Upwork Job Post / Email Context *
            </label>
            <textarea
              id="client-job-post-input"
              required
              rows={4}
              value={formData.clientJobPosting}
              onChange={(e) => setFormData({ ...formData, clientJobPosting: e.target.value })}
              placeholder="Paste the raw job description or email here... (e.g. 'Looking for a Webflow designer who can build a clean SaaS landing page in 3 days...')"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 placeholder-slate-500 leading-relaxed focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex justify-between">
              <span>🛠️ Highlight Your Work & Approach</span>
              <span className="text-slate-500 text-[10px] normal-case">Optional but encouraged</span>
            </label>
            <textarea
              id="my-service-desc-input"
              rows={3}
              value={formData.myServiceDescription}
              onChange={(e) => setFormData({ ...formData, myServiceDescription: e.target.value })}
              placeholder="e.g., 'Will build customizable React blocks with Tailwind, speed optimized, with fully responsive grid system.'"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 placeholder-slate-500 leading-relaxed focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex justify-between">
              <span>🔗 Proof of Work / Loom / Case Studies</span>
              <span className="text-indigo-400 text-[10px] lowercase font-mono">Proof is power!</span>
            </label>
            <input
              id="sample-links-input"
              type="text"
              value={formData.sampleLinks}
              onChange={(e) => setFormData({ ...formData, sampleLinks: e.target.value })}
              placeholder="Loom link / Google Drive with case studies"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 placeholder-slate-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                📣 Pitch Tone
              </label>
              <select
                id="proposal-tone-select"
                value={formData.tone}
                onChange={(e) => setFormData({ ...formData, tone: e.target.value as any })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="confident">Confident & Direct</option>
                <option value="conversational">Warm Hinglish</option>
                <option value="bold">Disruptive Value-Add</option>
                <option value="humble">Humble Helper</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                🎯 Target Niche
              </label>
              <select
                id="proposal-niche-select"
                value={formData.niche}
                onChange={(e) => setFormData({ ...formData, niche: e.target.value as Ffmniche })}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="web_dev">Web & App Dev</option>
                <option value="video_editing">Video Editing</option>
                <option value="copywriting">Copy & Funnel</option>
                <option value="ui_ux">UI/UX & Figma</option>
                <option value="social_media">Social Growth</option>
                <option value="ai_automation">AI Automation</option>
              </select>
            </div>
          </div>

          <button
            id="generate-proposal-btn"
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-600 hover:from-indigo-600 hover:to-violet-500 text-slate-100 font-bold transition duration-300 cursor-pointer shadow-lg shadow-indigo-950/50 disabled:opacity-50 text-sm"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-100 border-t-transparent rounded-full animate-spin" />
                Drafting on FFM Principles...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                Generate No-Slop Pitch
              </>
            )}
          </button>
        </form>

        {/* FFM Wisdom Reminder */}
        <div className="p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-xl">
          <h5 className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
            💡 Yash Sir's Pro Advice
          </h5>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            "Your Hook determines if they read your price. Your Solution determines if they reply. Keep mockups or custom Loom videos upfront!"
          </p>
        </div>
      </div>

      {/* Generated Output Column */}
      <div className="xl:col-span-7 flex flex-col space-y-4">
        {/* Saved Proposals List if any */}
        {savedProposals.length > 0 && (
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
            <h4 className="text-xs font-bold text-slate-400 tracking-wider uppercase mb-2 flex items-center justify-between">
              <span>🗂️ Saved Pitch templates ({savedProposals.length})</span>
            </h4>
            <div className="flex gap-2 pb-1 overflow-x-auto max-w-full">
              {savedProposals.map((prop) => (
                <div
                  id={`saved-item-${prop.id}`}
                  key={prop.id}
                  className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 p-2 px-3 rounded-lg flex items-center gap-3 shrink-0 text-xs transition duration-200"
                >
                  <button
                    onClick={() => selectSavedProposal(prop)}
                    className="text-left font-semibold text-slate-300 hover:text-indigo-400 max-w-[150px] truncate cursor-pointer"
                    title={prop.title}
                  >
                    {prop.title}
                  </button>
                  <button
                    onClick={() => handleDeleteSaved(prop.id)}
                    className="text-red-400 hover:text-red-300 font-bold px-1 cursor-pointer"
                    title="Delete saved pitch"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 bg-slate-900/40 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between min-h-[300px]">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h4 className="font-heading font-bold text-slate-100 flex items-center gap-2">
                <span>⚡ Generated Proposal Draft</span>
              </h4>
              {generatedProposal && (
                <div className="flex gap-2">
                  <button
                    id="save-proposal-btn"
                    onClick={handleSave}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-850 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    id="copy-proposal-btn"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Pitch
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Display Field */}
            {generatedProposal ? (
              <div id="proposal-output-render" className="whitespace-pre-wrap leading-relaxed text-sm text-slate-300 font-mono bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 max-h-[420px] overflow-y-auto">
                {generatedProposal}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-16 text-slate-500 space-y-3">
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60">
                  <FileText className="w-10 h-10 text-slate-600" />
                </div>
                <div className="max-w-md">
                  <p className="font-heading font-semibold text-slate-300">Your proposal will appear here</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Fill in the client job specification on the left, then click Generate to construct a customized FFM golden pitch.
                  </p>
                </div>
              </div>
            )}
          </div>

          {generatedProposal && (
            <div className="mt-4 p-3 bg-emerald-950/15 border border-emerald-950/40 rounded-xl text-xs text-slate-300 flex items-start gap-2.5">
              <span className="p-1 rounded-md bg-emerald-950/40 text-emerald-400 font-bold">FFM Guide</span>
              <p className="leading-relaxed text-slate-400">
                ⭐ **Always double-check details!** Add direct links to work samples where requested. Replace placeholders with tailored insights, and send it as quickly as possible. Speed is client acquisition leverage!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
