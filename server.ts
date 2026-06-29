import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client Lazily/Safely with Telemetry User-Agent
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// ==========================================
// Robust Localized Fallbacks for Offline/Rate-limit resiliency
// ==========================================

function getGeneratePlanFallback(taskName: string, deadline: string, estimatedHours: number, selectedLanguage: string, todayDate: string) {
  const today = new Date(todayDate);
  const target = new Date(deadline);
  let daysDiff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (isNaN(daysDiff) || daysDiff <= 0) {
    daysDiff = 3;
  }
  
  const planDays = Math.min(Math.max(daysDiff, 1), 7);
  const plan: { day: string, action: string }[] = [];
  const isHi = selectedLanguage === 'hi';
  const isGu = selectedLanguage === 'gu';
  
  for (let i = 1; i <= planDays; i++) {
    let dayLabel = `Day ${i}`;
    let actionText = '';
    
    if (isHi) {
      dayLabel = `दिन ${i}`;
      if (i === 1) {
        actionText = `शुरुआत करें: "${taskName}" की रूपरेखा बनाएं और आवश्यक सामग्री जुटाएं।`;
      } else if (i === planDays) {
        actionText = `अंतिम रूप दें: समीक्षा करें, सुधार करें और समय सीमा से पहले पूरा करें!`;
      } else {
        const percent = Math.round((i / planDays) * 100);
        actionText = `प्रगति बढ़ाएं: लगभग ${percent}% कार्य पूरा करने का लक्ष्य रखें और आगे बढ़ें।`;
      }
    } else if (isGu) {
      dayLabel = `દિવસ ${i}`;
      if (i === 1) {
        actionText = `શરૂઆત કરો: "${taskName}" ની રૂપરેખા બનાવો અને જરૂરી સામગ્રી એકત્રિત કરો.`;
      } else if (i === planDays) {
        actionText = `અંતિમ રૂપ આપો: સમીક્ષા કરો, સુધારો કરો અને સમયમર્યાદા પહેલાં પૂર્ણ કરો!`;
      } else {
        const percent = Math.round((i / planDays) * 100);
        actionText = `પ્રગતિ વધારો: આશરે ${percent}% કાર્ય પૂર્ણ કરવાનું લક્ષ્ય રાખો અને આગળ વધો.`;
      }
    } else {
      if (i === 1) {
        actionText = `Kickstart: Create a basic outline for "${taskName}" and gather all reference materials.`;
      } else if (i === planDays) {
        actionText = `Final review: Polish the final deliverables of your task and submit ahead of the deadline!`;
      } else {
        const percent = Math.round((i / planDays) * 100);
        actionText = `Steady progress: Execute the core components, aiming for about ${percent}% completion.`;
      }
    }
    
    plan.push({ day: dayLabel, action: actionText });
  }
  
  return { plan };
}

function getHelpMeStartFallback(taskName: string, selectedLanguage: string) {
  const isHi = selectedLanguage === 'hi';
  const isGu = selectedLanguage === 'gu';
  
  if (isHi) {
    return {
      actions: [
        `अपने काम की जगह को पूरी तरह साफ करें और फोन के नोटिफिकेशन 15 मिनट के लिए बंद कर दें।`,
        `"${taskName}" के लिए एक खाली फाइल या कागज लें और उसका शीर्षक लिखकर पहला मुख्य विचार नोट करें।`,
        `केवल 10 मिनट का टाइमर लगाएं और बिना किसी हिचकिचाहट के तुरंत लिखना या काम करना शुरू करें।`
      ]
    };
  } else if (isGu) {
    return {
      actions: [
        `તમારા કામની જગ્યાને સંપૂર્ણપણે સાફ કરો અને ફોનના નોટિફિકેશન ૧૫ મિનિટ માટે બંધ કરો.`,
        `"${taskName}" માટે એક ખાલી ફાઇલ અથવા કાગળ લો અને તેનું શીર્ષક લખીને પહેલો મુખ્ય વિચાર નોંધી લો.`,
        `માત્ર ૧૦ મિનિટનું ટાઈમર સેટ કરો અને કોઈ પણ ખચકાટ વિના તરત જ કામ કરવાનું શરૂ કરો.`
      ]
    };
  } else {
    return {
      actions: [
        `Take 5 minutes to declutter your desk and turn off all phone notifications to eliminate distractions.`,
        `Open a blank document or page for "${taskName}" and write down the absolute first sentence or step.`,
        `Set a timer for 10 minutes and focus purely on starting, letting go of any pressure for perfection.`
      ]
    };
  }
}

