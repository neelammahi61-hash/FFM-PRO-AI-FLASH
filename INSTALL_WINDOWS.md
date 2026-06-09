# 🚀 Windows Par Install Karne Ka Guide (FFM PRO AI v3.5 FLASH)

Aap is AI Applet ko apne **Windows PC / Laptop** par offline ya fully independent chala sakte hain. Isko setup karna behad aasan hai!

Neeche diye gaye steps ko follow karein:

---

## 📋 Requirements (Prerequisites)
Aapke Windows system par sirf **Node.js** installed hona chahiye:
1. **Node.js Download Karein**: [https://nodejs.org](https://nodejs.org/) par jayein.
2. **LTS Version** ko select karke download aur install karein (Default settings ke sath setup complete karlein).

---

## ⚡ Setup Steps (Kadam-by-Kadam)

### 🚀 Step 1: Code Download / Export Karein
1. Apne AI Studio screen ke top-right ya settings panel me dekhein.
2. **Export to ZIP** ya **Export to GitHub** ka option milega.
3. Us par click karke pure project ka direct **ZIP file** download kar lein.
4. ZIP File ko apne Windows PC ke kisi folder me **Extract** (unzip) kar lein.

### 🔑 Step 2: Apni Gemini API Key Add Karein (Optional)
Agar aap local laptop me chala rahe hain, to continuous performance ke liye:
1. Extracted folder ke andar ek `.env` naam ki file milegi (Yaa phir aap run karte samay auto-create ho jayegi).
2. Us file me `GEMINI_API_KEY=YOUR_API_KEY` type karke apni safe custom Google AI Studio key daal sakte hain.

### ⚡ Step 3: Double-Click & Launch 🚀
1. Extracted folder ke andar aapko ek file milegi: **`run-on-windows.bat`**.
2. Is file par simply **Double-Click** karein!
3. Windows terminal pop-up hoga aur **pehli baar me sabhi folders aur packages automatically install** karega.
4. Setup completed hote hi aapka default Browser automatic khulega aur local address par setup start ho jayega:
   👉 **`http://localhost:3000`**

---

## 🛠️ Kuch Zaroori Tips & Troubleshooting:
- **Node.js Error**: Agar `.bat` file error de ki *Node.js missing*, to please apne laptop ko ek baar restart karein node.js install karne ke bad, phir se double click karein.
- **Port Busy**: Agar system port `3000` par koi doosra software chal raha hoga, to control automatic crash prevention trigger karega.
- **Server Stop Kaise Karein?**: Local server stop karne ke liye, Windows CMD prompt window par jaakar keyboard se `Ctrl + C` dabayein ya window ko close kar dein.

Developed under the absolute guidance and vision of **Yash Sir (Yash)** 👑. Enjoy your local FFM PRO AI!
