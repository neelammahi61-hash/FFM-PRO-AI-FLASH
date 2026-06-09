export const unlockAudioEngine = () => {
  if (window.speechSynthesis) {
    const u = new SpeechSynthesisUtterance("");
    u.volume = 0;
    window.speechSynthesis.speak(u);
  }
};

export const playIndianFemaleVoice = (text: string, onEnd?: () => void) => {
  try {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    (window as any)._ffm_currentUtterance = utterance; // Prevent garbage collection
    
    utterance.lang = text.match(/[\u0900-\u097F]/) ? "hi-IN" : "en-IN";
    utterance.rate = 1.0;
    
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    const setVoiceAndSpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      let indianFemaleVoice = voices.find(voice => {
        const name = voice.name.toLowerCase();
        const lang = voice.lang.toLowerCase();
        const isIndian = lang.includes("hi-in") || lang.includes("en-in") || lang.startsWith("hi");
        const isFemale = name.includes("female") || name.includes("zira") || name.includes("heera") || name.includes("veena") || name.includes("neerja") || name.includes("lekha") || name.includes("pallavi") || name.includes("priya") || name.includes("swara") || name.includes("kalpana") || name.includes("google हिन्दी") || name.includes("google hindi") || name.includes("shruthi");
        return isIndian && isFemale;
      });

      if (!indianFemaleVoice && text.match(/[\u0900-\u097F]/)) {
        indianFemaleVoice = voices.find(voice => voice.lang.toLowerCase().includes("hi-in"));
      }

      if (indianFemaleVoice) {
        utterance.voice = indianFemaleVoice;
      }

      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length > 0) {
      setVoiceAndSpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoiceAndSpeak();
        window.speechSynthesis.onvoiceschanged = null; 
      };
      // fallback in case onvoiceschanged doesn't fire
      setTimeout(setVoiceAndSpeak, 100);
    }
  } catch (e) {
    console.warn("TTS error", e);
    if (onEnd) onEnd();
  }
};