function getRescueModeFallback(taskName: string, hoursLeft: number, selectedLanguage: string) {
  const isHi = selectedLanguage === 'hi';
  const isGu = selectedLanguage === 'gu';
  
  if (isHi) {
    return {
      first: `त्वरित ध्यान: सभी ध्यान भटकाने वाली चीजें बंद करें, 25 मिनट का अलार्म सेट करें और "${taskName}" के सबसे आवश्यक 20% हिस्से पर ध्यान केंद्रित करें जो 80% परिणाम देता है।`,
      skip: `निर्दयी कटौती: विस्तृत डिजाइन, अतिरिक्त खोज, फॉर्मेटिंग और सभी गैर-जरूरी फीचर्स को तुरंत छोड़ दें। केवल मुख्य डिलीवरेबल्स पर ध्यान दें।`,
      delegateOrExtension: `कम्युनिकेशन ट्राइएज: यदि समय सीमा बहुत करीब है, तो अपने लीड/शिक्षक को संदेश भेजें: "मैं अंतिम संपादन कर रहा हूं, क्या मैं इसे आज थोड़ा बाद में प्रस्तुत कर सकता हूं?"`,
      summary: `चिंता न करें! पैनिक करने से समय बर्बाद होगा। अभी गहरे ध्यान के साथ शुरुआत करें, आप इसे पार कर लेंगे!`
    };
  } else if (isGu) {
    return {
      first: `તાત્કાલિક ધ્યાન: બધી ધ્યાન ભટકાવતી વસ્તુઓ બંધ કરો, ૨૫ મિનિટનું એલાર્મ સેટ કરો અને "${taskName}" ના સૌથી મહત્વપૂર્ણ ૨૦% ભાગ પર ધ્યાન કેન્દ્રિત કરો જે ૮૦% પરિણામ આપે છે.`,
      skip: `નિર્દય કાપ: વિગતવાર ડિઝાઇન, વધારાની શોધ, ફોર્મેટિંગ અને બધી બિન-જરૂરી સુવિધાઓને તરત જ છોડી દો. માત્ર મુખ્ય ડિલિવરેબલ્સ પર ધ્યાન કેન્દ્રિત કરો.`,
      delegateOrExtension: `કોમ્યુનિકેશન ટ્રાયેજ: જો સમયમર્યાદા ખૂબ નજીક હોય, તો તમારા લીડ/શિક્ષકને સંદેશ મોકલો: "હું અંતિમ ફેરફારો કરી રહ્યો છું, શું હું આ આજે થોડું મોડું સબમિટ કરી શકું?"`,
      summary: `ચિંતા કરશો નહીં! ગભરાવાથી સમય બગડશે. અત્યારે ઊંડા ધ્યાન સાથે શરૂઆત કરો, તમે તેને પૂર્ણ કરી લેશો!`
    };
  } else {
    return {
      first: `CRITICAL FOCUS: Eliminate all distractions, set a Pomodoro timer for 25 minutes, and dive straight into the most vital 20% of "${taskName}" that yields 80% of the results.`,
      skip: `Ruthless cuts: Instantly skip all formatting, secondary research, and optional nice-to-have features. Focus purely on producing a functional core.`,
      delegateOrExtension: `Communication triage: Send a quick, professional heads-up to your lead or instructor to request a brief extension or explain you are putting the final touches on it.`,
      summary: `Do not panic! Worrying consumes valuable minutes. Put on your headphones, focus deeply right now, and rescue this deadline!`
    };
  }
}

function getDailyTop3Fallback(tasks: any[], selectedLanguage: string) {
  const isHi = selectedLanguage === 'hi';
  const isGu = selectedLanguage === 'gu';
  
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  pendingTasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  
  const selected = pendingTasks.slice(0, 3);
  const suggestions = selected.map(t => {
    let reason = '';
    if (isHi) {
      reason = `महत्वपूर्ण समय सीमा नजदीक आ रही है। काम में निरंतरता बनाए रखने के लिए आज इस पर ध्यान देना आवश्यक है।`;
    } else if (isGu) {
      reason = `મહત્વપૂર્ણ સમયમર્યાદા નજીક આવી રહી છે. કાર્યમાં સાતત્ય જાળવવા માટે આજે આના પર ધ્યાન આપવું આવશ્યક છે.`;
    } else {
      reason = `Urgent deadline approaching. Prioritize this today to maintain momentum and avoid last-minute stress.`;
    }
    
    return {
      taskId: t.id,
      taskName: t.name,
      reason
    };
  });
  
  return { suggestions };
}


