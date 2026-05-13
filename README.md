# 日本語マスター — Nihongo Master
### Japanese Learning Platform · Zero to Corporate Fluency

A complete Japanese learning web app — 6 levels, 30 lessons, AI Sensei powered by Gemini, kana charts, flashcards, quizzes, and pronunciation.

---

## 🚀 Deploy to Vercel (Step-by-Step)

### Step 1 — Get your free Gemini API key
1. Go to **https://aistudio.google.com**
2. Sign in with your Google account
3. Click **"Get API Key"** in the left sidebar
4. Click **"Create API key"** → copy it (starts with `AIza...`)

---

### Step 2 — Put this project on GitHub
1. Go to **https://github.com** → sign in (or create free account)
2. Click the **+** button → **New repository**
3. Name it `nihongo-master` → set to **Public** → click **Create repository**
4. Upload ALL these files (drag & drop into GitHub):
   - `index.html`
   - `vercel.json`
   - `package.json`
   - `api/chat.js` ← make sure the `api` folder is kept
5. Click **Commit changes**

---

### Step 3 — Deploy on Vercel
1. Go to **https://vercel.com** → sign in with GitHub
2. Click **"Add New Project"**
3. Find your `nihongo-master` repo → click **Import**
4. Leave all settings as default → click **Deploy**
5. Wait ~1 minute → your site is live! 🎉

---

### Step 4 — Add your secret Gemini API key
This is the most important step — do NOT skip it.

1. In Vercel, go to your project → **Settings** tab
2. Click **Environment Variables** in the left sidebar
3. Add this exactly:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** `AIzaSy...` (your key from Step 1)
   - **Environments:** ✅ Production ✅ Preview ✅ Development
4. Click **Save**
5. Go to **Deployments** tab → click the three dots on the latest deployment → **Redeploy**

Your AI Sensei is now live for ALL users. 🤖

---

## 🔐 How the security works

```
User's browser → /api/chat (Vercel serverless) → Gemini API
                      ↑
              Your key lives HERE
              (in Vercel env vars)
              Never in the HTML.
              Never visible to anyone.
```

- Users **cannot** see your API key — it never reaches their browser
- The `/api/chat` function validates and sanitises all requests
- Safety filters are applied before every Gemini call
- Key is stored in Vercel's encrypted environment variable store

---

## 📁 Project Structure

```
nihongo-master/
├── index.html          ← The entire frontend app (30 lessons)
├── vercel.json         ← Routing + security headers config
├── package.json        ← Node.js project config
├── api/
│   └── chat.js         ← Secure serverless proxy (your key lives in Vercel env)
└── README.md           ← This file
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 6 Levels | N5 → N4 → N3 → N2 → N1 → Business Japanese |
| 30 Lessons | 5 per level, each with 7 steps |
| Vocabulary | 300+ words with 🔊 pronunciation |
| Grammar | Full reference tables per lesson |
| Quizzes | Scored multiple-choice, XP system |
| Writing Practice | Type the Japanese |
| AI Sensei | Gemini-powered chat tutor per lesson |
| Kana Chart | Full hiragana + katakana, tap to hear |
| Flashcards | Review mode with flip cards |
| XP + Streaks | Progress saved locally per user |
| Responsive | Works on mobile + desktop |

---

## 🛠 Local Development (optional)

```bash
npm install
npx vercel dev
```

Then open **http://localhost:3000**

For local AI Sensei, create a `.env.local` file:
```
GEMINI_API_KEY=AIzaSy...your-key-here
```

---

## 📝 License

Free to use and modify. If you build something cool with it, share it!
