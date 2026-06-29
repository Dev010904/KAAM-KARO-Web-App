import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, CartesianGrid 
} from 'recharts';
import { 
  CheckCircle, ArrowLeft, Calendar, Tag, BarChart3, 
  TrendingUp, Clock, CalendarDays, Inbox, Flame, Percent, Sparkles
} from 'lucide-react';
import { getTranslation, Task } from '../types';
import { formatDate } from '../utils';

interface TaskHistoryProps {
  currentLang: string;
  tasks: Task[];
  onBack: () => void;
  onSelectTask: (task: Task) => void;
}

const LOCAL_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    tabHistory: 'Completed List',
    tabAnalytics: 'Task Analytics',
    analyticsStreak: 'Completion Streak',
    analyticsRate: 'Completion Rate',
    analyticsHours: 'Productive Hours',
    analyticsPersona: 'Productivity Style',
    activeTasksLabel: 'Active Tasks',
    completedTasksLabel: 'Completed Tasks',
    streakDays: '{count} Days',
    hoursCount: '{count} Hrs',
    noDataTitle: 'Analyze your productivity',
    noDataSubtitle: 'Complete tasks to see detailed stats, productivity style, and insights!'
  },
  hi: {
    tabHistory: 'पूरे किए गए कार्य',
    tabAnalytics: 'उत्पादकता विश्लेषण',
    analyticsStreak: 'पूर्णता सिलसिला',
    analyticsRate: 'पूर्णता दर',
    analyticsHours: 'उत्पादक घंटे',
    analyticsPersona: 'उत्पादकता शैली',
    activeTasksLabel: 'सक्रिय कार्य',
    completedTasksLabel: 'पूरे किए गए कार्य',
    streakDays: '{count} दिन',
    hoursCount: '{count} घंटे',
    noDataTitle: 'अपनी उत्पादकता का विश्लेषण करें',
    noDataSubtitle: 'विस्तृत आंकड़े, उत्पादकता शैली और अंतर्दृष्टि देखने के लिए कार्य पूरे करें!'
  },
  gu: {
    tabHistory: 'પૂર્ણ કરેલ સૂચિ',
    tabAnalytics: 'કાર્ય વિશ્લેષણ',
    analyticsStreak: 'પૂર્ણતાનો ક્રમ',
    analyticsRate: 'પૂર્ણતા દર',
    analyticsHours: 'ઉત્પાદક કલાકો',
    analyticsPersona: 'ઉત્પાદકતા શૈલી',
    activeTasksLabel: 'સક્રિય કાર્યો',
    completedTasksLabel: 'પૂર્ણ થયેલા કાર્યો',
    streakDays: '{count} દિવસ',
    hoursCount: '{count} કલાક',
    noDataTitle: 'તમારી ઉત્પાદકતાનું વિશ્લેષણ કરો',
    noDataSubtitle: 'વિગતવાર આંકડા, ઉત્પાદકતા શૈલી અને આંતરદૃષ્ટિ જોવા માટે કાર્યો પૂર્ણ કરો!'
  }
};

