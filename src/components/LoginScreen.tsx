/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { playIndianFemaleVoice } from "../utils/voice";
import { 
  auth 
} from "../firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  FacebookAuthProvider,
  GoogleAuthProvider
} from "firebase/auth";
import { 
  Mail, 
  Lock, 
  Facebook, 
  Chrome, 
  Cpu, 
  Activity, 
  CheckCircle, 
  ArrowRight, 
  Sparkles, 
  HelpCircle, 
  X, 
  UserPlus, 
  LogIn,
  AlertCircle,
  Download
} from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (user: any) => void;
  onSkip: () => void;
}

export default function LoginScreen({ onLoginSuccess, onSkip }: LoginScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [guideProvider, setGuideProvider] = useState<"email" | "facebook">("email");

  // Synthetic TTS Greeting voice feedback to make it "cooler"
  const playVoiceFeedback = (text: string) => {
    playIndianFemaleVoice(text);
  };

  // Trigger greeting on mount
  useEffect(() => {
    // Say hello to the Freelancer
    playVoiceFeedback("Namaste! FFM security check. Email ya Facebook se login karein, aur apna high-ticket workspace unlock karein.");
  }, []);

  // Standard Email Login & Signup Handler with Firebase Auth
  const handleEmailAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Email aur password dono fill kijiye!");
      playVoiceFeedback("Arre waah! email aur password empty mat chhodo.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password minimum 6 characters ka hona chahiye!");
      return;
    }

    setIsProcessing(true);
    setErrorMsg("");

    try {
      if (isSignUp) {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        // Save nickname locally
        if (nickname) {
          localStorage.setItem("ffm_username", nickname);
        } else {
          localStorage.setItem("ffm_username", email.split("@")[0]);
        }
        playVoiceFeedback("Shabaash! Aapka account ban gaya hai. Welcome!");
        onLoginSuccess(userCred.user);
      } else {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        // Store name if not yet configured
        if (!localStorage.getItem("ffm_username")) {
          localStorage.setItem("ffm_username", email.split("@")[0]);
        }
        playVoiceFeedback("Mubaarak ho! Aap safely signed-in ho chuke hain.");
        onLoginSuccess(userCred.user);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/operation-not-allowed") {
        setGuideProvider("email");
        setShowGuideModal(true);
        setErrorMsg("Firebase Console me Email/Password provider enable nahi hai!");
        playVoiceFeedback("Arre re! Ek second. Aapke Firebase Project settings me email provider disabled hai. Chaliye isko enable karte hain!");
      } else if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setErrorMsg("Galat email ID ya password! Please check karein.");
        playVoiceFeedback("Password galat hai, ya email sahi se check kijiye.");
      } else if (err.code === "auth/email-already-in-use") {
        setErrorMsg("Yeh Email already register ho chuka hai! Sign In try kijiye.");
        playVoiceFeedback("Email pehle se register hai. Sign-In select kijiye.");
      } else {
        setErrorMsg(err.message || "Authentication fail ho gaya.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Facebook Popup Authentication Handler Action with Firebase Auth
  const handleFacebookLogin = async () => {
    setIsProcessing(true);
    setErrorMsg("");
    try {
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      const displayName = result.user.displayName || result.user.email?.split("@")[0] || "FFM Specialist";
      localStorage.setItem("ffm_username", displayName);
      
      playVoiceFeedback(`Swaagat hai ${displayName}! Aapka validation completed.`);
      onLoginSuccess(result.user);
    } catch (err: any) {
      console.error(err);
      // Handles unconfigured provider beautifully
      if (err.code === "auth/operation-not-allowed" || err.code === "auth/configuration-not-found" || err.message?.includes("configuration")) {
        setGuideProvider("facebook");
        setShowGuideModal(true);
        setErrorMsg("Firebase Console me Facebook authentication set up nahi hai!");
        playVoiceFeedback("Oops! Aapke Firebase console me Facebook login provider setup hona baaki hai.");
      } else {
        setErrorMsg("Facebook login error: " + (err.message || err.code));
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Google popup alternate sign-in
  const handleGoogleLogin = async () => {
    setIsProcessing(true);
    setErrorMsg("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const displayName = result.user.displayName || result.user.email?.split("@")[0] || "FFM Specialist";
      localStorage.setItem("ffm_username", displayName);
      playVoiceFeedback(`Shabaash! Aap safely login ho chuke ho.`);
      onLoginSuccess(result.user);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Google Sign-in failed: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Fast-Track bypass Mock Login for instant development unblocking
  const handleFastTrackLogin = () => {
    setIsProcessing(true);
    setErrorMsg("");
    try {
      const displayName = nickname.trim() || "Yash Freelancer Specialist";
      localStorage.setItem("ffm_username", displayName);
      playVoiceFeedback(`Swaagat hai! Fast track auto-login completed. Welcome, ${displayName}!`);
      
      // Simulate real firebase auth user structure
      const mockUser = {
        uid: "fast-track-mock-" + Date.now(),
        email: email.trim() || "yash.specialist@ffmpro.ai",
        displayName: displayName,
        photoURL: null,
        emailVerified: true
      };
      
      onLoginSuccess(mockUser);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Fast-track login failed: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div id="sky-blue-cyber-auth-canvas" className="fixed inset-0 z-[8888] bg-[#03060E] overflow-y-auto flex items-center justify-center p-4">
      {/* Absolute Dynamic Starfield and Concentric scanning system */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(14,165,233,0.18)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-[200%] bg-[linear-gradient(rgba(14,165,233,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.03)_1px,transparent_1px)] bg-[size:30px_30px] opacity-45 animate-scanline pointer-events-none" />
      
      {/* 4 floating sky-blue stardust coordinates inside canvas */}
      <div className="absolute w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_20px_rgba(56,189,248,1)] left-[12%] top-[18%] animate-particle-1 pointer-events-none" />
      <div className="absolute w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.9)] right-[15%] top-[25%] animate-particle-2 pointer-events-none" />
      <div className="absolute w-2.5 h-2.5 rounded-full bg-sky-300 shadow-[0_0_18px_rgba(125,211,252,0.95)] left-[20%] bottom-[15%] animate-particle-3 pointer-events-none" />
      <div className="absolute w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.85)] right-[18%] bottom-[22%] animate-particle-4 pointer-events-none" />

      {/* Orbits */}
      <div className="absolute h-[550px] w-[550px] rounded-full border border-sky-500/10 animate-orbitspin flex items-center justify-center pointer-events-none">
        <div className="h-[520px] w-[520px] rounded-full border border-dashed border-sky-400/15" />
      </div>
      <div className="absolute h-[400px] w-[400px] rounded-full border border-cyan-400/15 border-dashed animate-orbitreverse flex items-center justify-center pointer-events-none">
        <div className="h-[380px] w-[380px] rounded-full border border-dotted border-sky-300/25" />
      </div>

      {/* Main glass widget containing the interactive forms */}
      <div className="relative w-full max-w-md bg-[#050B18]/75 backdrop-blur-xl border border-sky-500/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(14,165,233,0.25)] flex flex-col justify-between my-8 animate-fade-in">
        
        {/* Dynamic Glowing Banner Header */}
        <div className="text-center space-y-2.5 mb-8 select-none">
          <div className="inline-flex p-4 rounded-2xl bg-slate-950/80 border border-sky-500/30 text-sky-400 shadow-[0_0_30px_rgba(56,189,248,0.25)] animate-skyglow mb-3">
            <Cpu className="w-9 h-9 animate-spin" style={{ animationDuration: "12s" }} />
          </div>
          <h1 className="font-heading font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-white text-3xl drop-shadow-[0_0_15px_rgba(56,189,248,0.3)] uppercase">
            FFM PRO PORTAL
          </h1>
          <p className="text-[10px] font-mono font-extrabold tracking-[0.2em] text-sky-400/90 uppercase">
            v3.5 FLASH • SECURE LOGIN GATEWAY
          </p>
        </div>

        {/* Central Forms segment */}
        <div className="space-y-6">
          {errorMsg && (
            <div className="p-3 bg-red-955/75 border border-red-500/40 text-red-100 text-xs rounded-xl flex flex-col gap-2 animate-pulse">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                <span>{errorMsg}</span>
              </div>
              <button 
                type="button"
                onClick={() => {
                  playVoiceFeedback("Instantly Bypass enabled! Guest mode activated.");
                  onSkip();
                }}
                className="mt-1 self-start text-[11px] font-black text-sky-400 hover:text-sky-350 underline uppercase tracking-tight cursor-pointer"
              >
                Yash sir's Bypass Option: Skip login & enter workspace as guest 🚀
              </button>
            </div>
          )}

          {/* Selector toggle bar */}
          <div className="grid grid-cols-2 bg-slate-950 p-1 border border-sky-500/15 rounded-xl text-xs font-semibold relative overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(false);
                setErrorMsg("");
                playVoiceFeedback("Sign in select kiya.");
              }}
              className={`py-2 rounded-lg transition-all duration-300 cursor-pointer ${
                !isSignUp 
                  ? "bg-gradient-to-r from-sky-600 to-cyan-600 text-white font-extrabold shadow-md shadow-sky-950" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(true);
                setErrorMsg("");
                playVoiceFeedback("Naya Account banayein.");
              }}
              className={`py-2 rounded-lg transition-all duration-300 cursor-pointer ${
                isSignUp 
                  ? "bg-gradient-to-r from-sky-600 to-cyan-600 text-white font-extrabold shadow-md shadow-sky-950" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Naya Account
            </button>
          </div>

          {/* Fast-Track Auto Login Section */}
          <div className="p-4 bg-sky-950/20 border border-sky-500/25 rounded-2xl text-center space-y-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-l from-sky-500/10 to-transparent blur-md rounded-full pointer-events-none" />
            <h3 className="text-xs uppercase font-mono font-black text-sky-400 flex items-center justify-center gap-1.5 select-none">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
              <span>Yash sir's Fast-Track Mode</span>
            </h3>
            <p className="text-[10.5px] text-slate-300 leading-relaxed font-medium">
              Bina kisi Firebase setup glitch ke complete portal unlock karke testing start karein! 🚀
            </p>
            <button
              id="express-fasttrack-login-btn"
              type="button"
              onClick={handleFastTrackLogin}
              className="w-full mt-1.5 bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-500 hover:from-sky-400 hover:to-cyan-400 text-slate-950 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(56,189,248,0.3)] hover:shadow-[0_0_25px_rgba(56,189,248,0.5)] active:scale-95 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Instant Auto-Login (No Setup)</span>
            </button>
          </div>

          {/* Actual inputs form */}
          <form onSubmit={handleEmailAction} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-extrabold text-sky-400/80 uppercase tracking-widest pl-1">
                  Apna display name dalo
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Activity className="w-4 h-4 text-sky-500/40" />
                  </span>
                  <input
                    id="login-nickname-input"
                    type="text"
                    required
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. Yash Lal"
                    className="w-full bg-slate-950 font-medium text-slate-100 placeholder-slate-600 text-xs rounded-xl pl-10 pr-4 py-3 border border-sky-500/15 focus:outline-none focus:border-sky-400 transition"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono font-extrabold text-sky-400/80 uppercase tracking-widest pl-1">
                Freelancer Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center">
                  <Mail className="w-4 h-4 text-sky-500/40" />
                </span>
                <input
                  id="login-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full bg-slate-950 font-medium text-slate-100 placeholder-slate-600 text-xs rounded-xl pl-10 pr-4 py-3 border border-sky-500/15 focus:outline-none focus:border-sky-400 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-mono font-extrabold text-sky-400/80 uppercase tracking-widest pl-1">
                Secure Account Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center">
                  <Lock className="w-4 h-4 text-sky-500/40" />
                </span>
                <input
                  id="login-password-input"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 font-medium text-slate-100 placeholder-slate-600 text-xs rounded-xl pl-10 pr-4 py-3 border border-sky-500/15 focus:outline-none focus:border-sky-400 transition"
                />
              </div>
            </div>

            {/* Email dispatch submit button */}
            <button
              id="login-submit-email-btn"
              type="submit"
              disabled={isProcessing}
              className="w-full mt-4 bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white py-3 px-4 rounded-xl text-xs font-bold transition duration-300 flex items-center justify-center gap-2 shadow-lg shadow-sky-950 cursor-pointer disabled:opacity-40"
            >
              {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              <span>{isProcessing ? "Processing Security Protocol..." : isSignUp ? "Create Freelancer Identity" : "Authorize Me Now"}</span>
            </button>
          </form>

          {/* Social Multi-provider separator */}
          <div className="flex items-center justify-between py-1 my-4">
            <span className="w-[33%] h-px bg-sky-500/10" />
            <span className="text-[9px] font-mono uppercase text-sky-400/60 font-black tracking-widest text-center">
              OR CHOOSE SOCIAL
            </span>
            <span className="w-[33%] h-px bg-sky-500/10" />
          </div>

          {/* Social authorization buttons */}
          <div className="grid grid-cols-2 gap-3">
            {/* Facebook login button triggers genuine Firebase signup or popup instructions */}
            <button
              id="login-facebook-btn"
              type="button"
              onClick={handleFacebookLogin}
              disabled={isProcessing}
              className="py-3 px-4 rounded-xl bg-slate-950/90 border border-sky-500/15 hover:border-blue-500/30 hover:bg-[#1877F2]/10 text-[#1877F2] font-semibold text-xs transition duration-300 flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden"
            >
              <Facebook className="w-4 h-4 shrink-0 fill-[#1877F2] text-[#1877F2]" />
              <span>Facebook</span>
            </button>

            {/* Google alternative popup support */}
            <button
              id="login-google-alt-btn"
              type="button"
              onClick={handleGoogleLogin}
              disabled={isProcessing}
              className="py-3 px-4 rounded-xl bg-slate-950/90 border border-sky-500/15 hover:border-sky-500/30 hover:bg-sky-500/5 text-sky-400 font-semibold text-xs transition duration-300 flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden"
            >
              <Chrome className="w-4 h-4 shrink-0 text-sky-400" />
              <span>Google SSO</span>
            </button>
          </div>
        </div>

        {/* Guest Mode Bypass Footbar actions */}
        <div className="mt-8 border-t border-sky-500/10 pt-4 flex flex-col items-center gap-2.5">
          <button
            id="login-bypass-btn-skip"
            onClick={() => {
              playVoiceFeedback("Guest mode bypass activated. Let's work!");
              onSkip();
            }}
            className="text-xs text-sky-400/80 hover:text-sky-300 font-bold uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Skip Authentications (Guest Mode)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <a
            href="/api/download-zip"
            className="text-[11px] mt-2 px-4 py-2 bg-sky-950/40 border border-sky-500/20 hover:bg-sky-900/50 hover:border-sky-400/40 rounded-lg text-sky-300 font-bold uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer"
            onClick={() => playVoiceFeedback("Downloading Windows Package in background.")}
          >
            <Download className="w-3 h-3" />
            <span>Download Local Windows App (ZIP)</span>
          </a>

          <span className="text-[10px] sm:text-[10px] text-slate-500 text-center uppercase tracking-wide">
            Verified safe client pipeline • ec-decker-lwh20
          </span>
        </div>
      </div>

      {/* Cyber helpful Hinglish steps configuration instructions modal */}
      {showGuideModal && (
        <div id="firebase-credential-instructions-modal" className="fixed inset-0 z-[99999] bg-slate-950/90 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#060D1E] border border-sky-400/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 h-44 w-44 bg-gradient-to-l from-sky-500/5 to-transparent blur-xl rounded-full" />
            
            {/* Modal close */}
            <button
              id="close-guide-modal-btn"
              onClick={() => {
                setShowGuideModal(false);
                playVoiceFeedback("Instructions closed. Practice dhyan se!");
              }}
              className="absolute top-4 right-4 p-2 rounded-xl border border-sky-500/15 text-slate-400 hover:text-sky-300 bg-slate-950 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex gap-3 items-start pr-8">
              <span className="p-2.5 rounded-2xl bg-sky-950/80 border border-sky-500/20 text-sky-400 shrink-0">
                <HelpCircle className="w-6 h-6 animate-pulse" />
              </span>
              <div>
                <h3 className="font-heading font-black text-lg text-slate-100 uppercase tracking-tight">
                  Enable {guideProvider === "email" ? "Email/Password" : "Facebook Sign-In"} in Firebase Console!
                </h3>
                <p className="text-xs text-slate-400 mt-1">Yash Sir's step-by-step master config setup guide:</p>
              </div>
            </div>

            {/* Steps panel in pure Hinglish as requested */}
            <div className="space-y-4 text-xs leading-relaxed text-slate-300 bg-slate-950/60 border border-sky-500/10 p-4 rounded-2xl max-h-[320px] overflow-y-auto">
              {guideProvider === "email" ? (
                <>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-400 px-1.5 py-0.5 rounded font-bold">Step 1</span>
                    <p>
                      Apne Firebase Console me jaiye click karke:{" "}
                      <a 
                        href="https://console.firebase.google.com/project/ecstatic-decker-lwh20/authentication/providers" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-sky-400 font-bold underline inline-flex items-center gap-1 hover:text-sky-300"
                      >
                        ecstatic-decker-lwh20 Providers panel
                      </a>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-400 px-1.5 py-0.5 rounded font-bold">Step 2</span>
                    <p>Click on <strong>"Add new provider"</strong> option inside Sign-in method tab.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-400 px-1.5 py-0.5 rounded font-bold">Step 3</span>
                    <p>List se <strong>"Email/Password"</strong> select kijiye aur usko <strong>“Enable”</strong> karke Save button par tape kijiye.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-400 px-1.5 py-0.5 rounded font-bold">Step 4</span>
                    <p>Bus! Is screen par aakar check kijiye aur Email/Password Login successfully test kijiye!</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-300 px-1.5 py-0.5 rounded font-bold">Step 1</span>
                    <p>Facebook developer dashboard par ja kar app banayein and details compile karein.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-300 px-1.5 py-0.5 rounded font-bold">Step 2</span>
                    <p>
                      Firebase console link click karein:{" "}
                      <a 
                        href="https://console.firebase.google.com/project/ecstatic-decker-lwh20/authentication/providers" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-sky-400 font-bold underline hover:text-sky-300"
                      >
                        Authentication panel
                      </a>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-300 px-1.5 py-0.5 rounded font-bold">Step 3</span>
                    <p>Select <strong>"Facebook"</strong> under authentication provider catalog list.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="font-mono bg-sky-950 text-sky-300 px-1.5 py-0.5 rounded font-bold">Step 4</span>
                    <p>Sahi <strong>App ID</strong> aur <strong>App Secret ID</strong> paste karke click Save.</p>
                  </div>
                  <div className="flex gap-2 bg-sky-950/20 p-2.5 rounded-lg border border-sky-800/10">
                    <p className="text-[11px] text-sky-300">
                      💡 <strong>Beta Hint:</strong> Fast Testing ke liye aap directly upper <strong>"Google SSO"</strong> ya bottom <strong>"Skip Authentications"</strong> choose kar sakte hai jab tak Facebook configuration finalize ho raha ho.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                id="close-instruction-panel-confirm"
                onClick={() => {
                  setShowGuideModal(false);
                  playVoiceFeedback("Process follow kariye, all is set!");
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-slate-100 font-bold text-xs uppercase tracking-wider transition cursor-pointer active:scale-95 shadow-md"
              >
                Theek Hai, Mujhe Samajh Aa Gaya!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