// ==========================================
// API Routes
// ==========================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 1. Task Breakdown Generator
app.post('/api/generate-plan', async (req, res) => {
  const { taskName, deadline, estimatedHours, selectedLanguage, todayDate } = req.body;
  if (!taskName) {
    return res.status(400).json({ error: 'Task name is required' });
  }

  try {
    const ai = getAiClient();
    const prompt = `You are a productivity coach. The user has this task: "${taskName}".
Deadline: ${deadline}.
Estimated hours needed: ${estimatedHours} hours.
Today's date is: ${todayDate}.

Create a realistic daily action plan leading up to the deadline.
Reply in the following language: ${selectedLanguage}.
Format the output as a valid JSON object matching this schema:
{
  "plan": [
    {
      "day": "Day 1 (or specific date/day description in ${selectedLanguage})",
      "action": "A very actionable, bite-sized micro-task to complete today towards the goal in ${selectedLanguage}"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text || '{}';
    const parsedData = JSON.parse(responseText);
    res.json(parsedData);
  } catch (err: any) {
    console.log('API call in /api/generate-plan was handled via localized fallback plan.');
    const fallback = getGeneratePlanFallback(taskName, deadline, estimatedHours, selectedLanguage, todayDate);
    res.json(fallback);
  }
});

// 2. Help Me Start
app.post('/api/help-me-start', async (req, res) => {
  const { taskName, selectedLanguage } = req.body;
  if (!taskName) {
    return res.status(400).json({ error: 'Task name is required' });
  }

  try {
    const ai = getAiClient();
    const prompt = `The user needs to start this task right now: "${taskName}".
Give exactly 3 very specific, simple micro-actions they can take in the next 30 minutes to gain immediate momentum. Be encouraging and empathetic.
Reply in the following language: ${selectedLanguage}.
Format the output as a valid JSON object matching this schema:
{
  "actions": [
    "First action description in ${selectedLanguage}",
    "Second action description in ${selectedLanguage}",
    "Third action description in ${selectedLanguage}"
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text || '{}';
    const parsedData = JSON.parse(responseText);
    res.json(parsedData);
  } catch (err: any) {
    console.log('API call in /api/help-me-start was handled via localized fallback actions.');
    const fallback = getHelpMeStartFallback(taskName, selectedLanguage);
    res.json(fallback);
  }
});

// 3. Rescue Mode
app.post('/api/rescue-mode', async (req, res) => {
  const { taskName, hoursLeft, selectedLanguage } = req.body;
  if (!taskName) {
    return res.status(400).json({ error: 'Task name is required' });
  }

  try {
    const ai = getAiClient();
    const prompt = `EMERGENCY DEADLINE THREAT.
The user has only ${hoursLeft} hours left for this task: "${taskName}".
Give a brutally honest, practical triage plan to survive this.
Reply in the following language: ${selectedLanguage}.
Format the output as a valid JSON object matching this schema:
{
  "first": "CRITICAL FOCUS: What is the absolute most important first thing to do right now in ${selectedLanguage}",
  "skip": "ruthless cuts: What things they must skip, ignore, or drop in order to finish in time in ${selectedLanguage}",
  "delegateOrExtension": "communication triage: What to tell others, how to request an extension, or how to frame it if it's late in ${selectedLanguage}",
  "summary": "A brief, highly motivating, high-energy encouragement in ${selectedLanguage}"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text || '{}';
    const parsedData = JSON.parse(responseText);
    res.json(parsedData);
  } catch (err: any) {
    console.log('API call in /api/rescue-mode was handled via localized fallback triage.');
    const fallback = getRescueModeFallback(taskName, hoursLeft, selectedLanguage);
    res.json(fallback);
  }
});

// 4. Daily Top 3 Recommender
app.post('/api/daily-top-3', async (req, res) => {
  const { tasks, selectedLanguage, todayDate } = req.body;
  if (!tasks || !Array.isArray(tasks)) {
    return res.status(400).json({ error: 'Tasks list is required and must be an array' });
  }

  if (tasks.length === 0) {
    return res.json({ suggestions: [] });
  }

  try {
    const ai = getAiClient();
    const prompt = `You are an expert productivity companion.
Consider the user's tasks, deadlines, and urgency levels. Today's date is ${todayDate}.
Select the TOP 3 tasks that the user should absolutely focus on today to avoid deadline disasters.
Here is the list of current tasks:
${JSON.stringify(tasks.map(t => ({ id: t.id, name: t.name, deadline: t.deadline, category: t.category, estimatedHours: t.estimatedHours })))}

Reply in the following language: ${selectedLanguage}.
Format the output as a valid JSON object matching this schema:
{
  "suggestions": [
    {
      "taskId": "the actual task id matching one from the list",
      "taskName": "name of the task in the original list",
      "reason": "A single brief, compelling, and supportive reason in ${selectedLanguage} for why this must be prioritized today"
    }
  ]
}
Note: If there are fewer than 3 tasks, prioritize all of them. Provide maximum 3 suggestions.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text || '{}';
    const parsedData = JSON.parse(responseText);
    res.json(parsedData);
  } catch (err: any) {
    console.log('API call in /api/daily-top-3 was handled via localized fallback suggestions.');
    const fallback = getDailyTop3Fallback(tasks, selectedLanguage);
    res.json(fallback);
  }
});

// Vite Middleware & Static Serving Integration
async function serveApp() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

serveApp();
