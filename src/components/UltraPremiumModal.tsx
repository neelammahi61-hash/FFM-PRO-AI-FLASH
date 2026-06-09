import React, { useState, useEffect } from "react";
import { X, Crown, Zap, ShieldCheck, CheckCircle2, CreditCard } from "lucide-react";
import { playIndianFemaleVoice } from "../utils/voice";

interface Props {
  onClose: () => void;
  onUpgradeSuccess: () => void;
}

export default function UltraPremiumModal({ onClose, onUpgradeSuccess }: Props) {
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorText, setErrorText] = useState("");

  const handlePay = async () => {
    setProcessing(true);
    setErrorText("");
    
    // Voice Feedback
    playIndianFemaleVoice("Redirecting to real secure payment gateway. Please wait.");
    
    try {
      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to initialize payment gateway");
      }
      
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Failed to start checkout. Check API keys.");
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-slate-900 border border-sky-500/30 rounded-2xl p-6 shadow-[0_0_40px_rgba(14,165,233,0.15)] overflow-hidden">
        
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 rounded-full blur-[50px] -z-10" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-sky-500/20 rounded-full blur-[50px] -z-10" />
        
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]">
              <Crown className="w-5 h-5" />
            </span>
            <h2 className="font-heading font-black text-xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-yellow-500">
              ULTRA PREMIUM
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition bg-slate-800/50 p-1.5 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!success ? (
          <>
            <div className="space-y-4 mb-6">
              <p className="text-sm text-slate-300 font-medium leading-relaxed">
                Unlock Yash Sir's <strong className="text-sky-400">Ultra Premium System</strong> and bypass all limits permanently! Sirf <strong className="text-yellow-400 text-xl inline-block px-1">₹99</strong> mein.
              </p>
              
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-300">Unlimited API Requests & Bypass Client Negotiation Token Limit</p>
                </div>
                <div className="flex items-start gap-3">
                  <Zap className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-300">Lightning Fast Execution Engine + Pitch Generation Priority</p>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-300">VIP Access + No daily blocks on Mentor AI</p>
                </div>
              </div>
            </div>

            <button
              onClick={handlePay}
              disabled={processing}
              className={`w-full py-4 px-4 flex items-center justify-center gap-2 rounded-xl font-heavy uppercase tracking-widest text-sm transition-all duration-300 ${
                processing 
                  ? "bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed" 
                  : "bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.5)] hover:shadow-[0_0_30px_rgba(245,158,11,0.8)] cursor-pointer"
              }`}
            >
              {processing ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Pay ₹99 Securely</span>
                </>
              )}
            </button>
            {errorText && (
              <p className="text-xs text-red-400 text-center mt-2 font-medium">{errorText}</p>
            )}
            <p className="text-[10px] text-center text-slate-500 mt-4 uppercase tracking-wider">
              Powered by Stripe Secure Payments
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Payment Successful!</h3>
              <p className="text-sm text-slate-400">Welcome to Ultra Premium VIP Club.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