export default function TaskHistory({ currentLang, tasks, onBack, onSelectTask }: TaskHistoryProps) {
  const [currentTab, setCurrentTab] = useState<'analytics' | 'history'>('analytics');
  const [sortBy, setSortBy] = useState<'date' | 'category'>('date');

  // Helper for local translations
  const getLocalText = (key: string, replaceParams?: Record<string, string | number>) => {
    const dict = LOCAL_TRANSLATIONS[currentLang] || LOCAL_TRANSLATIONS['en'];
    let text = dict[key] || LOCAL_TRANSLATIONS['en'][key] || key;
    if (replaceParams) {
      Object.keys(replaceParams).forEach(p => {
        text = text.replace(`{${p}}`, String(replaceParams[p]));
      });
    }
    return text;
  };

  // 1. Filter completed tasks
  const completedTasks = useMemo(() => {
    return tasks.filter(t => t.status === 'completed');
  }, [tasks]);

  // 2. Sort completed tasks
  const sortedTasks = useMemo(() => {
    const list = [...completedTasks];
    if (sortBy === 'date') {
      list.sort((a, b) => {
        const dateA = a.completedAt ? new Date(a.completedAt).getTime() : new Date(a.deadline).getTime();
        const dateB = b.completedAt ? new Date(b.completedAt).getTime() : new Date(b.deadline).getTime();
        return dateB - dateA;
      });
    } else {
      list.sort((a, b) => a.category.localeCompare(b.category));
    }
    return list;
  }, [completedTasks, sortBy]);

  // 3. Compute stats: Completed this week vs this month
  const stats = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(now.getDate() - 7);
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(now.getDate() - 30);

    let thisWeek = 0;
    let thisMonth = 0;

    completedTasks.forEach(t => {
      const compDate = t.completedAt ? new Date(t.completedAt) : new Date(t.createdAt || t.deadline);
      if (compDate >= oneWeekAgo) thisWeek++;
      if (compDate >= oneMonthAgo) thisMonth++;
    });

    return { thisWeek, thisMonth };
  }, [completedTasks]);

  // 4. Calculate daily streak of completions (consecutive calendar days)
  const currentStreak = useMemo(() => {
    if (completedTasks.length === 0) return 0;
    
    const completionDates = new Set<string>();
    completedTasks.forEach(t => {
      const date = t.completedAt ? new Date(t.completedAt) : new Date(t.createdAt || t.deadline);
      if (!isNaN(date.getTime())) {
        completionDates.add(date.toISOString().split('T')[0]);
      }
    });

    if (completionDates.size === 0) return 0;

    let streak = 0;
    const checkDate = new Date();
    const todayStr = checkDate.toISOString().split('T')[0];
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterdayStr = checkDate.toISOString().split('T')[0];

    let startCheckingFrom: Date;
    if (completionDates.has(todayStr)) {
      startCheckingFrom = new Date();
    } else if (completionDates.has(yesterdayStr)) {
      startCheckingFrom = new Date();
      startCheckingFrom.setDate(startCheckingFrom.getDate() - 1);
    } else {
      return 0; // Streak is broken
    }

    while (true) {
      const dateStr = startCheckingFrom.toISOString().split('T')[0];
      if (completionDates.has(dateStr)) {
        streak++;
        startCheckingFrom.setDate(startCheckingFrom.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [completedTasks]);

  // 5. Completion rate (%)
  const completionRate = useMemo(() => {
    if (tasks.length === 0) return 0;
    return Math.round((completedTasks.length / tasks.length) * 100);
  }, [tasks, completedTasks]);

  // 6. Total productive hours
  const totalProductiveHours = useMemo(() => {
    return completedTasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);
  }, [completedTasks]);

  // 7. Group data for Weekly Chart (last 7 days completions)
  const chartDataWeekly = useMemo(() => {
    const last7Days = Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() - idx);
      return {
        dateStr: d.toLocaleDateString(currentLang === 'hi' ? 'hi-IN' : currentLang === 'gu' ? 'gu-IN' : 'en-US', { weekday: 'short' }),
        rawDate: d,
        count: 0
      };
    }).reverse();

    completedTasks.forEach(t => {
      const compDate = t.completedAt ? new Date(t.completedAt) : new Date(t.createdAt || t.deadline);
      const matchedDay = last7Days.find(day => {
        return compDate.toDateString() === day.rawDate.toDateString();
      });
      if (matchedDay) {
        matchedDay.count += 1;
      }
    });

    return last7Days.map(day => ({
      name: day.dateStr,
      Completions: day.count
    }));
  }, [completedTasks, currentLang]);

  // 8. Group data for Category Pie Chart
  const chartDataCategory = useMemo(() => {
    const categories: Record<string, number> = {
      Study: 0,
      Work: 0,
      Business: 0,
      Personal: 0
    };

    completedTasks.forEach(t => {
      if (categories[t.category] !== undefined) {
        categories[t.category]++;
      } else {
        categories[t.category] = 1;
      }
    });

    return Object.keys(categories)
      .map(cat => ({
        name: getTranslation(currentLang, `category${cat}` as any) || cat,
        value: categories[cat]
      }))
      .filter(item => item.value > 0);
  }, [completedTasks, currentLang]);

  // Distinct material colors for Recharts
  const COLORS = ['#1A73E8', '#FBBC05', '#34A853', '#EA4335'];

  // 9. Determine custom localized Productivity Persona based on task completion data
  const productivityPersona = useMemo(() => {
    const isHi = currentLang === 'hi';
    const isGu = currentLang === 'gu';

    if (completedTasks.length === 0) {
      return {
        title: isHi ? 'शुरुआती सर्वर' : isGu ? 'નવીનતમ પ્રારંભક' : 'Fresh Starter',
        desc: isHi 
          ? 'उत्पादकता अंतर्दृष्टि अनलॉक करने के लिए अपना पहला कार्य पूरा करें!' 
          : isGu 
            ? 'ઉત્પાદકતા આંતરદૃષ્ટિ અનલૉક કરવા માટે તમારું પ્રથમ કાર્ય પૂર્ણ કરો!' 
            : 'Complete your first task to unlock productivity style insights!',
        tips: isHi 
          ? 'छोटा लक्ष्य रखें: एक छोटे कार्य के साथ शुरू करें और आत्मविश्वास बढ़ाएं।' 
          : isGu 
            ? 'નાનું લક્ષ્ય રાખો: એક નાના કાર્ય સાથે શરૂ કરો અને આત્મવિશ્વાસ વધારો.' 
            : 'Aim small: Start with a micro-task under 1 hour to build momentum.'
      };
    }

    if (currentStreak >= 3) {
      return {
        title: isHi ? 'अदम्य विजेता ⚡' : isGu ? 'અજેય વિજેતા ⚡' : 'Unstoppable Achiever ⚡',
        desc: isHi 
          ? `आप लगातार ${currentStreak} दिनों से काम पूरे कर रहे हैं! आपकी निरंतरता अद्भुत है।` 
          : isGu 
            ? `તમે સતત ${currentStreak} દિવસોથી કાર્યો પૂર્ણ કરી રહ્યા છો! તમારી સાતત્યતા અદ્ભુત છે.` 
            : `You have completed tasks for ${currentStreak} consecutive days! Outstanding consistency.`,
        tips: isHi 
          ? 'जलने से बचें: थोड़ा ब्रेक लें और अपनी इस शानदार लय को बनाए रखें।' 
          : isGu 
            ? 'બર્નઆઉટથી બચો: થોડો આરામ કરો અને આ સુંદર લય જાળવી રાખો.' 
            : 'Avoid burnout: Make sure to schedule recovery blocks to sustain this level of focus.'
      };
    }

    const totalEstHours = completedTasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);
    const avgEstHours = totalEstHours / completedTasks.length;
    if (avgEstHours >= 5) {
      return {
        title: isHi ? 'गहन कार्य विशेषज्ञ 🧠' : isGu ? 'ઊંડા કાર્ય નિષ્ણાત 🧠' : 'Deep Work Specialist 🧠',
        desc: isHi 
          ? `आपके पूरे किए गए कार्यों का औसत समय ${avgEstHours.toFixed(1)} घंटे है। आप बड़े और भारी कार्य करना पसंद करते हैं!` 
          : isGu 
            ? `તમારા પૂર્ણ થયેલા કાર્યોનો સરેરાશ સમય ${avgEstHours.toFixed(1)} કલાક છે. તમે મોટા અને પડકારજનક કાર્યો પસંદ કરો છો!` 
            : `Your completed tasks average ${avgEstHours.toFixed(1)} hours. You thrive on heavy-lifting, complex projects!`,
        tips: isHi 
          ? 'कार्यों को विभाजित करें: बड़े कार्यों को और छोटे हिस्सों में बांटें ताकि तनाव कम हो सके।' 
          : isGu 
            ? 'કાર્યોને વિભાજિત કરો: મોટા કાર્યોને વધુ નાના ભાગોમાં વહેંચો જેથી તણાવ ઓછો થાય.' 
            : 'Deconstruct: Break down those massive goals into micro-actions to maintain momentum.'
      };
    }

    const categoriesCount = { Study: 0, Work: 0, Business: 0, Personal: 0 };
    completedTasks.forEach(t => { if (categoriesCount[t.category] !== undefined) categoriesCount[t.category]++; });
    let mainCategory = 'Personal';
    let maxCount = 0;
    Object.entries(categoriesCount).forEach(([cat, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mainCategory = cat;
      }
    });

    if (mainCategory === 'Study') {
      return {
        title: isHi ? 'ज्ञान साधक 📚' : isGu ? 'જ્ઞાન સાધક 📚' : 'Knowledge Seeker 📚',
        desc: isHi 
          ? 'आपके अधिकांश पूरे किए गए कार्य पढ़ाई और अकादमिक क्षेत्र से जुड़े हैं। आप सीखने के लिए प्रतिबद्ध हैं!' 
          : isGu 
            ? 'તમારા મોટાભાગના પૂર્ણ થયેલા કાર્યો અભ્યાસ અને શૈક્ષણિક ક્ષેત્રના છે. તમે હંમેશા નવું શીખવા તત્પર છો!' 
            : 'Most of your completed goals are academic and study-focused. Your commitment to learning is clear!',
        tips: isHi 
          ? 'सक्रिय रिकॉल का उपयोग करें: अपनी पढ़ाई के बीच फ्लैशकार्ड और आत्म-परीक्षण का उपयोग करें।' 
          : isGu 
            ? 'એક્ટિવ રિકોલનો ઉપયોગ કરો: અભ્યાસ દરમિયાન સેલ્ફ-ટેસ્ટિંગ અને ક્વિઝનો સહારો લો.' 
            : 'Active Recall: Incorporate short mock tests and active retrieval methods to maximize memory.'
      };
    }

    if (mainCategory === 'Work' || mainCategory === 'Business') {
      return {
        title: isHi ? 'व्यावसायिक महारथी 💼' : isGu ? 'વ્યાવસાયિક પાવરહાઉસ 💼' : 'Professional Powerhouse 💼',
        desc: isHi 
          ? 'आप व्यावसायिक और करियर से जुड़े कार्यों को निपटाने में शानदार प्रदर्शन कर रहे हैं!' 
          : isGu 
            ? 'તમે વ્યવસાયિક અને કારકિર્દી સંબંધિત કાર્યોને પૂર્ણ કરવામાં ઉત્કૃષ્ટ પ્રદર્શન કરી રહ્યા છો!' 
            : 'You are outstanding at executing business milestones and professional work targets!',
        tips: isHi 
          ? 'प्राथमिकता तय करें: समय प्रबंधन के लिए आइजनहावर मैट्रिक्स का उपयोग करें।' 
          : isGu 
            ? 'પ્રાથમિકતા નક્કી કરો: સમય વ્યવસ્થાપન માટે આઈઝનહાવર મેટ્રિક્સનો ઉપયોગ કરો.' 
            : 'Eisenhower Matrix: Group items ruthlessly by urgency and importance to protect your focus.'
      };
    }

    return {
      title: isHi ? 'संतुलित प्रबंधक 🧘' : isGu ? 'સંતુલિત પ્રબંધક 🧘' : 'Balanced Performer 🧘',
      desc: isHi 
        ? 'आप अपने जीवन के विभिन्न क्षेत्रों में कार्यों को संतुलित और कुशलतापूर्वक संभालते हैं!' 
        : isGu 
          ? 'તમે તમારા જીવનના વિવિધ ક્ષેત્રોમાં કાર્યોને સંતુલિત અને કુશળતાપૂર્વક સંભાળો છો!' 
          : 'You maintain a healthy balance across personal, career, and daily tasks!',
      tips: isHi 
        ? 'साप्ताहिक समीक्षा करें: हर रविवार को आगामी सप्ताह की योजना बनाएं और संतुलन बनाए रखें।' 
        : isGu 
          ? 'સાપ્તાહિક સમીક્ષા કરો: દરેક રવિવારે આગામી સપ્તાહનું આયોજન કરો અને સંતુલન જાળવો.' 
          : 'Weekly Triage: Spend 10 minutes every Sunday planning the balance of the upcoming week.'
    };
  }, [completedTasks, currentStreak, currentLang]);

  return (
    <div className="mx-auto max-w-lg p-4 pb-24 animate-fade-in" id="task-history-screen">
      
      {/* Back to Dashboard Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-50 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 focus:outline-none"
          id="history-back-btn"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
            {currentLang === 'hi' ? 'उत्पादकता डैशबोर्ड' : currentLang === 'gu' ? 'ઉત્પાદકતા ડેશબોર્ડ' : 'Productivity & History'}
          </h1>
          <p className="text-[11px] font-medium text-gray-400 dark:text-zinc-500">
            {currentLang === 'hi' ? 'अपने कार्यों के प्रदर्शन और पूर्णता का विश्लेषण करें' : currentLang === 'gu' ? 'તમારા કાર્યોના પ્રદર્શન અને પૂર્ણતાનું વિશ્લેષણ કરો' : 'Analyze your task completion and habit performance'}
          </p>
        </div>
      </div>

      {/* Segmented Tab Bar at the Top */}
      <div className="mb-6 flex rounded-xl bg-gray-100 p-1 dark:bg-zinc-950">
        <button
          onClick={() => setCurrentTab('analytics')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
            currentTab === 'analytics'
              ? 'bg-white text-gray-950 shadow-sm dark:bg-zinc-800 dark:text-white'
              : 'text-gray-500 hover:text-gray-700 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <BarChart3 className="h-4 w-4 text-[#1A73E8]" />
          <span>{getLocalText('tabAnalytics')}</span>
        </button>
        <button
          onClick={() => setCurrentTab('history')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
            currentTab === 'history'
              ? 'bg-white text-gray-950 shadow-sm dark:bg-zinc-800 dark:text-white'
              : 'text-gray-500 hover:text-gray-700 dark:text-zinc-400 dark:hover:text-zinc-200'
          }`}
        >
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>{getLocalText('tabHistory')}</span>
        </button>
      </div>

      {currentTab === 'analytics' ? (
        <div className="space-y-6">
          {/* Main Analytics Metric Cards Grid */}
          <div className="grid grid-cols-3 gap-3">
            {/* 1. Streak Card */}
            <div className="rounded-2xl border border-gray-150 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900 shadow-xs flex flex-col justify-between h-24">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                <Flame className="h-4 w-4 fill-current" />
              </div>
              <div className="mt-2">
                <p className="text-[9px] font-black uppercase tracking-wider text-gray-400 dark:text-zinc-500 leading-none">
                  {getLocalText('analyticsStreak')}
                </p>
                <p className="text-sm font-black text-gray-800 dark:text-zinc-100 mt-1 leading-none">
                  {getLocalText('streakDays', { count: currentStreak })}
                </p>
              </div>
            </div>

            {/* 2. Completion Rate Card */}
            <div className="rounded-2xl border border-gray-150 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900 shadow-xs flex flex-col justify-between h-24">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#1A73E8] dark:bg-blue-950/40 dark:text-blue-400">
                <Percent className="h-4 w-4" />
              </div>
              <div className="mt-2">
                <p className="text-[9px] font-black uppercase tracking-wider text-gray-400 dark:text-zinc-500 leading-none">
                  {getLocalText('analyticsRate')}
                </p>
                <p className="text-sm font-black text-gray-800 dark:text-zinc-100 mt-1 leading-none">
                  {completionRate}%
                </p>
              </div>
            </div>

            {/* 3. Productive Hours Card */}
            <div className="rounded-2xl border border-gray-150 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900 shadow-xs flex flex-col justify-between h-24">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                <Clock className="h-4 w-4" />
              </div>
              <div className="mt-2">
                <p className="text-[9px] font-black uppercase tracking-wider text-gray-400 dark:text-zinc-500 leading-none">
                  {getLocalText('analyticsHours')}
                </p>
                <p className="text-sm font-black text-gray-800 dark:text-zinc-100 mt-1 leading-none">
                  {getLocalText('hoursCount', { count: totalProductiveHours })}
                </p>
              </div>
            </div>
          </div>

          {completedTasks.length > 0 ? (
            <>
              {/* Dynamic Productivity Persona Card */}
              <div className="rounded-2xl border border-gray-150 bg-gradient-to-br from-indigo-50/50 to-blue-50/30 p-4 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-indigo-500" />
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-indigo-500 dark:text-indigo-400">
                    {getLocalText('analyticsPersona')}
                  </span>
                </div>
                <h3 className="text-base font-black text-gray-800 dark:text-zinc-100">
                  {productivityPersona.title}
                </h3>
                <p className="mt-1 text-xs text-gray-600 dark:text-zinc-300 leading-relaxed">
                  {productivityPersona.desc}
                </p>
                <div className="mt-3 border-t border-indigo-100/40 dark:border-zinc-800 pt-2.5">
                  <span className="text-[9px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider block">
                    {currentLang === 'hi' ? 'कार्यकुशलता टिप' : currentLang === 'gu' ? 'કાર્યક્ષમતા ટિપ' : 'PRODUCTIVITY TIP'}
                  </span>
                  <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-300 mt-0.5">
                    {productivityPersona.tips}
                  </p>
                </div>
              </div>

              {/* Weekly Completions Chart */}
              <div className="rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-gray-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-blue-500" />
                  {getTranslation(currentLang, 'weeklyProgress')}
                </h3>
                <div className="h-44 w-full text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartDataWeekly} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" className="dark:hidden" />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" className="hidden dark:block" />
                      <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(26, 115, 232, 0.05)' }}
                        contentStyle={{ 
                          borderRadius: '12px', 
                          background: 'rgba(255, 255, 255, 0.95)', 
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
                        }}
                        itemStyle={{ color: '#1A73E8', fontWeight: 'bold' }}
                      />
                      <Bar dataKey="Completions" fill="#1A73E8" radius={[5, 5, 0, 0]} maxBarSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category Distribution Chart */}
              {chartDataCategory.length > 0 && (
                <div className="rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
                  <h3 className="mb-4 text-xs font-extrabold uppercase tracking-wider text-gray-400 dark:text-zinc-500 flex items-center gap-1.5">
                    <BarChart3 className="h-4 w-4 text-amber-500" />
                    {getTranslation(currentLang, 'categoryDistribution')}
                  </h3>
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="h-32 w-32 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartDataCategory}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={55}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {chartDataCategory.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="flex-1 space-y-2 w-full">
                      {chartDataCategory.map((entry, index) => {
                        const percentage = Math.round((entry.value / completedTasks.length) * 100);
                        return (
                          <div key={entry.name} className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                              <span className="font-bold text-gray-700 dark:text-zinc-300">{entry.name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-gray-400">{entry.value} {entry.value === 1 ? getTranslation(currentLang, 'taskCountSingular') : getTranslation(currentLang, 'taskCountPlural')}</span>
                              <span className="font-extrabold text-gray-800 dark:text-zinc-100 w-8 text-right">{percentage}%</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/20">
              <Inbox className="mx-auto mb-3 h-8 w-8 text-gray-300 dark:text-zinc-700" />
              <h4 className="text-xs font-black text-gray-700 dark:text-zinc-300">
                {getLocalText('noDataTitle')}
              </h4>
              <p className="mt-1 px-8 text-[11px] font-medium text-gray-400 dark:text-zinc-500 leading-relaxed">
                {getLocalText('noDataSubtitle')}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Sorting Control Header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-zinc-800/60">
            <span className="text-xs font-extrabold uppercase tracking-wider text-gray-400 dark:text-zinc-500">
              {currentLang === 'hi' ? 'पूरे किए गए कार्य' : currentLang === 'gu' ? 'પૂર્ણ થયેલા કાર્યો' : 'Completed Items'} ({completedTasks.length})
            </span>

            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl dark:bg-zinc-850">
              <button
                onClick={() => setSortBy('date')}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all duration-150 ${
                  sortBy === 'date'
                    ? 'bg-white text-gray-800 shadow-sm dark:bg-zinc-700 dark:text-white'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300'
                }`}
              >
                <Calendar className="inline h-3 w-3 mr-1" />
                {getTranslation(currentLang, 'sortByDate')}
              </button>
              <button
                onClick={() => setSortBy('category')}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all duration-150 ${
                  sortBy === 'category'
                    ? 'bg-white text-gray-800 shadow-sm dark:bg-zinc-700 dark:text-white'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300'
                }`}
              >
                <Tag className="inline h-3 w-3 mr-1" />
                {getTranslation(currentLang, 'sortByCategory')}
              </button>
            </div>
          </div>

          {/* Completed tasks list */}
          <div className="space-y-3">
            {sortedTasks.length > 0 ? (
              sortedTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  className="group flex items-center justify-between rounded-2xl border border-gray-150 bg-white p-4 transition-all hover:border-[#1A73E8] hover:shadow-md cursor-pointer dark:border-zinc-800 dark:bg-zinc-900"
                  id={`history-task-card-${task.id}`}
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="text-[9px] font-extrabold tracking-wide text-gray-400 uppercase dark:text-zinc-500">
                        {task.category}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 px-2 py-0.5 text-[9px] font-bold dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400">
                        <CheckCircle className="h-2.5 w-2.5" /> Done
                      </span>
                    </div>

                    <h3 className="truncate text-xs font-bold text-gray-500 line-through dark:text-zinc-400">
                      {task.name}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-[10px] text-gray-400 font-medium">
                      <Clock className="h-3 w-3" />
                      <span>
                        {currentLang === 'hi' ? 'पूरा हुआ: ' : currentLang === 'gu' ? 'પૂર્ણ થયું: ' : 'Completed: '}
                        <strong>
                          {task.completedAt ? formatDate(task.completedAt) : formatDate(task.deadline)}
                        </strong>
                      </span>
                    </p>
                  </div>

                  <div className="rounded-full bg-gray-50 p-1.5 text-gray-400 group-hover:bg-blue-50 group-hover:text-[#1A73E8] transition dark:bg-zinc-950 dark:group-hover:bg-zinc-850">
                    <Calendar className="h-4 w-4" />
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center dark:border-zinc-800">
                <Inbox className="mx-auto mb-3 h-8 w-8 text-gray-300 dark:text-zinc-700" />
                <p className="px-4 text-xs font-semibold text-gray-400 leading-relaxed">
                  {getTranslation(currentLang, 'statsNoHistory')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
