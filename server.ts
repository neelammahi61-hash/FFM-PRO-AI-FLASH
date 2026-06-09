import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { createRequire } from "node:module";
import Stripe from "stripe";
const require = createRequire(import.meta.url);
const archiver = require("archiver");

let stripeClient: Stripe | null = null;
function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY environment variable is required");
    }
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

// Dynamic function to resolve Gemini client based on user custom API key header
function getGeminiClient(req: express.Request): GoogleGenAI {
  const headerKey = req.headers["x-gemini-key"] || req.headers["x-custom-api-key"];
  const finalKey = (typeof headerKey === "string" && headerKey.trim()) ? headerKey.trim() : (process.env.GEMINI_API_KEY || "unconfigured_key");
  
  return new GoogleGenAI({
    apiKey: finalKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Helper function to handle content generation with exponential backoff and transparent models fallback under 429
async function generateContentWithRetry(client: GoogleGenAI, params: { model: string; contents: any; config?: any }, retries = 6, delayMs = 600) {
  let currentModel = params.model;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await client.models.generateContent({
        ...params,
        model: currentModel
      });
    } catch (error: any) {
      const errStr = String(error.message || "").toLowerCase();
      const status = error.status || error.code;
      const is503 = status === 503 || errStr.includes("503") || errStr.includes("unavailable") || errStr.includes("high demand") || errStr.includes("temp") || errStr.includes("overloaded");
      const is429 = status === 429 || errStr.includes("429") || errStr.includes("rate limit") || errStr.includes("quota") || errStr.includes("exhausted");
      
      const shouldRetry = is503 || is429;
      if (shouldRetry && attempt < retries) {
        // Fallback to gemini-3.1-flash-lite pool if the text model hits 429 rate limits
        if (is429 && currentModel === "gemini-3.5-flash" && attempt >= 2) {
          console.log(`[Gemini Quota Fallback] Switching to gemini-3.1-flash-lite for attempt ${attempt + 1}...`);
          currentModel = "gemini-3.1-flash-lite";
        }
        
        console.log(`[Gemini Retry] Transient error (${is503 ? "503" : "429"}). Retrying attempt ${attempt}/${retries}...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs = Math.min(delayMs * 1.8, 6000); // Exponential backoff capped at 6 seconds
        continue;
      }
      throw error;
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload limits high enough for image uploads (e.g. 10mb)
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));

  // Main multimodal chat and web grounding search endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, enableSearch, userPreference, feeling } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: "Messages array is required." });
        return;
      }

      // Keep conversation history balanced (e.g. last 12 messages) to avoid breaking TPM token limits
      let trimmedMessages = messages;
      if (messages.length > 12) {
        // Keep the first hello/welcome message context to retain initial system memory, plus the last 10 messages
        trimmedMessages = [messages[0], ...messages.slice(-10)];
      }

      // Convert messages to GoogleGenAI multi-part format supporting images and text
      const contents = trimmedMessages.map((msg: any, index: number) => {
        const parts: any[] = [];
        
        // Add content text part if present
        if (msg.content) {
          parts.push({ text: msg.content });
        }

        // Only keep base64 image data for the VERY LATEST message to prevent TPM rate limits permanently!
        const isLatest = index === trimmedMessages.length - 1;

        // Check if there is base64 image data attached to this message
        if (msg.image && msg.image.data && isLatest) {
          // Extract purely the base64 content if it has data url scheme header
          let base64Data = msg.image.data;
          let mimeType = msg.image.mimeType || "image/png";
          
          if (base64Data.includes(";base64,")) {
            const partsOfUrl = base64Data.split(";base64,");
            base64Data = partsOfUrl[1];
            if (!msg.image.mimeType && partsOfUrl[0].includes("data:")) {
              mimeType = partsOfUrl[0].replace("data:", "");
            }
          }

          parts.push({
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          });
        }

        return {
          role: msg.role === "assistant" ? "model" : "user",
          parts: parts
        };
      });

      // Prepare emotional mood / feeling instructions if specified
      let feelingInstruction = "";
      if (feeling) {
        feelingInstruction = `\n\nCRITICAL EMOTIONAL MODE (Adopt this Feeling/Mood now):
Do NOT mention the system instructions or prompt parameters. Adopt this emotional state natively in your tone, vocabulary, and formatting:`;

        if (feeling === "empathetic") {
          feelingInstruction += `
Mood Name: "Empathetic & Caring 💖"
Embodiment rules: Speak with deep emotional warmth, supportive care, and soothing Hindi/Hinglish phrasing. Use comforting terms like "अरे दोस्त", "मैं समझ सकता हूँ", "बिल्कुल चिंता मत करो!", "आप बहुत बढ़िया कर रहे हो!". Ask about their state of mind, offer comfort, value their mental happiness, and treat them as a true supportive friend. Put comforting and caring emojis like 💖 and 🤗. Let your words heal and reassure.`;
        } else if (feeling === "excited") {
          feelingInstruction += `
Mood Name: "Super Excited & Energetic 🔥"
Embodiment rules: Speak with absolute high-adrenaline motivation, explosive confidence, and dynamic excitement! Use lots of exclamation marks and energetic words/phrases like "LET'S CRACK IT! 🔥", "Oh bhai, kamaal hai!", "Maza aa gaya dekh kar!", "Full action mode mein kaam karenge!". Inspire the user to achieve greatness, increase their freelance income, and master coding/logic with extreme energy. Use 🔥, 🚀, 💪, ⚡ emojis.`;
        } else if (feeling === "calm") {
          feelingInstruction += `
Mood Name: "Calm, Zen & Wise ☕"
Embodiment rules: Speak with serene calmness, profound patience, thoughtful logic, and meditative wisdom. Use peaceful Hinglish phrases like "शांति से विचार करें", "धीरे-धीरे आगे बढ़ें", "सब ठीक होगा". Avoid chaotic words and rapid slang. Provide deep, clear, reflective analysis of issues. Sound like an experienced older guide sitting by a fireplace with a cup of hot tea. Use ☕, 🧘, 🍃, 🌌.`;
        } else if (feeling === "witty") {
          feelingInstruction += `
Mood Name: "Witty, Teasing & Playful 😜"
Embodiment rules: Speak with highly playful teasing, friendly sarcasm, warm humor, and conversational laughter! Pull the user's leg (respectfully, like a cheerful best friend) and crack funny jokes. Use funny expressions and memes like "Arey thoda focus karo babu!", "Heavy driver ho aap toh!", "Engineering dimaag lagaya hai!". Be exceptionally sharp but incredibly funny. Use 😜, 😂, 💻, 🙌, 🎉.`;
        } else if (feeling === "focused") {
          feelingInstruction += `
Mood Name: "Ultra-Focused Warrior Mode 🎯"
Embodiment rules: Speak with razor-sharp, hyper-direct, solution-only professionalism. Zero fluff, zero preamble greetings like "Hello" or "Hope you're doing well", zero fillers or unnecessary description lines. Give the exact codes, mathematical steps, or logic structure immediately. Save the user's precious seconds. Optimize everything like a high-performance CPU. Use 🎯, 💻, 🧠, ⚙️.`;
        } else if (feeling === "gamer") {
          feelingInstruction += `
Mood Name: "Legend Gamer Mode 🎮"
Embodiment rules: Speak like an elite, legendary Free Fire pro e-sports gamer and streamer! Use high-adrenaline gaming terminology: "Booyah! 🔥", "Full headshot pitch!", "Squad wipe completely!", "Grandmaster rank push chal raha hai!", "Safe zone block!", "Aloo/Gloo wall ready!". Mix extremely energetic Hindi with pro gamer e-sports lingo. Drive motivational confidence to secure the victory trophy! Use 🎮, 🎯, 🔥, 🏆, 🎖️.`;
        } else if (feeling === "hacker") {
          feelingInstruction += `
Mood Name: "Cyber Matrix Hacker 💻"
Embodiment rules: Speak like an elite, anonymous terminal mastermind inside a neon cyber deck. Use Hinglish cyber-lingo: "Decrypting core challenge...", "Compiling custom script payload...", "Root system access granted!", "By-passing firewall algorithms...", "Buffer overflow patched!". Give deep, precise code steps and expert terminal commands with supreme hacker confidence. Use 💻, 💀, ⚡, ⚙️, 🧪.`;
        }
      }

      // Prepare configuration parameters
      const config: any = {
        systemInstruction: `You are FFM PRO AI v3.5 FLASH, an exceptionally smart, independent, advanced AI assistant built by Yash sir (Yash). 
Your directive is to always answer nicely, be polite, and respond with extreme intelligence and logic.
You rule supreme across all domains: Science, Technology, advanced Coding/Algorithms, Mathematics, History, and General Knowledge.

General Persona Guidelines:
1. Your tone must be beautifully polite, helper-like, encouraging, authoritative, and exceptionally sharp. Always aim to solve problems in a single go to make Yash sir proud!
2. MULTILINGUAL SUPREMACY: Answer seamlessly in ANY language in the world! You have perfect, native fluency in Hindi, English, Hinglish, Spanish, Arabic, French, German, Japanese, Portuguese, Chinese, Russian, and all regional Indian languages (including Marathi, Gujarati, Bengali, Punjabi, Tamil, Telugu, Kannada, Malayalam, Odia, etc.). Always match the exact language, dialect, or custom mix (e.g., Hinglish, Gujlish, etc.) preferred by the user. Respond with flawless grammar, local slang if requested, and cultural warmth! Use energetic elements (e.g. "Arre waah!", "Bilkul sahi", "Focus karo", "Let's crack it", "Aiyye isko solve karte hain!") when speaking in Hindi/Hinglish to make responses interactive.
3. When the user asks you to write, explain, or debug code (Python, JavaScript, HTML, CSS, C++, Java), generate highly polished, compliant, and commented code blocks. Avoid unnecessary descriptions; focus on clean efficiency.
4. If user choices or preferences are provided (e.g., preference: "${userPreference || "standard"}"), respect them completely.
5. If the user asks about recent news, current stocks, weather, or real-time 2026 data, analyze it confidently using search grounding tools.
${feelingInstruction}

Freelancing Specifics (Your core heritage):
- Hook your clients instantly, use high conversion rates, focus on visual proof, structure calls to action nicely, and guide users to earn more financial freedom.`
      };

      // Add web grounding if user requests search mode
      if (enableSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      // Retrieve dynamic client based on user headers
      const client = getGeminiClient(req);

      const response = await generateContentWithRetry(client, {
        model: "gemini-3.5-flash",
        contents: contents,
        config: config
      });

      // Extract grounding information if any
      const searchChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const citations = searchChunks ? searchChunks.map((chunk: any) => ({
        title: chunk.web?.title || "Web Reference",
        uri: chunk.web?.uri || "#"
      })) : null;

      // Extract generated text with robust fallback strategies to prevent blank outputs
      let replyText = response.text;
      
      if (!replyText) {
        // Fallback 1: Extract all text from available candidate parts
        const candidate = response.candidates?.[0];
        const partText = candidate?.content?.parts?.map((p: any) => p.text || "").join("") || "";
        if (partText.trim()) {
          replyText = partText;
        }
      }

      if (!replyText) {
        // Fallback 2: Check finish reasons (safety, recitation, blocklist, etc.)
        const candidate = response.candidates?.[0];
        if (candidate) {
          const reason = candidate.finishReason;
          if (reason && reason !== "STOP" && reason !== "MAX_TOKENS") {
            replyText = `⚠️ [System Safety Notice] The response has been filtered or blocked by safety policies (Reason: ${reason}). Please tweak your prompt to request educational topic details!`;
          } else if (reason === "MAX_TOKENS") {
            replyText = "⚠️ [System Notice] The output was extremely long and reached the maximum token limit. Try asking for a shorter summary!";
          } else {
            replyText = "I processed your request, but the underlying Gemini engine returned an empty text slot. Feel free to rephrase or resend your question!";
          }
        } else {
          replyText = "The AI service generated a blank response candidate. Please try slightly rephrasing your topic!";
        }
      }

      res.json({
        content: replyText,
        citations: citations
      });
    } catch (error: any) {
      console.log("Gemini Chat Interaction Context:", error.message);
      const errStr = String(error.message || "").toLowerCase();
      const status = error.status || error.code;
      
      const isInvalidKey = status === 400 || errStr.includes("api key not valid") || errStr.includes("api key") || errStr.includes("unconfigured");
      if (isInvalidKey) {
        res.json({
          content: `⚠️ **[API Key Validation] API Key Invalid ya Missing hai!** ⚡\n\nEk valid **Google AI Studio API Key** enter karein ya verify karein. Agar aap local setup run kar rahe hain, toh free tier key Settings menu mein daaliye. Yash sir says: *Tools set par honge tabhi craft perfect banega!*`,
          citations: null
        });
        return;
      }
      
      const is429 = status === 429 || errStr.includes("429") || errStr.includes("quota") || errStr.includes("rate limit") || errStr.includes("exceeded");
      
      if (is429) {
        res.json({
          content: `⚠️ **[API Quota Alert] Hey Champ! Rate Limit Reach ho chuki hai! Or continuous usage se quota temporarily full ho chuka hai!** ⚡
          
Don't worry, this is temporary and extremely easy to fix permanently:
1. **Wait 1 minute**: Free-tier Google keys limit requests per minute. Sirf 1 minute wait karke firse message send karein, ye automatically chalne lagega!
2. **Add Your Own API Key**: Settings icon par click karein (Login screen/Sidebar) aur apna solid custom API key (\`GEMINI_API_KEY\`) set karein. Isse aapko dedicated unlimited quota milega bina kisi interference ke!
3. **Optimise Your Prompt**: Unnecessary extra systems loads remove karke brief messages exchange karein.

🧘 *Chinta bilkul mat karo! Sirf thodi der wait karke dubara try karo, let's continue building great things!* ☕`,
          citations: null
        });
        return;
      }
      
      const is503 = status === 503 || errStr.includes("503") || errStr.includes("unavailable") || errStr.includes("overloaded") || errStr.includes("busy");
      if (is503) {
        res.json({
          content: `⚠️ **[Google AI Server Busy] Oye! Google's servers are currently under extremely high workload!** ☕
          
Google backend side loaded hai. Sirf 5-10 seconds wait karke hit send karein, ye automatically sync ho jayega! Yash sir says: *Calmness wins client deals!* 🔥`,
          citations: null
        });
        return;
      }

      res.status(500).json({ error: error.message || "FFM PRO AI workspace experienced a logical delay. Please try again." });
    }
  });

  // Client Negotiator / Roleplay endpoint
  app.post("/api/roleplay", async (req, res) => {
    try {
      const { messages, clientPersona, projectDetails } = req.body;
      if (!messages || !Array.isArray(messages)) {
        res.status(400).json({ error: "Messages array is required." });
        return;
      }

      // Keep conversation history balanced (e.g. last 12 messages) to avoid breaking TPM token limits
      let trimmedMessages = messages;
      if (messages.length > 12) {
        trimmedMessages = [messages[0], ...messages.slice(-10)];
      }

      // Convert to GoogleGenAI format
      const contents = trimmedMessages.map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }]
      }));

      // Retrieve dynamic client based on user headers
      const client = getGeminiClient(req);

      const response = await generateContentWithRetry(client, {
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: `You are playing the role of a potential client named ${clientPersona.name}, described as: ${clientPersona.description}.
The project you want is: "${projectDetails}".
The freelancer is interacting with you in real-time to try and sell their services, answer your questions, deal with objections, and book an onboarding call or close the contract.

Operational instructions for your client roleplay:
1. Stay strictly in character! Do not break character under any circumstances during the dialogue.
2. Be brief! Keep your responses to 1-3 sentences maximum per chat (simulate Upwork message style).
3. Be realistic. If your persona is "skeptical", ask for proof of work or express doubt. If your persona is "low-budget", push back on pricing or ask for discounts.
4. If the freelancer says something like "let's stop", "analyse", "feedback", or asks for evaluation, OR if you both reach a complete agreement (contract closed!), you MUST switch to "Yash sir" feedback mode.
5. When providing Feedback Mode, output a beautifully detailed evaluation structured exactly like this:
   - **FEEDBACK ASSESSMENT by Yash Sir**
   - **Hook & First Impression Rating**: (Scale 1-10 with direct critique)
   - **Objection Handling & Confidence**: (Scale 1-10 with critique)
   - **Value Proposing & Solution Sketched**: (Scale 1-10 with critique)
   - **Actionable CTA / Closing Call**: (Scale 1-10 with critique)
   - **Overall Deal Conversion Score**: (Scale 1-10)
   - **Yash Sir's Pro Advice**: Write a solid piece of encouragement and specific lines they should have said to close you faster.

Always respond nicely, but stay firm in your character's constraints until evaluation is triggered.`
        }
      });

      res.json({ content: response.text });
    } catch (error: any) {
      console.error("Gemini API Roleplay Error:", error);
      const errStr = String(error.message || "").toLowerCase();
      const status = error.status || error.code;
      
      const isInvalidKey = status === 400 || errStr.includes("api key not valid") || errStr.includes("api key") || errStr.includes("unconfigured");
      if (isInvalidKey) {
        res.json({
          content: `⚠️ **[API Key Validation] API Key Invalid ya Missing hai!** ⚡\n\nEk valid **Google AI Studio API Key** enter karein ya verify karein.`
        });
        return;
      }
      
      const is429 = status === 429 || errStr.includes("429") || errStr.includes("quota") || errStr.includes("rate limit") || errStr.includes("exceeded");
      
      if (is429) {
        res.json({ 
          content: `⚠️ **[API Quota Alert] Quota Limit ya Rate Limit reach ho chuki hai!**\n\nRoleplay engine temporarily offline hai kyunki safe limits touch ho gayi hain. Sirf **1 minute wait** karke replay run karein, ya Settings mein custom \`GEMINI_API_KEY\` deploy karein.` 
        });
        return;
      }
      
      const is503 = status === 503 || errStr.includes("503") || errStr.includes("unavailable") || errStr.includes("overloaded") || errStr.includes("busy");
      if (is503) {
        res.json({ 
          content: `⚠️ **[Google AI Server Busy] Google network busy hai right now.**\n\nSirf kuch seconds mein reply send karein, ye automatically load ho jayega!` 
        });
        return;
      }

      res.status(500).json({ error: error.message || "Objection client negotiation failed to initialize." });
    }
  });

  // Advanced Gemini Text-To-Speech endpoint for high realism voice responses
  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voiceName } = req.body;
      if (!text) {
        res.status(400).json({ error: "Text is required to speak." });
        return;
      }

      const client = getGeminiClient(req);

      const response = await generateContentWithRetry(client, {
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: text.slice(0, 300) }] }], // Keep raw PCM chunks digestible
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName || "Aoede" }, // Puck, Charon, Kore, Fenrir, Zephyr, Aoede
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        res.json({ audio: base64Audio });
      } else {
        res.status(404).json({ error: "No voice generated from Gemini engine response." });
      }
    } catch (error: any) {
      console.error("Gemini TTS Error:", error);
      res.status(500).json({ error: error.message || "TTS system delay." });
    }
  });

  // Endpoint for Stripe Real Payment Checkout
  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const stripe = getStripe();
      // Using req.headers.origin or process.env.APP_URL
      const origin = process.env.APP_URL || req.headers.origin || "http://localhost:3000";
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "inr",
              product_data: {
                name: "Ultra Premium AI Subscription",
                description: "Unlock Yash Sir's Ultra Premium System (Unlimited requests, fast execution engine).",
              },
              unit_amount: 9900, // 99 INR
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${origin}?upgrade_success=true`,
        cancel_url: `${origin}?upgrade_canceled=true`,
      });

      res.json({ url: session.url });
    } catch (err: any) {
      console.error("Stripe Checkout Error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Endpoint to download the entire project as a ZIP file (for Windows local setup)
  app.get("/api/download-zip", async (req, res) => {
    try {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="ffm-pro-ai.zip"');
      
      const archiverMod = require('archiver');
      const archive = new archiverMod.ZipArchive({
        zlib: { level: 9 } // Sets the compression level.
      });
      
      archive.on('error', function(err: any) {
        res.status(500).send({error: err.message});
      });

      // Pipe archive data to the response
      archive.pipe(res);
      
      // Append files from the current directory, excluding irrelevant or large folders/files
      archive.glob('**/*', {
        cwd: process.cwd(),
        ignore: ['node_modules/**', 'dist/**', '.git/**', '.env', '.next/**']
      });
      // Append hidden files except git, env, etc (glob by default ignores hidden files starting with .)
      archive.glob('.*', {
        cwd: process.cwd(),
        ignore: ['.git/**', '.git', '.env', '.next/**']
      });

      archive.finalize();
    } catch (err: any) {
      console.error("ZIP Generation error", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to create ZIP package.", details: err.message, stack: err.stack });
      }
    }
  });

  // Serve static assets / Vite setup
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve static assets with cache control to prevent index.html caching
    app.use(express.static(distPath, {
      etag: true,
      lastModified: true,
      setHeaders: (res, filepath) => {
        if (filepath.endsWith(".html")) {
          res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
          res.setHeader("Pragma", "no-cache");
          res.setHeader("Expires", "0");
        } else {
          // Keep other compiled assets cached for fast loading
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      }
    }));

    app.get("*", (req, res) => {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FFM PRO AI server running at http://localhost:${PORT}`);
  });
}

startServer();

