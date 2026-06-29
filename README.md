# KAAM KARO — India's AI-Powered Deadline Survival Companion

> **Vibe2Ship Hackathon** · Coding Ninjas × Google for Developers
> Problem Statement: *The Last-Minute Life Saver*

**Live App:** [kaam-karo-438754462552.us-west1.run.app](https://kaam-karo-438754462552.us-west1.run.app)

---

## 🎯 The Problem

Students, professionals, and small business owners constantly miss deadlines — not because they don't have reminders, but because reminders don't *do* anything. A notification telling you "Assignment due tomorrow" doesn't break the task down, doesn't tell you what to do first, and doesn't help when you're already in a panic at 2 AM.

**KAAM KARO** ("Get to Work") is built to be different: instead of just reminding you, it **plans, monitors, and intervenes** — like a productivity coach that's always watching the clock with you.

## ✨ What Makes It Agentic

This isn't a to-do list with AI text bolted on. KAAM KARO actively makes decisions on the user's behalf:

| Feature | What it does |
|---|---|
| 🧠 **AI Task Breakdown** | Add a task + deadline → Gemini automatically generates a realistic day-by-day action plan. No manual planning required. |
| 🚦 **Real-Time Risk Detection** | Every task is continuously classified as **Safe → At Risk → Critical → Overdue**, purely from time-left math — no user input needed. |
| 🚨 **Autonomous Rescue Mode** | When a task crosses into the critical window (<24 hrs), the app *automatically* activates an AI-generated emergency triage plan: what to focus on, what to ruthlessly cut, and how to message your teacher/manager. |
| ⚡ **Help Me Start** | Stuck and procrastinating? Gemini generates 3 concrete micro-actions you can do in the next 30 minutes to build momentum. |
| 🎯 **Daily Top 3** | The AI scans all your active tasks and autonomously picks the 3 most urgent ones to focus on today — with a reason for each. |
| 📊 **Productivity & History** | Completion streaks, a personalized "productivity style" (e.g. *Deep Work Specialist*), and weekly trends — turning task completion into a feedback loop. |
| 🌐 **Multilingual** | Full UI and AI responses in **English, Hindi, and Gujarati**. |
| 🛡️ **Resilient by Design** | If the Gemini API is ever slow or rate-limited, the app gracefully falls back to a built-in localized planning engine — the experience never breaks. |

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **AI:** Google Gemini API (`gemini-3.5-flash`)
- **Database & Auth:** Firebase (Firestore, Firebase Authentication / Google Sign-In)
- **Hosting:** Google Cloud Run
- **Built with:** Google AI Studio

## 🚀 Getting Started Locally

\`\`\`bash
# Clone the repo
git clone https://github.com/Dev010904/KAAM-KARO-Web-App.git
cd KAAM-KARO-Web-App

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Fill in your Gemini API key and Firebase config in .env

# Run the dev server
npm run dev
\`\`\`

### Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |

## 📱 Core User Flow

1. **Add a task** with a description, category, deadline, and estimated effort
2. **Gemini generates a day-by-day plan** automatically — no manual breakdown needed
3. The dashboard shows live urgency status for every task
4. If a deadline gets critical, **Rescue Mode kicks in on its own** with an emergency triage plan
5. Completed tasks feed into a **Productivity & History** dashboard, surfacing patterns over time

## 🏆 Built For

**Vibe2Ship Hackathon** (Coding Ninjas × Google for Developers) — built solo, end-to-end, using Google AI Studio as the primary build and deployment tool.

---

*Made with equal parts panic and Gemini API calls. 🚀*
